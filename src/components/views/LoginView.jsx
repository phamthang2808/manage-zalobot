  import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import MobileBottomNav from '../common/MobileBottomNav';
import ToastNotification from '../common/ToastNotification';
import ThemeToggle from '../common/ThemeToggle';

export default function LoginView() {
  const { windowWidth, theme, toggleTheme, setView, showToast, API_URL_ROOT, setToken, setUser } = useApp();
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [cfStatus, setCfStatus] = useState('verifying');

  // Register state
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regZaloId, setRegZaloId] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');

  // Password visibility toggles
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  useEffect(() => {
    setCfStatus('verifying');
    const timer = setTimeout(() => setCfStatus('success'), 1500);
    return () => clearTimeout(timer);
  }, [authMode]);

  // Initialize Google Sign-In button
  useEffect(() => {
    let intervalId;
    let attempts = 0;
    const initializeGoogleBtn = () => {
      if (window.google) {
        try {
          window.google.accounts.id.initialize({
            client_id: '195858897824-4h5ffebs0djtuncmhod98o0ca495ju71.apps.googleusercontent.com',
            callback: handleGoogleLoginSuccess
          });
          const calculatedWidth = Math.max(200, Math.min(336, window.innerWidth - 64));
          const btnElem = document.getElementById('google-signin-btn');
          if (btnElem) {
            window.google.accounts.id.renderButton(btnElem, { theme: 'outline', size: 'large', width: calculatedWidth, shape: 'pill' });
          }
          if (intervalId) clearInterval(intervalId);
        } catch (err) { /* ignore */ }
      }
    };
    initializeGoogleBtn();
    if (!window.google) {
      intervalId = setInterval(() => {
        attempts++;
        if (window.google || attempts > 50) { initializeGoogleBtn(); clearInterval(intervalId); }
      }, 200);
    }
    return () => { if (intervalId) clearInterval(intervalId); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authMode]);

  const handleGoogleLoginSuccess = async (response) => {
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await fetch(`${API_URL_ROOT}/api/users/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: response.credential }),
        credentials: 'include'
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Xác thực Google thất bại');
      const authData = result.data;
      setToken('session-cookie');
      setUser(authData.user);
      sessionStorage.setItem('adminUser', JSON.stringify(authData.user));
      const isAdminUser = authData.user && (authData.user.role === 'ADMIN' || authData.user.role === 'SUPER_ADMIN' || authData.user.isAdmin);
      if (isAdminUser) {
        setView('admin');
        sessionStorage.setItem('adminView', 'admin');
      } else {
        setView('convert');
        sessionStorage.setItem('adminView', 'convert');
      }
      showToast('Đăng nhập thành công!', 'success');
    } catch (err) {
      setLoginError(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleDemoAdminLogin = () => {
    const demoAdminUser = {
      id: 9999,
      email: 'admin.demo@datdon.store',
      fullName: 'Quản Trị Viên (Demo)',
      role: 'SUPER_ADMIN',
      isAdmin: true,
      avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=AdminDemo'
    };
    setToken('demo-admin-token-123456');
    setUser(demoAdminUser);
    sessionStorage.setItem('adminUser', JSON.stringify(demoAdminUser));
    sessionStorage.setItem('adminView', 'admin');
    sessionStorage.setItem('adminTab', 'dat_don');
    setView('admin');
    if (showToast) showToast('Đã đăng nhập vào trang Quản trị (Chế độ Demo)!', 'success');
  };

  const handleGoogleLoginMobile = () => {
    const clientId = '195858897824-4h5ffebs0djtuncmhod98o0ca495ju71.apps.googleusercontent.com';
    const redirectUri = window.location.origin;
    const nonce = Math.random().toString(36).substring(2) + Date.now();
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=id_token&scope=openid%20profile%20email&nonce=${nonce}`;
    window.location.href = url;
  };

  const handleLocalLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await fetch(`${API_URL_ROOT}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        credentials: 'include'
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Sai tài khoản hoặc mật khẩu');
      const authData = result.data;
      setToken('session-cookie');
      setUser(authData.user);
      sessionStorage.setItem('adminUser', JSON.stringify(authData.user));
      sessionStorage.setItem('adminToken', 'session-cookie');
      const isAdminUser = authData.user && (authData.user.role === 'ADMIN' || authData.user.role === 'SUPER_ADMIN' || authData.user.isAdmin);
      if (isAdminUser) {
        setView('admin');
        sessionStorage.setItem('adminView', 'admin');
      } else {
        setView('convert');
        sessionStorage.setItem('adminView', 'convert');
      }
      showToast('Đăng nhập thành công!', 'success');
    } catch (err) {
      setLoginError(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegLoading(true);
    setRegError('');
    try {
      if (!regFullName.trim() || !regEmail.trim() || !regPassword) {
        throw new Error('Vui lòng điền họ tên, email và mật khẩu');
      }
      if (regPassword.length < 6) {
        throw new Error('Mật khẩu cần tối thiểu 6 ký tự');
      }

      const res = await fetch(`${API_URL_ROOT}/api/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: regFullName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          phone: regPhone.trim(),
          zaloId: regZaloId.trim()
        })
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Đăng ký thất bại, email có thể đã tồn tại');
      }

      showToast('Đăng ký tài khoản thành công! Đang tự động đăng nhập...', 'success');

      // Tự động đăng nhập
      const loginRes = await fetch(`${API_URL_ROOT}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: regEmail.trim(), password: regPassword }),
        credentials: 'include'
      });
      const loginData = await loginRes.json();
      if (loginRes.ok && loginData.data) {
        setToken('session-cookie');
        setUser(loginData.data.user);
        sessionStorage.setItem('adminUser', JSON.stringify(loginData.data.user));
        sessionStorage.setItem('adminToken', 'session-cookie');
        setView('convert');
        sessionStorage.setItem('adminView', 'convert');
      } else {
        setAuthMode('login');
        setLoginEmail(regEmail.trim());
      }
    } catch (err) {
      setRegError(err.message);
      showToast(err.message, 'error');
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="login-page-split">
      <style dangerouslySetInnerHTML={{__html: `
        .login-page-split {
          min-height: 100vh; min-height: 100dvh; width: 100%; background: var(--bg-main);
          display: flex; flex-direction: column; justify-content: space-between; position: relative;
          overflow-y: auto; box-sizing: border-box; color: var(--text-main);
        }
        .login-page-split::before {
          content: ''; position: absolute; top: -10%; left: -10%;
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(249,115,22,0.1) 0%, rgba(234,88,12,0.03) 40%, transparent 70%);
          z-index: 1; pointer-events: none; animation: floatOrb1 12s ease-in-out infinite;
        }
        .login-page-split::after {
          content: ''; position: absolute; bottom: -10%; right: -10%;
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(249,115,22,0.08) 0%, rgba(234,88,12,0.02) 40%, transparent 70%);
          z-index: 1; pointer-events: none; animation: floatOrb2 15s ease-in-out infinite;
        }
        .login-split-header {
          height: 70px; display: flex; align-items: center; justify-content: space-between;
          padding: 0 40px; z-index: 10; width: 100%; box-sizing: border-box; flex-shrink: 0;
        }
        .login-split-logo { display: flex; align-items: center; gap: 12px; }
        .login-split-logo img { width: 36px; height: 36px; border-radius: 50%; border: 1px solid rgba(249,115,22,0.35); object-fit: cover; }
        .login-split-logo span { font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: var(--text-bright); letter-spacing: 0.5px; }
        .login-split-nav { display: flex; align-items: center; gap: 24px; }
        .login-split-nav .btn-back {
          background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-main);
          padding: 8px 16px; border-radius: 20px; font-size: 13.5px; font-weight: 600; cursor: pointer;
          display: flex; align-items: center; gap: 8px; transition: all 0.2s;
        }
        .login-split-nav .btn-back:hover { background: #fff7ed; border-color: #f97316; color: #ea580c; }
        .login-split-content {
          flex: 1; display: flex; align-items: center; justify-content: space-between;
          padding: 24px 80px 70px; max-width: 1200px; margin: 0 auto; width: 100%; gap: 60px; z-index: 10; box-sizing: border-box;
        }
        .login-split-left { flex: 1.1; text-align: left; }
        .login-split-left .badge {
          display: inline-flex; align-items: center; gap: 8px; background: #fff7ed; border: 1px solid #ffedd5;
          color: #ea580c; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 700;
          text-transform: uppercase; margin-bottom: 24px;
        }
        .login-split-left h1 { font-family: var(--font-heading); font-size: 40px; font-weight: 800; color: var(--text-bright); line-height: 1.3; margin: 0 0 20px; }
        .login-split-left p { font-size: 16px; color: var(--text-muted); line-height: 1.6; margin: 0; }
        .login-split-right { flex: 0.9; display: flex; justify-content: flex-end; width: 100%; }
        .login-split-card {
          background: var(--bg-card); backdrop-filter: blur(25px); -webkit-backdrop-filter: blur(25px);
          border: 1.5px solid var(--border-color); border-radius: 24px;
          width: 100%; max-width: 440px; padding: 32px 36px;
          box-shadow: 0 20px 50px -10px rgba(0,0,0,0.12); box-sizing: border-box;
        }
        .login-split-card h2 { font-family: var(--font-heading); font-size: 28px; font-weight: 800; color: var(--text-bright); margin: 0 0 8px; text-align: left; }
        .login-split-card .subtitle { font-size: 13.5px; color: var(--text-muted); margin-bottom: 20px; text-align: left; }
        .form-label { display: block; text-align: left; font-size: 13px; font-weight: 700; color: var(--text-main); margin-bottom: 8px; }
        .form-input-wrapper { position: relative; margin-bottom: 12px; }
        .form-input {
          width: 100%; padding: 14px 16px; background: var(--bg-main); border: 1.5px solid var(--border-color);
          border-radius: 14px; color: var(--text-main); font-size: 15px; font-weight: 600;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1); box-sizing: border-box;
        }
        .form-input:focus { outline: none; border-color: #f97316; background: var(--bg-card); box-shadow: 0 0 16px rgba(249,115,22,0.2); }
        .cf-turnstile-sim {
          background: var(--bg-main); border: 1.5px solid var(--border-color); border-radius: 12px;
          padding: 12px 16px; display: flex; align-items: center; justify-content: space-between;
          min-height: 60px; margin: 18px 0 24px; box-sizing: border-box; color: var(--text-main); user-select: none;
        }
        .cf-verifying { display: flex; align-items: center; gap: 10px; width: 100%; font-size: 13.5px; color: var(--text-muted); }
        .cf-spinner { width: 20px; height: 20px; border: 2px solid rgba(0,0,0,0.1); border-top-color: #f97316; border-radius: 50%; animation: cfSpin 0.8s linear infinite; flex-shrink: 0; }
        @keyframes cfSpin { to { transform: rotate(360deg); } }
        .cf-success { display: flex; align-items: center; justify-content: space-between; width: 100%; }
        .cf-success-left { display: flex; align-items: center; gap: 10px; }
        .cf-check-circle { width: 24px; height: 24px; background: #22c55e; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 12px; }
        .cf-success-left span { font-size: 14px; font-weight: 700; color: var(--text-main); }
        .cf-success-right { display: flex; flex-direction: column; align-items: flex-end; gap: 1px; line-height: 1; }
        .cf-cloud-svg { width: 20px; height: 12px; }
        .cf-brand-text { font-size: 7px; font-weight: 800; letter-spacing: 0.8px; color: var(--text-muted); }
        .cf-links { display: flex; gap: 6px; margin-top: 1px; }
        .cf-links a { font-size: 8px; color: var(--text-muted); text-decoration: underline; }
        .login-split-footer { text-align: center; margin-top: 24px; font-size: 13.5px; color: var(--text-muted); font-weight: 600; }
        .login-split-footer a { color: #ea580c; text-decoration: underline; font-weight: 700; }
        .login-feature-chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
        .login-feature-chip {
          background: var(--bg-card); border: 1.5px solid var(--border-color); border-radius: 20px;
          padding: 6px 14px; font-size: 13px; font-weight: 700; color: var(--text-bright);
          display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
        .login-illustration-box {
          margin: 16px 0;
          width: 100%;
          max-width: 320px;
          max-height: 180px;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 12px 30px -8px rgba(249, 115, 22, 0.15);
          border: 1.5px solid rgba(253, 186, 116, 0.5);
          background: var(--bg-card);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .login-illustration-img {
          width: 100%;
          height: 100%;
          max-height: 180px;
          object-fit: cover;
          display: block;
          border-radius: 14px;
        }
        .login-error-msg {
          background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); border-radius: 10px;
          padding: 12px 14px; font-size: 13.5px; color: #ef4444; margin-bottom: 16px; text-align: left;
        }
        .modal-login-btn {
          width: 100%; padding: 15px 20px; background: linear-gradient(135deg, #f97316, #ea580c);
          color: #fff; border: none; border-radius: 14px; font-size: 16px; font-weight: 800;
          cursor: pointer; transition: all 0.3s; letter-spacing: 0.3px; box-shadow: 0 6px 20px rgba(249,115,22,0.35);
        }
        .modal-login-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(249,115,22,0.45); }
        .modal-login-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        .modal-divider { display: flex; align-items: center; gap: 12px; margin: 24px 0; color: var(--text-muted); font-size: 13px; font-weight: 600; }
        .modal-divider::before, .modal-divider::after { content: ''; flex: 1; height: 1px; background: var(--border-color); }
        @media (max-width: 992px) {
          .login-page-split {
            height: 100vh;
            height: 100dvh;
            max-height: 100dvh;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
          }
          .login-split-header {
            padding: 6px 12px !important;
            height: auto !important;
            display: flex !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 6px !important;
            flex-shrink: 0 !important;
          }
          .login-split-logo {
            gap: 6px !important;
            flex-shrink: 1 !important;
            min-width: 0 !important;
          }
          .login-split-logo img {
            width: auto !important;
            height: clamp(38px, 8vw, 46px) !important;
            flex-shrink: 0 !important;
          }
          .login-split-logo span {
            font-size: 13px !important;
            white-space: nowrap !important;
          }
          .login-split-nav {
            gap: 6px !important;
            flex-shrink: 0 !important;
          }
          .login-split-nav .btn-back {
            padding: 3px 8px !important;
            font-size: 11px !important;
            white-space: nowrap !important;
          }
          .login-split-content {
            flex-direction: column;
            padding: 2px 12px 10px !important;
            gap: 0 !important;
            justify-content: center !important;
            align-items: center !important;
            flex: 1;
            box-sizing: border-box;
          }
          .login-split-left {
            display: none !important;
          }
          .login-split-right {
            justify-content: center;
            width: 100%;
            max-width: 400px;
          }
          .login-split-card {
            padding: 12px 14px !important;
            width: 100%;
            max-width: 100%;
            box-shadow: 0 6px 20px rgba(0,0,0,0.08) !important;
            border-radius: 16px !important;
          }
          .login-split-card h2 {
            font-size: 18px !important;
            margin-bottom: 2px !important;
          }
          .login-split-card .subtitle {
            font-size: 11px !important;
            margin-bottom: 8px !important;
            line-height: 1.3 !important;
          }
          .login-split-card .form-group {
            margin-bottom: 7px !important;
          }
          .login-split-card .form-label {
            font-size: 11.5px !important;
            margin-bottom: 2px !important;
          }
          .login-split-card .form-input {
            padding: 7px 12px !important;
            font-size: 13.5px !important;
            border-radius: 8px !important;
            min-height: 36px !important;
          }
          .login-split-card .cf-turnstile-sim {
            margin: 6px 0 8px !important;
            min-height: 40px !important;
            padding: 6px 10px !important;
          }
          .login-split-card .modal-login-btn {
            padding: 9px 14px !important;
            font-size: 14px !important;
            border-radius: 10px !important;
          }
          .login-split-card .modal-divider {
            margin: 6px 0 !important;
            font-size: 11px !important;
          }
          .login-split-card .btn-google-custom {
            height: 36px !important;
            font-size: 13px !important;
            border-radius: 10px !important;
          }
          .login-split-card .login-split-footer {
            margin-top: 8px !important;
            font-size: 11.5px !important;
          }
        }
        @media (max-width: 480px) {
          .login-split-header {
            padding: 4px 10px !important;
          }
          .login-split-logo img {
            width: auto !important;
            height: 40px !important;
          }
          .login-split-content {
            padding: 2px 10px 6px !important;
          }
          .login-split-card {
            padding: 10px 12px !important;
          }
          .login-split-card h2 {
            font-size: 17px !important;
          }
        }
      `}} />

      <ToastNotification />

      {/* Header */}
      <header className="login-split-header">
        <div className="login-split-logo" onClick={() => { setView('home'); window.history.pushState({}, '', '/'); }} style={{ cursor: 'pointer' }}>
          <img src="/28symueslogomanin.png?v=7" alt="28Symues Affiliate Logo" style={{ height: 'clamp(80px, 18vw, 110px)', width: 'auto', maxWidth: '380px', objectFit: 'contain' }} />
        </div>
        <div className="login-split-nav">
          <ThemeToggle />
          <button 
            className="btn-back" 
            onClick={() => { setView('home'); window.history.pushState({}, '', '/'); }}
          >
            <i className="fa-solid fa-house" style={{ color: '#ea580c' }}></i>
            <span>Trang chủ</span>
          </button>
        </div>
      </header>

      {/* Main Content split */}
      <div className="login-split-content">
        <div className="login-split-left">
          <h1>Đăng nhập tài khoản</h1>
          <p>Đăng nhập để theo dõi trạng thái đơn hàng Shopee & TikTok Shop, xem thống kê hoa hồng và duyệt rút tiền tự động hệ thống.</p>
          
          <div className="login-illustration-box">
            <img 
              src="/111.png" 
              alt="Minh họa Zalo Bot Affiliate" 
              className="login-illustration-img" 
            />
          </div>
        </div>

        <div className="login-split-right">
          <div className="login-split-card">
            {/* Auth Mode Tabs */}
            <div style={{ display: 'flex', background: 'var(--bg-main)', padding: '3px', borderRadius: '12px', marginBottom: '12px', border: '1px solid var(--border-color)' }}>
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                style={{
                  flex: 1, padding: '8px 14px', borderRadius: '8px', border: 'none',
                  background: authMode === 'login' ? 'var(--bg-card)' : 'transparent',
                  color: authMode === 'login' ? '#ea580c' : 'var(--text-muted)',
                  fontWeight: '700', fontSize: '13.5px', cursor: 'pointer',
                  boxShadow: authMode === 'login' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.2s'
                }}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                style={{
                  flex: 1, padding: '8px 14px', borderRadius: '8px', border: 'none',
                  background: authMode === 'register' ? 'var(--bg-card)' : 'transparent',
                  color: authMode === 'register' ? '#ea580c' : 'var(--text-muted)',
                  fontWeight: '700', fontSize: '13.5px', cursor: 'pointer',
                  boxShadow: authMode === 'register' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.2s'
                }}
              >
                Đăng ký tài khoản
              </button>
            </div>

            {authMode === 'login' ? (
              <>
                <h2>Đăng nhập</h2>
                <p className="subtitle">Đăng nhập tài khoản để quản lý link, xem đơn và rút tiền hoa hồng.</p>

                {loginError && <div className="login-error-msg">{loginError}</div>}

                <form onSubmit={handleLocalLogin}>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label className="form-label">Email tài khoản</label>
                    <div className="form-input-wrapper">
                      <input type="email" className="form-input" placeholder="name@example.com" required
                        value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label className="form-label">Mật khẩu</label>
                    <div className="form-input-wrapper" style={{ position: 'relative' }}>
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        className="form-input"
                        placeholder="••••••••••••"
                        required
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                        style={{ paddingRight: '40px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        style={{
                          position: 'absolute',
                          right: '10px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '15px'
                        }}
                        title={showLoginPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        <i className={`fa-regular ${showLoginPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', textAlign: 'left', margin: '14px 0 10px', fontSize: '13px', color: 'var(--text-muted)' }}>
                    <input type="checkbox" id="accept-terms" required style={{ marginTop: '3px', cursor: 'pointer' }} />
                    <label htmlFor="accept-terms" style={{ cursor: 'pointer', lineHeight: '1.4' }}>
                      Tôi đồng ý với <a href="#" onClick={e => e.preventDefault()} style={{ color: '#ea580c', textDecoration: 'underline' }}>Điều khoản dịch vụ</a> và{' '}
                      <a href="#" onClick={e => e.preventDefault()} style={{ color: '#ea580c', textDecoration: 'underline' }}>Chính sách bảo mật</a>.
                    </label>
                  </div>

                  {/* Simulated Cloudflare Turnstile */}
                  <div className="cf-turnstile-sim">
                    {cfStatus === 'verifying' ? (
                      <div className="cf-verifying">
                        <div className="cf-spinner"></div>
                        <span>Đang kiểm tra an toàn kết nối...</span>
                      </div>
                    ) : (
                      <div className="cf-success">
                        <div className="cf-success-left">
                          <div className="cf-check-circle"><i className="fa-solid fa-check"></i></div>
                          <span>Thành công!</span>
                        </div>
                        <div className="cf-success-right">
                          <svg className="cf-cloud-svg" viewBox="0 0 24 24">
                            <path fill="#f38020" d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/>
                          </svg>
                          <span className="cf-brand-text">CLOUDFLARE</span>
                          <div className="cf-links">
                            <a href="#" onClick={e => e.preventDefault()}>Quyền riêng tư</a>
                            <a href="#" onClick={e => e.preventDefault()}>Giúp đỡ</a>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <button type="submit" className="modal-login-btn" disabled={loginLoading || cfStatus === 'verifying'} style={{ marginTop: '0px' }}>
                    {loginLoading ? 'Đang xác thực...' : 'Đăng nhập'}
                  </button>
                </form>

                <div className="modal-divider">Hoặc</div>

                <div style={{ position: 'relative', width: '100%', minHeight: '44px', margin: '0 auto 8px auto' }}>
                  <button
                    className="btn-google-custom"
                    onClick={handleGoogleLoginMobile}
                    style={{ width: '100%', height: '44px', background: 'var(--bg-card)', color: 'var(--text-bright)', border: '1.5px solid var(--border-color)', borderRadius: '12px', fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', cursor: 'pointer', transition: 'all 0.25s ease' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#fff7ed'; e.currentTarget.style.borderColor = '#f97316'; e.currentTarget.style.color = '#ea580c'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.borderColor = ''; e.currentTarget.style.color = ''; }}
                  >
                    <svg width="20" height="20" viewBox="0 0 48 48">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.28-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"/>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                    </svg>
                    Đăng nhập bằng Google
                  </button>
                </div>

                {/* Nút Demo Quản Trị 1-Chạm */}
                <button
                  type="button"
                  onClick={handleDemoAdminLogin}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '12px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    color: '#ffffff',
                    fontWeight: '800',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(217, 119, 6, 0.25)',
                    marginBottom: '14px'
                  }}
                >
                  <span>⚡</span>
                  <span>Đăng Nhập Nhanh Quản Trị (Bản Demo 1-Chạm)</span>
                </button>

                <div className="login-split-footer">
                  Bạn chưa có tài khoản?{' '}
                  <span onClick={() => setAuthMode('register')} style={{ color: '#ea580c', cursor: 'pointer', fontWeight: '700', textDecoration: 'underline' }}>
                    Đăng ký ngay
                  </span>
                </div>
              </>
            ) : (
              <>
                <h2>Tạo tài khoản</h2>
                <p className="subtitle" style={{ marginBottom: '8px' }}>Đăng ký thành viên để tự chuyển đổi link và tích lũy hoa hồng.</p>

                {regError && <div className="login-error-msg">{regError}</div>}

                {/* Nút đăng ký nhanh bằng Google */}
                <div style={{ position: 'relative', width: '100%', minHeight: '38px', margin: '0 auto 8px auto' }}>
                  <button
                    type="button"
                    className="btn-google-custom"
                    onClick={handleGoogleLoginMobile}
                    style={{ width: '100%', height: '40px', background: 'var(--bg-card)', color: 'var(--text-bright)', border: '1.5px solid var(--border-color)', borderRadius: '12px', fontSize: '13.5px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', cursor: 'pointer', transition: 'all 0.25s ease' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#fff7ed'; e.currentTarget.style.borderColor = '#f97316'; e.currentTarget.style.color = '#ea580c'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.borderColor = ''; e.currentTarget.style.color = ''; }}
                  >
                    <svg width="18" height="18" viewBox="0 0 48 48">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.28-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"/>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                    </svg>
                    Đăng ký nhanh bằng Google
                  </button>
                </div>

                <div className="modal-divider" style={{ margin: '6px 0 8px 0' }}>Hoặc đăng ký bằng email</div>

                <form onSubmit={handleRegister}>
                  <div className="form-group" style={{ marginBottom: '8px' }}>
                    <label className="form-label">Họ và tên *</label>
                    <div className="form-input-wrapper">
                      <input type="text" className="form-input" placeholder="Nguyễn Văn A" required
                        value={regFullName} onChange={e => setRegFullName(e.target.value)} />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '8px' }}>
                    <label className="form-label">Email đăng nhập *</label>
                    <div className="form-input-wrapper">
                      <input type="email" className="form-input" placeholder="name@example.com" required
                        value={regEmail} onChange={e => setRegEmail(e.target.value)} />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '8px' }}>
                    <label className="form-label">Mật khẩu * (ít nhất 6 ký tự)</label>
                    <div className="form-input-wrapper" style={{ position: 'relative' }}>
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        className="form-input"
                        placeholder="••••••••••••"
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={e => setRegPassword(e.target.value)}
                        style={{ paddingRight: '40px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        style={{
                          position: 'absolute',
                          right: '10px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '15px'
                        }}
                        title={showRegPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        <i className={`fa-regular ${showRegPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                      <label className="form-label" style={{ margin: 0 }}>Zalo ID (Tùy chọn)</label>
                      <span style={{ fontSize: '10.5px', color: '#0284c7', background: 'rgba(2,132,199,0.1)', padding: '1px 6px', borderRadius: '8px', fontWeight: '600' }}>Khuyên dùng</span>
                    </div>
                    <div className="form-input-wrapper">
                      <input type="text" className="form-input" placeholder="Gõ /id trong bot Zalo để lấy ID"
                        value={regZaloId} onChange={e => setRegZaloId(e.target.value)} />
                    </div>
                  </div>

                  <button type="submit" className="modal-login-btn" disabled={regLoading} style={{ marginTop: '4px' }}>
                    {regLoading ? 'Đang tạo tài khoản...' : 'Hoàn tất đăng ký'}
                  </button>
                </form>

                <div className="login-split-footer" style={{ marginTop: '10px' }}>
                  Đã có tài khoản?{' '}
                  <span onClick={() => setAuthMode('login')} style={{ color: '#ea580c', cursor: 'pointer', fontWeight: '700', textDecoration: 'underline' }}>
                    Đăng nhập tại đây
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
