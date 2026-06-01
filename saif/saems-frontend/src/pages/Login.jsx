// ===== Login Page =====
// Allows users to log in with email and password.
// On success, stores user data via AuthContext and navigates to the role-based dashboard.

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import translations from '../translations';
import './Login.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login, lang } = useAuth();
  const t = translations[lang];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await API.post('/auth/login', { email, password });
      login(res.data.user, res.data.token);

      // Redirect to specific URL based on role: Admin (HR/Manager) vs Agent (Employee)
      // role_id 3 = HR Admin, role_id 2 = Manager, role_id 1 = Employee
      if (res.data.user.role_id === 3 || res.data.user.role_id === 2) {
        navigate('/admin/dashboard');
      } else {
        navigate('/agent/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || (lang === 'ar' ? 'فشل تسجيل الدخول. يرجى التحقق من المدخلات.' : 'Login failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>{t.welcomeBack}</h2>
        <p className="subtitle">{t.signInToAccount}</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t.email}</label>
            <input
              type="email"
              placeholder={lang === 'ar' ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>{t.password}</label>
            <input
              type="password"
              placeholder={lang === 'ar' ? 'أدخل كلمة المرور' : 'Enter your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? (lang === 'ar' ? 'جاري تسجيل الدخول...' : 'Signing in...') : t.signIn}
          </button>
        </form>

        <p className="link-text">
          {t.dontHaveAccount} <Link to="/register">{t.registerHere}</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
