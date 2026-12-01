import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../../context/AppContext";

export default function AdminZaloBotTab() {
  const { API_BASE, token, theme, showToast, showConfirm } = useApp();
  const isDark = theme === "dark";

  const [botState, setBotState] = useState({
    loading: true,
    online: false,
    status: "LOADING",
    qrBase64: null,
    zaloUser: null,
    lastError: null,
  });
  const [showQrModal, setShowQrModal] = useState(false);
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [qrMessage, setQrMessage] = useState("");
  const pollTimerRef = useRef(null);
  const pollTimeoutRef = useRef(null);

  const c = {
    cardBg: isDark ? "#1e293b" : "#ffffff",
    cardBorder: isDark ? "#334155" : "#e2e8f0",
    subBg: isDark ? "#0f172a" : "#f8fafc",
    title: isDark ? "#f8fafc" : "#0f172a",
    text: isDark ? "#cbd5e1" : "#334155",
    muted: isDark ? "#94a3b8" : "#64748b",
    orangeBg: isDark ? "rgba(234, 88, 12, 0.15)" : "#fff7ed",
    orangeBorder: isDark ? "rgba(234, 88, 12, 0.4)" : "#fed7aa",
    emeraldBg: isDark ? "rgba(16, 185, 129, 0.15)" : "#ecfdf5",
    emeraldBorder: isDark ? "rgba(16, 185, 129, 0.35)" : "#a7f3d0",
    emeraldText: isDark ? "#34d399" : "#047857",
    roseBg: isDark ? "rgba(244, 63, 94, 0.15)" : "#fff1f2",
    roseBorder: isDark ? "rgba(244, 63, 94, 0.35)" : "#fecdd3",
    roseText: isDark ? "#fda4af" : "#e11d48",
    btnSecBg: isDark ? "#0f172a" : "#f1f5f9",
    btnSecText: isDark ? "#e2e8f0" : "#334155",
  };

  const getFetchOptions = (method = "GET") => {
    const headers = {};
    if (token && token !== "session-cookie") {
      headers.Authorization = `Bearer ${token}`;
    }
    if (method !== "GET") {
      headers["Content-Type"] = "application/json";
    }
    return {
      method,
      headers,
      credentials: "include",
    };
  };

  const notify = (msg, type = "info") => {
    if (typeof showToast === "function") {
      showToast(msg, type);
    } else {
      alert(msg);
    }
  };

  const stopQrPolling = () => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    if (pollTimeoutRef.current) {
      clearTimeout(pollTimeoutRef.current);
      pollTimeoutRef.current = null;
    }
  };

  const fetchBotStatus = async ({ isPolling = false, manual = false } = {}) => {
    const startTime = Date.now();
    if (manual) {
      setIsRefreshing(true);
    }
    try {
      const res = await fetch(`${API_BASE}/bot/status?t=${Date.now()}`, {
        ...getFetchOptions("GET"),
        cache: "no-store",
      });
      if (!res.ok) {
        if (!isPolling) {
          setBotState((prev) => ({
            ...prev,
            loading: false,
            online: false,
            status: "ERROR",
            lastError: "Không thể kiểm tra trạng thái Bot từ máy chủ.",
          }));
          if (manual) notify("Không thể kiểm tra trạng thái Bot từ máy chủ.", "error");
        }
        return;
      }

      const data = await res.json();
      const nextStatus = data.status || (data.online ? "DISCONNECTED" : "OFFLINE");

      setBotState({
        loading: false,
        online: data.online !== false,
        status: nextStatus,
        qrBase64: data.qrBase64 || null,
        zaloUser: data.zaloUser || null,
        lastError: data.lastError || data.message || null,
      });

      if (nextStatus === "ACTIVE") {
        if (isPolling) {
          stopQrPolling();
          setShowQrModal(false);
          setIsGeneratingQr(false);
          notify("Đã quét mã QR và đăng nhập Bot Zalo Chính thành công!", "success");
        } else if (manual) {
          notify(
            `Bot Zalo đang hoạt động bình thường (${data.zaloUser?.name || "24/7"}).`,
            "success"
          );
        }
      } else if (nextStatus === "SCANNED") {
        setIsGeneratingQr(false);
        setQrMessage("Đã quét QR! Vui lòng bấm Xác nhận đăng nhập trên điện thoại Zalo.");
        if (manual) notify("Bot đang chờ xác nhận đăng nhập trên điện thoại.", "info");
      } else if (nextStatus === "QR_READY" && data.qrBase64) {
        setIsGeneratingQr(false);
        setQrMessage("Mã QR Zalo đã sẵn sàng! Mở App Zalo trên điện thoại quét ngay.");
        if (manual) notify("Bot đang chờ quét mã QR đăng nhập.", "info");
      } else if (nextStatus === "GENERATING_QR") {
        setQrMessage("Đang nhận mã QR từ máy chủ Zalo (chờ 2-3 giây)...");
        if (manual) notify("Đang tạo mã QR từ máy chủ Zalo...", "info");
      } else if (nextStatus === "OFFLINE") {
        stopQrPolling();
        setIsGeneratingQr(false);
        setQrMessage("Tiến trình Bot Chính trên VPS đang tắt hoặc chưa cập nhật.");
        if (manual) notify("Bot Zalo Chính hiện đang ngoại tuyến (Offline).", "warning");
      } else if (manual) {
        notify("Bot Zalo hiện đang bị ngắt kết nối, vui lòng quét lại mã QR.", "warning");
      }
    } catch (err) {
      if (!isPolling) {
        setBotState((prev) => ({
          ...prev,
          loading: false,
          online: false,
          status: "OFFLINE",
          lastError: err.message,
        }));
        if (manual) notify("Lỗi kết nối máy chủ: " + err.message, "error");
      }
    } finally {
      if (manual) {
        const elapsed = Date.now() - startTime;
        const remain = Math.max(0, 350 - elapsed);
        setTimeout(() => setIsRefreshing(false), remain);
      }
    }
  };

  useEffect(() => {
    fetchBotStatus();
    return () => stopQrPolling();
  }, [token]);

  const startGenerateQrFlow = async () => {
    stopQrPolling();
    setShowQrModal(true);
    setIsGeneratingQr(true);
    setQrMessage("⏳ Đang kết nối Bot Chính để khởi tạo mã QR Zalo mới...");

    try {
      const res = await fetch(`${API_BASE}/bot/generate-qr`, getFetchOptions("POST"));
      const data = await res.json();
      if (!res.ok || data.success === false) {
        setIsGeneratingQr(false);
        setQrMessage("❌ " + (data.message || "Lỗi tạo phiên QR"));
        notify(data.message || "Lỗi tạo mã QR", "error");
        return;
      }

      await fetchBotStatus({ isPolling: true });
      pollTimerRef.current = setInterval(() => {
        fetchBotStatus({ isPolling: true });
      }, 1500);
      pollTimeoutRef.current = setTimeout(() => {
        stopQrPolling();
        setIsGeneratingQr(false);
      }, 120000);
    } catch (err) {
      setIsGeneratingQr(false);
      setQrMessage("❌ Lỗi kết nối: " + err.message);
      notify("Lỗi kết nối: " + err.message, "error");
    }
  };

  const handleGenerateQr = async () => {
    if (botState.status === "ACTIVE") {
      if (typeof showConfirm === "function") {
        const ok = await showConfirm({
          title: "Quét lại mã QR Bot Chính",
          message: "Bot Chính hiện đang hoạt động. Bạn có muốn tạo mã QR mới để đăng nhập lại hoặc đổi nick Zalo khác không?",
          confirmText: "Tạo mã QR mới",
          cancelText: "Hủy",
        });
        if (!ok) return;
      } else if (!window.confirm("Bot Chính hiện đang hoạt động. Bạn có muốn tạo mã QR mới để đăng nhập lại hoặc đổi nick Zalo khác không?")) {
        return;
      }
    }
    startGenerateQrFlow();
  };

  const handleDisconnectBot = async () => {
    if (typeof showConfirm === "function") {
      const ok = await showConfirm({
        title: "Ngắt kết nối Bot Zalo Chính",
        message: "Bạn có chắc chắn muốn ngắt kết nối và đăng xuất hoàn toàn phiên Bot Zalo Chính hiện tại?",
        confirmText: "Ngắt kết nối",
        cancelText: "Quay lại",
        danger: true,
      });
      if (!ok) return;
    } else if (!window.confirm("Bạn có chắc chắn muốn ngắt kết nối và đăng xuất hoàn toàn Bot Zalo Chính?")) {
      return;
    }

    stopQrPolling();
    setIsDisconnecting(true);
    try {
      const res = await fetch(`${API_BASE}/bot/disconnect`, getFetchOptions("POST"));
      const data = await res.json();
      if (res.ok && data.success !== false) {
        notify(data.message || "Đã ngắt kết nối Bot Zalo thành công!", "success");
        await fetchBotStatus();
      } else {
        notify(data.message || "Lỗi ngắt kết nối Bot", "error");
      }
    } catch (err) {
      notify("Lỗi kết nối: " + err.message, "error");
    } finally {
      setIsDisconnecting(false);
    }
  };

  const handleCloseModal = () => {
    stopQrPolling();
    setShowQrModal(false);
    setIsGeneratingQr(false);
    fetchBotStatus();
  };

  const isActive = botState.status === "ACTIVE";
  const isWaitingQr =
    botState.status === "QR_READY" ||
    botState.status === "GENERATING_QR" ||
    botState.status === "SCANNED";

  return (
    <div style={{ maxWidth: "960px", margin: "0 auto", padding: "8px 0" }}>
      <div
        style={{
          background: c.cardBg,
          border: `1px solid ${c.cardBorder}`,
          borderRadius: "20px",
          padding: "24px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.04)",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            paddingBottom: "16px",
            borderBottom: `1px solid ${c.cardBorder}`,
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: "18px",
                fontWeight: 800,
                color: c.title,
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <i className="fa-solid fa-qrcode" style={{ color: "#ea580c" }}></i>
              <span>Kết Nối Bot Zalo Chính (28Symues)</span>
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: c.muted }}>
              Theo dõi trạng thái hoạt động và quét mã QR đăng nhập lại ngay trên Web Admin khi Bot bị out phiên.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchBotStatus({ manual: true })}
            disabled={botState.loading || isRefreshing}
            style={{
              padding: "8px 14px",
              borderRadius: "12px",
              border: `1px solid ${c.cardBorder}`,
              background: c.btnSecBg,
              color: c.btnSecText,
              fontSize: "12.5px",
              fontWeight: 700,
              cursor: botState.loading || isRefreshing ? "not-allowed" : "pointer",
              opacity: isRefreshing ? 0.8 : 1,
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <i className={`fa-solid fa-rotate ${botState.loading || isRefreshing ? "fa-spin" : ""}`}></i>
            <span>{isRefreshing ? "Đang kiểm tra..." : "Kiểm tra lại"}</span>
          </button>
        </div>

        {/* Body */}
        {botState.loading ? (
          <div style={{ padding: "40px 16px", textAlign: "center", color: c.muted, fontSize: "13.5px", fontWeight: 600 }}>
            <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: "24px", color: "#ea580c", marginBottom: "10px", display: "block" }}></i>
            Đang kiểm tra trạng thái Bot Zalo Chính...
          </div>
        ) : isActive ? (
          <div
            style={{
              background: c.subBg,
              border: `1px solid ${c.cardBorder}`,
              borderRadius: "16px",
              padding: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "14px",
                  background: "linear-gradient(135deg, #f97316, #ea580c)",
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: "20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {(botState.zaloUser?.name || "B").charAt(0).toUpperCase()}
              </div>

              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "15px", fontWeight: 800, color: c.title }}>
                    {botState.zaloUser?.name || "Bot Chính 28Symues"}
                  </span>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: c.emeraldText,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span
                      style={{
                        width: "7px",
                        height: "7px",
                        borderRadius: "50%",
                        background: c.emeraldText,
                        display: "inline-block",
                      }}
                    />
                    <span>Đang hoạt động 24/7</span>
                  </span>
                </div>
                {botState.zaloUser?.uid && (
                  <div style={{ fontSize: "12px", color: c.muted, marginTop: "4px", fontWeight: 600 }}>
                    Zalo ID: <span style={{ fontFamily: "monospace", color: c.text }}>{botState.zaloUser.uid}</span>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={handleGenerateQr}
                style={{
                  padding: "9px 14px",
                  borderRadius: "12px",
                  border: "none",
                  background: "linear-gradient(135deg, #f97316, #ea580c)",
                  color: "#ffffff",
                  fontSize: "12.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <i className="fa-solid fa-qrcode"></i>
                <span>Quét lại QR / Đổi Nick</span>
              </button>

              <button
                type="button"
                onClick={handleDisconnectBot}
                disabled={isDisconnecting}
                style={{
                  padding: "9px 14px",
                  borderRadius: "12px",
                  border: `1px solid ${c.roseBorder}`,
                  background: c.roseBg,
                  color: c.roseText,
                  fontSize: "12.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <i className="fa-solid fa-power-off"></i>
                <span>{isDisconnecting ? "Đang ngắt..." : "Ngắt kết nối"}</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            style={{
              background: c.subBg,
              border: `1px solid ${c.cardBorder}`,
              borderRadius: "16px",
              padding: "32px 20px",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, #f97316, #ea580c)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                boxShadow: "0 6px 16px rgba(234, 88, 12, 0.25)",
              }}
            >
              <i className="fa-solid fa-qrcode"></i>
            </div>

            <div style={{ maxWidth: "460px" }}>
              <h3 style={{ margin: "0 0 6px", fontSize: "15px", fontWeight: 800, color: c.title }}>
                {botState.status === "OFFLINE"
                  ? "Bot Zalo Chính chưa phản hồi (Offline)"
                  : isWaitingQr
                  ? "Bot Chính đang chờ quét mã QR đăng nhập"
                  : "Bot Zalo Chính chưa kết nối hoặc đã bị đăng xuất"}
              </h3>
              <p style={{ margin: 0, fontSize: "12.5px", color: c.muted, lineHeight: 1.5 }}>
                Mở ứng dụng <strong>Zalo trên điện thoại</strong> của nick Bot Chính ➔ Bấm nút bên dưới để hiện mã QR và quét đăng nhập trực tiếp.
              </p>
              {botState.lastError && (
                <div
                  style={{
                    marginTop: "10px",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    background: c.roseBg,
                    border: `1px solid ${c.roseBorder}`,
                    color: c.roseText,
                    fontSize: "12px",
                    fontWeight: 600,
                    display: "inline-block",
                  }}
                >
                  {botState.lastError}
                </div>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
              {isWaitingQr && botState.qrBase64 && (
                <button
                  type="button"
                  onClick={() => {
                    setShowQrModal(true);
                    stopQrPolling();
                    pollTimerRef.current = setInterval(() => fetchBotStatus({ isPolling: true }), 1500);
                  }}
                  style={{
                    padding: "10px 18px",
                    borderRadius: "12px",
                    border: "none",
                    background: "#10b981",
                    color: "#ffffff",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <i className="fa-solid fa-eye"></i>
                  <span>Mở mã QR hiện tại</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleGenerateQr}
                style={{
                  padding: "10px 20px",
                  borderRadius: "12px",
                  border: "none",
                  background: "linear-gradient(135deg, #f97316, #ea580c)",
                  color: "#ffffff",
                  fontSize: "13px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  boxShadow: "0 4px 12px rgba(234, 88, 12, 0.25)",
                }}
              >
                <i className="fa-solid fa-qrcode"></i>
                <span>Tạo Mã QR & Kết Nối Bot</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal quét QR */}
      {showQrModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            style={{
              background: c.cardBg,
              border: `1px solid ${c.cardBorder}`,
              borderRadius: "24px",
              maxWidth: "420px",
              width: "100%",
              padding: "24px",
              boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: "12px",
                borderBottom: `1px solid ${c.cardBorder}`,
              }}
            >
              <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 800, color: c.title, display: "flex", alignItems: "center", gap: "8px" }}>
                <i className="fa-solid fa-qrcode" style={{ color: "#ea580c" }}></i>
                <span>Quét Mã QR Bot Zalo Chính</span>
              </h3>
              <button
                type="button"
                onClick={handleCloseModal}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  border: "none",
                  background: c.btnSecBg,
                  color: c.muted,
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: 700,
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                padding: "12px 14px",
                borderRadius: "14px",
                background: c.orangeBg,
                border: `1px solid ${c.orangeBorder}`,
                color: c.text,
                fontSize: "12px",
                lineHeight: 1.55,
              }}
            >
              <div style={{ fontWeight: 800, color: "#ea580c", marginBottom: "4px" }}>
                <i className="fa-solid fa-circle-info"></i> HƯỚNG DẪN QUÉT MÃ QR:
              </div>
              <ol style={{ margin: 0, paddingLeft: "18px" }}>
                <li>Mở <strong>Zalo trên điện thoại</strong> của Nick Bot Chính.</li>
                <li>Bấm biểu tượng <strong>Quét mã QR</strong> ở góc trên bên phải.</li>
                <li>Quét mã bên dưới và bấm <strong>Đăng nhập</strong> trên điện thoại.</li>
              </ol>
            </div>

            <div
              style={{
                background: c.subBg,
                border: `1px solid ${c.cardBorder}`,
                borderRadius: "18px",
                padding: "20px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: "210px",
                  height: "210px",
                  margin: "0 auto 12px",
                  background: "#ffffff",
                  border: "2px solid #ea580c",
                  borderRadius: "16px",
                  padding: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isGeneratingQr && !botState.qrBase64 ? (
                  <div style={{ color: "#64748b", fontSize: "12px", fontWeight: 700 }}>
                    <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: "24px", color: "#ea580c", marginBottom: "8px", display: "block" }}></i>
                    Đang tạo mã QR Zalo...
                  </div>
                ) : botState.qrBase64 ? (
                  <img
                    src={botState.qrBase64}
                    alt="Mã QR Đăng Nhập Bot Chính"
                    style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: "10px" }}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={startGenerateQrFlow}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "10px",
                      border: "none",
                      background: "#ea580c",
                      color: "#fff",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ⚡ Thử tạo lại mã QR
                  </button>
                )}
              </div>
              <p style={{ margin: 0, fontSize: "12px", fontWeight: 700, color: c.text }}>
                {qrMessage || "Mã QR tự động làm mới. Sau khi quét nhớ bấm Xác nhận trên điện thoại."}
              </p>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <button
                type="button"
                onClick={startGenerateQrFlow}
                style={{
                  padding: "8px 14px",
                  borderRadius: "12px",
                  border: `1px solid ${c.orangeBorder}`,
                  background: c.orangeBg,
                  color: "#ea580c",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                🔄 Đổi mã QR mới
              </button>
              <button
                type="button"
                onClick={handleCloseModal}
                style={{
                  padding: "8px 18px",
                  borderRadius: "12px",
                  border: "none",
                  background: c.btnSecBg,
                  color: c.btnSecText,
                  fontSize: "12.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
