const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  if (res.status === 204) return null;
  return res.json();
}

export const internshipAPI = {
  getAll:            (status) => request(`/internships${status ? `?status=${status}` : ''}`),
  getById:           (id)     => request(`/internships/${id}`),
  create:            (data)   => request('/internships', { method: 'POST', body: JSON.stringify(data) }),
  update:            (id, d)  => request(`/internships/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  delete:            (id)     => request(`/internships/${id}`, { method: 'DELETE' }),
  search:            (q)      => request(`/internships/search?q=${encodeURIComponent(q)}`),
  getDomains:        ()       => request('/internships/domains'),
  getMatchedStudents:(id)     => request(`/internships/${id}/matched-students`),
};

export const studentAPI = {
  getAll:               (s)  => request(`/students${s ? `?search=${encodeURIComponent(s)}` : ''}`),
  getById:              (id) => request(`/students/${id}`),
  create:               (d)  => request('/students', { method: 'POST', body: JSON.stringify(d) }),
  update:               (id, d) => request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  delete:               (id) => request(`/students/${id}`, { method: 'DELETE' }),
  getMatchedInternships:(id) => request(`/students/${id}/matched-internships`),
};

export const applicationAPI = {
  apply:       (studentId, internshipId, coverLetter) =>
    request('/applications', { method: 'POST', body: JSON.stringify({ studentId, internshipId, coverLetter }) }),
  getByStudent:    (id)       => request(`/applications/student/${id}`),
  getByInternship: (id)       => request(`/applications/internship/${id}`),
  updateStatus:    (id, status) =>
    request(`/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  withdraw:    (id) => request(`/applications/${id}`, { method: 'DELETE' }),
  getStats:    ()   => request('/applications/stats'),
};

export const dashboardAPI = {
  getStats: () => request('/dashboard/stats'),
};
