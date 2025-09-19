import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const ApplyForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [internship, setInternship] = useState(null);
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    resumeUrl: '',
    useProfileResume: true,
  });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [iRes, pRes] = await Promise.all([
          axios.get(`/internships/${id}`),
          axios.get('/users/profile'),
        ]);
        setInternship(iRes.data);
        setProfile(pRes.data.user);
        const p = pRes.data.user;
        setFormData(prev => ({
          ...prev,
          name: p?.name || '',
          email: p?.email || '',
          phone: p?.profile?.phone || '',
          location: p?.profile?.location || '',
          resumeUrl: p?.profile?.resumeUrl || '',
          useProfileResume: !!p?.profile?.resumeUrl,
        }));
      } catch (e) {
        setMessage('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      const chosenResume = formData.useProfileResume ? (profile?.profile?.resumeUrl || '') : formData.resumeUrl;
      await axios.post('/applications', { internshipId: id, resumeUrl: chosenResume });
      setMessage('Application submitted');
      setTimeout(() => navigate('/student/dashboard'), 800);
    } catch (err) {
      const msg = err.response?.data?.message || 'Application failed';
      setMessage(msg);
    } finally {
      setSubmitting(false);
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
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data?.absoluteUrl || res.data?.url;
      setFormData(prev => ({ ...prev, resumeUrl: url, useProfileResume: false }));
      setMessage('Resume uploaded');
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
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

  if (!internship) {
    return <div className="text-red-800 bg-red-100 p-4 rounded-md">Internship not found</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Apply for {internship.title}</h1>
        <p className="mt-2 text-gray-600">{internship.company} {internship.location ? `• ${internship.location}` : ''}</p>
      </div>

      <div className="max-w-2xl">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="label" htmlFor="name">Full Name</label>
              <input className="input-field" id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input className="input-field" id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="label" htmlFor="phone">Phone</label>
              <input className="input-field" id="phone" name="phone" value={formData.phone} onChange={handleChange} />
            </div>
            <div>
              <label className="label" htmlFor="location">Location</label>
              <input className="input-field" id="location" name="location" value={formData.location} onChange={handleChange} />
            </div>
          </div>

          <div className="card">
            <div className="mb-4 text-gray-900 font-semibold">Resume</div>
            <div className="space-y-6">
              <label className="flex items-center">
                <input type="checkbox" name="useProfileResume" checked={formData.useProfileResume} onChange={handleChange} />
                <span className="ml-3 text-sm text-gray-700">Use resume from my profile</span>
              </label>
              {formData.useProfileResume && profile?.profile?.resumeUrl && (
                <div className="text-sm">
                  Current resume: <a className="link" href={profile.profile.resumeUrl} target="_blank" rel="noreferrer">Open</a>
                </div>
              )}
              <div>
                <label className="label" htmlFor="resumeFile">Upload Resume (PDF/DOC/DOCX)</label>
                <input type="file" id="resumeFile" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} />
                {uploading && <span className="text-sm text-gray-600 ml-3">Uploading...</span>}
                {uploadError && <div className="text-sm text-red-800 mt-2">{uploadError}</div>}
                {!formData.useProfileResume && formData.resumeUrl && (
                  <div className="text-sm mt-2">Selected resume: <a className="link" href={formData.resumeUrl} target="_blank" rel="noreferrer">Open</a></div>
                )}
              </div>
            </div>
          </div>

          {message && (
            <div className={`p-4 rounded-md ${message.includes('submitted') ? 'bg-green-100 text-green-800 border border-green-100' : 'bg-red-100 text-red-800 border border-red-100'}`}>
              {message}
            </div>
          )}

          <div className="flex justify-between">
            <Link className="btn-secondary" to="/student/opportunities">Cancel</Link>
            <button type="submit" className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Application'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyForm;
