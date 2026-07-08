export default function Shell({ employee, onHistory, onLogout, children }) {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">📍 Geo Attendance</div>
        <div className="topbar-right">
          {employee && <span className="emp-name">{employee.name}</span>}
          {onHistory && (
            <button className="btn ghost" onClick={onHistory}>
              History
            </button>
          )}
          {onLogout && (
            <button className="btn ghost" onClick={onLogout}>
              Logout
            </button>
          )}
        </div>
      </header>
      <main className="content">{children}</main>
    </div>
  )
}