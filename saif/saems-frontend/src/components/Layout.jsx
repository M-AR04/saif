import Sidebar from './Sidebar';
import './Layout.css';

// Layout wraps every page with the sidebar + main content area
const Layout = ({ children }) => {
  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
