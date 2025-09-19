import { useState, useEffect } from 'react';
import axios from 'axios';

const MyInternships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const response = await axios.get('/internships/my');
      setInternships(response.data);
    } catch (error) {
      console.error('Error fetching internships:', error);
    } finally {
      setLoading(false);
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
        <h1 className="text-3xl font-bold text-gray-900">My Internships</h1>
        <p className="mt-2 text-gray-600">Manage your posted internship opportunities</p>
      </div>

      {internships.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No internships posted yet</h3>
          <p className="text-gray-500 mb-6">You haven't posted any internship opportunities yet.</p>
          <a
            href="/industry/upload"
            className="btn-primary"
          >
            Upload Internship
          </a>
        </div>
      ) : (
        <div className="grid gap-6">
          {internships.map((internship) => (
            <div key={internship._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {internship.title}
                  </h3>
                  <p className="text-primary-600 font-medium mb-3">
                    {internship.company}
                  </p>
                  <p className="text-gray-700 mb-4">
                    {internship.description}
                  </p>
                  {internship.skills && internship.skills.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Required Skills:</h4>
                      <div className="flex flex-wrap gap-2">
                        {internship.skills.map((skill, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="ml-6 flex-shrink-0 text-right">
                  <p className="text-sm text-gray-500 mb-2">
                    Posted {new Date(internship.createdAt).toLocaleDateString()}
                  </p>
                  <div className="flex space-x-2">
                    <a href={`/industry/edit/${internship._id}`} className="btn-secondary text-sm">Edit</a>
                    <a href={`/industry/applications/${internship._id}`} className="btn-primary text-sm">View Applications</a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyInternships;
