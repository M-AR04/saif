import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import Layout from '../components/Layout';
import translations from '../translations';
import './Employees.css';

const Employees = () => {
  const { lang } = useAuth();
  const t = translations[lang];

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true);
        const res = await API.get('/admin/employees');
        setEmployees(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch employee list.');
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  const translateRole = (role) => {
    if (lang === 'ar') {
      if (role === 'Employee') return 'موظف';
      if (role === 'Manager') return 'مدير';
      if (role === 'HR') return 'مسؤول HR';
    }
    return role;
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

  const translateShift = (shift) => {
    if (!shift) return lang === 'ar' ? 'غير محدد' : 'Not assigned';
    if (lang === 'ar') {
      if (shift === 'Morning Shift') return 'وردية صباحية';
      if (shift === 'Night Shift') return 'وردية مسائية';
    }
    return shift;
  };

  return (
    <Layout>
      <div className="employees-container">
        <h1 className="page-title">{t.employeeRecords}</h1>

        {error && <div className="message-error">{error}</div>}

        <div className="employees-card card">
          {loading ? (
            <div className="loading">{t.loading}</div>
          ) : employees.length === 0 ? (
            <p className="no-records">{t.noEmployees}</p>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>{t.id}</th>
                    <th>{t.name}</th>
                    <th>{t.email}</th>
                    <th>{t.role}</th>
                    <th>{t.department}</th>
                    <th>{t.shift}</th>
                    <th>{t.dateJoined}</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp.employee_id}>
                      <td>#{emp.employee_id}</td>
                      <td className="emp-name">{emp.first_name} {emp.last_name}</td>
                      <td>{emp.email}</td>
                      <td>{translateRole(emp.role_name)}</td>
                      <td>{translateDept(emp.department_name)}</td>
                      <td>{translateShift(emp.shift_name)}</td>
                      <td>{new Date(emp.created_at).toLocaleDateString()}</td>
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

export default Employees;
