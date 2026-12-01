import React from 'react';
import { createPortal } from 'react-dom';

export default function DatDonRulesModal({
  isOpen,
  onClose,
  title = 'Nội Quy Đặt Hàng',
  imageUrl = '',
  content = '',
  apiRoot = '',
  confirmText = 'Tôi Đã Hiểu Và Đồng Ý',
  isPreview = false
}) {
  if (!isOpen) return null;

  const resolveImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('blob:') || url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    const root = apiRoot || '';
    return `${root}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const resolvedImg = resolveImageUrl(imageUrl);

  const renderFormattedContent = (text) => {
    if (!text || !text.trim()) return null;

    return text.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) {
        return <div key={idx} style={{ height: '8px' }} />;
      }

      const linkRegex = /\[(.*?)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s]+)/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = linkRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }

        if (match[1] && match[2]) {
          parts.push(
            <a
              key={match.index}
              href={match[2]}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#ea580c', fontWeight: '700', textDecoration: 'underline' }}
            >
              {match[1]} <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '10px', marginLeft: '3px' }}></i>
            </a>
          );
        } else if (match[3]) {
          parts.push(
            <a
              key={match.index}
              href={match[3]}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#ea580c', fontWeight: '600', textDecoration: 'underline' }}
            >
              {match[3]}
            </a>
          );
        }
        lastIndex = linkRegex.lastIndex;
      }

      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }

      const processedParts = parts.map((part, pIdx) => {
        if (typeof part !== 'string') return part;
        const boldRegex = /\*\*(.*?)\*\*/g;
        const subParts = [];
        let bLast = 0;
        let bMatch;
        while ((bMatch = boldRegex.exec(part)) !== null) {
          if (bMatch.index > bLast) {
            subParts.push(part.substring(bLast, bMatch.index));
          }
          subParts.push(
            <strong key={bMatch.index} style={{ fontWeight: '800', color: 'var(--text-bright, #0f172a)' }}>
              {bMatch[1]}
            </strong>
          );
          bLast = boldRegex.lastIndex;
        }
        if (bLast < part.length) {
          subParts.push(part.substring(bLast));
        }
        return <React.Fragment key={pIdx}>{subParts}</React.Fragment>;
      });

      return (
        <p key={idx} style={{ margin: '0 0 6px 0', fontSize: '13.5px', lineHeight: '1.65', color: 'var(--text-main, #334155)' }}>
          {processedParts}
        </p>
      );
    });
  };

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
        background: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)'
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          background: 'var(--bg-card, #ffffff)',
          borderRadius: '20px',
          border: '1px solid var(--border-color, #e2e8f0)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color, #e2e8f0)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <i className="fa-solid fa-file-shield" style={{ color: '#ea580c', fontSize: '16px', flexShrink: 0 }}></i>
            <h3 style={{
              margin: 0,
              fontSize: '15.5px',
              fontWeight: '800',
              color: 'var(--text-bright, #0f172a)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {title || 'Nội Quy Đặt Hàng'}
            </h3>
            {isPreview && (
              <span style={{
                fontSize: '10.5px',
                fontWeight: '700',
                padding: '2px 8px',
                borderRadius: '8px',
                background: 'rgba(148, 163, 184, 0.16)',
                color: 'var(--text-muted, #64748b)',
                flexShrink: 0
              }}>
                Xem trước
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              border: '1px solid var(--border-color, #e2e8f0)',
              background: 'var(--bg-main, #f8fafc)',
              color: 'var(--text-muted, #64748b)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '14px',
              flexShrink: 0
            }}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Body (cuộn mượt cả ảnh và chữ để khách dễ đọc) */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}
        >
          {resolvedImg && (
            <div
              style={{
                borderRadius: '14px',
                overflow: 'hidden',
                border: '1px solid var(--border-color, #e2e8f0)',
                background: 'var(--bg-main, #0f172a)',
                textAlign: 'center'
              }}
            >
              <img
                src={resolvedImg}
                alt={title || 'Ảnh nội quy đặt hàng'}
                title="Bấm để mở xem ảnh kích thước đầy đủ"
                onClick={() => window.open(resolvedImg, '_blank', 'noopener,noreferrer')}
                onError={(e) => {
                  e.currentTarget.parentElement.style.display = 'none';
                }}
                style={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: '420px',
                  objectFit: 'contain',
                  display: 'block',
                  cursor: 'zoom-in'
                }}
              />
              <div style={{
                padding: '6px 10px',
                fontSize: '11px',
                color: 'var(--text-muted, #64748b)',
                borderTop: '1px solid var(--border-color, #e2e8f0)',
                background: 'var(--bg-card, #ffffff)'
              }}>
                <i className="fa-solid fa-magnifying-glass-plus" style={{ marginRight: '5px' }}></i>
                Bấm vào ảnh để phóng to xem chi tiết
              </div>
            </div>
          )}

          {content && content.trim() ? (
            <div
              style={{
                padding: '14px 16px',
                borderRadius: '12px',
                background: 'var(--bg-main, #f8fafc)',
                border: '1px solid var(--border-color, #e2e8f0)'
              }}
            >
              {renderFormattedContent(content)}
            </div>
          ) : (
            !resolvedImg && (
              <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted, #64748b)', fontSize: '13px' }}>
                Đang tải nội quy đặt hàng...
              </div>
            )
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid var(--border-color, #e2e8f0)',
            background: 'var(--bg-card, #ffffff)'
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              width: '100%',
              height: '42px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              color: '#ffffff',
              fontWeight: '700',
              fontSize: '13.5px',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(234, 88, 12, 0.25)'
            }}
          >
            {isPreview ? 'Đóng Xem Trước' : confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
