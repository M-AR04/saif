import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import translations from '../translations';
import './Sidebar.css';

const Sidebar = () => {
  const { 
    user, logout, 
    theme, toggleTheme, 
    lang, toggleLanguage 
  } = useAuth();
  
  const navigate = useNavigate();
  const location = useLocation();
  
  const t = translations[lang];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Generate dynamic links and translate them based on role and URL path mappings
  const getMenuItems = () => {
    const isAdmin = user?.role_id === 2 || user?.role_id === 3;
    const prefix = isAdmin ? '/admin' : '/agent';

    const menu = [];

    // Dashboard, Attendance, History, and Leave are available to everyone under their relative prefix
    menu.push(
      { path: `${prefix}/dashboard`, label: t.dashboard },
      { path: `${prefix}/attendance`, label: t.attendance },
      { path: `${prefix}/history`, label: t.history },
      { path: `${prefix}/leave`, label: t.leaveRequests }
    );

    // Manager / HR Admin actions
    if (user?.role_id === 2 || user?.role_id === 3) {
      menu.push({ path: '/admin/manage-leaves', label: t.manageLeaves });
    }

    // HR Admin specific actions
    if (user?.role_id === 3) {
      menu.push(
        { path: '/admin/employees', label: t.employees },
        { path: '/admin/reports', label: t.reports },
        { path: '/admin/settings', label: t.settings }
      );
    }

    return menu;
  };

  const getRoleLabel = () => {
    if (user?.role_id === 1) return t.employee;
    if (user?.role_id === 2) return t.manager;
    if (user?.role_id === 3) return t.hrAdmin;
    return '';
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>SAEMS</h2>
        <p className="sidebar-role">{getRoleLabel()}</p>
      </div>

      <nav className="sidebar-nav">
        {getMenuItems().map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-controls">
        <button onClick={toggleLanguage} className="control-btn toggle-lang-btn">
          🌐 {lang === 'en' ? 'العربية' : 'English'}
        </button>
        <button onClick={toggleTheme} className="control-btn toggle-theme-btn">
          {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
        </button>
      </div>

      <div className="sidebar-footer">
        <p>👤 {user?.name}</p>
        <button onClick={handleLogout} className="logout-btn">
          {t.logout}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
