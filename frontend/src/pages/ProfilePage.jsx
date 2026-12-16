import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, LogOut } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/useAuth';
import AppShell from '../components/AppShell';
import LocationField from '../components/LocationField';

export default function ProfilePage() {
  const { user, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    whatsapp: user?.whatsapp || '',
    location: user?.location || '',
  });
  const [profileStatus, setProfileStatus] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwStatus, setPwStatus] = useState({ type: '', text: '' });
  const [savingPw, setSavingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileStatus({ type: '', text: '' });
    setSavingProfile(true);
    try {
      const { data } = await axiosClient.put('/auth/profile', profileForm);
      await refreshProfile();
      setProfileStatus({ type: 'success', text: data.message || 'Profile updated.' });
    } catch (err) {
      setProfileStatus({
        type: 'error',
        text: err.response?.data?.message || 'Unable to update profile.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwStatus({ type: '', text: '' });

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwStatus({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwStatus({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }

    setSavingPw(true);
    try {
      const { data } = await axiosClient.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwStatus({ type: 'success', text: data.message });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwStatus({
        type: 'error',
        text: err.response?.data?.message || 'Unable to change password.',
      });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <AppShell title="Profile">
      <div className="stack-lg" style={{ maxWidth: '620px' }}>
        <div className="stack-xs">
          <h1 className="t-title-1">Account Settings</h1>
          <p className="t-subhead t-secondary" style={{ margin: 0 }}>
            Signed in as {user?.email} ({user?.role})
          </p>
        </div>

        <section aria-labelledby="profile-section-heading">
          <div id="profile-section-heading" className="list-section-header">
            Personal Details
          </div>
          <form onSubmit={handleSaveProfile} className="card stack-md">
            {profileStatus.text && (
              <div
                role={profileStatus.type === 'error' ? 'alert' : 'status'}
                className={`status-pill ${profileStatus.type === 'error' ? 'status-pill--red' : 'status-pill--green'}`}
                style={{ borderRadius: '12px', padding: '10px 14px' }}
              >
                {profileStatus.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                <span>{profileStatus.text}</span>
              </div>
            )}

            <div>
              <label htmlFor="prof-name" className="field-label">Full Name</label>
              <input
                id="prof-name"
                type="text"
                required
                className="field"
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>

            <div>
              <label htmlFor="prof-whatsapp" className="field-label">WhatsApp Number</label>
              <input
                id="prof-whatsapp"
                type="tel"
                required
                className="field"
                value={profileForm.whatsapp}
                onChange={(e) => setProfileForm((p) => ({ ...p, whatsapp: e.target.value }))}
              />
            </div>

            <div>
              <label htmlFor="prof-location" className="field-label">Location (used for Google Maps care recommendations)</label>
              <LocationField
                id="prof-location"
                name="location"
                value={profileForm.location}
                onChange={(e) => setProfileForm((p) => ({ ...p, location: e.target.value }))}
              />
            </div>

            <button type="submit" disabled={savingProfile} className="btn btn--prominent">
              {savingProfile ? 'Saving Changes…' : 'Save Changes'}
            </button>
          </form>
        </section>

        <section aria-labelledby="security-section-heading">
          <div id="security-section-heading" className="list-section-header">
            Security
          </div>
          <form onSubmit={handleChangePassword} className="card stack-md">
            {pwStatus.text && (
              <div
                role={pwStatus.type === 'error' ? 'alert' : 'status'}
                className={`status-pill ${pwStatus.type === 'error' ? 'status-pill--red' : 'status-pill--green'}`}
                style={{ borderRadius: '12px', padding: '10px 14px' }}
              >
                {pwStatus.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                <span>{pwStatus.text}</span>
              </div>
            )}

            <div>
              <label htmlFor="pw-current" className="field-label">Current Password</label>
              <input
                id="pw-current"
                type="password"
                required
                className="field"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
              />
            </div>

            <div>
              <label htmlFor="pw-new" className="field-label">New Password</label>
              <input
                id="pw-new"
                type="password"
                required
                minLength={6}
                className="field"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
              />
            </div>

            <div>
              <label htmlFor="pw-confirm" className="field-label">Confirm New Password</label>
              <input
                id="pw-confirm"
                type="password"
                required
                minLength={6}
                className="field"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              />
            </div>

            <button type="submit" disabled={savingPw} className="btn btn--tinted">
              {savingPw ? 'Updating Password…' : 'Update Password'}
            </button>
          </form>
        </section>

        <div className="list">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="list-row"
            style={{ color: 'var(--red)', fontWeight: 600 }}
          >
            <span>Sign Out</span>
            <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </AppShell>
  );
}
