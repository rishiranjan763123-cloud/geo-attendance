import { useEffect, useRef, useState } from 'react'
import { FACE_MODEL_URL, FACE_STEPS, CHECKIN_SECONDS } from '../config.js'
import { formatMMSS } from '../utils/format.js'

export default function FaceScan({ onComplete, onTimeout }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)
  const timerIntervalRef = useRef(null)

  const [modelsReady, setModelsReady] = useState(false)
  const [modelError, setModelError] = useState('')
  const [stepIndex, setStepIndex] = useState(0)
  const [status, setStatus] = useState('Camera start ho raha hai...')
  const [captures, setCaptures] = useState({})
  const [holdProgress, setHoldProgress] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(CHECKIN_SECONDS)

  const holdFramesRef = useRef(0)
  const REQUIRED_HOLD_FRAMES = 15
  const finishedRef = useRef(false)

  // ---- 60 second countdown timer (face scan yahi khulte hi shuru) ----
  useEffect(() => {
    timerIntervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current)
          if (!finishedRef.current) {
            stopCamera()
            onTimeout && onTimeout()
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timerIntervalRef.current)
  }, [])

  // 1. face-api.js models load
  useEffect(() => {
    let cancelled = false
    async function loadModels() {
      try {
        if (!window.faceapi) throw new Error('face-api.js load nahi hua')
        await window.faceapi.nets.tinyFaceDetector.loadFromUri(FACE_MODEL_URL)
        await window.faceapi.nets.faceLandmark68Net.loadFromUri(FACE_MODEL_URL)
        if (!cancelled) setModelsReady(true)
      } catch (err) {
        if (!cancelled) {
          setModelError('Face detection models load nahi ho paaye (internet check karein). Manual capture use karein.')
          setModelsReady(false)
        }
      }
    }
    loadModels()
    return () => { cancelled = true }
  }, [])

  function stopCamera() {
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop())
  }

  // 2. Camera start
  useEffect(() => {
    let cancelled = false
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        setStatus(`Please face the camera - ${FACE_STEPS[0].label}`)
      } catch (err) {
        setStatus('Camera access allow karein.')
      }
    }
    startCamera()
    return () => {
      cancelled = true
      stopCamera()
    }
  }, [])

  // 3. Detection loop
  useEffect(() => {
    if (!modelsReady) return
    let stopped = false

    async function loop() {
      if (stopped) return
      const video = videoRef.current
      if (video && video.readyState === 4) {
        try {
          const detection = await window.faceapi
            .detectSingleFace(video, new window.faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()

          if (detection) {
            const currentStep = FACE_STEPS[stepIndex]
            const pose = estimatePose(detection.landmarks)
            const matches = checkPoseMatches(pose, currentStep?.key)

            if (matches) {
              holdFramesRef.current += 1
              setStatus(`Face detected - hold steady (${currentStep.label})`)
              setHoldProgress(Math.min(holdFramesRef.current / REQUIRED_HOLD_FRAMES, 1))
              if (holdFramesRef.current >= REQUIRED_HOLD_FRAMES) {
                captureCurrentStep()
                holdFramesRef.current = 0
              }
            } else {
              holdFramesRef.current = 0
              setHoldProgress(0)
              setStatus(`Please turn to ${currentStep.label} and hold`)
            }
          } else {
            holdFramesRef.current = 0
            setHoldProgress(0)
            setStatus('Face not detected, seedha camera ke saamne aayein')
          }
        } catch (e) {}
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    loop()
    return () => {
      stopped = true
      cancelAnimationFrame(rafRef.current)
    }
  }, [modelsReady, stepIndex])

  function estimatePose(landmarks) {
    const jaw = landmarks.getJawOutline()
    const nose = landmarks.getNose()
    const leftEye = landmarks.getLeftEye()
    const rightEye = landmarks.getRightEye()
    const noseTip = nose[3]
    const eyeMidX = (leftEye[0].x + rightEye[3].x) / 2
    const faceWidth = Math.max(1, jaw[16].x - jaw[0].x)
    return (noseTip.x - eyeMidX) / faceWidth
  }

  function checkPoseMatches(offset, stepKey) {
    if (stepKey === 'front') return Math.abs(offset) < 0.06
    if (stepKey === 'left') return offset > 0.1
    if (stepKey === 'right') return offset < -0.1
    return false
  }

  function captureCurrentStep() {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.7)

    const stepKey = FACE_STEPS[stepIndex].key
    const updated = { ...captures, [stepKey]: dataUrl }
    setCaptures(updated)

    if (stepIndex + 1 < FACE_STEPS.length) {
      setStepIndex(stepIndex + 1)
      setStatus(`Captured! Ab ${FACE_STEPS[stepIndex + 1].label} side dikhayein`)
    } else {
      finish(updated)
    }
  }

  function manualCapture() {
    captureCurrentStep()
  }

  function finish(finalCaptures) {
    finishedRef.current = true
    clearInterval(timerIntervalRef.current)
    stopCamera()
    onComplete(finalCaptures)
  }

  const currentStep = FACE_STEPS[stepIndex]
  const timerDanger = secondsLeft <= 10

  return (
    <div className="card center-card">
      <h2>Face Verification</h2>

      <div className={`face-timer ${timerDanger ? 'danger' : ''}`}>
        ⏱ {formatMMSS(secondsLeft)}
      </div>
      <p className="muted">Iske andar 3 steps complete karein: Front → Left → Right</p>

      <div className="video-wrap">
        <video ref={videoRef} muted playsInline className="video-el" />
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>

      <div className="steps-row">
        {FACE_STEPS.map((s, i) => (
          <div key={s.key} className={`step-pill ${i < stepIndex ? 'done' : ''} ${i === stepIndex ? 'active' : ''}`}>
            {captures[s.key] ? '✅' : '⬜'} {s.label}
          </div>
        ))}
      </div>

      <p className="status-text">{status}</p>

      {modelsReady && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${holdProgress * 100}%` }} />
        </div>
      )}

      {modelError && (
        <div className="warn-box">
          <p>{modelError}</p>
          <button className="btn primary" onClick={manualCapture}>
            Manual Capture: {currentStep?.label}
          </button>
        </div>
      )}
    </div>
  )
}