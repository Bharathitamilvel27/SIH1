import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const EditInternship = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skills: '',
    company: ''
  });

  useEffect(() => {
    const fetchInternship = async () => {
      try {
        const res = await axios.get(`/internships/${id}`);
        const data = res.data;
        setFormData({
          title: data.title || '',
          description: data.description || '',
          company: data.company || '',
          skills: Array.isArray(data.skills) ? data.skills.join(', ') : (data.skills || '')
        });
      } catch (e) {
        setMessage('Failed to load internship');
      } finally {
        setLoading(false);
      }
    };
    fetchInternship();
  }, [id]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await axios.put(`/internships/${id}`, formData);
      setMessage('Internship updated successfully');
      setTimeout(() => navigate('/industry/dashboard'), 800);
    } catch (e) {
      setMessage('Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this internship? This will also remove its applications.')) return;
    try {
      await axios.delete(`/internships/${id}`);
      navigate('/industry/dashboard');
    } catch (e) {
      setMessage('Delete failed');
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
        <h1 className="text-3xl font-bold text-gray-900">Edit Internship</h1>
        <p className="mt-2 text-gray-600">Update details or remove this posting</p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="label" htmlFor="title">Title</label>
            <input className="input-field" id="title" name="title" value={formData.title} onChange={handleChange} required />
          </div>
          <div>
            <label className="label" htmlFor="company">Company</label>
            <input className="input-field" id="company" name="company" value={formData.company} onChange={handleChange} required />
          </div>
          <div>
            <label className="label" htmlFor="description">Description</label>
            <textarea className="input-field" id="description" name="description" rows={6} value={formData.description} onChange={handleChange} required />
          </div>
          <div>
            <label className="label" htmlFor="skills">Skills (comma separated)</label>
            <input className="input-field" id="skills" name="skills" value={formData.skills} onChange={handleChange} />
          </div>

          {message && <div className="text-sm text-gray-600">{message}</div>}

          <div className="flex justify-between">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
            <div className="flex space-x-2">
              <button type="button" className="btn-secondary" onClick={handleDelete}>Delete</button>
              <button type="submit" className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditInternship;
