import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';

export default function ToastNotification() {
  const { toast, setToast } = useApp();
  const [currentToast, setCurrentToast] = useState(null);
  const [isExiting, setIsExiting] = useState(false);
  const timerRef = useRef(null);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsExiting(false);
      setCurrentToast(null);
      setToast(null);
    }, 200);
  };

  useEffect(() => {
    if (toast && toast.message) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setCurrentToast(toast);
      setIsExiting(false);

      // Tự động tắt sau thời gian quy định
      const duration = toast.type === 'error' ? 3800 : 3000;
      timerRef.current = setTimeout(() => {
        handleDismiss();
      }, duration);
    } else if (!toast) {
      if (currentToast && !isExiting) {
        handleDismiss();
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [toast]);

  if (!currentToast) return null;

  const type = currentToast.type || 'info';
  const duration = type === 'error' ? 3800 : 3000;

  // Cấu hình icon SVG sắc nét và màu sắc theo type
  const typeConfig = {
    success: {
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.14)',
      border: 'rgba(16, 185, 129, 0.3)',
      svg: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      ),
    },
    warning: {
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.14)',
      border: 'rgba(245, 158, 11, 0.3)',
      svg: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
          <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        </svg>
      ),
    },
    error: {
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.14)',
      border: 'rgba(239, 68, 68, 0.3)',
      svg: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      ),
    },
    info: {
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.14)',
      border: 'rgba(59, 130, 246, 0.3)',
      svg: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      ),
    },
  }[type] || {
    color: '#3b82f6',
    bg: 'rgba(59, 130, 246, 0.14)',
    border: 'rgba(59, 130, 246, 0.3)',
    svg: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
    ),
  };

  return (
    <div className="modern-center-toast-overlay">
      <div
        className={`modern-center-toast ${isExiting ? 'is-exiting' : ''}`}
        role="alert"
        style={{ borderColor: typeConfig.border }}
      >
        {/* Icon trạng thái */}
        <div
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '10px',
            background: typeConfig.bg,
            color: typeConfig.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {typeConfig.svg}
        </div>

        {/* Nội dung thông báo */}
        <div style={{
          flex: 1,
          lineHeight: '1.45',
          fontSize: '13px',
          color: 'var(--text-bright)',
          fontWeight: '600',
          whiteSpace: 'pre-line',
          wordBreak: 'break-word',
          textAlign: 'left'
        }}>
          {currentToast.message}
        </div>

        {/* Nút X tắt thông báo */}
        <button
          type="button"
          onClick={handleDismiss}
          style={{
            background: 'transparent',
            border: 'none',
            borderRadius: '8px',
            width: '26px',
            height: '26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'all 0.15s ease',
            padding: 0
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text-bright)';
            e.currentTarget.style.background = 'rgba(148, 163, 184, 0.16)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-muted)';
            e.currentTarget.style.background = 'transparent';
          }}
          title="Đóng thông báo"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        {/* Thanh đếm ngược thời gian tự tắt */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            height: '2.5px',
            background: typeConfig.color,
            animation: `toastProgressAnim ${duration}ms linear forwards`,
            borderBottomLeftRadius: '12px'
          }}
        />
      </div>
    </div>
  );
}
