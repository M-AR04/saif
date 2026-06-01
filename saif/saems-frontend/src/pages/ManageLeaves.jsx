import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import Layout from '../components/Layout';
import translations from '../translations';
import './ManageLeaves.css';

const ManageLeaves = () => {
  const { lang } = useAuth();
  const t = translations[lang];

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const fetchPendingLeaves = async () => {
    try {
      setLoading(true);
      const res = await API.get('/leave/pending');
      setLeaves(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingLeaves();
  }, []);

  const handleAction = async (requestId, status) => {
    try {
      await API.put(`/leave/${requestId}/status`, { status });
      setMessage(lang === 'ar' ? 'تم تحديث حالة طلب الإجازة بنجاح!' : `Leave request ${status}`);
      setMessageType('success');
      fetchPendingLeaves();
    } catch (err) {
      console.error(err);
      setMessage(lang === 'ar' ? 'فشل تحديث حالة الإجازة.' : 'Failed to update leave status.');
      setMessageType('error');
    }
  };

  const getTypeText = (type) => {
    if (lang === 'ar') {
      if (type === 'Annual') return 'إجازة سنوية';
      if (type === 'Sick') return 'إجازة مرضية';
      if (type === 'Unpaid') return 'إجازة بلا راتب';
    }
    return type;
  };

  return (
    <Layout>
      <div className="manage-leaves-container">
        <h1 className="page-title">{t.pendingLeaveRequests}</h1>

        {message && (
          <div className={`message-box message-${messageType}`}>
            {message}
          </div>
        )}

        <div className="manage-leaves-card card">
          {loading ? (
            <div className="loading">{t.loading}</div>
          ) : leaves.length === 0 ? (
            <p className="no-records">{t.noPendingLeaves}</p>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>{t.employeeCol}</th>
                    <th>{t.type}</th>
                    <th>{t.startDate}</th>
                    <th>{t.endDate}</th>
                    <th>{t.reason}</th>
                    <th>{t.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave) => (
                    <tr key={leave.request_id}>
                      <td className="emp-name">{leave.first_name} {leave.last_name}</td>
                      <td>{getTypeText(leave.leave_type)}</td>
                      <td>{new Date(leave.start_date).toLocaleDateString()}</td>
                      <td>{new Date(leave.end_date).toLocaleDateString()}</td>
                      <td className="reason-cell">{leave.reason}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            onClick={() => handleAction(leave.request_id, 'Approved')} 
                            className="btn btn-success sm-btn"
                          >
                            {t.approve}
                          </button>
                          <button 
                            onClick={() => handleAction(leave.request_id, 'Rejected')} 
                            className="btn btn-danger sm-btn"
                          >
                            {t.reject}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ManageLeaves;
