import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import translations from '../translations';
import { 
  LayoutDashboard, 
  Camera, 
  History as HistoryIcon, 
  FileText, 
  ClipboardList, 
  Users, 
  BarChart2, 
  Settings as SettingsIcon, 
  Globe, 
  Moon, 
  Sun, 
  User, 
  LogOut 
} from 'lucide-react';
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

  const getMenuItems = () => {
    const isAdmin = user?.role_id === 2 || user?.role_id === 3;
    const prefix = isAdmin ? '/admin' : '/agent';

    const menu = [];

    menu.push(
      { path: `${prefix}/dashboard`, label: t.dashboard, icon: LayoutDashboard },
      { path: `${prefix}/attendance`, label: t.attendance, icon: Camera },
      { path: `${prefix}/history`, label: t.history, icon: HistoryIcon },
      { path: `${prefix}/leave`, label: t.leaveRequests, icon: FileText }
    );

    if (user?.role_id === 2 || user?.role_id === 3) {
      menu.push({ path: '/admin/manage-leaves', label: t.manageLeaves, icon: ClipboardList });
    }

    if (user?.role_id === 3) {
      menu.push(
        { path: '/admin/employees', label: t.employees, icon: Users },
        { path: '/admin/reports', label: t.reports, icon: BarChart2 },
        { path: '/admin/settings', label: t.settings, icon: SettingsIcon }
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
        {getMenuItems().map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              <Icon size={18} className="sidebar-icon" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-controls">
        <button onClick={toggleLanguage} className="control-btn toggle-lang-btn">
          <Globe size={16} />
          <span>{lang === 'en' ? 'العربية' : 'English'}</span>
        </button>
        <button onClick={toggleTheme} className="control-btn toggle-theme-btn">
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
        </button>
      </div>

      <div className="sidebar-footer">
        <div className="user-info">
          <User size={18} className="user-icon" />
          <span className="user-name">{user?.name}</span>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={16} />
          <span>{t.logout}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
