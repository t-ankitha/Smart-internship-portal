import { useEffect, useState } from 'react';
import { internshipAPI } from '../services/api';
import { useToast } from '../hooks/useToast';

const EMPTY = {
  title: '', company: '', location: '', mode: 'Remote',
  description: '', requiredSkills: '', domain: '',
  durationMonths: '', stipend: '', applicationDeadline: '',
  startDate: '', applyUrl: '', status: 'OPEN',
};

const MODES   = ['Remote', 'Hybrid', 'On-site'];
const DOMAINS = ['AI/ML','Web Development','Data Science','Mobile Development',
                 'DevOps','Cybersecurity','Blockchain','Cloud Computing','UI/UX Design','Other'];
const STATUS_BADGE = { OPEN: 'badge-green', CLOSED: 'badge-red', DRAFT: 'badge-gray' };

export default function Internships() {
  const toast = useToast();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [filterDomain, setFilterDomain] = useState('');
  const [filterMode,   setFilterMode]   = useState('');
  const [modalOpen, setModalOpen]     = useState(false);
  const [editItem, setEditItem]       = useState(null);
  const [form, setForm]               = useState(EMPTY);
  const [saving, setSaving]           = useState(false);

  const load = () => {
    setLoading(true);
    internshipAPI.getAll()
      .then(setInternships)
      .catch(() => toast('Failed to load internships', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = internships.filter(i => {
    const q = search.toLowerCase();
    return (
      (!q || i.title?.toLowerCase().includes(q) || i.company?.toLowerCase().includes(q)) &&
      (!filterDomain || i.domain === filterDomain) &&
      (!filterMode   || i.mode   === filterMode)
    );
  });

  const openNew  = () => { setEditItem(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (i) => {
    setEditItem(i);
    setForm({ ...i, stipend: i.stipend ?? '', durationMonths: i.durationMonths ?? '',
              applicationDeadline: i.applicationDeadline ?? '', startDate: i.startDate ?? '' });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.company) return toast('Title and Company are required', 'error');
    setSaving(true);
    try {
      const payload = {
        ...form,
        stipend:         form.stipend        ? parseFloat(form.stipend)        : null,
        durationMonths:  form.durationMonths ? parseInt(form.durationMonths)   : null,
        applicationDeadline: form.applicationDeadline || null,
        startDate:           form.startDate           || null,
      };
      if (editItem) {
        await internshipAPI.update(editItem.id, payload);
        toast('Internship updated!', 'success');
      } else {
        await internshipAPI.create(payload);
        toast('Internship posted!', 'success');
      }
      setModalOpen(false);
      load();
    } catch (e) { toast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this internship?')) return;
    try { await internshipAPI.delete(id); toast('Deleted', 'success'); load(); }
    catch (e) { toast(e.message, 'error'); }
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Internships</h1>
          <p>{internships.length} total · {internships.filter(i => i.status === 'OPEN').length} open</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Post Internship</button>
      </div>

      {/* Filters */}
      <div className="filters-row">
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input placeholder="Search title or company…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select style={{ width: 'auto' }} value={filterDomain} onChange={e => setFilterDomain(e.target.value)}>
          <option value="">All Domains</option>
          {DOMAINS.map(d => <option key={d}>{d}</option>)}
        </select>
        <select style={{ width: 'auto' }} value={filterMode} onChange={e => setFilterMode(e.target.value)}>
          <option value="">All Modes</option>
          {MODES.map(m => <option key={m}>{m}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /> Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💼</div>
          <p>No internships found</p>
          <button className="btn btn-primary" onClick={openNew}>Post First Internship</button>
        </div>
      ) : (
        <div className="cards-grid">
          {filtered.map(i => (
            <div key={i.id} className="internship-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span className={`badge ${STATUS_BADGE[i.status] || 'badge-gray'}`}>{i.status}</span>
                <span className="badge badge-blue">{i.domain || 'General'}</span>
              </div>
              <div className="company-name">{i.company}</div>
              <h3>{i.title}</h3>
              <div className="meta">
                {i.location      && <span className="meta-item">📍 {i.location}</span>}
                <span className="meta-item">🏠 {i.mode}</span>
                {i.durationMonths && <span className="meta-item">📅 {i.durationMonths} mo</span>}
              </div>
              {i.requiredSkills && (
                <div className="skills-wrap" style={{ marginBottom: 14 }}>
                  {i.requiredSkills.split(',').slice(0, 3).map(s => (
                    <span key={s} className="skill-tag">{s.trim()}</span>
                  ))}
                  {i.requiredSkills.split(',').length > 3 && (
                    <span className="skill-tag">+{i.requiredSkills.split(',').length - 3}</span>
                  )}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {i.stipend
                  ? <span className="stipend">₹{i.stipend.toLocaleString()}<span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 400 }}>/mo</span></span>
                  : <span style={{ color: 'var(--text3)', fontSize: 13 }}>Stipend not specified</span>}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost btn-xs" onClick={() => openEdit(i)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-xs" onClick={() => handleDelete(i.id)}>🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>{editItem ? 'Edit Internship' : 'Post New Internship'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Job Title *</label>
                  <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. ML Engineer Intern" />
                </div>
                <div className="form-group">
                  <label className="form-label">Company *</label>
                  <input value={form.company} onChange={e => set('company', e.target.value)} placeholder="Company name" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Domain</label>
                  <select value={form.domain} onChange={e => set('domain', e.target.value)}>
                    <option value="">Select domain</option>
                    {DOMAINS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Mode</label>
                  <select value={form.mode} onChange={e => set('mode', e.target.value)}>
                    {MODES.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input value={form.location} onChange={e => set('location', e.target.value)} placeholder="City or Remote" />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)}>
                    <option>OPEN</option><option>CLOSED</option><option>DRAFT</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Required Skills (comma-separated)</label>
                <input value={form.requiredSkills} onChange={e => set('requiredSkills', e.target.value)} placeholder="Python, TensorFlow, SQL, …" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Responsibilities and details…" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Duration (months)</label>
                  <input type="number" value={form.durationMonths} onChange={e => set('durationMonths', e.target.value)} placeholder="3" />
                </div>
                <div className="form-group">
                  <label className="form-label">Stipend (₹/month)</label>
                  <input type="number" value={form.stipend} onChange={e => set('stipend', e.target.value)} placeholder="15000" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Application Deadline</label>
                  <input type="date" value={form.applicationDeadline} onChange={e => set('applicationDeadline', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Apply URL</label>
                <input value={form.applyUrl} onChange={e => set('applyUrl', e.target.value)} placeholder="https://…" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : editItem ? 'Update' : 'Post Internship'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
