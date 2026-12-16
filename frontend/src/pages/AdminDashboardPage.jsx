import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  ScanLine,
  MessageSquare,
  KeyRound,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import AppShell from '../components/AppShell';
import SpotlightCard from '../components/reactbits/SpotlightCard';

const splitLines = (text) =>
  String(text || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const joinLines = (arr) => (Array.isArray(arr) ? arr.join('\n') : '');

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('users'); // 'users' | 'diseases' | 'recommendations' | 'feedback' | 'resets'
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [diseases, setDiseases] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [resets, setResets] = useState([]);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState({ type: '', text: '' });

  const [diseaseModal, setDiseaseModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [recModal, setRecModal] = useState(null);
  const [tempPasswords, setTempPasswords] = useState({});

  const loadAll = useCallback(async () => {
    try {
      const [sRes, uRes, dRes, rRes, fRes, pRes] = await Promise.all([
        axiosClient.get('/admin/stats'),
        axiosClient.get('/admin/users'),
        axiosClient.get('/admin/diseases'),
        axiosClient.get('/admin/recommendations'),
        axiosClient.get('/admin/feedback'),
        axiosClient.get('/admin/password-resets'),
      ]);
      setStats(sRes.data.stats);
      setUsers(uRes.data.users || []);
      setDiseases(dRes.data.diseases || []);
      setRecommendations(rRes.data.recommendations || []);
      setFeedback(fRes.data.feedback || []);
      setResets(pRes.data.requests || []);
    } catch {
      setNotice({ type: 'error', text: 'Failed to load admin records.' });
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      axiosClient.get('/admin/stats'),
      axiosClient.get('/admin/users'),
      axiosClient.get('/admin/diseases'),
      axiosClient.get('/admin/recommendations'),
      axiosClient.get('/admin/feedback'),
      axiosClient.get('/admin/password-resets'),
    ])
      .then(([sRes, uRes, dRes, rRes, fRes, pRes]) => {
        if (!active) return;
        setStats(sRes.data.stats);
        setUsers(uRes.data.users || []);
        setDiseases(dRes.data.diseases || []);
        setRecommendations(rRes.data.recommendations || []);
        setFeedback(fRes.data.feedback || []);
        setResets(pRes.data.requests || []);
      })
      .catch(() => {
        if (active) setNotice({ type: 'error', text: 'Failed to load admin records.' });
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleUser = async (id) => {
    setNotice({ type: '', text: '' });
    try {
      const { data } = await axiosClient.patch(`/admin/users/${id}/toggle-active`);
      setUsers((prev) => prev.map((u) => (u._id === id ? data.user : u)));
      setNotice({ type: 'success', text: data.message });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.message || 'Action failed.' });
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      const { data } = await axiosClient.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setNotice({ type: 'success', text: data.message });
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.message || 'Could not delete user.' });
    }
  };

  const handleSaveDisease = async (e) => {
    e.preventDefault();
    const d = diseaseModal.data;
    const payload = {
      name: d.name,
      description: d.description,
      severity: d.severity,
      symptoms: splitLines(d.symptomsText),
      causes: splitLines(d.causesText),
      affectedAreas: splitLines(d.areasText),
    };

    try {
      if (diseaseModal.mode === 'create') {
        await axiosClient.post('/admin/diseases', payload);
      } else {
        await axiosClient.put(`/admin/diseases/${d._id}`, payload);
      }
      setDiseaseModal(null);
      setNotice({ type: 'success', text: 'Disease saved.' });
      loadAll();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.message || 'Failed to save disease.' });
    }
  };

  const handleDeleteDisease = async (id) => {
    try {
      await axiosClient.delete(`/admin/diseases/${id}`);
      setDiseases((prev) => prev.filter((d) => d._id !== id));
      setNotice({ type: 'success', text: 'Disease deleted.' });
    } catch {
      setNotice({ type: 'error', text: 'Failed to delete disease.' });
    }
  };

  const handleSaveRecommendation = async (e) => {
    e.preventDefault();
    const r = recModal.data;
    const payload = {
      diseaseName: r.diseaseName,
      precautions: splitLines(r.precautionsText),
      homeCare: splitLines(r.homeCareText),
      nextSteps: splitLines(r.nextStepsText),
      consultDoctor: Boolean(r.consultDoctor),
    };

    try {
      if (recModal.mode === 'create') {
        await axiosClient.post('/admin/recommendations', payload);
      } else {
        await axiosClient.put(`/admin/recommendations/${r._id}`, payload);
      }
      setRecModal(null);
      setNotice({ type: 'success', text: 'Recommendation saved.' });
      loadAll();
    } catch (err) {
      setNotice({ type: 'error', text: err.response?.data?.message || 'Failed to save recommendation.' });
    }
  };

  const handleDeleteRecommendation = async (id) => {
    try {
      await axiosClient.delete(`/admin/recommendations/${id}`);
      setRecommendations((prev) => prev.filter((r) => r._id !== id));
      setNotice({ type: 'success', text: 'Recommendation deleted.' });
    } catch {
      setNotice({ type: 'error', text: 'Failed to delete recommendation.' });
    }
  };

  const handleFeedbackStatus = async (item) => {
    const nextStatus = item.status === 'open' ? 'closed' : 'open';
    try {
      const { data } = await axiosClient.patch(`/admin/feedback/${item._id}`, { status: nextStatus });
      setFeedback((prev) => prev.map((f) => (f._id === item._id ? data.feedback : f)));
      setNotice({ type: 'success', text: data.message });
    } catch {
      setNotice({ type: 'error', text: 'Failed to update feedback status.' });
    }
  };

  const handleResolveReset = async (id) => {
    try {
      const { data } = await axiosClient.patch(`/admin/password-resets/${id}/resolve`, {
        temporaryPassword: tempPasswords[id] || undefined,
      });
      setResets((prev) => prev.map((r) => (r._id === id ? data.request : r)));
      setNotice({ type: 'success', text: data.message });
    } catch {
      setNotice({ type: 'error', text: 'Failed to resolve password reset.' });
    }
  };

  const filteredDiseases = diseases.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );
  const filteredRecs = recommendations.filter((r) =>
    r.diseaseName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell title="Admin Console">
      <div className="stack-lg">
        <div className="stack-xs">
          <h1 className="t-title-1">Admin Management</h1>
          <p className="t-subhead t-secondary" style={{ margin: 0 }}>
            Manage accounts, clinical knowledge base, feedback tickets, and reset requests.
          </p>
        </div>

        {notice.text && (
          <div
            role={notice.type === 'error' ? 'alert' : 'status'}
            className={`status-pill ${notice.type === 'error' ? 'status-pill--red' : 'status-pill--green'}`}
            style={{ borderRadius: '12px', padding: '10px 14px', alignSelf: 'flex-start' }}
          >
            {notice.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Overview Metrics */}
        {stats && (
          <div className="grid-3">
            <SpotlightCard>
              <div className="row-between">
                <span className="t-footnote t-secondary">Total Users</span>
                <Users size={18} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
              </div>
              <p className="t-title-1" style={{ marginTop: '6px' }}>{stats.totalUsers}</p>
            </SpotlightCard>

            <SpotlightCard>
              <div className="row-between">
                <span className="t-footnote t-secondary">Scans (K1 / K2)</span>
                <ScanLine size={18} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
              </div>
              <p className="t-title-1" style={{ marginTop: '6px' }}>{stats.totalScans}</p>
              <span className="t-caption-1 t-secondary">
                Key 1: {stats.key1Count} • Key 2: {stats.key2Count}
              </span>
            </SpotlightCard>

            <SpotlightCard>
              <div className="row-between">
                <span className="t-footnote t-secondary">Open Tickets & Resets</span>
                <MessageSquare size={18} style={{ color: 'var(--orange)' }} aria-hidden="true" />
              </div>
              <p className="t-title-1" style={{ marginTop: '6px' }}>
                {stats.openFeedback + stats.pendingResets}
              </p>
              <span className="t-caption-1 t-secondary">
                Feedback: {stats.openFeedback} • Resets: {stats.pendingResets}
              </span>
            </SpotlightCard>
          </div>
        )}

        {/* Apple Segmented Tabs */}
        <div className="segmented" role="group" aria-label="Admin sections">
          {[
            { id: 'users', label: `Users (${users.length})` },
            { id: 'diseases', label: `Diseases (${diseases.length})` },
            { id: 'recommendations', label: `Advice (${recommendations.length})` },
            { id: 'feedback', label: `Feedback (${feedback.length})` },
            { id: 'resets', label: `Resets (${resets.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="list">
            {users.map((u) => (
              <div key={u._id} className="list-row" style={{ flexWrap: 'wrap' }}>
                <div className="stack-xs">
                  <span className="t-headline">
                    {u.name} {u.role === 'admin' ? '(Admin)' : ''}
                  </span>
                  <span className="t-footnote t-secondary">
                    {u.email} • {u.whatsapp} • {u.location}
                  </span>
                </div>

                <div className="row-wrap">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={u.active}
                    aria-label={`Toggle active status for ${u.name}`}
                    className="switch"
                    onClick={() => handleToggleUser(u._id)}
                  />
                  <button
                    type="button"
                    aria-label={`Delete user ${u.name}`}
                    onClick={() => handleDeleteUser(u._id)}
                    className="btn btn--plain"
                    style={{ color: 'var(--red)' }}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Diseases Tab */}
        {tab === 'diseases' && (
          <div className="stack-md">
            <div className="row-between">
              <input
                type="search"
                className="field"
                style={{ maxWidth: '340px' }}
                placeholder="Search diseases…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                type="button"
                className="btn btn--prominent"
                onClick={() =>
                  setDiseaseModal({
                    mode: 'create',
                    data: {
                      name: '',
                      description: '',
                      severity: 'varies',
                      symptomsText: '',
                      causesText: '',
                      areasText: '',
                    },
                  })
                }
              >
                <Plus size={18} aria-hidden="true" />
                <span>Add Disease</span>
              </button>
            </div>

            <div className="list">
              {filteredDiseases.map((d) => (
                <div key={d._id} className="list-row">
                  <div className="stack-xs">
                    <span className="t-headline">{d.name}</span>
                    <span className="t-footnote t-secondary">
                      Severity: {d.severity} • {d.symptoms?.length || 0} symptoms
                    </span>
                  </div>
                  <div className="row-wrap">
                    <button
                      type="button"
                      aria-label={`Edit ${d.name}`}
                      className="btn btn--plain"
                      onClick={() =>
                        setDiseaseModal({
                          mode: 'edit',
                          data: {
                            ...d,
                            symptomsText: joinLines(d.symptoms),
                            causesText: joinLines(d.causes),
                            areasText: joinLines(d.affectedAreas),
                          },
                        })
                      }
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${d.name}`}
                      className="btn btn--plain"
                      style={{ color: 'var(--red)' }}
                      onClick={() => handleDeleteDisease(d._id)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations Tab */}
        {tab === 'recommendations' && (
          <div className="stack-md">
            <div className="row-between">
              <input
                type="search"
                className="field"
                style={{ maxWidth: '340px' }}
                placeholder="Search recommendations…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                type="button"
                className="btn btn--prominent"
                onClick={() =>
                  setRecModal({
                    mode: 'create',
                    data: {
                      diseaseName: '',
                      precautionsText: '',
                      homeCareText: '',
                      nextStepsText: '',
                      consultDoctor: true,
                    },
                  })
                }
              >
                <Plus size={18} aria-hidden="true" />
                <span>Add Advice</span>
              </button>
            </div>

            <div className="list">
              {filteredRecs.map((r) => (
                <div key={r._id} className="list-row">
                  <div className="stack-xs">
                    <span className="t-headline">{r.diseaseName}</span>
                    <span className="t-footnote t-secondary">
                      Consult Doctor: {r.consultDoctor ? 'Yes' : 'No'} • {r.precautions?.length || 0} precautions
                    </span>
                  </div>
                  <div className="row-wrap">
                    <button
                      type="button"
                      aria-label={`Edit advice for ${r.diseaseName}`}
                      className="btn btn--plain"
                      onClick={() =>
                        setRecModal({
                          mode: 'edit',
                          data: {
                            ...r,
                            precautionsText: joinLines(r.precautions),
                            homeCareText: joinLines(r.homeCare),
                            nextStepsText: joinLines(r.nextSteps),
                          },
                        })
                      }
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete advice for ${r.diseaseName}`}
                      className="btn btn--plain"
                      style={{ color: 'var(--red)' }}
                      onClick={() => handleDeleteRecommendation(r._id)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Feedback Tab */}
        {tab === 'feedback' && (
          <div className="list">
            {feedback.map((item) => (
              <div key={item._id} className="list-row" style={{ flexWrap: 'wrap' }}>
                <div className="stack-xs" style={{ flex: 1 }}>
                  <span className="t-headline" style={{ textTransform: 'capitalize' }}>
                    {item.type} • {item.rating}/5 — {item.userId?.name || 'User'}
                  </span>
                  <p className="t-subhead t-secondary" style={{ margin: 0 }}>{item.message}</p>
                  <span className="t-caption-1 t-secondary">{item.userId?.email}</span>
                </div>

                <button
                  type="button"
                  className="btn btn--tinted"
                  onClick={() => handleFeedbackStatus(item)}
                >
                  {item.status === 'open' ? 'Close Ticket' : 'Reopen'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Password Resets Tab */}
        {tab === 'resets' && (
          <div className="list">
            {resets.map((r) => (
              <div key={r._id} className="list-row" style={{ flexWrap: 'wrap' }}>
                <div className="stack-xs" style={{ flex: 1 }}>
                  <div className="row-wrap" style={{ gap: '8px' }}>
                    <KeyRound size={16} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                    <span className="t-headline">{r.name}</span>
                  </div>
                  <span className="t-footnote t-secondary">
                    {r.email} • {new Date(r.createdAt).toLocaleString()}
                  </span>
                </div>

                {r.status === 'resolved' ? (
                  <span className="status-pill status-pill--green">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    Resolved
                  </span>
                ) : (
                  <div className="row-wrap">
                    <input
                      type="text"
                      className="field"
                      style={{ width: '180px' }}
                      placeholder="Optional temp password"
                      value={tempPasswords[r._id] || ''}
                      onChange={(e) =>
                        setTempPasswords((prev) => ({ ...prev, [r._id]: e.target.value }))
                      }
                    />
                    <button
                      type="button"
                      className="btn btn--prominent"
                      onClick={() => handleResolveReset(r._id)}
                    >
                      Mark Resolved
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Disease Sheet Modal */}
      {diseaseModal && (
        <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="Disease Editor">
          <div className="sheet stack-md">
            <div className="sheet-grabber" />
            <div className="row-between">
              <h2 className="t-title-3">
                {diseaseModal.mode === 'create' ? 'Add Disease' : 'Edit Disease'}
              </h2>
              <button type="button" className="btn btn--plain" aria-label="Close" onClick={() => setDiseaseModal(null)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveDisease} className="stack-sm">
              <div>
                <label className="field-label">Disease Name</label>
                <input
                  required
                  className="field"
                  value={diseaseModal.data.name}
                  onChange={(e) =>
                    setDiseaseModal((m) => ({ ...m, data: { ...m.data, name: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className="field-label">Severity</label>
                <select
                  className="field"
                  value={diseaseModal.data.severity}
                  onChange={(e) =>
                    setDiseaseModal((m) => ({ ...m, data: { ...m.data, severity: e.target.value } }))
                  }
                >
                  <option value="mild">mild</option>
                  <option value="moderate">moderate</option>
                  <option value="severe">severe</option>
                  <option value="varies">varies</option>
                </select>
              </div>
              <div>
                <label className="field-label">Description</label>
                <textarea
                  rows={3}
                  className="field"
                  style={{ minHeight: '84px', paddingTop: '10px' }}
                  value={diseaseModal.data.description}
                  onChange={(e) =>
                    setDiseaseModal((m) => ({ ...m, data: { ...m.data, description: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className="field-label">Symptoms (one per line)</label>
                <textarea
                  rows={3}
                  className="field"
                  style={{ minHeight: '84px', paddingTop: '10px' }}
                  value={diseaseModal.data.symptomsText}
                  onChange={(e) =>
                    setDiseaseModal((m) => ({ ...m, data: { ...m.data, symptomsText: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className="field-label">Causes (one per line)</label>
                <textarea
                  rows={2}
                  className="field"
                  style={{ minHeight: '72px', paddingTop: '10px' }}
                  value={diseaseModal.data.causesText}
                  onChange={(e) =>
                    setDiseaseModal((m) => ({ ...m, data: { ...m.data, causesText: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className="field-label">Affected Areas (one per line)</label>
                <textarea
                  rows={2}
                  className="field"
                  style={{ minHeight: '72px', paddingTop: '10px' }}
                  value={diseaseModal.data.areasText}
                  onChange={(e) =>
                    setDiseaseModal((m) => ({ ...m, data: { ...m.data, areasText: e.target.value } }))
                  }
                />
              </div>
              <button type="submit" className="btn btn--prominent btn--block">
                Save Disease
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Recommendation Sheet Modal */}
      {recModal && (
        <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="Recommendation Editor">
          <div className="sheet stack-md">
            <div className="sheet-grabber" />
            <div className="row-between">
              <h2 className="t-title-3">
                {recModal.mode === 'create' ? 'Add Recommendation' : 'Edit Recommendation'}
              </h2>
              <button type="button" className="btn btn--plain" aria-label="Close" onClick={() => setRecModal(null)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveRecommendation} className="stack-sm">
              <div>
                <label className="field-label">Disease Name</label>
                <input
                  required
                  className="field"
                  value={recModal.data.diseaseName}
                  onChange={(e) =>
                    setRecModal((m) => ({
                      ...m,
                      data: { ...m.data, diseaseName: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className="field-label">Precautions (one per line)</label>
                <textarea
                  rows={3}
                  className="field"
                  style={{ minHeight: '84px', paddingTop: '10px' }}
                  value={recModal.data.precautionsText}
                  onChange={(e) =>
                    setRecModal((m) => ({
                      ...m,
                      data: { ...m.data, precautionsText: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className="field-label">Home Care (one per line)</label>
                <textarea
                  rows={3}
                  className="field"
                  style={{ minHeight: '84px', paddingTop: '10px' }}
                  value={recModal.data.homeCareText}
                  onChange={(e) =>
                    setRecModal((m) => ({
                      ...m,
                      data: { ...m.data, homeCareText: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className="field-label">Next Steps (one per line)</label>
                <textarea
                  rows={3}
                  className="field"
                  style={{ minHeight: '84px', paddingTop: '10px' }}
                  value={recModal.data.nextStepsText}
                  onChange={(e) =>
                    setRecModal((m) => ({
                      ...m,
                      data: { ...m.data, nextStepsText: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="row-between" style={{ padding: '6px 0' }}>
                <span className="t-callout">Recommend Consulting a Doctor</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={recModal.data.consultDoctor}
                  aria-label="Recommend Consulting a Doctor"
                  className="switch"
                  onClick={() =>
                    setRecModal((m) => ({
                      ...m,
                      data: { ...m.data, consultDoctor: !m.data.consultDoctor },
                    }))
                  }
                />
              </div>
              <button type="submit" className="btn btn--prominent btn--block">
                Save Recommendation
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
