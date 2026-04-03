export default function Sidebar({ page, setPage }) {
  const items = [
    { id: 'dashboard',    icon: '📊', label: 'Dashboard' },
    { id: 'internships',  icon: '💼', label: 'Internships' },
    { id: 'students',     icon: '🎓', label: 'Students' },
    { id: 'applications', icon: '📋', label: 'Applications' },
    { id: 'matching',     icon: '🤖', label: 'AI Matching' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>⚡ InternMatch</h2>
        <span>Smart Internship Portal</span>
      </div>

      <nav className="sidebar-nav">
        {items.map(item => (
          <button
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => setPage(item.id)}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 2 }}>
          <div>🔵 Spring Boot · Port 8080</div>
          <div>⚛️  React + Vite · Port 5173</div>
          <div>🗄️  MySQL Database</div>
        </div>
      </div>
    </aside>
  );
}
