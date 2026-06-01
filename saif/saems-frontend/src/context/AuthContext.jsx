import { createContext, useState, useContext, useEffect } from 'react';

// Create a context to share auth, theme, and language data across all components
const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // 1. User & Auth States
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('saems_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('saems_token') || null);

  // 2. Theme & Language States
  const [theme, setTheme] = useState(() => localStorage.getItem('saems_theme') || 'light');
  const [lang, setLang] = useState(() => localStorage.getItem('saems_lang') || 'en');

  // Side Effect: Apply Dark Theme Class to Body
  useEffect(() => {
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
    localStorage.setItem('saems_theme', theme);
  }, [theme]);

  // Side Effect: Handle Text Direction (RTL for Arabic, LTR for English)
  useEffect(() => {
    if (lang === 'ar') {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = 'en';
    }
    localStorage.setItem('saems_lang', lang);
  }, [lang]);

  // Toggle helpers
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'ar' : 'en');
  };

  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('saems_user', JSON.stringify(userData));
    localStorage.setItem('saems_token', jwtToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('saems_user');
    localStorage.removeItem('saems_token');
  };

  return (
    <AuthContext.Provider value={{ 
      user, token, login, logout, 
      theme, toggleTheme, 
      lang, toggleLanguage 
    }}>
      {children}
    </AuthContext.Provider>
  );
};
