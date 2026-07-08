import { useState } from 'react'
import Shell from './components/Shell.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import OfficeSetupScreen from './components/OfficeSetupScreen.jsx'
import TrackScreen from './components/TrackScreen.jsx'
import FaceScan from './components/FaceScan.jsx'
import WorkingScreen from './components/WorkingScreen.jsx'
import SummaryScreen from './components/SummaryScreen.jsx'
import HistoryScreen from './components/HistoryScreen.jsx'
import { getEmployee, setEmployee, getOffice, setOffice, saveSession } from './utils/storage.js'

export default function App() {
  const [employee, setEmployeeState] = useState(() => getEmployee())
  const [office, setOfficeState] = useState(() => getOffice())
  const [screen, setScreen] = useState(() => {
    if (!getEmployee()) return 'login'
    if (!getOffice()) return 'office-setup'
    return 'track'
  })
  const [session, setSession] = useState(null)
  const [pendingDistance, setPendingDistance] = useState(null)

  function handleLogin(emp) {
    setEmployee(emp)
    setEmployeeState(emp)
    setScreen(office ? 'track' : 'office-setup')
  }

  function handleOfficeSaved(officeData) {
    setOffice(officeData)
    setOfficeState(officeData)
    setScreen('track')
  }

  function handleCheckedIn({ distance }) {
    setPendingDistance(distance)
    setScreen('face-scan')
  }

  function handleFaceComplete(faceCaptures) {
    const newSession = {
      id: 'S-' + Date.now(),
      employeeName: employee.name,
      empId: employee.empId,
      checkinTime: Date.now(),
      checkinDistance: pendingDistance,
      checkoutTime: null,
      breaks: [],
      totalBreakSeconds: 0,
      siteUsage: [],
      faceCaptures,
      logs: [{ ts: Date.now(), text: 'Checked in (location + face verified)' }]
    }
    setSession(newSession)
    saveSession(newSession)
    setScreen('working')
  }

  // Face scan 60 sec ke andar complete nahi hui to wapas Check-In (track) screen pe bhej do
  function handleFaceTimeout() {
    alert('60 second ke andar face scan complete nahi hua. Dobara try karein.')
    setPendingDistance(null)
    setScreen('track')
  }

  function handleUpdateSession(updated) {
    setSession(updated)
    saveSession(updated)
  }

  function handleCheckout() {
    const updated = {
      ...session,
      checkoutTime: Date.now(),
      logs: [...session.logs, { ts: Date.now(), text: 'Checked out' }]
    }
    setSession(updated)
    saveSession(updated)
    setScreen('summary')
  }

  function handleNewSession() {
    setSession(null)
    setScreen('track')
  }

  function handleLogout() {
    setEmployeeState(null)
    setSession(null)
    setScreen('login')
  }

  return (
    <Shell employee={employee} onHistory={employee ? () => setScreen('history') : null} onLogout={employee ? handleLogout : null}>
      {screen === 'login' && <LoginScreen onLogin={handleLogin} />}
      {screen === 'office-setup' && <OfficeSetupScreen onSaved={handleOfficeSaved} />}
      {screen === 'track' && office && <TrackScreen office={office} onCheckedIn={handleCheckedIn} />}
      {screen === 'face-scan' && (
        <FaceScan onComplete={handleFaceComplete} onTimeout={handleFaceTimeout} />
      )}
      {screen === 'working' && session && (
        <WorkingScreen session={session} onUpdateSession={handleUpdateSession} onCheckout={handleCheckout} />
      )}
      {screen === 'summary' && session && (
        <SummaryScreen session={session} onNewSession={handleNewSession} onHistory={() => setScreen('history')} />
      )}
      {screen === 'history' && (
        <HistoryScreen onBack={() => setScreen(session ? (session.checkoutTime ? 'summary' : 'working') : 'track')} />
      )}
    </Shell>
  )
}