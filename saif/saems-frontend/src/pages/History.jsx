import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import Layout from '../components/Layout';
import translations from '../translations';
import './History.css';

const History = () => {
  const { lang } = useAuth();
  const t = translations[lang];

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const res = await API.get('/attendance/history');
        setHistory(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch attendance history.');
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const getStatusText = (status) => {
    if (lang === 'ar') {
      if (status === 'Present') return 'حاضر';
      if (status === 'Late') return 'متأخر';
      if (status === 'Absent') return 'غائب';
    }
    return status;
  };

  return (
    <Layout>
      <div className="history-container">
        <h1 className="page-title">{t.history}</h1>

        {error && <div className="message-error">{error}</div>}

        <div className="history-card card">
          {loading ? (
            <div className="loading">{t.loading}</div>
          ) : history.length === 0 ? (
            <p className="no-records">{lang === 'ar' ? 'لا توجد سجلات حضور مسجلة حتى الآن.' : 'No attendance logs registered yet.'}</p>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                    <th>{t.checkIn}</th>
                    <th>{t.checkOut}</th>
                    <th>{t.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((record, index) => (
                    <tr key={index}>
                      <td>{new Date(record.date).toLocaleDateString()}</td>
                      <td>
                        {record.check_in_time 
                          ? new Date(record.check_in_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
                          : '--:--'}
                      </td>
                      <td>
                        {record.check_out_time 
                          ? new Date(record.check_out_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
                          : (lang === 'ar' ? 'لم يسجل خروج' : 'Not clocked out')}
                      </td>
                      <td>
                        <span className={`status-${record.status.toLowerCase()}`}>
                          {getStatusText(record.status)}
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
    </Layout>
  );
};

export default History;
