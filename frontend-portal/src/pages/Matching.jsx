import { useEffect, useState } from 'react';
import { studentAPI, internshipAPI } from '../services/api';
import { useToast } from '../hooks/useToast';

export default function Matching() {
  const toast = useToast();
  const [mode,     setMode]     = useState('student'); // 'student' | 'internship'
  const [students,     setStudents]     = useState([]);
  const [internships,  setInternships]  = useState([]);
  const [selStudent,   setSelStudent]   = useState('');
  const [selInternship,setSelInternship]= useState('');
  const [results,  setResults]  = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [init,     setInit]     = useState(true);

  useEffect(() => {
    Promise.all([studentAPI.getAll(), internshipAPI.getAll('OPEN')])
      .then(([s, i]) => { setStudents(s); setInternships(i); })
      .catch(() => toast('Failed to load data', 'error'))
      .finally(() => setInit(false));
  }, []);

  const runMatch = async () => {
    setLoading(true); setResults([]);
    try {
      if (mode === 'student') {
        if (!selStudent) return toast('Select a student', 'error');
        const data = await studentAPI.getMatchedInternships(selStudent);
        setResults(data);
      } else {
        if (!selInternship) return toast('Select an internship', 'error');
        const data = await internshipAPI.getMatchedStudents(selInternship);
        setResults(data);
      }
    } catch (e) { toast(e.message || 'Matching failed', 'error'); }
    finally { setLoading(false); }
  };

  const scoreColor = s => s >= 70 ? 'var(--green)' : s >= 40 ? 'var(--yellow)' : 'var(--red)';
  const scoreLabel = s => s >= 70 ? '🟢 Excellent' : s >= 40 ? '🟡 Good' : '🔴 Weak';

  const selectedStudentData    = students.find(s => s.id == selStudent);
  const selectedInternshipData = internships.find(i => i.id == selInternship);

  if (init) return <div className="loading"><div className="spinner" /> Loading…</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>🤖 AI Matching Engine</h1>
          <p>Smart skill-based matching between students and internships</p>
        </div>
      </div>

      {/* Mode Toggle */}
      <div style={{
        display: 'inline-flex', background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: 10, padding: 4, marginBottom: 24, gap: 4,
      }}>
        {[
          { id: 'student',     label: '🎓 Find Internships for Student' },
          { id: 'internship',  label: '💼 Find Students for Internship' },
        ].map(m => (
          <button key={m.id} onClick={() => { setMode(m.id); setResults([]); }} style={{
            padding: '9px 18px', borderRadius: 8, border: 'none', fontSize: 14, fontWeight: 500,
            background: mode === m.id ? 'var(--accent2)' : 'transparent',
            color:      mode === m.id ? '#fff' : 'var(--text2)',
            cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'DM Sans, sans-serif',
          }}>{m.label}</button>
        ))}
      </div>

      {/* Selector Card */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <label className="form-label">
              {mode === 'student' ? 'Select Student' : 'Select Internship'}
            </label>
            {mode === 'student' ? (
              <select value={selStudent} onChange={e => { setSelStudent(e.target.value); setResults([]); }}>
                <option value="">Choose a student…</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.branch || s.degree || ''}{s.cgpa ? ` · CGPA ${s.cgpa}` : ''}
                  </option>
                ))}
              </select>
            ) : (
              <select value={selInternship} onChange={e => { setSelInternship(e.target.value); setResults([]); }}>
                <option value="">Choose an internship…</option>
                {internships.map(i => (
                  <option key={i.id} value={i.id}>{i.title} — {i.company}</option>
                ))}
              </select>
            )}
          </div>
          <button className="btn btn-primary" onClick={runMatch} disabled={loading}
            style={{ whiteSpace: 'nowrap', height: 42 }}>
            {loading
              ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 1.5 }} /> Running…</>
              : '⚡ Run AI Match'}
          </button>
        </div>

        {/* Selected item summary */}
        {mode === 'student' && selectedStudentData && (
          <div style={{ marginTop: 16, background: 'var(--bg3)', borderRadius: 8, padding: 14 }}>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 8 }}>
              <span><span style={{ color: 'var(--text3)', fontSize: 12 }}>Name: </span><strong>{selectedStudentData.name}</strong></span>
              <span><span style={{ color: 'var(--text3)', fontSize: 12 }}>Branch: </span><strong>{selectedStudentData.branch || '—'}</strong></span>
              <span><span style={{ color: 'var(--text3)', fontSize: 12 }}>CGPA: </span><strong style={{ color: 'var(--green)' }}>{selectedStudentData.cgpa || '—'}</strong></span>
            </div>
            {selectedStudentData.skills && (
              <div>
                <span style={{ color: 'var(--text3)', fontSize: 12 }}>Skills: </span>
                <div className="skills-wrap" style={{ display: 'inline-flex', marginLeft: 4 }}>
                  {selectedStudentData.skills.split(',').map(sk => (
                    <span key={sk} className="skill-tag">{sk.trim()}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {mode === 'internship' && selectedInternshipData && (
          <div style={{ marginTop: 16, background: 'var(--bg3)', borderRadius: 8, padding: 14 }}>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 8 }}>
              <span><span style={{ color: 'var(--text3)', fontSize: 12 }}>Title: </span><strong>{selectedInternshipData.title}</strong></span>
              <span><span style={{ color: 'var(--text3)', fontSize: 12 }}>Company: </span><strong>{selectedInternshipData.company}</strong></span>
              <span><span style={{ color: 'var(--text3)', fontSize: 12 }}>Domain: </span><strong>{selectedInternshipData.domain || '—'}</strong></span>
            </div>
            {selectedInternshipData.requiredSkills && (
              <div>
                <span style={{ color: 'var(--text3)', fontSize: 12 }}>Required Skills: </span>
                <div className="skills-wrap" style={{ display: 'inline-flex', marginLeft: 4 }}>
                  {selectedInternshipData.requiredSkills.split(',').map(sk => (
                    <span key={sk} className="skill-tag">{sk.trim()}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div>
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>
            {results.length} match{results.length !== 1 ? 'es' : ''} found
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {results.map((r, idx) => {
              const item    = mode === 'student' ? r.internship : r.student;
              const score   = r.matchScore ?? 0;
              const matched = r.matchedSkills ?? [];
              return (
                <div key={idx} className="card" style={{ display: 'flex', gap: 20, alignItems: 'flex-start', padding: 20 }}>
                  {/* Rank badge */}
                  <div style={{
                    minWidth: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontFamily: 'Syne, sans-serif', fontSize: 16,
                    background: idx === 0 ? 'rgba(251,191,36,0.12)' : 'var(--bg3)',
                    border: `2px solid ${idx === 0 ? 'var(--yellow)' : 'var(--border)'}`,
                    color: idx === 0 ? 'var(--yellow)' : 'var(--text2)',
                  }}>#{idx + 1}</div>

                  {/* Details */}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>
                      {mode === 'student' ? item?.title : item?.name}
                    </div>
                    <div style={{ color: 'var(--text2)', fontSize: 13, marginBottom: matched.length ? 10 : 0 }}>
                      {mode === 'student'
                        ? `${item?.company} · ${item?.mode || ''} · ${item?.domain || 'General'}`
                        : `${item?.email} · ${item?.branch || ''} ${item?.cgpa ? `· CGPA ${item.cgpa}` : ''}`}
                    </div>
                    {matched.length > 0 && (
                      <div>
                        <span style={{ fontSize: 12, color: 'var(--text3)' }}>Matched skills: </span>
                        <div className="skills-wrap" style={{ display: 'inline-flex', marginLeft: 4 }}>
                          {matched.map(sk => <span key={sk} className="skill-tag matched">{sk}</span>)}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Score */}
                  <div style={{ textAlign: 'center', minWidth: 80, flexShrink: 0 }}>
                    <div style={{ fontSize: 30, fontWeight: 800, fontFamily: 'Syne, sans-serif', color: scoreColor(score), lineHeight: 1 }}>
                      {score.toFixed(0)}%
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{scoreLabel(score)}</div>
                    <div className="match-bar" style={{ margin: '6px auto 0', width: 60 }}>
                      <div className="match-bar-fill" style={{ width: `${score}%`, background: scoreColor(score) }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Prompt state */}
      {results.length === 0 && !loading && (
        <div className="card" style={{ textAlign: 'center', padding: 52 }}>
          <div style={{ fontSize: 56, marginBottom: 14 }}>🧠</div>
          <h3 style={{ marginBottom: 10 }}>How AI Matching Works</h3>
          <p style={{ color: 'var(--text2)', maxWidth: 440, margin: '0 auto 28px', lineHeight: 1.7 }}>
            Our algorithm scores every student–internship pair and returns the best matches ranked by score.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              { pct: '60%', label: 'Skill Overlap',           color: 'var(--accent)' },
              { pct: '20%', label: 'Academic Score (CGPA)',    color: 'var(--green)'  },
              { pct: '20%', label: 'Profile Completeness',     color: 'var(--purple)' },
            ].map(f => (
              <div key={f.label} style={{
                background: 'var(--bg3)', borderRadius: 10, padding: '16px 22px',
                border: '1px solid var(--border)', minWidth: 140,
              }}>
                <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'Syne, sans-serif', color: f.color }}>{f.pct}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{f.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
