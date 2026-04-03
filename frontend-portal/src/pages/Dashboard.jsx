import { useEffect, useState } from 'react';
import { dashboardAPI, internshipAPI } from '../services/api';

export default function Dashboard({ setPage }) {
  const [stats, setStats]               = useState(null);
  const [recentInternships, setRecent]  = useState([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    Promise.all([dashboardAPI.getStats(), internshipAPI.getAll('OPEN')])
      .then(([s, i]) => { setStats(s); setRecent(i.slice(0, 5)); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /> Loading dashboard…</div>;

  const cards = [
    { label: 'Total Students',   value: stats?.totalStudents   ?? 0, icon: '🎓', color: 'var(--accent)' },
    { label: 'Open Internships', value: stats?.openInternships ?? 0, icon: '💼', color: 'var(--green)' },
    { label: 'Applications',     value: stats?.totalApplications ?? 0, icon: '📋', color: 'var(--yellow)' },
    { label: 'Shortlisted',      value: stats?.shortlisted     ?? 0, icon: '⭐', color: 'var(--purple)' },
    { label: 'Accepted',         value: stats?.accepted        ?? 0, icon: '✅', color: 'var(--green)' },
    { label: 'Pending Review',   value: stats?.pending         ?? 0, icon: '⏳', color: 'var(--yellow)' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Smart Internship Matching Portal — overview</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setPage('students')}>+ Add Student</button>
          <button className="btn btn-primary" onClick={() => setPage('internships')}>+ Post Internship</button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {cards.map(c => (
          <div key={c.label} className="stat-card" style={{ '--accent-color': c.color }}>
            <span className="stat-icon">{c.icon}</span>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Recent Internships */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16 }}>Recent Open Internships</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage('internships')}>View all</button>
          </div>

          {recentInternships.length === 0 ? (
            <div className="empty-state" style={{ padding: 32 }}>
              <div className="empty-icon">💼</div>
              <p>No internships yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {recentInternships.map((i, idx) => (
                <div key={i.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: idx < recentInternships.length - 1 ? '1px solid var(--border)' : 'none'
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{i.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>
                      {i.company} · {i.mode} {i.domain ? `· ${i.domain}` : ''}
                    </div>
                  </div>
                  <div>
                    {i.stipend
                      ? <span style={{ color: 'var(--green)', fontWeight: 600, fontSize: 14 }}>₹{i.stipend.toLocaleString()}</span>
                      : <span className="badge badge-gray">Unpaid</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 style={{ fontSize: 16, marginBottom: 16 }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { icon: '🤖', title: 'AI Matching Engine',    desc: 'Auto-match students to internships', page: 'matching' },
              { icon: '📋', title: 'Review Applications',   desc: 'Shortlist and manage applicants',    page: 'applications' },
              { icon: '🎓', title: 'Browse Students',       desc: 'Find students by skills & profile',  page: 'students' },
              { icon: '💼', title: 'Post Internship',       desc: 'Add a new internship opportunity',   page: 'internships' },
            ].map(a => (
              <button
                key={a.title}
                onClick={() => setPage(a.page)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  background: 'var(--bg3)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius2)', padding: '12px 14px',
                  cursor: 'pointer', width: '100%', textAlign: 'left',
                  color: 'var(--text)', transition: 'border-color 0.2s',
                  fontFamily: 'DM Sans, sans-serif',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <span style={{ fontSize: 22 }}>{a.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{a.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>{a.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
