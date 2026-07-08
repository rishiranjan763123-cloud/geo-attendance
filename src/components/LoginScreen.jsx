import { useState } from 'react'

export default function LoginScreen({ onLogin }) {
  const [name, setName] = useState('')
  const [empId, setEmpId] = useState('')

  function submit(e) {
    e.preventDefault()
    if (!name.trim()) return
    onLogin({ name: name.trim(), empId: empId.trim() || 'EMP-' + Date.now() })
  }

  return (
    <div className="card center-card">
      <h2>Employee Login</h2>
      <p className="muted">Apna naam daal kar attendance session start karein.</p>
      <form onSubmit={submit} className="form">
        <label>Employee Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Rishi kumar" required />

        <label>Employee ID (optional)</label>
        <input value={empId} onChange={(e) => setEmpId(e.target.value)} placeholder="e.g. EMP001" />

        <button className="btn primary" type="submit">
          Continue
        </button>
      </form>
    </div>
  )
}