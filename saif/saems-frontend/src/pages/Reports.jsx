import { useEffect, useState } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import Layout from '../components/Layout';
import translations from '../translations';
import './Reports.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Reports = () => {
  const { lang } = useAuth();
  const t = translations[lang];

  const [reportsData, setReportsData] = useState([]);
  const [stats, setStats] = useState({ present: 0, late: 0, absent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await API.get('/admin/reports');
        const data = res.data;
        setReportsData(data);

        let presentCount = 0;
        let lateCount = 0;
        let absentCount = 0;

        data.forEach(record => {
          if (record.status === 'Present') presentCount++;
          else if (record.status === 'Late') lateCount++;
          else absentCount++;
        });

        setStats({
          present: presentCount,
          late: lateCount,
          absent: absentCount
        });

        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch reports.');
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const doughnutData = {
    labels: lang === 'ar' ? ['حاضر', 'متأخر', 'غائب'] : ['Present', 'Late', 'Absent'],
    datasets: [
      {
        data: [stats.present, stats.late, stats.absent],
        backgroundColor: ['#48bb78', '#ed8936', '#f56565'],
        borderWidth: 1,
      },
    ],
  };

  const barData = {
    labels: lang === 'ar' 
      ? ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'] 
      : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    datasets: [
      {
        label: lang === 'ar' ? 'حضور الموظفين اليومي' : 'Employee Turnout',
        data: [12, 19, 15, 18, 14],
        backgroundColor: '#00c2ee',
      },
    ],
  };

  const getStatusText = (status) => {
    if (lang === 'ar') {
      if (status === 'Present') return 'حاضر';
      if (status === 'Late') return 'متأخر';
      if (status === 'Absent') return 'غائب';
    }
    return status;
  };

  const translateDept = (dept) => {
    if (!dept) return lang === 'ar' ? 'غير محدد' : 'Not assigned';
    if (lang === 'ar') {
      if (dept === 'Information Technology') return 'تكنولوجيا المعلومات';
      if (dept === 'Human Resources') return 'الموارد البشرية';
      if (dept === 'Sales') return 'المبيعات';
    }
    return dept;
  };

  return (
    <Layout>
      <div className="reports-container">
        <h1 className="page-title">{t.attendanceReports}</h1>

        {error && <div className="message-error">{error}</div>}

        {loading ? (
          <div className="loading">{t.loading}</div>
        ) : (
          <>
            <div className="charts-grid">
              <div className="chart-card card">
                <h3>{t.attendanceRatio}</h3>
                <div className="chart-wrapper">
                  <Doughnut data={doughnutData} />
                </div>
              </div>

              <div className="chart-card card">
                <h3>{t.weeklyTurnout}</h3>
                <div className="chart-wrapper">
                  <Bar data={barData} />
                </div>
              </div>
            </div>

            <div className="table-card card">
              <h3>{t.detailedLogs}</h3>
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                      <th>{t.employeeCol}</th>
                      <th>{t.department}</th>
                      <th>{t.checkIn}</th>
                      <th>{t.checkOut}</th>
                      <th>{t.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportsData.map((record, index) => (
                      <tr key={index}>
                        <td>{new Date(record.date).toLocaleDateString()}</td>
                        <td className="emp-name">{record.first_name} {record.last_name}</td>
                        <td>{translateDept(record.department_name)}</td>
                        <td>{record.check_in_time ? new Date(record.check_in_time).toLocaleTimeString() : '--'}</td>
                        <td>{record.check_out_time ? new Date(record.check_out_time).toLocaleTimeString() : '--'}</td>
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
            </div>
          </>
        )}
      </div>
    </Layout>
  );
};

export default Reports;
