import { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import Layout from '../components/Layout';
import translations from '../translations';
import './Attendance.css';

const Attendance = () => {
  const { lang } = useAuth();
  const t = translations[lang];

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Status and UI States
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Initializing models...');
  const [statusType, setStatusType] = useState('info'); // 'info', 'success', 'error'
  const [gpsLocation, setGpsLocation] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [hasFaceRegistered, setHasFaceRegistered] = useState(false);
  const [streamActive, setStreamActive] = useState(false);

  // Load face-api.js models from public CDN to keep project lightweight and reliable
  useEffect(() => {
    const loadModels = async () => {
      try {
        setStatusMessage(lang === 'ar' ? 'جاري تحميل نماذج الذكاء الاصطناعي...' : 'Loading Artificial Intelligence models (Face Detection)...');
        const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';
        
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        
        setModelsLoaded(true);
        setStatusMessage(lang === 'ar' ? 'تم تحميل النماذج. جاري تشغيل الكاميرا...' : 'AI Models Loaded. Starting camera...');
        setStatusType('info');
        startCamera();
      } catch (err) {
        console.error('Error loading models:', err);
        setStatusMessage(lang === 'ar' ? 'فشل تحميل نماذج تمييز الوجه. يرجى التحقق من اتصال الإنترنت.' : 'Failed to load AI face recognition models. Ensure internet connection.');
        setStatusType('error');
      }
    };

    const checkFaceRegistration = async () => {
      try {
        const res = await API.get('/auth/profile');
        setHasFaceRegistered(res.data.hasFaceData);
      } catch (err) {
        console.error('Error checking profile:', err);
      }
    };

    loadModels();
    checkFaceRegistration();

    return () => {
      stopCamera();
    };
  }, [lang]);

  const startCamera = () => {
    navigator.mediaDevices.getUserMedia({ video: {} })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setStreamActive(true);
          setStatusMessage(lang === 'ar' ? 'الكاميرا جاهزة. يرجى محاذاة وجهك والضغط على الإجراء.' : 'Camera ready. Please align your face and click an action.');
          setStatusType('info');
        }
      })
      .catch(err => {
        console.error('Camera access error:', err);
        setStatusMessage(lang === 'ar' ? 'لا يمكن تشغيل الكاميرا. يرجى إعطاء صلاحيات الكاميرا للمتصفح.' : 'Unable to access webcam. Please grant permission.');
        setStatusType('error');
      });
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      setStreamActive(false);
    }
  };

  const handleRegisterFace = async () => {
    if (!modelsLoaded || !streamActive) return;

    try {
      setIsVerifying(true);
      setStatusMessage(lang === 'ar' ? 'جاري التقاط بصمة ملامح الوجه، يرجى الثبات...' : 'Capturing face features. Stay still...');
      setStatusType('info');

      const detection = await faceapi.detectSingleFace(
        videoRef.current, 
        new faceapi.TinyFaceDetectorOptions()
      ).withFaceLandmarks().withFaceDescriptor();

      if (!detection) {
        setStatusMessage(lang === 'ar' ? 'فشل الالتقاط: لم يتم اكتشاف وجه. يرجى النظر للكاميرا مباشرة.' : 'No face detected. Please face the camera directly.');
        setStatusType('error');
        setIsVerifying(false);
        return;
      }

      const descriptorArray = Array.from(detection.descriptor);
      await API.post('/auth/register-face', { faceDescriptor: descriptorArray });

      setHasFaceRegistered(true);
      setStatusMessage(lang === 'ar' ? 'تم تسجيل بصمة وجهك بنجاح!' : 'Your face template has been successfully registered!');
      setStatusType('success');
      setIsVerifying(false);
    } catch (err) {
      console.error(err);
      setStatusMessage(lang === 'ar' ? 'خطأ أثناء تسجيل بصمة الوجه.' : 'Error registering face descriptor.');
      setStatusType('error');
      setIsVerifying(false);
    }
  };

  const handleRecordAttendance = async (type) => {
    if (!modelsLoaded || !streamActive) return;

    setIsVerifying(true);
    setStatusMessage(lang === 'ar' ? '1. جاري التحقق من الموقع الجغرافي (GPS)...' : '1. Verifying Geolocation (GPS)...');
    setStatusType('info');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setGpsLocation({ latitude, longitude });

        try {
          setStatusMessage(lang === 'ar' ? '2. جاري جلب بصمة الوجه المسجلة للمطابقة...' : '2. Fetching registered face profile...');
          const faceRes = await API.get('/attendance/my-face');
          const savedDescriptor = new Float32Array(faceRes.data.faceDescriptor);

          setStatusMessage(lang === 'ar' ? '3. جاري فحص الوجه الحالي...' : '3. Scanning current face...');
          const currentDetection = await faceapi.detectSingleFace(
            videoRef.current,
            new faceapi.TinyFaceDetectorOptions()
          ).withFaceLandmarks().withFaceDescriptor();

          if (!currentDetection) {
            setStatusMessage(lang === 'ar' ? 'فشل التحقق: لم يتم اكتشاف أي وجه.' : 'Verification failed: No face detected.');
            setStatusType('error');
            setIsVerifying(false);
            return;
          }

          setStatusMessage(lang === 'ar' ? '4. جاري مقارنة الوجهين بالذكاء الاصطناعي...' : '4. Comparing faces using AI...');
          const distance = faceapi.euclideanDistance(currentDetection.descriptor, savedDescriptor);
          
          if (distance > 0.55) {
            setStatusMessage(lang === 'ar' ? `فشل التحقق: بصمة الوجه غير مطابقة (معدل التطابق: ${distance.toFixed(2)}).` : `Verification failed: Face mismatch (confidence: ${distance.toFixed(2)}).`);
            setStatusType('error');
            setIsVerifying(false);
            return;
          }

          setStatusMessage(lang === 'ar' ? '5. جاري تسجيل الحركة في السجلات...' : '5. Submitting attendance record...');
          const recordRes = await API.post('/attendance/record', {
            type,
            latitude,
            longitude
          });

          setStatusMessage(lang === 'ar' ? `تم بنجاح! ${recordRes.data.message}` : `Success! ${recordRes.data.message}`);
          setStatusType('success');
        } catch (err) {
          console.error(err);
          const errorMsg = err.response?.data?.message || (lang === 'ar' ? 'حدث خطأ بالسيرفر أثناء التحقق.' : 'Server error during verification.');
          setStatusMessage(`${lang === 'ar' ? 'فشل' : 'Failed'}: ${errorMsg}`);
          setStatusType('error');
        } finally {
          setIsVerifying(false);
        }
      },
      (error) => {
        console.error(error);
        setStatusMessage(lang === 'ar' ? 'خطأ في الـ GPS: يرجى تفعيل إذن الوصول للموقع في المتصفح.' : 'GPS Error: Please enable location services in your browser.');
        setStatusType('error');
        setIsVerifying(false);
      },
      { enableHighAccuracy: true }
    );
  };

  return (
    <Layout>
      <div className="attendance-container">
        <h1 className="page-title">{t.smartAttendance}</h1>
        
        <div className="attendance-grid">
          {/* Webcam Section */}
          <div className="webcam-card card">
            <div className="video-wrapper">
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline
                className="webcam-feed"
              ></video>
              <canvas ref={canvasRef} className="webcam-canvas" />
            </div>
            
            <div className="webcam-status">
              {t.cameraStatus}: {streamActive ? <span className="active-dot">● {t.online}</span> : <span className="inactive-dot">● {t.offline}</span>}
            </div>
          </div>

          {/* Verification Panel */}
          <div className="control-card card">
            <h2>{t.verificationSteps}</h2>
            <p className="help-text">{t.attendanceHelpText}</p>

            {/* Status Message Display */}
            <div className={`message-box message-${statusType}`}>
              {statusMessage}
            </div>

            {/* Action Buttons */}
            <div className="attendance-actions">
              {!hasFaceRegistered ? (
                <button 
                  onClick={handleRegisterFace} 
                  disabled={isVerifying || !modelsLoaded} 
                  className="btn btn-primary large-btn"
                >
                  {t.registerFaceBtn}
                </button>
              ) : (
                <>
                  <button 
                    onClick={() => handleRecordAttendance('checkIn')} 
                    disabled={isVerifying || !modelsLoaded} 
                    className="btn btn-success large-btn"
                  >
                    {t.clockInBtn}
                  </button>
                  
                  <button 
                    onClick={() => handleRecordAttendance('checkOut')} 
                    disabled={isVerifying || !modelsLoaded} 
                    className="btn btn-danger large-btn"
                  >
                    {t.clockOutBtn}
                  </button>
                </>
              )}
            </div>

            {/* Debug information */}
            {gpsLocation && (
              <div className="gps-debug card">
                <h4>{t.deviceGps}</h4>
                <p>{t.latitude}: {gpsLocation.latitude.toFixed(6)}</p>
                <p>{t.longitude}: {gpsLocation.longitude.toFixed(6)}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Attendance;
