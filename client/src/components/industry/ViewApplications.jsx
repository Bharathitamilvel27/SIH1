import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const ViewApplications = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await axios.get(`/applications/by-internship/${id}`);
        setApplications(res.data);
      } catch (e) {
        setError('Failed to load applicants');
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-800 bg-red-100 p-4 rounded-md">{error}</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Applicants</h1>
        <p className="mt-2 text-gray-600">Applicants for this internship</p>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No applicants yet</h3>
          <p className="text-gray-500">No one has applied for this internship yet.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {applications.map((app) => (
            <div key={app._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{app.studentId?.name}</h3>
                  <p className="text-gray-700 mb-2">{app.studentId?.email}</p>
                  {app.studentId?.profile && (
                    <div className="space-y-1 text-sm text-gray-700">
                      {app.studentId.profile.location && <div>Location: {app.studentId.profile.location}</div>}
                      {app.studentId.profile.gender && <div>Gender: {app.studentId.profile.gender}</div>}
                      {app.studentId.profile.phone && <div>Phone: {app.studentId.profile.phone}</div>}
                      {app.studentId.profile.skills?.length > 0 && (
                        <div>Skills: {app.studentId.profile.skills.join(', ')}</div>
                      )}
                    </div>
                  )}
                </div>
                <div className="ml-6 flex-shrink-0 text-right">
                  <p className="text-sm text-gray-500 mb-2">
                    Applied on {new Date(app.appliedAt).toLocaleDateString()}
                  </p>
                  {(app.resumeUrl || app.studentId?.profile?.resumeUrl) && (
                    <a
                      className="btn-primary text-sm"
                      href={app.resumeUrl || app.studentId.profile.resumeUrl}
                      target="_blank" rel="noreferrer"
                    >
                      View Resume
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8">
        <Link className="btn-secondary" to="/industry/dashboard">← Back</Link>
      </div>
    </div>
  );
};

export default ViewApplications;
