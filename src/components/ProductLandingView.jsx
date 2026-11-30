import React, { useEffect, useState } from "react";
import MobileBottomNav from "./common/MobileBottomNav";
import ThemeToggle from "./common/ThemeToggle";

export function ProductLandingView({ code, apiRoot = "" }) {
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [copiedAff, setCopiedAff] = useState(false);
  const [copiedReel, setCopiedReel] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    // Tự động bóc tách mã code từ URL (hỗ trợ cả /p/code, /p/code?params, /s/code, query params)
    let targetCode = code;
    if (!targetCode) {
      const path = window.location.pathname;
      if (path.includes("/p/")) {
        const part = path.substring(path.indexOf("/p/") + 3);
        targetCode = part.split("/")[0].split("?")[0].split("#")[0].trim();
      } else if (path.includes("/s/")) {
        const part = path.substring(path.indexOf("/s/") + 3);
        targetCode = part.split("/")[0].split("?")[0].split("#")[0].trim();
      } else {
        const params = new URLSearchParams(window.location.search);
        targetCode = params.get("code") || params.get("p") || params.get("c") || params.get("q");
      }
    }

    if (!targetCode) {
      setError("Mã liên kết sản phẩm không hợp lệ.");
      setLoading(false);
      return;
    }

    const fetchInfo = async () => {
      try {
        const root = apiRoot || (import.meta.env.PROD ? "" : "http://localhost:8080");
        
        // Thử gọi endpoint chi tiết sản phẩm
        let res = await fetch(`${root}/api/short-link/info/${targetCode}`).catch(() => null);
        if (!res || !res.ok) {
          res = await fetch(`${root}/api/public/short-link/info/${targetCode}`).catch(() => null);
        }

        if (res && res.ok) {
          const data = await res.json();
          setInfo(data);
        } else {
          // Fallback sang endpoint giải mã link
          let res2 = await fetch(`${root}/api/public/short-link/${targetCode}`).catch(() => null);
          if (!res2 || !res2.ok) {
            res2 = await fetch(`${root}/api/short-link/resolve/${targetCode}`).catch(() => null);
          }

          if (res2 && res2.ok) {
            const data2 = await res2.json();
            const longUrl = data2.data || data2.longUrl || "";
            setInfo({
              code: targetCode,
              longUrl: longUrl,
              productName: "Sản phẩm tiếp thị hoàn tiền",
              platform: "SHOPEE",
              rawCommissionMoney: 0,
              netCommissionMoney: 0
            });
          } else {
            setError("Liên kết không tồn tại hoặc đã hết hạn.");
          }
        }
      } catch (e) {
        console.error("Lỗi khi tải thông tin sản phẩm:", e);
        setError("Không thể kết nối đến máy chủ.");
      } finally {
        setLoading(false);
      }
    };

    fetchInfo();
  }, [code, apiRoot]);

  // Sao chép link affiliate dài trực tiếp
  const handleCopyAffiliateLink = () => {
    if (info && info.longUrl) {
      navigator.clipboard.writeText(info.longUrl);
      setCopiedAff(true);
      setTimeout(() => setCopiedAff(false), 2000);
    }
  };

  // Mở link Reels hoặc copy link Reels
  const handleOpenReel = () => {
    if (info && info.reelUrl) {
      window.open(info.reelUrl, "_blank");
    } else if (info && info.longUrl) {
      window.location.href = info.longUrl;
    }
  };

  const handleCopyReelLink = () => {
    const targetLink = (info && info.reelUrl) ? info.reelUrl : (info?.longUrl || "");
    if (targetLink) {
      navigator.clipboard.writeText(targetLink);
      setCopiedReel(true);
      setTimeout(() => setCopiedReel(false), 2000);
    }
  };

  const handleOpenTarget = () => {
    if (info && info.longUrl) {
      // Mở trực tiếp link dài affiliate để app Shopee kích hoạt mở app ngay lập tức
      window.location.href = info.longUrl;
    }
  };

  const handleGoUserWallet = () => {
    const zaloId = info?.subId ? encodeURIComponent(info.subId.trim()) : "";
    if (zaloId) {
      window.location.href = `/?view=lookup&zaloId=${zaloId}`;
    } else {
      window.location.href = "/?view=lookup";
    }
  };

  const formatVnd = (num) => {
    if (!num || isNaN(num)) return "0đ";
    return Math.round(num).toLocaleString("vi-VN") + "đ";
  };

  if (loading) {
    return (
      <div className="sym-container">
        <style>{symuesLandingStyles}</style>
        <div className="sym-loading-box">
          <div className="sym-spinner"></div>
          <p className="sym-loading-title">28SYMUES AFFILIATE</p>
          <p className="sym-loading-sub">Đang đồng bộ dữ liệu hoa hồng sản phẩm...</p>
        </div>
      </div>
    );
  }

  if (error || !info) {
    return (
      <div className="sym-container">
        <style>{symuesLandingStyles}</style>
        <div className="sym-error-card">
          <div className="sym-error-icon">⚠️</div>
          <h2 className="sym-error-title">Không tìm thấy sản phẩm</h2>
          <p className="sym-error-desc">{error || "Liên kết này không tồn tại hoặc đã quá hạn."}</p>
          <button type="button" onClick={() => (window.location.href = "/?view=lookup")} className="sym-btn-primary">
            🔍 Tra cứu đơn hàng của bạn
          </button>
        </div>
      </div>
    );
  }

  const rawComm = info.rawCommissionMoney || 0;
  const productPrice = info.productPrice || 0;
  const shopeeComm = info.shopeeCommissionMoney || 0;
  const sellerComm = info.sellerCommissionMoney || 0;
  const hasSplit = shopeeComm > 0 || sellerComm > 0;

  const formatRate = (rate) => {
    if (!rate) return "";
    const s = String(rate).trim();
    if (/^\d+(\.\d+)?$/.test(s)) return s + "%";
    return s;
  };

  const shopeeRate = formatRate(info.shopeeRateText) || (shopeeComm > 0 && productPrice > 0 ? `${Math.round((shopeeComm / productPrice) * 100)}%` : (hasSplit ? "0%" : formatRate(info.commissionRateText) || "0%"));
  const sellerRate = formatRate(info.sellerRateText) || (sellerComm === 0 ? "0%" : (productPrice > 0 ? `${Math.round((sellerComm / productPrice) * 100)}%` : "0%"));
  const totalRate = formatRate(info.commissionRateText) || (productPrice > 0 && (shopeeComm + sellerComm) > 0 ? `${Math.round(((shopeeComm + sellerComm) / productPrice) * 100)}%` : shopeeRate);

  const isTiktok = (info.platform || "").toUpperCase().includes("TIKTOK");
  const platformName = isTiktok ? "TikTok Shop" : "Shopee";
  const displayHost = "28symues.store";

  // Tính toán hoa hồng khi mua qua Reels (Hoa hồng Shopee tăng từ 2.5% lên 7.5%, trần tối đa 40.000đ)
  const isShopee = !isTiktok;
  const shopeeRateNum = parseFloat(String(shopeeRate || "").replace("%", "")) || 0;
  const isHighShopeeRate = shopeeRateNum > 2.5;

  // Trạng thái BẬT/TẮT tính năng Reels: Tự động bỏ qua ngành thời trang có hoa hồng sàn cao (> 2.5%) và sản phẩm không có hoa hồng
  const isNoCommission = (info.commissionText || "").toLowerCase().includes("không có hoa hồng") ||
    (rawComm <= 0 && shopeeComm <= 0 && sellerComm <= 0 && (!info.commissionRateText || info.commissionRateText === "0%"));
  const hasCommission = !isNoCommission;
  
  // Backend là nguồn chuẩn nhất (đã check cấu hình bật/tắt Reels, check khoảng giá, check loại trừ thời trang)
  const isReelsEligibleFromBackend = info.reelsActive === true || Boolean(info.reelUrl && String(info.reelUrl).trim());
  const isReelsEligibleFallback = info.reelsActive !== false && !isHighShopeeRate;
  const isReelsEnabled = isShopee && hasCommission && (isReelsEligibleFromBackend || isReelsEligibleFallback);

  const sellerRateNum = parseFloat(String(sellerRate || "").replace("%", "")) || 0;
  const reelsShopeeRateNum = 7.5;
  const reelsTotalRateNum = sellerRateNum + reelsShopeeRateNum;
  const reelsTotalRateText = `${Number.isInteger(reelsTotalRateNum) ? reelsTotalRateNum : reelsTotalRateNum.toFixed(1)}%`;
  
  const reelsExtraRateNum = Math.max(0, reelsTotalRateNum - (sellerRateNum + shopeeRateNum));
  const reelsExtraRateText = reelsExtraRateNum > 0 
    ? `+${Number.isInteger(reelsExtraRateNum) ? reelsExtraRateNum : reelsExtraRateNum.toFixed(1)}%` 
    : "+5%";

  const reelsShopeeComm = productPrice > 0 
    ? Math.min(Math.round(productPrice * (reelsShopeeRateNum / 100)), 40000) 
    : (shopeeComm > 0 ? Math.min(Math.round((shopeeComm / 2.5) * 7.5), 40000) : 0);
  const reelsTotalComm = sellerComm + reelsShopeeComm;

  return (
    <div className="sym-container">
      <style>{symuesLandingStyles}</style>

      {/* Header App Bar: Logo bên trái, Tên miền bên phải (tách sang 2 bên) */}
      <header className="sym-header">
        <div className="sym-header-left">
          <button 
            type="button" 
            className="sym-header-back" 
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                window.location.href = "/";
              }
            }} 
            title="Quay lại"
          >
            ‹
          </button>
          <img 
            src="/28symueslogomanin.png" 
            alt="28Symues Logo" 
            className="sym-brand-logo-img" 
            onClick={() => (window.location.href = "/")}
            onError={(e) => { e.target.src = "/MAIN.png"; }} 
          />
        </div>
        <div className="sym-header-right">
          <ThemeToggle style={{ width: '34px', height: '34px' }} />
          <span className="sym-brand-domain-badge" onClick={() => (window.location.href = "/")}>{displayHost}</span>
        </div>
      </header>

      <main className="sym-main">
        {/* User Card: Avatar favicon (/favaicon28symues.png) tròn tròn, hiển thị trọn vẹn tên thành viên */}
        <div className="sym-card sym-user-card" onClick={handleGoUserWallet} title="Tra cứu ví và đơn hàng">
          <div className="sym-user-left">
            <div className="sym-user-avatar-wrap">
              <img 
                src="/favaicon28symues.png" 
                alt="28Symues" 
                className="sym-user-avatar-img" 
              />
            </div>
            <div className="sym-user-meta">
              <div className="sym-user-greeting">
                Xin chào, <span className="sym-user-name">{info.senderName || "Phạm Thắng"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Product Card */}
        <div className="sym-card sym-product-card">
          {/* Product Header: Image (Đã bỏ thẻ Shopee Xtra) & Title (Đậm nét không bị mờ trên điện thoại) */}
          <div className="sym-prod-top">
            <div className="sym-img-container">
              {info.imageUrl && !imgError ? (
                <img 
                  src={info.imageUrl} 
                  alt={info.productName} 
                  className="sym-prod-img" 
                  onError={() => setImgError(true)} 
                />
              ) : (
                <div className="sym-prod-fallback">
                  <img src="/favaicon28symues.png" alt="Fallback Product" className="sym-fallback-img" />
                </div>
              )}
            </div>

            <div className="sym-prod-info">
              <span className="sym-platform-badge">
                <img 
                  src={isTiktok ? "/tiktok-icon.svg" : "/shopee-icon.svg"} 
                  alt="" 
                  className="sym-platform-icon" 
                  onError={(e) => { e.target.style.display = 'none'; }} 
                />
                Mua trên {platformName}
              </span>
              <h1 className="sym-prod-title">{info.productName || "Sản phẩm tiếp thị hoàn tiền 28Symues"}</h1>
            </div>
          </div>

          {/* Mẹo nhận thêm hoa hồng qua Reels (Đưa lên trên đầu để người dùng vào là thấy ngay trên điện thoại) */}
          {isReelsEnabled && (
            <div className="sym-reels-top-tip">
              <span className="sym-reels-tip-fire">🔥</span>
              <span className="sym-reels-tip-text">
                <strong>Mẹo nhận thêm {reelsExtraRateText} hoa hồng:</strong> Mua qua <strong>Reels Facebook</strong> để hoa hồng sàn Shopee được nhận đến <strong>7.5%</strong> (hoa hồng Shop giữ nguyên)!
              </span>
            </div>
          )}

          {/* Bảng Hoa Hồng Sản Phẩm (Đã căn thẳng hàng cột % hoa hồng) */}
          <div className="sym-breakdown-box">
            <div className="sym-breakdown-title">
              <span>📊 THÔNG TIN HOA HỒNG SẢN PHẨM</span>
            </div>

            <div className="sym-breakdown-grid">
              {/* Giá tham khảo nếu có */}
              {productPrice > 0 && (
                <>
                  <div className="sym-row-label">
                    <span className="sym-row-bullet">💵</span>
                    <span>Giá tham khảo:</span>
                  </div>
                  <div className="sym-amt-col sym-val-price" style={{ gridColumn: '2 / span 2', textAlign: 'right' }}>
                    đ{formatVnd(productPrice)}
                  </div>
                </>
              )}

              {/* TRƯỜNG HỢP 1: KHI TẮT TÍNH NĂNG REELS (HOẶC SP KHÔNG ÁP DỤNG REELS) -> GIAO DIỆN NGUYÊN BẢN CŨ */}
              {!isReelsEnabled ? (
                <>
                  {hasSplit && (
                    <>
                      <div className="sym-row-label">
                        <span className="sym-row-bullet">🔸</span>
                        <span>Hoa hồng Shopee:</span>
                      </div>
                      <div className="sym-rate-col sym-rate-shopee">
                        {shopeeRate}
                      </div>
                      <div className="sym-amt-col sym-val-sub">
                        ~ {formatVnd(shopeeComm)}
                      </div>

                      <div className="sym-row-label">
                        <span className="sym-row-bullet">🔹</span>
                        <span>Hoa hồng Shop:</span>
                      </div>
                      <div className="sym-rate-col sym-rate-seller">
                        {sellerRate}
                      </div>
                      <div className="sym-amt-col sym-val-sub">
                        ~ {formatVnd(sellerComm)}
                      </div>
                    </>
                  )}

                  {/* Dòng Tổng hoa hồng */}
                  <div className="sym-row-label sym-label-total">
                    <span className="sym-row-bullet">💰</span>
                    <span><strong>Tổng hoa hồng:</strong></span>
                  </div>
                  <div className="sym-rate-col sym-rate-total">
                    {totalRate}
                  </div>
                  <div className="sym-amt-col sym-val-total">
                    ~ {rawComm > 0 ? formatVnd(rawComm) : "Chờ cập nhật"}
                  </div>
                </>
              ) : (
                /* TRƯỜNG HỢP 2: KHI BẬT REELS -> PHÂN TÁCH RÕ RÀNG SHOP / SHOPEE THƯỜNG / SHOPEE REELS */
                <>
                  {/* 1. Hoa hồng Shop (Cố định ở cả 2 cách mua - chỉ hiện nếu có hoa hồng Shop) */}
                  {(sellerComm > 0 || (sellerRate && sellerRate !== "0%")) && (
                    <>
                      <div className="sym-row-label">
                        <span className="sym-row-bullet">🔹</span>
                        <span>Hoa hồng Shop:</span>
                      </div>
                      <div className="sym-rate-col sym-rate-seller">
                        {sellerRate}
                      </div>
                      <div className="sym-amt-col sym-val-sub">
                        ~ {formatVnd(sellerComm)}
                      </div>
                    </>
                  )}

                  {/* 2. Khối Mua Shopee Thường */}
                  <div style={{ gridColumn: '1 / span 3', margin: '4px 0', borderTop: '1px dashed var(--border-color, #e2e8f0)', paddingTop: '6px' }}>
                    <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted, #64748b)', textTransform: 'uppercase', letterSpacing: '0.3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span>🛒 Khi mua Shopee thường:</span>
                    </span>
                  </div>

                  <div className="sym-row-label" style={{ paddingLeft: '8px' }}>
                    <span className="sym-row-bullet">🔸</span>
                    <span>Hoa hồng Shopee:</span>
                  </div>
                  <div className="sym-rate-col sym-rate-shopee">
                    {shopeeRate}
                  </div>
                  <div className="sym-amt-col sym-val-sub">
                    ~ {formatVnd(shopeeComm)}
                  </div>

                  <div className="sym-row-label sym-label-total" style={{ paddingLeft: '8px' }}>
                    <span className="sym-row-bullet">💰</span>
                    <span><strong>Tổng hoa hồng:</strong></span>
                  </div>
                  <div className="sym-rate-col sym-rate-total">
                    {totalRate}
                  </div>
                  <div className="sym-amt-col sym-val-total">
                    ~ {rawComm > 0 ? formatVnd(rawComm) : "Chờ cập nhật"}
                  </div>

                  {/* 3. Khối Mua qua Reels (Hoa hồng Shopee tăng vọt từ 2.5% lên 7.5%) */}
                  <div style={{ gridColumn: '1 / span 3', margin: '6px 0 4px 0', borderTop: '1.5px solid rgba(184, 80, 66, 0.25)', paddingTop: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: '800', color: '#B85042', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <i className="fa-brands fa-facebook" style={{ fontSize: '12px' }}></i>
                        <span>Khi mua qua Reels Facebook:</span>
                      </span>
                      <span className="sym-badge-reels-text" style={{ fontSize: '11px', fontWeight: '800', color: '#B85042' }}>
                        {reelsExtraRateText} Shopee 🔥
                      </span>
                    </div>
                  </div>

                  <div className="sym-row-label" style={{ paddingLeft: '8px', color: '#B85042' }}>
                    <span className="sym-row-bullet">🔸</span>
                    <span>Shopee Reels (tăng lên):</span>
                  </div>
                  <div className="sym-rate-col" style={{ color: '#B85042', fontWeight: '800' }}>
                    7.5%
                  </div>
                  <div className="sym-amt-col sym-val-sub" style={{ color: '#B85042', fontWeight: '800' }}>
                    ~ {reelsShopeeComm > 0 ? formatVnd(reelsShopeeComm) : "Chờ cập nhật"}
                  </div>

                  <div className="sym-row-label sym-label-reels" style={{ paddingLeft: '8px', color: '#B85042', fontWeight: '800' }}>
                    <span className="sym-row-bullet">🎬</span>
                    <span><strong>Tổng nhận qua Reels:</strong></span>
                  </div>
                  <div className="sym-rate-col sym-rate-reels" style={{ color: '#B85042', fontWeight: '900' }}>
                    {reelsTotalRateText}
                  </div>
                  <div className="sym-amt-col sym-val-reels" style={{ color: '#B85042', fontWeight: '900' }}>
                    ~ {reelsTotalComm > 0 ? formatVnd(reelsTotalComm) : "Chờ cập nhật"}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* HÀNG NÚT: GỒM 2 HÀNG THẲNG TẮP VỚI NHAU, THU GỌN VỪA VẶN */}
          <div className="sym-action-container">
            {/* Hàng 1: Mua ngay trên Shopee + Copy link (thẳng hàng) */}
            <div className="sym-action-row">
              <button type="button" className="sym-btn-cta-main" onClick={handleOpenTarget}>
                <div className="sym-cta-glow"></div>
                <div className="sym-cta-body">
                  <div className="sym-cta-icon-box">
                    <svg className="sym-cta-shopee-svg" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h14v12zm-7-8c-1.66 0-3-1.34-3-3H7c0 2.76 2.24 5 5 5s5-2.24 5-5h-2c0 1.66-1.34 3-3 3z" />
                    </svg>
                  </div>
                  <span className="sym-cta-title-text">
                    Mua ngay trên {platformName}
                  </span>
                  <i className="fa-solid fa-chevron-right sym-cta-arrow"></i>
                </div>
              </button>

              <button 
                type="button" 
                className={`sym-btn-copy-aff-row ${copiedAff ? "is-copied" : ""}`} 
                onClick={handleCopyAffiliateLink} 
                title="Sao chép link affiliate Shopee"
              >
                {copiedAff ? (
                  <>
                    <i className="fa-solid fa-check sym-copy-icon"></i>
                    <span>Đã chép</span>
                  </>
                ) : (
                  <>
                    <i className="fa-regular fa-copy sym-copy-icon"></i>
                    <span>Copy link</span>
                  </>
                )}
              </button>
            </div>

            {/* Hàng 2: Mua qua Reels (+5% HH) + Copy link Reels (Chỉ hiện khi tính năng Reels BẬT) */}
            {isReelsEnabled && (
              <>
                <div className="sym-action-row sym-action-row-reels">
                  <button type="button" className="sym-btn-cta-reels" onClick={handleOpenReel}>
                    <div className="sym-cta-glow"></div>
                    <div className="sym-cta-body">
                      <div className="sym-cta-icon-box sym-icon-box-reels">
                        <i className="fa-brands fa-facebook" style={{ fontSize: '13px', color: '#ffffff' }}></i>
                      </div>
                      <span className="sym-cta-title-text">
                        Mua qua Reels ({reelsExtraRateText} HH)
                      </span>
                      <i className="fa-solid fa-chevron-right sym-cta-arrow"></i>
                    </div>
                  </button>

                  <button 
                    type="button" 
                    className={`sym-btn-copy-reels-row ${copiedReel ? "is-copied" : ""}`} 
                    onClick={handleCopyReelLink} 
                    title="Sao chép link Reels"
                  >
                    {copiedReel ? (
                      <>
                        <i className="fa-solid fa-check sym-copy-icon"></i>
                        <span>Đã chép</span>
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-copy sym-copy-icon"></i>
                        <span>Copy link Reels</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Hướng dẫn chọn bình luận mới nhất khi mua qua Reels */}
                <div className="sym-reels-hint-box">
                  <i className="fa-solid fa-circle-info sym-reels-hint-icon"></i>
                  <span className="sym-reels-hint-text">
                    Khi mở Facebook Reel ➔ Bấm vào <strong>Bình luận</strong> ➔ Chọn mục <strong>"Bình luận mới nhất"</strong> để thấy link mua của bạn ở trên cùng nhé!
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mẹo Nhận Hoa Hồng Chuẩn 100% (Đã căn chỉnh không bể dòng & cập nhật chú thích ấn link lần 2) */}
        <div className="sym-card sym-guide-card">
          <div className="sym-guide-header">
            <span className="sym-guide-title">💡 Mẹo nhỏ nhận hoa hồng chuẩn 100%:</span>
          </div>

          <div className="sym-tips-box">
            <div className="sym-tip-step">
              <span className="sym-tip-bullet">❌</span>
              <span className="sym-tip-text"><strong>Xóa sp cũ trong giỏ</strong> (nếu đã lỡ thêm từ trước).</span>
            </div>
            <div className="sym-tip-step">
              <span className="sym-tip-bullet">➔</span>
              <span className="sym-tip-text"><strong>Bấm link vào App Shopee</strong> (nên ấn vào link lần 2 tăng tỉ lệ).</span>
            </div>
            <div className="sym-tip-step">
              <span className="sym-tip-bullet">➔</span>
              <span className="sym-tip-text"><strong>Mua ngay (không xem Live/Video giữa chừng)</strong> nhé sếp ơi!</span>
            </div>
          </div>
        </div>
      </main>

      {/* Floating Zalo Contact Button như trên website chính */}
      <a 
        href="https://zalo.me/g/0p083nqqoordpki9zgvy" 
        target="_blank" 
        rel="noreferrer" 
        className="sym-floating-zalo"
        title="Chat Zalo hỗ trợ hoàn tiền"
      >
        <div className="sym-floating-zalo-inner">
          <span className="sym-zalo-text-icon">Zalo</span>
          <span className="sym-zalo-online-dot"></span>
        </div>
      </a>

      {/* Menu Chân Trang ĐỒNG BỘ 100% VỚI WEBSITE HIỆN TẠI */}
      <MobileBottomNav />
    </div>
  );
}

const symuesLandingStyles = `
/* ==========================================================================
   28SYMUES AFFILIATE - PRODUCT LANDING VIEW
   Palette: Amber/Orange (#f97316 / #ea580c), Dark Navy (#101828), Cream Warm (#fffaf5)
   ========================================================================== */

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: #f7f3ed;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  color: #101828;
  -webkit-font-smoothing: antialiased;
}

.sym-container {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background: linear-gradient(180deg, #fffaf5 0%, #fff6ee 30%, #fdf2e9 100%);
  position: relative;
  padding-bottom: 96px;
  box-shadow: 0 0 50px rgba(234, 88, 12, 0.08), 0 0 20px rgba(0, 0, 0, 0.04);
}

/* Loading Box */
.sym-loading-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  padding: 24px;
  text-align: center;
}

.sym-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #ffedd5;
  border-top-color: #ea580c;
  border-right-color: #f97316;
  border-radius: 50%;
  animation: sym-spin 0.75s cubic-bezier(0.68, -0.55, 0.27, 1.55) infinite;
  margin-bottom: 20px;
}

@keyframes sym-spin {
  to { transform: rotate(360deg); }
}

.sym-loading-title {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #ea580c;
  margin-bottom: 6px;
}

.sym-loading-sub {
  font-size: 13px;
  color: #64748b;
}

/* Error Card */
.sym-error-card {
  background: #ffffff;
  border-radius: 24px;
  padding: 36px 24px;
  margin: 60px 20px;
  text-align: center;
  box-shadow: 0 10px 30px rgba(234, 88, 12, 0.08);
  border: none;
}

.sym-error-icon {
  font-size: 44px;
  margin-bottom: 12px;
}

.sym-error-title {
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 8px;
}

.sym-error-desc {
  font-size: 13.5px;
  color: #64748b;
  margin-bottom: 24px;
  line-height: 1.5;
}

.sym-btn-primary {
  display: inline-block;
  background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
  color: #ffffff;
  font-weight: 700;
  font-size: 14px;
  padding: 12px 24px;
  border-radius: 14px;
  border: none;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(234, 88, 12, 0.35);
  transition: transform 0.15s ease;
}

.sym-btn-primary:active {
  transform: scale(0.98);
}

/* Header App Bar: Logo bên trái, Tên miền bên phải (tách sang 2 bên) */
.sym-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: none;
  position: sticky;
  top: 0;
  z-index: 50;
  min-height: 60px;
}

.sym-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sym-header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sym-header-back {
  background: transparent;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  line-height: 1;
  color: #ea580c;
  cursor: pointer;
  padding-bottom: 2px;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.sym-header-back:hover {
  background: transparent;
  color: #c2410c;
}

.sym-brand-logo-img {
  height: 40px;
  max-width: 145px;
  object-fit: contain;
  filter: drop-shadow(0 2px 4px rgba(234, 88, 12, 0.18));
  cursor: pointer;
}

.sym-brand-domain-badge {
  font-size: 13px;
  font-weight: 800;
  color: #ea580c;
  background: transparent;
  border: none;
  padding: 0;
  letter-spacing: 0.2px;
  box-shadow: none;
  white-space: nowrap;
}

/* Main Content Area */
.sym-main {
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Cards Base */
.sym-card {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 4px 16px rgba(16, 24, 40, 0.04);
  border: none;
  padding: 14px 16px;
}

.sym-user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.sym-user-card:active {
  transform: scale(0.99);
}

.sym-user-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.sym-user-avatar-wrap {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #fff7ed;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(249, 115, 22, 0.15);
}

.sym-user-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.sym-user-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.sym-user-greeting {
  font-size: 13.5px;
  color: #334155;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sym-user-name {
  color: #ea580c;
  font-weight: 800;
}

.sym-user-subid {
  font-size: 12.5px;
  margin-top: 3px;
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sym-subid-label {
  color: #64748b;
  font-weight: 600;
}

.sym-subid-val {
  color: #1e293b;
  font-weight: 800;
  font-family: SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

/* Nút tra cứu ví chỉ để chữ, không viền, không nền */
.sym-btn-check-wallet {
  white-space: nowrap !important;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  color: #ea580c;
  border: none;
  font-size: 13px;
  font-weight: 800;
  padding: 0;
  cursor: pointer;
  box-shadow: none;
  transition: all 0.15s ease;
}

.sym-btn-check-wallet:hover {
  background: transparent;
  color: #c2410c;
  text-decoration: underline;
}

/* Product Card */
.sym-product-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
}

.sym-prod-top {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.sym-img-container {
  width: 98px;
  height: 98px;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
  background: #f8fafc;
  border: none;
}

.sym-prod-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 16px;
}

.sym-prod-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff7ed;
}

.sym-fallback-img {
  width: 65%;
  height: 65%;
  object-fit: contain;
}

.sym-prod-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.sym-platform-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 700;
  color: #ea580c;
  background: transparent;
  border: none;
  padding: 0;
  width: fit-content;
}

.sym-platform-icon {
  width: 13px;
  height: 13px;
}

/* Tên sản phẩm rõ ràng, không bị mờ trên điện thoại */
.sym-prod-title {
  font-size: 14px;
  font-weight: 800;
  color: #0f172a !important;
  -webkit-text-fill-color: #0f172a !important;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-shadow: none !important;
  opacity: 1 !important;
}

/* Top Reels Banner Tip */
.sym-reels-top-tip {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  background: rgba(184, 80, 66, 0.08);
  border: 1px dashed rgba(184, 80, 66, 0.35);
  border-radius: 10px;
  padding: 8px 10px;
}

.sym-reels-tip-fire {
  font-size: 14px;
  line-height: 1.3;
  flex-shrink: 0;
}

.sym-reels-tip-text {
  font-size: 12px;
  line-height: 1.45;
  color: #B85042;
  font-weight: 500;
}

.sym-reels-tip-text strong {
  color: #991b1b;
  font-weight: 800;
}

/* Reels Comment Guide Hint Box */
.sym-reels-hint-box {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  background: rgba(184, 80, 66, 0.08);
  border: 1px dashed rgba(184, 80, 66, 0.35);
  border-radius: 8px;
  padding: 6px 10px;
  margin-top: 4px;
}

.sym-reels-hint-icon {
  font-size: 11px;
  color: #B85042;
  margin-top: 2px;
  flex-shrink: 0;
}

.sym-reels-hint-text {
  font-size: 11px;
  color: #B85042;
  line-height: 1.45;
  font-weight: 500;
}

.sym-reels-hint-text strong {
  color: #991b1b;
  font-weight: 800;
}

/* Commission Breakdown Grid (Căn thẳng hàng tuyệt đối cột % và cột số tiền) */
.sym-breakdown-box {
  background: #fcfcfd;
  border: none;
  border-radius: 16px;
  padding: 8px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sym-breakdown-title {
  display: flex;
  align-items: center;
  font-size: 12px;
  font-weight: 800;
  color: #475467;
  padding-bottom: 2px;
  border-bottom: none;
}

.sym-breakdown-grid {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  row-gap: 10px;
  column-gap: 14px;
  width: 100%;
}

.sym-row-label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #334155;
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
}

.sym-row-bullet {
  font-size: 13px;
}

.sym-rate-col {
  text-align: right;
  font-size: 13.5px;
  font-weight: 800;
  white-space: nowrap;
  min-width: 36px;
}

.sym-rate-shopee {
  color: #ea580c;
}

.sym-rate-seller {
  color: #059669;
}

.sym-rate-total {
  color: #ea580c;
  font-size: 14px;
  font-weight: 900;
}

.sym-amt-col {
  text-align: right;
  white-space: nowrap;
  font-size: 13px;
}

.sym-val-price {
  font-weight: 800;
  color: #0f172a;
}

.sym-val-sub {
  font-weight: 700;
  color: #344054;
  font-size: 13px;
}

.sym-val-total {
  font-weight: 900;
  color: #ea580c;
  font-size: 15px;
}

/* HÀNG NÚT: GỒM 2 HÀNG THẲNG HÀNG NHAU, THU GỌN VỪA VẶN */
.sym-action-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.sym-action-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.sym-btn-cta-main {
  flex: 1.25;
  min-width: 0;
  height: 38px;
  border: none;
  background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
  border-radius: 9px;
  padding: 0 10px;
  color: #ffffff;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(234, 88, 12, 0.32);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sym-btn-cta-main:hover {
  transform: translateY(-1.5px);
  background: linear-gradient(135deg, #fb923c 0%, #f97316 100%);
  box-shadow: 0 6px 18px rgba(234, 88, 12, 0.45);
}

.sym-btn-cta-main:active {
  transform: translateY(0) scale(0.98);
}

.sym-btn-cta-reels {
  flex: 1.25;
  min-width: 0;
  height: 38px;
  border: none;
  background: linear-gradient(135deg, #C88A7A 0%, #B85042 100%);
  border-radius: 9px;
  padding: 0 10px;
  color: #ffffff;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(184, 80, 66, 0.32);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sym-btn-cta-reels:hover {
  transform: translateY(-1.5px);
  background: linear-gradient(135deg, #d49586 0%, #c45b4d 100%);
  box-shadow: 0 6px 18px rgba(184, 80, 66, 0.45);
}

.sym-btn-cta-reels:active {
  transform: translateY(0) scale(0.98);
}

.sym-icon-box-reels {
  background: rgba(255, 255, 255, 0.2) !important;
}

.sym-cta-glow {
  position: absolute;
  top: 0;
  left: -100%;
  width: 50%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transform: skewX(-20deg);
  animation: sym-glow-sweep 3s infinite;
}

@keyframes sym-glow-sweep {
  0% { left: -100%; }
  35%, 100% { left: 160%; }
}

.sym-cta-body {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  position: relative;
  z-index: 2;
  width: 100%;
  min-width: 0;
}

.sym-cta-icon-box {
  width: 20px;
  height: 20px;
  background: rgba(255, 255, 255, 0.22);
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sym-cta-shopee-svg {
  width: 12px;
  height: 12px;
  fill: #ffffff;
}

.sym-cta-title-text {
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: -0.2px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sym-cta-arrow {
  font-size: 9px;
  opacity: 0.9;
  flex-shrink: 0;
}

.sym-btn-cta-main:hover .sym-cta-arrow,
.sym-btn-cta-reels:hover .sym-cta-arrow {
  transform: translateX(2px);
}

/* Nút Copy link cùng hàng */
.sym-btn-copy-aff-row {
  flex: 1;
  min-width: 0;
  height: 38px;
  background: rgba(249, 115, 22, 0.09);
  border: 1.5px solid rgba(249, 115, 22, 0.28);
  color: #ea580c;
  font-size: 12px;
  font-weight: 700;
  padding: 0 8px;
  border-radius: 9px;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: none;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.sym-btn-copy-aff-row:hover {
  background: rgba(249, 115, 22, 0.18);
  border-color: #ea580c;
  color: #c2410c;
  transform: translateY(-1.5px);
}

.sym-btn-copy-aff-row:active {
  transform: translateY(0) scale(0.97);
}

.sym-btn-copy-aff-row.is-copied {
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.35);
  color: #059669;
}

.sym-btn-copy-reels-row {
  flex: 1;
  min-width: 0;
  height: 38px;
  background: rgba(184, 80, 66, 0.09);
  border: 1.5px solid rgba(184, 80, 66, 0.3);
  color: #B85042;
  font-size: 12px;
  font-weight: 700;
  padding: 0 8px;
  border-radius: 9px;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: none;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.sym-btn-copy-reels-row:hover {
  background: rgba(184, 80, 66, 0.18);
  border-color: #B85042;
  color: #993d31;
  transform: translateY(-1.5px);
}

.sym-btn-copy-reels-row:active {
  transform: translateY(0) scale(0.97);
}

.sym-btn-copy-reels-row.is-copied {
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.35);
  color: #059669;
}

.sym-copy-icon {
  font-size: 12px;
  flex-shrink: 0;
}

@media (max-width: 420px) {
  .sym-cta-title-text {
    font-size: 11.5px;
    letter-spacing: -0.3px;
  }
  .sym-btn-cta-main,
  .sym-btn-cta-reels {
    height: 36px;
    padding: 0 6px;
    border-radius: 8px;
  }
  .sym-btn-copy-aff-row,
  .sym-btn-copy-reels-row {
    height: 36px;
    padding: 0 6px;
    font-size: 11.5px;
    border-radius: 8px;
  }
  .sym-cta-icon-box {
    width: 18px;
    height: 18px;
  }
  .sym-cta-shopee-svg {
    width: 11px;
    height: 11px;
  }
}

/* Guide Card - Mẹo nhỏ nhận hoa hồng chuẩn 100% */
.sym-guide-card {
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sym-guide-header {
  display: flex;
  align-items: center;
  padding-bottom: 6px;
  border-bottom: none;
}

.sym-guide-title {
  font-size: 13.5px;
  font-weight: 800;
  color: #101828;
  white-space: nowrap;
}

.sym-tips-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
}

.sym-tip-step {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 4px 0;
}

.sym-tip-bullet {
  font-size: 14px;
  line-height: 1.3;
  flex-shrink: 0;
}

.sym-tip-text {
  font-size: 12.5px;
  color: #344054;
  line-height: 1.5;
}

.sym-tip-text strong {
  color: #101828;
}

/* Floating Zalo Contact Button */
.sym-floating-zalo {
  position: fixed;
  bottom: 74px;
  right: calc(50% - 220px);
  z-index: 99;
  text-decoration: none;
}

@media (max-width: 480px) {
  .sym-floating-zalo {
    right: 16px;
  }
}

.sym-floating-zalo-inner {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0084ff, #0066cc);
  box-shadow: 0 4px 18px rgba(0, 102, 204, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.sym-floating-zalo-inner:hover {
  transform: scale(1.08);
}

.sym-zalo-text-icon {
  color: #ffffff;
  font-weight: 900;
  font-size: 14px;
  letter-spacing: -0.3px;
}

.sym-zalo-online-dot {
  position: absolute;
  bottom: 3px;
  right: 3px;
  width: 12px;
  height: 12px;
  background: #12b76a;
  border: 2px solid #ffffff;
  border-radius: 50%;
}

/* Menu chân trang đồng bộ hoàn hảo với Website chính */
.sym-container .mobile-bottom-nav {
  display: flex !important;
  position: fixed !important;
  bottom: 0 !important;
  left: 50% !important;
  transform: translateX(-50%) !important;
  width: 100% !important;
  max-width: 480px !important;
  height: 64px !important;
  background: rgba(255, 255, 255, 0.96) !important;
  backdrop-filter: blur(20px) !important;
  -webkit-backdrop-filter: blur(20px) !important;
  border-top: 1px solid rgba(226, 232, 240, 0.9) !important;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.08) !important;
  z-index: 9999 !important;
  padding: 0 4px calc(2px + env(safe-area-inset-bottom, 0px)) !important;
  justify-content: space-around !important;
  align-items: flex-end !important;
  box-sizing: border-box !important;
  right: auto !important;
}

.sym-container .mobile-bottom-nav-item {
  flex: 1 !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  justify-content: flex-end !important;
  height: 100% !important;
  padding: 6px 0 6px !important;
  color: #64748b !important;
  text-decoration: none !important;
  background: transparent !important;
  border: none !important;
  outline: none !important;
  cursor: pointer !important;
  position: relative !important;
  transition: color 0.2s ease !important;
  font-family: inherit !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  box-shadow: none !important;
}

.sym-container .mobile-bottom-nav-item:focus {
  outline: none !important;
}

.sym-container .mobile-bottom-nav-item .nav-icon-wrap {
  position: relative !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 28px !important;
  height: 28px !important;
  margin-bottom: 2px !important;
  font-size: 19px !important;
  line-height: 1 !important;
  color: inherit !important;
  transition: color 0.2s ease, transform 0.2s ease !important;
}

.sym-container .mobile-bottom-nav-item .nav-icon-wrap i {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100% !important;
  height: 100% !important;
  font-size: 19px !important;
  line-height: 1 !important;
  text-align: center !important;
}

.sym-container .mobile-bottom-nav-item .nav-label {
  font-size: 10px !important;
  font-weight: 600 !important;
  letter-spacing: -0.1px !important;
  line-height: 1.2 !important;
  height: 12px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  white-space: nowrap !important;
  text-overflow: ellipsis !important;
  overflow: hidden !important;
  max-width: 100% !important;
}

.sym-container .mobile-bottom-nav-item.active {
  color: #ea580c !important;
}

.sym-container .mobile-bottom-nav-item.active .nav-icon-wrap {
  color: #ea580c !important;
  transform: scale(1.1) !important;
}

.sym-container .mobile-bottom-nav-item.active .nav-label {
  font-weight: 800 !important;
  color: #ea580c !important;
}

.sym-container .mobile-bottom-nav-item.active::before {
  content: '' !important;
  position: absolute !important;
  top: 0 !important;
  width: 24px !important;
  height: 3px !important;
  background: linear-gradient(90deg, #f97316, #ea580c) !important;
  border-radius: 0 0 3px 3px !important;
  box-shadow: 0 2px 8px rgba(249, 115, 22, 0.5) !important;
}

.sym-container .mobile-bottom-nav-item.admin-badge-btn {
  color: #7c3aed !important;
}

.sym-container .mobile-bottom-nav-item.admin-badge-btn.active {
  color: #6d28d9 !important;
}

.sym-container .mobile-bottom-nav-item.admin-badge-btn.active::before {
  background: linear-gradient(90deg, #8b5cf6, #6d28d9) !important;
  box-shadow: 0 2px 8px rgba(139, 92, 246, 0.5) !important;
}

/* ==========================================================================
   DARK THEME STYLES FOR PRODUCT LANDING VIEW
   ========================================================================== */
html[data-theme="dark"] body,
body.dark {
  background-color: #090d16 !important;
}

html[data-theme="dark"] .sym-container,
body.dark .sym-container {
  background: linear-gradient(180deg, #0f172a 0%, #0b1120 40%, #080d19 100%) !important;
  box-shadow: 0 0 60px rgba(0, 0, 0, 0.7), 0 0 20px rgba(234, 88, 12, 0.08) !important;
  color: #f8fafc !important;
}

/* Header in dark mode */
html[data-theme="dark"] .sym-header,
body.dark .sym-header {
  background: rgba(15, 23, 42, 0.9) !important;
  backdrop-filter: blur(16px) !important;
  -webkit-backdrop-filter: blur(16px) !important;
  border-bottom: 1px solid rgba(51, 65, 85, 0.4) !important;
}

html[data-theme="dark"] .sym-header-back,
body.dark .sym-header-back {
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-brand-logo-img,
body.dark .sym-brand-logo-img {
  filter: drop-shadow(0 2px 6px rgba(251, 146, 60, 0.3));
}

html[data-theme="dark"] .sym-brand-domain-badge,
body.dark .sym-brand-domain-badge {
  color: #fb923c !important;
}

/* Cards in dark mode */
html[data-theme="dark"] .sym-card,
body.dark .sym-card {
  background: rgba(30, 41, 59, 0.85) !important;
  border: 1px solid rgba(51, 65, 85, 0.5) !important;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35) !important;
}

/* User Card in dark mode */
html[data-theme="dark"] .sym-user-greeting,
body.dark .sym-user-greeting {
  color: #cbd5e1 !important;
}

html[data-theme="dark"] .sym-user-name,
body.dark .sym-user-name {
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-user-avatar-wrap,
body.dark .sym-user-avatar-wrap {
  background: #1e293b !important;
  border: 1.5px solid rgba(249, 115, 22, 0.4) !important;
  box-shadow: 0 0 12px rgba(249, 115, 22, 0.25) !important;
}

html[data-theme="dark"] .sym-btn-check-wallet,
body.dark .sym-btn-check-wallet {
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-btn-check-wallet:hover,
body.dark .sym-btn-check-wallet:hover {
  color: #fed7aa !important;
}

/* Product Card in dark mode */
html[data-theme="dark"] .sym-img-container,
body.dark .sym-img-container {
  background: #0f172a !important;
  border: 1px solid rgba(51, 65, 85, 0.6) !important;
}

html[data-theme="dark"] .sym-prod-fallback,
body.dark .sym-prod-fallback {
  background: #0f172a !important;
}

html[data-theme="dark"] .sym-platform-badge,
body.dark .sym-platform-badge {
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-prod-title,
body.dark .sym-prod-title {
  color: #f8fafc !important;
  -webkit-text-fill-color: #f8fafc !important;
}

/* Commission Breakdown in dark mode: Liền mạch tự nhiên, không khung viền thô, giống hệt bên sáng */
html[data-theme="dark"] .sym-breakdown-box,
body.dark .sym-breakdown-box {
  background: transparent !important;
  border: none !important;
  padding: 8px 0 !important;
  box-shadow: none !important;
}

html[data-theme="dark"] .sym-breakdown-title,
body.dark .sym-breakdown-title {
  color: #94a3b8 !important;
}

html[data-theme="dark"] .sym-row-label,
body.dark .sym-row-label {
  color: #cbd5e1 !important;
}

html[data-theme="dark"] .sym-val-price,
body.dark .sym-val-price {
  color: #f8fafc !important;
}

html[data-theme="dark"] .sym-val-sub,
body.dark .sym-val-sub {
  color: #cbd5e1 !important;
}

html[data-theme="dark"] .sym-rate-shopee,
body.dark .sym-rate-shopee {
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-rate-seller,
body.dark .sym-rate-seller {
  color: #34d399 !important;
}

html[data-theme="dark"] .sym-rate-total,
body.dark .sym-rate-total {
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-val-total,
body.dark .sym-val-total {
  color: #fb923c !important;
}

/* Action row in dark mode */
html[data-theme="dark"] .sym-btn-copy-aff-row,
body.dark .sym-btn-copy-aff-row {
  background: rgba(249, 115, 22, 0.14) !important;
  border-color: rgba(249, 115, 22, 0.4) !important;
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-btn-copy-aff-row:hover,
body.dark .sym-btn-copy-aff-row:hover {
  background: rgba(249, 115, 22, 0.24) !important;
  border-color: #fb923c !important;
  color: #fed7aa !important;
}

html[data-theme="dark"] .sym-btn-copy-aff-row.is-copied,
body.dark .sym-btn-copy-aff-row.is-copied {
  background: rgba(16, 185, 129, 0.18) !important;
  border-color: rgba(52, 211, 153, 0.5) !important;
  color: #34d399 !important;
}

html[data-theme="dark"] .sym-btn-copy-reels-row,
body.dark .sym-btn-copy-reels-row {
  background: rgba(184, 80, 66, 0.18) !important;
  border-color: rgba(200, 138, 122, 0.45) !important;
  color: #fca5a5 !important;
}

html[data-theme="dark"] .sym-btn-copy-reels-row:hover,
body.dark .sym-btn-copy-reels-row:hover {
  background: rgba(184, 80, 66, 0.28) !important;
  border-color: #f87171 !important;
  color: #fee2e2 !important;
}

html[data-theme="dark"] .sym-btn-copy-reels-row.is-copied,
body.dark .sym-btn-copy-reels-row.is-copied {
  background: rgba(16, 185, 129, 0.18) !important;
  border-color: rgba(52, 211, 153, 0.5) !important;
  color: #34d399 !important;
}

/* Guide Card in dark mode */
html[data-theme="dark"] .sym-guide-title,
body.dark .sym-guide-title {
  color: #f8fafc !important;
}

html[data-theme="dark"] .sym-tip-text,
body.dark .sym-tip-text {
  color: #94a3b8 !important;
}

html[data-theme="dark"] .sym-tip-text strong,
body.dark .sym-tip-text strong {
  color: #e2e8f0 !important;
}

/* Top Reels Tip in dark mode */
html[data-theme="dark"] .sym-reels-top-tip,
body.dark .sym-reels-top-tip {
  background: rgba(184, 80, 66, 0.16) !important;
  border-color: rgba(248, 113, 113, 0.4) !important;
}

html[data-theme="dark"] .sym-reels-tip-text,
body.dark .sym-reels-tip-text {
  color: #fca5a5 !important;
}

html[data-theme="dark"] .sym-reels-tip-text strong,
body.dark .sym-reels-tip-text strong {
  color: #fecaca !important;
}

html[data-theme="dark"] .sym-badge-reels-text,
body.dark .sym-badge-reels-text {
  color: #f87171 !important;
}

/* Reels Hint Box in dark mode */
html[data-theme="dark"] .sym-reels-hint-box,
body.dark .sym-reels-hint-box {
  background: rgba(184, 80, 66, 0.16) !important;
  border-color: rgba(248, 113, 113, 0.4) !important;
}

html[data-theme="dark"] .sym-reels-hint-icon,
body.dark .sym-reels-hint-icon {
  color: #f87171 !important;
}

html[data-theme="dark"] .sym-reels-hint-text,
body.dark .sym-reels-hint-text {
  color: #fca5a5 !important;
}

html[data-theme="dark"] .sym-reels-hint-text strong,
body.dark .sym-reels-hint-text strong {
  color: #fecaca !important;
}

/* Loading & Error in dark mode */
html[data-theme="dark"] .sym-spinner,
body.dark .sym-spinner {
  border-color: #334155 !important;
  border-top-color: #fb923c !important;
  border-right-color: #ea580c !important;
}

html[data-theme="dark"] .sym-loading-sub,
body.dark .sym-loading-sub {
  color: #94a3b8 !important;
}

html[data-theme="dark"] .sym-error-card,
body.dark .sym-error-card {
  background: #1e293b !important;
  border: 1px solid rgba(51, 65, 85, 0.6) !important;
}

html[data-theme="dark"] .sym-error-title,
body.dark .sym-error-title {
  color: #f8fafc !important;
}

html[data-theme="dark"] .sym-error-desc,
body.dark .sym-error-desc {
  color: #94a3b8 !important;
}

/* Bottom Nav in dark mode */
html[data-theme="dark"] .sym-container .mobile-bottom-nav,
body.dark .sym-container .mobile-bottom-nav {
  background: rgba(15, 23, 42, 0.95) !important;
  border-top: 1px solid rgba(51, 65, 85, 0.6) !important;
  box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.5) !important;
}

html[data-theme="dark"] .sym-container .mobile-bottom-nav-item,
body.dark .sym-container .mobile-bottom-nav-item {
  color: #94a3b8 !important;
}

html[data-theme="dark"] .sym-container .mobile-bottom-nav-item.active,
body.dark .sym-container .mobile-bottom-nav-item.active {
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-container .mobile-bottom-nav-item.active .nav-icon-wrap,
body.dark .sym-container .mobile-bottom-nav-item.active .nav-icon-wrap {
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-container .mobile-bottom-nav-item.active .nav-label,
body.dark .sym-container .mobile-bottom-nav-item.active .nav-label {
  color: #fb923c !important;
}

html[data-theme="dark"] .sym-container .mobile-bottom-nav-item.active::before,
body.dark .sym-container .mobile-bottom-nav-item.active::before {
  background: linear-gradient(90deg, #fb923c, #ea580c) !important;
  box-shadow: 0 2px 10px rgba(249, 115, 22, 0.5) !important;
}

html[data-theme="dark"] .sym-container .mobile-bottom-nav-item.admin-badge-btn,
body.dark .sym-container .mobile-bottom-nav-item.admin-badge-btn {
  color: #a78bfa !important;
}

html[data-theme="dark"] .sym-container .mobile-bottom-nav-item.admin-badge-btn.active,
body.dark .sym-container .mobile-bottom-nav-item.admin-badge-btn.active {
  color: #c084fc !important;
}

html[data-theme="dark"] .sym-container .mobile-bottom-nav-item.admin-badge-btn.active::before,
body.dark .sym-container .mobile-bottom-nav-item.admin-badge-btn.active::before {
  background: linear-gradient(90deg, #a78bfa, #c084fc) !important;
  box-shadow: 0 2px 10px rgba(167, 139, 250, 0.5) !important;
}
`;

