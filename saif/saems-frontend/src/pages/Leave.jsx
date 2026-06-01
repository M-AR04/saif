import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import Layout from '../components/Layout';
import translations from '../translations';
import './Leave.css';

const Leave = () => {
  const { lang } = useAuth();
  const t = translations[lang];

  // Leave form inputs state
  const [leaveType, setLeaveType] = useState('Annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  
  // Status and past history lists state
  const [pastLeaves, setPastLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const fetchMyLeaves = async () => {
    try {
      setLoading(true);
      const res = await API.get('/leave/my-leaves');
      setPastLeaves(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!startDate || !endDate || !reason) {
      setMessage(lang === 'ar' ? 'يرجى ملء جميع الحقول.' : 'Please fill in all fields.');
      setMessageType('error');
      return;
    }

    try {
      const res = await API.post('/leave/apply', {
        leaveType,
        startDate,
        endDate,
        reason
      });

      setMessage(lang === 'ar' ? 'تم تقديم طلب الإجازة بنجاح!' : res.data.message);
      setMessageType('success');

      // Clear form inputs
      setLeaveType('Annual');
      setStartDate('');
      setEndDate('');
      setReason('');

      // Refresh list
      fetchMyLeaves();
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || (lang === 'ar' ? 'حدث خطأ أثناء تقديم طلب الإجازة.' : 'Error submitting leave request.'));
      setMessageType('error');
    }
  };

  // Helper to translate status labels in table
  const getStatusText = (status) => {
    if (lang === 'ar') {
      if (status === 'Pending') return 'معلق';
      if (status === 'Approved') return 'مقبول';
      if (status === 'Rejected') return 'مرفوض';
    }
    return status;
  };

  const getTypeText = (type) => {
    if (lang === 'ar') {
      if (type === 'Annual') return 'إجازة سنوية';
      if (type === 'Sick') return 'إجازة مرضية';
      if (type === 'Unpaid') return 'إجازة بلا راتب';
    }
    return type + ' Leave';
  };

  return (
    <Layout>
      <div className="leave-container">
        <h1 className="page-title">{t.leaveManagement}</h1>

        {message && (
          <div className={`message-box message-${messageType}`}>
            {message}
          </div>
        )}

        <div className="leave-grid">
          {/* Submission Form Card */}
          <div className="form-card card">
            <h2>{t.requestNewLeave}</h2>
            <form onSubmit={handleSubmit} className="leave-form">
              <div className="form-group">
                <label>{t.leaveType}</label>
                <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)}>
                  <option value="Annual">{t.annualLeave}</option>
                  <option value="Sick">{t.sickLeave}</option>
                  <option value="Unpaid">{t.unpaidLeave}</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>{t.startDate}</label>
                  <input 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label>{t.endDate}</label>
                  <input 
                    type="date" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)} 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>{t.reason}</label>
                <textarea 
                  rows="4" 
                  value={reason} 
                  placeholder={t.explainReason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary submit-btn">
                {t.submitRequest}
              </button>
            </form>
          </div>

          {/* History List Card */}
          <div className="history-card card">
            <h2>{t.myLeaveHistory}</h2>
            {loading ? (
              <div>{t.loading}</div>
            ) : pastLeaves.length === 0 ? (
              <p className="no-records">{t.noLeaves}</p>
            ) : (
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>{t.type}</th>
                      <th>{t.startDate}</th>
                      <th>{t.endDate}</th>
                      <th>{t.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pastLeaves.map((leave) => (
                      <tr key={leave.request_id}>
                        <td>{getTypeText(leave.leave_type)}</td>
                        <td>{new Date(leave.start_date).toLocaleDateString()}</td>
                        <td>{new Date(leave.end_date).toLocaleDateString()}</td>
                        <td>
                          <span className={`status-${leave.status.toLowerCase()}`}>
                            {getStatusText(leave.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Leave;
