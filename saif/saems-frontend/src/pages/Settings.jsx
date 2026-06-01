import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import Layout from '../components/Layout';
import translations from '../translations';
import './Settings.css';

const Settings = () => {
  const { lang } = useAuth();
  const t = translations[lang];

  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [radius, setRadius] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  useEffect(() => {
    const fetchGeofence = async () => {
      try {
        setLoading(true);
        const res = await API.get('/attendance/geofence');
        setLatitude(res.data.latitude);
        setLongitude(res.data.longitude);
        setRadius(res.data.radius_meters);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setMessage(lang === 'ar' ? 'فشل تحميل إعدادات النطاق الجغرافي.' : 'Failed to load current geofence settings.');
        setMessageType('error');
        setLoading(false);
      }
    };

    fetchGeofence();
  }, [lang]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!latitude || !longitude || !radius) {
      setMessage(lang === 'ar' ? 'جميع الحقول مطلوبة.' : 'All fields are required.');
      setMessageType('error');
      return;
    }

    try {
      const res = await API.put('/admin/geofence', {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        radius: parseInt(radius)
      });
      setMessage(lang === 'ar' ? 'تم تحديث الإعدادات بنجاح!' : res.data.message);
      setMessageType('success');
    } catch (err) {
      console.error(err);
      setMessage(lang === 'ar' ? 'فشل حفظ الإعدادات الجغرافية.' : 'Failed to update geofence configuration.');
      setMessageType('error');
    }
  };

  return (
    <Layout>
      <div className="settings-container">
        <h1 className="page-title">{t.hrSettings}</h1>

        {message && (
          <div className={`message-box message-${messageType}`}>
            {message}
          </div>
        )}

        <div className="settings-card card">
          <h2>{t.geofenceConfig}</h2>
          <p className="help-text">{t.geofenceHelpText}</p>

          {loading ? (
            <div>{t.loading}</div>
          ) : (
            <form onSubmit={handleSubmit} className="settings-form">
              <div className="form-group">
                <label>{t.officeLat}</label>
                <input 
                  type="number" 
                  step="0.00000001"
                  value={latitude} 
                  onChange={(e) => setLatitude(e.target.value)} 
                />
              </div>

              <div className="form-group">
                <label>{t.officeLng}</label>
                <input 
                  type="number" 
                  step="0.00000001"
                  value={longitude} 
                  onChange={(e) => setLongitude(e.target.value)} 
                />
              </div>

              <div className="form-group">
                <label>{t.allowedRadius}</label>
                <input 
                  type="number" 
                  value={radius} 
                  onChange={(e) => setRadius(e.target.value)} 
                />
              </div>

              <button type="submit" className="btn btn-primary save-btn">
                {t.saveConfig}
              </button>
            </form>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Settings;
