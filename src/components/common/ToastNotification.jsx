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

  // Cấu hình icon và màu sắc theo type
  const typeConfig = {
    success: { icon: 'fa-circle-check', color: '#22c55e' },
    warning: { icon: 'fa-triangle-exclamation', color: '#ea580c' },
    error: { icon: 'fa-circle-xmark', color: '#ef4444' },
    info: { icon: 'fa-circle-info', color: '#3b82f6' }
  }[type] || { icon: 'fa-circle-info', color: '#3b82f6' };

  return (
    <div className="modern-center-toast-overlay">
      <div
        className={`modern-center-toast ${isExiting ? 'is-exiting' : ''}`}
        role="alert"
      >
        {/* Icon trạng thái */}
        <i
          className={`fa-solid ${typeConfig.icon}`}
          style={{ color: typeConfig.color, fontSize: '16px', flexShrink: 0 }}
        ></i>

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
            background: 'var(--bg-main, rgba(0,0,0,0.06))',
            border: 'none',
            borderRadius: '50%',
            width: '24px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '11px',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            flexShrink: 0,
            transition: 'all 0.15s ease',
            padding: 0
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text-bright)';
            e.currentTarget.style.background = 'rgba(0,0,0,0.12)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-muted)';
            e.currentTarget.style.background = 'var(--bg-main, rgba(0,0,0,0.06))';
          }}
          title="Đóng thông báo"
        >
          ✕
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
