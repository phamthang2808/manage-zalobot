import { useApp } from '../../context/AppContext';
import ThemeToggle from '../common/ThemeToggle';

export default function Sidebar() {
  const { activeTab, setActiveTab, setView, setSidebarOpen, sidebarOpen, handleLogout, user, stats } = useApp();

  return (
    <>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <img src="/28symueslogomanin.png?v=7" alt="28Symues Admin Logo" style={{ height: '64px', width: 'auto', maxWidth: '100%', objectFit: 'contain' }} />
          </div>
        </div>
        <ul className="sidebar-menu">
          <li
            className="menu-item sidebar-home-item"
            onClick={() => { setView('home'); sessionStorage.removeItem('adminView'); setSidebarOpen(false); }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
              <path d="M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z"/>
              <path d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a.465.465 0 0 0 .091-.086L12 5.43Z"/>
            </svg>
            Về Trang Chủ
          </li>
          <li
            className={`menu-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => { setActiveTab('dashboard'); sessionStorage.setItem('adminTab', 'dashboard'); sessionStorage.setItem('adminView', 'admin'); setSidebarOpen(false); }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
              <polyline points="16 7 22 7 22 13"/>
            </svg>
            Tổng quan
          </li>
          <li
            className={`menu-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => { setActiveTab('users'); sessionStorage.setItem('adminTab', 'users'); sessionStorage.setItem('adminView', 'admin'); setSidebarOpen(false); }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
            Thành viên Zalo
          </li>
          <li
            className={`menu-item ${activeTab === 'web_users' ? 'active' : ''}`}
            onClick={() => { setActiveTab('web_users'); sessionStorage.setItem('adminTab', 'web_users'); sessionStorage.setItem('adminView', 'admin'); setSidebarOpen(false); }}
          >
            <i className="fa-solid fa-users-gear" style={{ width: '17px', fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}></i>
            Tài khoản Web
          </li>
          <li
            className={`menu-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => { setActiveTab('orders'); sessionStorage.setItem('adminTab', 'orders'); sessionStorage.setItem('adminView', 'admin'); setSidebarOpen(false); }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              <polyline points="14 10 12 14 10 10"/>
            </svg>
            Đơn hàng
          </li>
          <li
            className={`menu-item ${activeTab === 'payouts' ? 'active' : ''}`}
            onClick={() => { setActiveTab('payouts'); sessionStorage.setItem('adminTab', 'payouts'); sessionStorage.setItem('adminView', 'admin'); setSidebarOpen(false); }}
            style={{ display: 'flex', alignItems: 'center' }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
            </svg>
            <span style={{ flex: 1 }}>Rút tiền</span>
            {stats.pendingPayoutsCount > 0 && (
              <span style={{ background: '#ef4444', color: '#fff', fontSize: '10px', padding: '2px 7px', borderRadius: '20px', fontWeight: 'bold', lineHeight: '1.4' }}>
                {stats.pendingPayoutsCount}
              </span>
            )}
          </li>
          <li
            className={`menu-item ${activeTab === 'dat_don' ? 'active' : ''}`}
            onClick={() => { setActiveTab('dat_don'); sessionStorage.setItem('adminTab', 'dat_don'); sessionStorage.setItem('adminView', 'admin'); setSidebarOpen(false); }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            Đơn Đặt Hộ
          </li>
          <li
            className={`menu-item ${activeTab === 'announcement' ? 'active' : ''}`}
            onClick={() => { setActiveTab('announcement'); sessionStorage.setItem('adminTab', 'announcement'); sessionStorage.setItem('adminView', 'admin'); setSidebarOpen(false); }}
          >
            <i className="fa-solid fa-bullhorn" style={{ width: '17px', fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}></i>
            Thông Báo Popup
          </li>
          <li
            className={`menu-item ${activeTab === 'reels_config' ? 'active' : ''}`}
            onClick={() => { setActiveTab('reels_config'); sessionStorage.setItem('adminTab', 'reels_config'); sessionStorage.setItem('adminView', 'admin'); setSidebarOpen(false); }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="m9 8 6 4-6 4Z" />
            </svg>
            Cấu hình Reels
          </li>
          <li
            className={`menu-item ${activeTab === 'zalo_bot' ? 'active' : ''}`}
            onClick={() => { setActiveTab('zalo_bot'); sessionStorage.setItem('adminTab', 'zalo_bot'); sessionStorage.setItem('adminView', 'admin'); setSidebarOpen(false); }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <rect width="5" height="5" x="3" y="3" rx="1" />
              <rect width="5" height="5" x="16" y="3" rx="1" />
              <rect width="5" height="5" x="3" y="16" rx="1" />
              <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
              <path d="M21 21v.01" />
              <path d="M12 7v3a2 2 0 0 1-2 2H7" />
              <path d="M3 12h.01" />
              <path d="M12 3h.01" />
              <path d="M12 16v.01" />
              <path d="M16 12h1" />
              <path d="M21 12v.01" />
              <path d="M12 21v-1" />
            </svg>
            Kết Nối Bot Zalo
          </li>
        </ul>

        <div className="sidebar-footer">
          <div className="sidebar-user-card">
            <div className="sidebar-user-avatar-wrap">
              {user?.avatarUrl ? (
                <img 
                  src={user.avatarUrl} 
                  alt={user?.fullName || 'Avatar'} 
                  referrerPolicy="no-referrer"
                  className="sidebar-user-avatar"
                />
              ) : (
                <div className="sidebar-user-avatar-placeholder">
                  {(user?.fullName || 'PT').substring(0, 2).toUpperCase()}
                </div>
              )}
              <span className="sidebar-user-status-dot" title="Đang trực tuyến"></span>
            </div>

            <div className="sidebar-user-info">
              <div className="sidebar-user-name" title={user?.fullName || 'Tài khoản'}>
                {user?.fullName || 'Thắng Phạm'}
              </div>
              <div className="sidebar-user-role-badge">
                <span className="sidebar-user-role-icon">✦</span>
                <span>{user?.role || 'SUPER_ADMIN'}</span>
              </div>
            </div>
          </div>

          <button 
            className="sidebar-logout-btn"
            onClick={handleLogout}
            title="Đăng xuất khỏi hệ thống"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>
    </>
  );
}
