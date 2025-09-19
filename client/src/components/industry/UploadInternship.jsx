import { useState } from 'react';
import axios from 'axios';

const UploadInternship = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    skills: '',
    company: '',
    stipend: '',
    location: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await axios.post('/internships', formData);
      setMessage('Internship uploaded successfully!');
      setFormData({
        title: '',
        description: '',
        skills: '',
        company: '',
        stipend: '',
        location: ''
      });
    } catch (error) {
      setMessage('Error uploading internship. Please try again.');
      console.error('Error uploading internship:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Upload Internship</h1>
        <p className="mt-2 text-gray-600">Post a new internship opportunity for students</p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className="label">
              Internship Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., Software Development Intern"
            />
          </div>

          <div>
            <label htmlFor="company" className="label">
              Company Name *
            </label>
            <input
              type="text"
              id="company"
              name="company"
              required
              value={formData.company}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., Tech Corp Inc."
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="location" className="label">Location</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Remote / Bengaluru"
              />
            </div>
            <div>
              <label htmlFor="stipend" className="label">Stipend</label>
              <input
                type="text"
                id="stipend"
                name="stipend"
                value={formData.stipend}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., ₹15,000 / month"
              />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="label">
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={6}
              value={formData.description}
              onChange={handleChange}
              className="input-field"
              placeholder="Describe the internship role, responsibilities, and what students will learn..."
            />
          </div>

          <div>
            <label htmlFor="skills" className="label">
              Required Skills
            </label>
            <input
              type="text"
              id="skills"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., React, Node.js, Python, Machine Learning (comma-separated)"
            />
            <p className="mt-1 text-sm text-gray-500">
              Separate multiple skills with commas
            </p>
          </div>

          {message && (
            <div className={`p-4 rounded-md ${
              message.includes('success') 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {message}
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setFormData({
                title: '',
                description: '',
                skills: '',
                company: ''
              })}
              className="btn-secondary"
            >
              Clear Form
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Uploading...' : 'Upload Internship'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadInternship;
