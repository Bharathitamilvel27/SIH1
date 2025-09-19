import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Opportunities = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const response = await axios.get('/internships');
      setInternships(response.data);
    } catch (error) {
      console.error('Error fetching internships:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (internshipId) => {
    setApplying(internshipId);
    try {
      await axios.post('/applications', { internshipId });
      alert('Application submitted successfully!');
      // Refresh the list to show updated status
      fetchInternships();
    } catch (error) {
      if (error.response?.status === 400) {
        alert('You have already applied for this internship');
      } else {
        alert('Error applying for internship. Please try again.');
      }
    } finally {
      setApplying(null);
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
        <h1 className="text-3xl font-bold text-gray-900">Internship Opportunities</h1>
        <p className="mt-2 text-gray-600">Discover and apply for exciting internship opportunities</p>
      </div>

      {internships.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No opportunities available</h3>
          <p className="text-gray-500">There are no internship opportunities posted yet.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {internships.map((internship) => (
            <div key={internship._id} className="card hover:shadow-lg transition-shadow duration-200">
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {internship.title}
                </h3>
                <p className="text-primary-600 font-medium mb-2">
                  {internship.company}
                </p>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {internship.description}
                </p>
              </div>

              {internship.skills && internship.skills.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Required Skills:</h4>
                  <div className="flex flex-wrap gap-1">
                    {internship.skills.slice(0, 3).map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800"
                      >
                        {skill}
                      </span>
                    ))}
                    {internship.skills.length > 3 && (
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                        +{internship.skills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600 space-y-1">
                  <div>Posted {new Date(internship.createdAt).toLocaleDateString()}</div>
                  {internship.location && <div>Location: <strong>{internship.location}</strong></div>}
                  {internship.stipend && <div>Stipend: <strong>{internship.stipend}</strong></div>}
                </div>
                <Link
                  to={`/student/apply/${internship._id}`}
                  className="btn-primary text-sm"
                >
                  Apply Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Opportunities;
