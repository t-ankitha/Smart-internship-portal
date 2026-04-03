import { useEffect, useState } from 'react';
import { studentAPI } from '../services/api';
import { useToast } from '../hooks/useToast';

const EMPTY = {
  name: '', email: '', phone: '', college: '', degree: '',
  branch: '', graduationYear: '', cgpa: '', skills: '',
  bio: '', resumeUrl: '', linkedinUrl: '', githubUrl: '', status: 'ACTIVE',
};

const STATUS_BADGE = { ACTIVE: 'badge-green', INACTIVE: 'badge-gray', PLACED: 'badge-purple' };

export default function Students() {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [form, setForm]           = useState(EMPTY);
  const [saving, setSaving]       = useState(false);

  const load = () => {
    setLoading(true);
    studentAPI.getAll()
      .then(setStudents)
      .catch(() => toast('Failed to load students', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    return !q || s.name?.toLowerCase().includes(q) ||
                 s.email?.toLowerCase().includes(q) ||
                 s.college?.toLowerCase().includes(q);
  });

  const openNew  = () => { setEditItem(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (s) => {
    setEditItem(s);
    setForm({ ...s, cgpa: s.cgpa ?? '', graduationYear: s.graduationYear ?? '' });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.email) return toast('Name and Email are required', 'error');
    setSaving(true);
    try {
      const payload = {
        ...form,
        cgpa:           form.cgpa           ? parseFloat(form.cgpa)           : null,
        graduationYear: form.graduationYear  ? parseInt(form.graduationYear)   : null,
      };
      if (editItem) {
        await studentAPI.update(editItem.id, payload);
        toast('Student updated!', 'success');
      } else {
        await studentAPI.create(payload);
        toast('Student registered!', 'success');
      }
      setModalOpen(false);
      load();
    } catch (e) { toast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this student?')) return;
    try { await studentAPI.delete(id); toast('Deleted', 'success'); load(); }
    catch (e) { toast(e.message, 'error'); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Students</h1>
          <p>{students.length} registered</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Register Student</button>
      </div>

      <div className="filters-row">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input placeholder="Search by name, email or college…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /> Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎓</div>
          <p>No students found</p>
          <button className="btn btn-primary" onClick={openNew}>Register First Student</button>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>College / Branch</th>
                <th>Skills</th>
                <th>CGPA</th>
                <th>Grad Year</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{s.email}</div>
                    {s.phone && <div style={{ fontSize: 12, color: 'var(--text3)' }}>{s.phone}</div>}
                  </td>
                  <td>
                    <div style={{ fontSize: 13 }}>{s.college || '—'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{s.branch} {s.degree ? `· ${s.degree}` : ''}</div>
                  </td>
                  <td>
                    <div className="skills-wrap">
                      {s.skills
                        ? s.skills.split(',').slice(0, 2).map(sk => (
                            <span key={sk} className="skill-tag">{sk.trim()}</span>
                          ))
                        : <span style={{ color: 'var(--text3)' }}>—</span>}
                      {s.skills && s.skills.split(',').length > 2 && (
                        <span className="skill-tag">+{s.skills.split(',').length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td style={{ fontWeight: 600, color: s.cgpa >= 8 ? 'var(--green)' : 'var(--text)' }}>
                    {s.cgpa ?? '—'}
                  </td>
                  <td>{s.graduationYear ?? '—'}</td>
                  <td>
                    <span className={`badge ${STATUS_BADGE[s.status] || 'badge-gray'}`}>{s.status}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-xs" onClick={() => openEdit(s)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-xs" onClick={() => handleDelete(s.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>{editItem ? 'Edit Student' : 'Register New Student'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Full name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="student@email.com" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 XXXXX XXXXX" />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)}>
                    <option>ACTIVE</option><option>INACTIVE</option><option>PLACED</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">College / University</label>
                <input value={form.college} onChange={e => set('college', e.target.value)} placeholder="College name" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Degree</label>
                  <input value={form.degree} onChange={e => set('degree', e.target.value)} placeholder="B.Tech / MCA / BCA" />
                </div>
                <div className="form-group">
                  <label className="form-label">Branch</label>
                  <input value={form.branch} onChange={e => set('branch', e.target.value)} placeholder="CSE / ECE / IT" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Graduation Year</label>
                  <input type="number" value={form.graduationYear} onChange={e => set('graduationYear', e.target.value)} placeholder="2025" />
                </div>
                <div className="form-group">
                  <label className="form-label">CGPA (out of 10)</label>
                  <input type="number" step="0.1" max="10" value={form.cgpa} onChange={e => set('cgpa', e.target.value)} placeholder="8.5" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Skills (comma-separated)</label>
                <input value={form.skills} onChange={e => set('skills', e.target.value)} placeholder="Python, Java, React, SQL, …" />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea rows={2} value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="Short intro about yourself…" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">LinkedIn URL</label>
                  <input value={form.linkedinUrl} onChange={e => set('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/in/…" />
                </div>
                <div className="form-group">
                  <label className="form-label">GitHub URL</label>
                  <input value={form.githubUrl} onChange={e => set('githubUrl', e.target.value)} placeholder="https://github.com/…" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Resume URL</label>
                <input value={form.resumeUrl} onChange={e => set('resumeUrl', e.target.value)} placeholder="Google Drive / Notion link" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : editItem ? 'Update Student' : 'Register Student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
