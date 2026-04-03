import { useEffect, useState } from 'react';
import { applicationAPI, studentAPI, internshipAPI } from '../services/api';
import { useToast } from '../hooks/useToast';

const STATUS_BADGE = {
  PENDING:     'badge-yellow',
  REVIEWING:   'badge-blue',
  SHORTLISTED: 'badge-purple',
  ACCEPTED:    'badge-green',
  REJECTED:    'badge-red',
};
const STATUSES = ['PENDING', 'REVIEWING', 'SHORTLISTED', 'ACCEPTED', 'REJECTED'];

export default function Applications() {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [students,     setStudents]     = useState([]);
  const [internships,  setInternships]  = useState([]);
  const [loading, setLoading]           = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [applyModal,   setApplyModal]   = useState(false);
  const [applyForm,    setApplyForm]    = useState({ studentId: '', internshipId: '', coverLetter: '' });
  const [applying,     setApplying]     = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ss, ii] = await Promise.all([studentAPI.getAll(), internshipAPI.getAll('OPEN')]);
      setStudents(ss);
      setInternships(ii);
      // Fetch applications for all students
      const allApps = await Promise.all(ss.map(s => applicationAPI.getByStudent(s.id)));
      setApplications(allApps.flat());
    } catch {
      toast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const filtered = applications.filter(a => !filterStatus || a.status === filterStatus);

  const updateStatus = async (id, status) => {
    try {
      await applicationAPI.updateStatus(id, status);
      toast(`Status → ${status}`, 'success');
      loadAll();
    } catch (e) { toast(e.message, 'error'); }
  };

  const withdraw = async (id) => {
    if (!confirm('Withdraw this application?')) return;
    try { await applicationAPI.withdraw(id); toast('Withdrawn', 'success'); loadAll(); }
    catch (e) { toast(e.message, 'error'); }
  };

  const handleApply = async () => {
    if (!applyForm.studentId || !applyForm.internshipId)
      return toast('Select student and internship', 'error');
    setApplying(true);
    try {
      await applicationAPI.apply(+applyForm.studentId, +applyForm.internshipId, applyForm.coverLetter);
      toast('Application submitted!', 'success');
      setApplyModal(false);
      setApplyForm({ studentId: '', internshipId: '', coverLetter: '' });
      loadAll();
    } catch (e) { toast(e.message, 'error'); }
    finally { setApplying(false); }
  };

  const scoreColor = s => s >= 70 ? 'var(--green)' : s >= 40 ? 'var(--yellow)' : 'var(--red)';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Applications</h1>
          <p>{applications.length} total applications</p>
        </div>
        <button className="btn btn-primary" onClick={() => setApplyModal(true)}>+ New Application</button>
      </div>

      {/* Status filter chips */}
      <div className="filters-row">
        <button
          className={`btn btn-sm ${!filterStatus ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setFilterStatus('')}
        >All</button>
        {STATUSES.map(s => (
          <button
            key={s}
            className={`btn btn-sm ${filterStatus === s ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setFilterStatus(filterStatus === s ? '' : s)}
          >{s}</button>
        ))}
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /> Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>No applications found</p>
          <button className="btn btn-primary" onClick={() => setApplyModal(true)}>Create Application</button>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Internship</th>
                <th>Match Score</th>
                <th>Applied On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{a.student?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{a.student?.email}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{a.internship?.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{a.internship?.company}</div>
                  </td>
                  <td>
                    <div className="match-score">
                      <div className="match-bar">
                        <div className="match-bar-fill"
                          style={{ width: `${a.matchScore ?? 0}%`, background: scoreColor(a.matchScore) }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: scoreColor(a.matchScore) }}>
                        {(a.matchScore ?? 0).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text2)' }}>
                    {a.appliedAt ? new Date(a.appliedAt).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td>
                    <span className={`badge ${STATUS_BADGE[a.status]}`}>{a.status}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <select
                        style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                        value={a.status}
                        onChange={e => updateStatus(a.id, e.target.value)}
                      >
                        {STATUSES.map(s => <option key={s}>{s}</option>)}
                      </select>
                      <button className="btn btn-danger btn-xs" onClick={() => withdraw(a.id)} title="Withdraw">✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Apply Modal */}
      {applyModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setApplyModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>New Application</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setApplyModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Student *</label>
                <select value={applyForm.studentId} onChange={e => setApplyForm(f => ({ ...f, studentId: e.target.value }))}>
                  <option value="">Select a student…</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} — {s.email}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Internship *</label>
                <select value={applyForm.internshipId} onChange={e => setApplyForm(f => ({ ...f, internshipId: e.target.value }))}>
                  <option value="">Select an internship…</option>
                  {internships.map(i => (
                    <option key={i.id} value={i.id}>{i.title} — {i.company}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Cover Letter</label>
                <textarea
                  rows={4}
                  value={applyForm.coverLetter}
                  onChange={e => setApplyForm(f => ({ ...f, coverLetter: e.target.value }))}
                  placeholder="Why is this student a great fit for this internship?"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setApplyModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleApply} disabled={applying}>
                {applying ? 'Submitting…' : 'Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
