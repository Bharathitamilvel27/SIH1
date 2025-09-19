import { useEffect, useState } from 'react';
import axios from 'axios';

const StudentProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    gender: '',
    phone: '',
    location: '',
    skills: '',
    resumeUrl: '',
  });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get('/users/profile');
        const u = res.data.user;
        setFormData({
          gender: u?.profile?.gender || '',
          phone: u?.profile?.phone || '',
          location: u?.profile?.location || '',
          skills: Array.isArray(u?.profile?.skills) ? u.profile.skills.join(', ') : (u?.profile?.skills || ''),
          resumeUrl: u?.profile?.resumeUrl || '',
        });
      } catch (e) {
        setMessage('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await axios.put('/users/profile', formData);
      setMessage('Profile updated');
    } catch (e) {
      setMessage('Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const res = await axios.post('/uploads/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const url = res.data.absoluteUrl || res.data.url;
      setFormData(prev => ({ ...prev, resumeUrl: url }));
      setMessage('Resume uploaded');
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      // reset file input value
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        <p className="mt-2 text-gray-600">Manage your basic details and resume</p>
      </div>

      <div className="max-w-2xl">
        <form className="space-y-6" onSubmit={handleSave}>
          <div>
            <label className="label" htmlFor="gender">Gender</label>
            <select id="gender" name="gender" className="input-field" value={formData.gender} onChange={handleChange}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input id="phone" name="phone" className="input-field" value={formData.phone} onChange={handleChange} placeholder="e.g., +91 98765 43210" />
          </div>
          <div>
            <label className="label" htmlFor="location">Location</label>
            <input id="location" name="location" className="input-field" value={formData.location} onChange={handleChange} placeholder="City, State" />
          </div>
          <div>
            <label className="label" htmlFor="skills">Skills (comma separated)</label>
            <input id="skills" name="skills" className="input-field" value={formData.skills} onChange={handleChange} placeholder="React, Node.js, MongoDB" />
          </div>
          <div>
            <label className="label" htmlFor="resumeUrl">Resume URL</label>
            <input id="resumeUrl" name="resumeUrl" className="input-field" value={formData.resumeUrl} onChange={handleChange} placeholder="https://drive.google.com/..." />
            <div className="mt-2">
              <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} />
              {uploading && <span className="text-sm text-gray-600 ml-3">Uploading...</span>}
              {uploadError && <div className="text-sm text-red-800 mt-2">{uploadError}</div>}
              {formData.resumeUrl && (
                <div className="text-sm mt-2">Current resume: <a className="link" href={formData.resumeUrl} target="_blank" rel="noreferrer">Open</a></div>
              )}
            </div>
          </div>

          {message && <div className="text-sm text-gray-600">{message}</div>}

          <div className="flex justify-end">
            <button type="submit" className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed" disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentProfile;
