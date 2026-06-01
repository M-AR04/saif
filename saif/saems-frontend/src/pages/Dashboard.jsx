import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import Layout from '../components/Layout';
import translations from '../translations';
import './Dashboard.css';

const Dashboard = () => {
  const { user, lang } = useAuth();
  const navigate = useNavigate();
  const t = translations[lang];
  
  // Dashboard statistics state
  const [stats, setStats] = useState({
    presentDays: 0,
    lateDays: 0,
    pendingLeaves: 0,
    workingHours: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const historyRes = await API.get('/attendance/history');
        const history = historyRes.data;

        const leavesRes = await API.get('/leave/my-leaves');
        const leaves = leavesRes.data;

        const present = history.filter(r => r.status === 'Present').length;
        const late = history.filter(r => r.status === 'Late').length;
        const pending = leaves.filter(r => r.status === 'Pending').length;

        let totalHours = 0;
        history.forEach(record => {
          if (record.check_in_time && record.check_out_time) {
            const checkIn = new Date(record.check_in_time);
            const checkOut = new Date(record.check_out_time);
            const diffMs = checkOut - checkIn;
            totalHours += diffMs / (1000 * 60 * 60);
          }
        });

        setStats({
          presentDays: present,
          lateDays: late,
          pendingLeaves: pending,
          workingHours: totalHours.toFixed(1)
        });

        setLoading(false);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setError('Failed to load dashboard statistics.');
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <Layout>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1 className="page-title">{t.welcome}, {user?.name || 'Employee'}!</h1>
          <p className="dashboard-subtitle">{t.summary}</p>
        </div>

        {error && <div className="message-error">{error}</div>}

        {loading ? (
          <div className="loading">{t.loading}</div>
        ) : (
          <>
            {/* Statistics Grid */}
            <div className="stats-grid">
              <div className="stat-card present">
                <div className="stat-icon">✅</div>
                <div className="stat-info">
                  <h3>{t.presentDays}</h3>
                  <p className="stat-number">{stats.presentDays}</p>
                </div>
              </div>

              <div className="stat-card late">
                <div className="stat-icon">⏰</div>
                <div className="stat-info">
                  <h3>{t.lateDays}</h3>
                  <p className="stat-number">{stats.lateDays}</p>
                </div>
              </div>

              <div className="stat-card leaves">
                <div className="stat-icon">📝</div>
                <div className="stat-info">
                  <h3>{t.pendingLeaves}</h3>
                  <p className="stat-number">{stats.pendingLeaves}</p>
                </div>
              </div>

              <div className="stat-card hours">
                <div className="stat-icon">⏳</div>
                <div className="stat-info">
                  <h3>{t.workingHours}</h3>
                  <p className="stat-number">{stats.workingHours}</p>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="actions-section card">
              <h2>{t.quickActions}</h2>
              <div className="actions-grid">
                <button onClick={() => navigate('/attendance')} className="action-btn check-in-btn">
                  {t.recordAttendanceBtn}
                </button>
                <button onClick={() => navigate('/leave')} className="action-btn leave-btn">
                  {t.submitLeaveBtn}
                </button>
                <button onClick={() => navigate('/history')} className="action-btn history-btn">
                  {t.viewHistoryBtn}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
