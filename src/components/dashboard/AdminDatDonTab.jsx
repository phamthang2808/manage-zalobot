import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import DatDonRulesModal from '../common/DatDonRulesModal';

export default function AdminDatDonTab() {
  const { API_URL_ROOT, token, theme, showToast, showConfirm, setView } = useApp();
  const isDark = theme === 'dark';

  const [subTab, setSubTab] = useState('orders'); // 'orders' | 'vouchers' | 'settings'

  // Orders State
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderStats, setOrderStats] = useState({ total: 0, pending: 0, processing: 0, completed: 0, cancelled: 0 });
  const [filterStatus, setFilterStatus] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  // Selected order for note
  const [selectedOrderForNote, setSelectedOrderForNote] = useState(null);
  const [adminNoteInput, setAdminNoteInput] = useState('');

  // Image preview modal
  const [previewImage, setPreviewImage] = useState(null);

  // Vouchers State
  const [vouchers, setVouchers] = useState([]);
  const [loadingVouchers, setLoadingVouchers] = useState(false);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState(null);
  const [voucherForm, setVoucherForm] = useState({
    code: '',
    description: '',
    discountAmount: 100000,
    minOrderAmount: 0,
    remainingQuantity: 10,
    isActive: true,
    displayOrder: 0
  });

  // Settings State
  const [rulesTitle, setRulesTitle] = useState('Nội Quy Đặt Hàng');
  const [rulesImageUrl, setRulesImageUrl] = useState('');
  const [rulesImagePreview, setRulesImagePreview] = useState('');
  const [rulesContent, setRulesContent] = useState('');
  const [adminEmails, setAdminEmails] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingRulesImage, setUploadingRulesImage] = useState(false);
  const [previewRulesOpen, setPreviewRulesOpen] = useState(false);

  // Copy notification
  const [copiedId, setCopiedId] = useState(null);

  const getHeaders = () => {
    const h = { 'Content-Type': 'application/json' };
    if (token && token !== 'session-cookie') {
      h['Authorization'] = `Bearer ${token}`;
    }
    return h;
  };

  const getFetchOptions = (method = 'GET', bodyData = null) => {
    const opts = {
      method,
      headers: getHeaders(),
      credentials: 'include',
    };
    if (bodyData !== null) {
      opts.body = JSON.stringify(bodyData);
    }
    return opts;
  };

  useEffect(() => {
    if (subTab === 'orders') {
      fetchOrders();
      fetchStats();
    } else if (subTab === 'vouchers') {
      fetchVouchers();
    } else if (subTab === 'settings') {
      fetchSettings();
    }
  }, [subTab, filterStatus, token]);

  const fetchOrders = async () => {
    try {
      setLoadingOrders(true);
      let url = `${API_URL_ROOT}/api/dat-don/admin/orders?`;
      if (filterStatus) url += `status=${encodeURIComponent(filterStatus)}&`;
      if (searchKeyword.trim()) url += `search=${encodeURIComponent(searchKeyword.trim())}&`;

      const res = await fetch(url, getFetchOptions('GET'));
      const data = await res.json();
      if (data && data.success && Array.isArray(data.data)) {
        setOrders(data.data);
      } else if (data && Array.isArray(data.content)) {
        setOrders(data.content);
      } else if (Array.isArray(data)) {
        setOrders(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL_ROOT}/api/dat-don/admin/stats`, getFetchOptions('GET'));
      const data = await res.json();
      if (data && data.success && data.data) {
        setOrderStats(data.data);
      } else if (data && data.total !== undefined) {
        setOrderStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(
        `${API_URL_ROOT}/api/dat-don/admin/orders/${orderId}/status`,
        getFetchOptions('PUT', { status: newStatus })
      );
      const data = await res.json();
      if (data.success) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        fetchStats();
        if (showToast) showToast(`Đã chuyển trạng thái đơn sang ${newStatus}!`, 'success');
      }
    } catch (err) {
      console.error(err);
      if (showToast) showToast('Lỗi cập nhật trạng thái đơn', 'error');
    }
  };

  const handleSaveNote = async () => {
    if (!selectedOrderForNote) return;
    try {
      const res = await fetch(
        `${API_URL_ROOT}/api/dat-don/admin/orders/${selectedOrderForNote.id}/note`,
        getFetchOptions('PUT', { note: adminNoteInput })
      );
      const data = await res.json();
      if (data.success) {
        setOrders(prev => prev.map(o => o.id === selectedOrderForNote.id ? { ...o, adminNote: adminNoteInput } : o));
        setSelectedOrderForNote(null);
        if (showToast) showToast('Đã lưu ghi chú thành công!', 'success');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteOrder = (orderId) => {
    const doDelete = async () => {
      try {
        const res = await fetch(
          `${API_URL_ROOT}/api/dat-don/admin/orders/${orderId}`,
          getFetchOptions('DELETE')
        );
        const data = await res.json();
        if (data.success) {
          setOrders(prev => prev.filter(o => o.id !== orderId));
          fetchStats();
          if (showToast) showToast('Đã xóa đơn hàng thành công!', 'success');
        }
      } catch (err) {
        console.error(err);
      }
    };

    if (showConfirm) {
      showConfirm({
        title: 'Xác nhận xóa đơn hàng',
        message: 'Bạn có chắc chắn muốn xóa đơn hàng này khỏi hệ thống?',
        onConfirm: doDelete
      });
    } else if (window.confirm("Bạn có chắc chắn muốn xóa đơn hàng này?")) {
      doDelete();
    }
  };

  const copyOrder1Touch = (order) => {
    let t = `📦 ĐƠN ĐẶT MÃ: ${order.orderCode}\n`;
    t += `👤 Khách: ${order.fullName} - 📞 Nhận: ${order.phone}\n`;
    if (order.zaloPhone) {
      t += `💬 Zalo: ${order.zaloPhone} (https://zalo.me/${order.zaloPhone.replace(/\D/g, '')})\n`;
    }
    t += `📍 Địa chỉ: ${order.addressDetail}, ${order.ward}, ${order.province}\n`;
    t += `-------------------------\n`;

    let productList = [];
    if (order.productsJson) {
      try {
        const parsed = JSON.parse(order.productsJson);
        if (Array.isArray(parsed) && parsed.length > 0) {
          productList = parsed;
        }
      } catch (e) {}
    }

    if (productList.length > 0) {
      productList.forEach((prod, idx) => {
        t += `🔗 SP${idx + 1}: ${prod.link}\n`;
        if (prod.variant) t += `⚙️ Phân loại: ${prod.variant}\n`;
        if (prod.imageBase64) t += `📸 Có ảnh chụp phân loại (Xem trên trang Admin)\n`;
        if (prod.note) t += `📝 Ghi chú: ${prod.note}\n`;
        if (idx < productList.length - 1) t += `-------------------------\n`;
      });
    } else {
      t += `🔗 SP1: ${order.product1Link}\n`;
      if (order.product1Variant) t += `⚙️ Phân loại: ${order.product1Variant}\n`;
      if (order.product1Note) t += `📝 Ghi chú: ${order.product1Note}\n`;
      if (order.product2Link) {
        t += `-------------------------\n`;
        t += `🔗 SP2: ${order.product2Link}\n`;
        if (order.product2Variant) t += `⚙️ Phân loại: ${order.product2Variant}\n`;
        if (order.product2Note) t += `📝 Ghi chú: ${order.product2Note}\n`;
      }
    }

    if (order.voucherCode) {
      t += `-------------------------\n`;
      t += `🎫 Voucher: ${order.voucherCode}\n`;
    }

    navigator.clipboard.writeText(t);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2000);
    if (showToast) showToast('Đã sao chép nhanh thông tin đơn hàng!', 'success');
  };

  // Vouchers API
  const fetchVouchers = async () => {
    try {
      setLoadingVouchers(true);
      const res = await fetch(`${API_URL_ROOT}/api/dat-don/admin/vouchers`, getFetchOptions('GET'));
      const data = await res.json();
      if (!res.ok) {
        if (showToast) showToast(data?.message || 'Không thể tải danh sách voucher!', 'error');
        return;
      }
      if (data && data.success && Array.isArray(data.data)) {
        setVouchers(data.data);
      } else if (Array.isArray(data)) {
        setVouchers(data);
      }
    } catch (err) {
      console.error(err);
      if (showToast) showToast('Lỗi kết nối khi tải voucher!', 'error');
    } finally {
      setLoadingVouchers(false);
    }
  };

  const openVoucherModal = (v = null) => {
    if (v) {
      setEditingVoucher(v);
      setVoucherForm({
        code: v.code || '',
        description: v.description || '',
        discountAmount: v.discountAmount ?? 0,
        minOrderAmount: v.minOrderAmount ?? 0,
        remainingQuantity: v.remainingQuantity !== undefined ? v.remainingQuantity : (v.remainingCount ?? 0),
        isActive: v.isActive ?? true,
        displayOrder: v.displayOrder ?? 0
      });
    } else {
      setEditingVoucher(null);
      setVoucherForm({
        code: '',
        description: '',
        discountAmount: 0,
        minOrderAmount: 0,
        remainingQuantity: 10,
        isActive: true,
        displayOrder: vouchers.length + 1
      });
    }
    setShowVoucherModal(true);
  };

  const handleSaveVoucher = async (e) => {
    e.preventDefault();
    try {
      const url = editingVoucher
        ? `${API_URL_ROOT}/api/dat-don/admin/vouchers/${editingVoucher.id}`
        : `${API_URL_ROOT}/api/dat-don/admin/vouchers`;
      const method = editingVoucher ? 'PUT' : 'POST';

      const payload = {
        ...voucherForm,
        discountAmount: Number(voucherForm.discountAmount) || 0,
        minOrderAmount: Number(voucherForm.minOrderAmount) || 0,
        remainingQuantity: Number(voucherForm.remainingQuantity) || 0,
        displayOrder: Number(voucherForm.displayOrder) || 0,
      };

      const res = await fetch(url, getFetchOptions(method, payload));
      const data = await res.json();
      if (res.ok && data.success) {
        setShowVoucherModal(false);
        fetchVouchers();
        if (showToast) showToast(editingVoucher ? 'Đã cập nhật voucher!' : 'Đã tạo voucher mới!', 'success');
      } else {
        if (showToast) showToast(data.message || 'Lỗi lưu voucher!', 'error');
      }
    } catch (err) {
      console.error(err);
      if (showToast) showToast('Lỗi kết nối khi lưu voucher!', 'error');
    }
  };

  const handleDeleteVoucher = (vId) => {
    const doDelete = async () => {
      try {
        const res = await fetch(
          `${API_URL_ROOT}/api/dat-don/admin/vouchers/${vId}`,
          getFetchOptions('DELETE')
        );
        const data = await res.json();
        if (res.ok && data.success) {
          fetchVouchers();
          if (showToast) showToast('Đã xóa voucher thành công!', 'success');
        } else {
          if (showToast) showToast(data?.message || 'Không thể xóa voucher!', 'error');
        }
      } catch (err) {
        console.error(err);
        if (showToast) showToast('Lỗi kết nối khi xóa voucher!', 'error');
      }
    };

    if (showConfirm) {
      showConfirm({
        title: 'Xóa Voucher',
        message: 'Bạn có chắc chắn muốn xóa voucher này?',
        onConfirm: doDelete
      });
    } else if (window.confirm("Bạn có chắc chắn muốn xóa voucher này?")) {
      doDelete();
    }
  };

  // Settings API
  const resolveRulesImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('blob:') || url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return `${API_URL_ROOT || ''}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const compressRulesImageToBase64 = (file, maxWidth = 700, quality = 0.72) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve(event.target.result);
      };
      reader.onerror = () => resolve('');
    });
  };

  const handleUploadRulesImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setRulesImagePreview(URL.createObjectURL(file));
    } catch (_) {}

    setUploadingRulesImage(true);
    try {
      const formBody = new FormData();
      formBody.append('file', file);
      const authHeaders = {};
      if (token && token !== 'session-cookie') {
        authHeaders['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_URL_ROOT}/api/dat-don/admin/rules/upload-image`, {
        method: 'POST',
        headers: authHeaders,
        body: formBody,
        credentials: 'include'
      });

      const resData = await res.json().catch(() => ({}));
      if (res.ok && (resData.imageUrl || resData.url)) {
        setRulesImageUrl(resData.imageUrl || resData.url);
        if (showToast) showToast('Upload ảnh nội quy thành công!', 'success');
      } else {
        const compressed = await compressRulesImageToBase64(file);
        setRulesImageUrl(compressed);
        if (showToast) showToast('Đã chèn ảnh nội quy trực tiếp thành công!', 'success');
      }
    } catch (err) {
      const compressed = await compressRulesImageToBase64(file);
      setRulesImageUrl(compressed);
      if (showToast) showToast('Đã chèn ảnh nội quy trực tiếp thành công!', 'success');
    } finally {
      setUploadingRulesImage(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_URL_ROOT}/api/dat-don/admin/settings`, getFetchOptions('GET'));
      const data = await res.json();
      if (data && data.success && data.data) {
        setRulesContent(data.data.rules_content || '');
        setRulesTitle(data.data.rules_title || data.rulesTitle || 'Nội Quy Đặt Hàng');
        setRulesImageUrl(data.data.rules_image_url || data.rulesImageUrl || '');
        setRulesImagePreview('');
        setAdminEmails(data.data.admin_emails || '');
      } else if (data) {
        setRulesContent(data.rules || '');
        if (data.rulesTitle) setRulesTitle(data.rulesTitle);
        if (data.rulesImageUrl !== undefined) setRulesImageUrl(data.rulesImageUrl);
        setAdminEmails(data.adminEmails || '');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const res = await fetch(
        `${API_URL_ROOT}/api/dat-don/admin/settings`,
        getFetchOptions('POST', {
          rules_content: rulesContent,
          rules_title: rulesTitle,
          rules_image_url: rulesImageUrl,
          admin_emails: adminEmails
        })
      );
      const data = await res.json();
      if (data.success) {
        if (showToast) showToast('Đã lưu cấu hình nội quy thành công!', 'success');
      } else {
        if (showToast) showToast(data.message || 'Không thể lưu cấu hình!', 'error');
      }
    } catch (err) {
      console.error(err);
      if (showToast) showToast('Lỗi kết nối máy chủ khi lưu cấu hình!', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Thẻ Thống Kê Header (Đồng bộ màu xám & Dark Mode của hệ thống) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
        <div className="data-card" style={{ padding: '16px 20px', borderRadius: '16px', background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #e2e8f0)' }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted, #64748b)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <i className="fa-solid fa-layer-group" style={{ fontSize: '12px', color: 'var(--text-muted, #64748b)' }}></i>
            <span>Tổng đơn đặt mã</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-bright, #0f172a)', marginTop: '4px' }}>{orderStats.total || 0}</div>
        </div>

        <div className="data-card" style={{ padding: '16px 20px', borderRadius: '16px', background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #e2e8f0)' }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted, #64748b)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <i className="fa-regular fa-clock" style={{ fontSize: '12px', color: 'var(--text-muted, #64748b)' }}></i>
            <span>Chờ xử lý</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-bright, #0f172a)', marginTop: '4px' }}>{orderStats.pending || 0}</div>
        </div>

        <div className="data-card" style={{ padding: '16px 20px', borderRadius: '16px', background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #e2e8f0)' }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted, #64748b)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <i className="fa-solid fa-spinner" style={{ fontSize: '12px', color: 'var(--text-muted, #64748b)' }}></i>
            <span>Đang đặt</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-bright, #0f172a)', marginTop: '4px' }}>{orderStats.processing || 0}</div>
        </div>

        <div className="data-card" style={{ padding: '16px 20px', borderRadius: '16px', background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #e2e8f0)' }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted, #64748b)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <i className="fa-regular fa-circle-check" style={{ fontSize: '12px', color: 'var(--text-muted, #64748b)' }}></i>
            <span>Hoàn thành</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-bright, #0f172a)', marginTop: '4px' }}>{orderStats.completed || 0}</div>
        </div>

        <div className="data-card" style={{ padding: '16px 20px', borderRadius: '16px', background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #e2e8f0)' }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted, #64748b)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <i className="fa-regular fa-circle-xmark" style={{ fontSize: '12px', color: 'var(--text-muted, #64748b)' }}></i>
            <span>Đã hủy</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-bright, #0f172a)', marginTop: '4px' }}>{orderStats.cancelled || 0}</div>
        </div>
      </div>

      {/* Main Tab Controller Card */}
      <div className="data-card" style={{ padding: '24px', borderRadius: '20px', background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #e2e8f0)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
        
        {/* Navigation Sub-Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', borderBottom: '1px solid var(--border-color, #f1f5f9)', paddingBottom: '16px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSubTab('orders')}
              style={{
                border: '1px solid var(--border-color, transparent)',
                padding: '9px 18px',
                borderRadius: '12px',
                fontSize: '13.5px',
                fontWeight: subTab === 'orders' ? '700' : '600',
                background: subTab === 'orders' ? 'linear-gradient(135deg, #f97316, #ea580c)' : 'var(--bg-main, #f8fafc)',
                color: subTab === 'orders' ? '#fff' : 'var(--text-muted, #64748b)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: subTab === 'orders' ? '0 3px 12px rgba(249, 115, 22, 0.25)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <i className="fa-solid fa-clipboard-list"></i>
              <span>Danh Sách Đơn Hàng</span>
            </button>
            <button
              onClick={() => setSubTab('vouchers')}
              style={{
                border: '1px solid var(--border-color, transparent)',
                padding: '9px 18px',
                borderRadius: '12px',
                fontSize: '13.5px',
                fontWeight: subTab === 'vouchers' ? '700' : '600',
                background: subTab === 'vouchers' ? 'linear-gradient(135deg, #f97316, #ea580c)' : 'var(--bg-main, #f8fafc)',
                color: subTab === 'vouchers' ? '#fff' : 'var(--text-muted, #64748b)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: subTab === 'vouchers' ? '0 3px 12px rgba(249, 115, 22, 0.25)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <i className="fa-solid fa-ticket"></i>
              <span>Quản Lý Vouchers</span>
            </button>
            <button
              onClick={() => setSubTab('settings')}
              style={{
                border: '1px solid var(--border-color, transparent)',
                padding: '9px 18px',
                borderRadius: '12px',
                fontSize: '13.5px',
                fontWeight: subTab === 'settings' ? '700' : '600',
                background: subTab === 'settings' ? 'linear-gradient(135deg, #f97316, #ea580c)' : 'var(--bg-main, #f8fafc)',
                color: subTab === 'settings' ? '#fff' : 'var(--text-muted, #64748b)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: subTab === 'settings' ? '0 3px 12px rgba(249, 115, 22, 0.25)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <i className="fa-solid fa-sliders"></i>
              <span>Cấu Hình Nội Quy</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}/dat-ho`;
                navigator.clipboard.writeText(url);
                if (showToast) showToast(`Đã sao chép link đặt hộ: ${url}`, 'success');
              }}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: '1px solid var(--border-color, #e2e8f0)',
                background: 'var(--bg-main, #f8fafc)',
                color: 'var(--text-main, #475569)',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s'
              }}
              title="Sao chép link form đặt hộ (/dat-ho) gửi cho khách"
            >
              <i className="fa-regular fa-copy" style={{ color: 'var(--text-muted, #64748b)' }}></i>
              <span>Link form đặt hộ</span>
            </button>

            <button
              type="button"
              onClick={() => window.open('/dat-ho', '_blank')}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: '1px solid var(--border-color, #e2e8f0)',
                background: 'var(--bg-main, #f8fafc)',
                color: 'var(--text-main, #475569)',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s'
              }}
              title="Mở trang form đặt hộ (/dat-ho) trong tab mới"
            >
              <i className="fa-solid fa-arrow-up-right-from-square" style={{ color: 'var(--text-muted, #64748b)' }}></i>
              <span>Mở trang đặt hộ</span>
            </button>

            {subTab === 'vouchers' && (
              <button
                onClick={() => openVoucherModal()}
                style={{
                  padding: '8px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#10b981',
                  color: '#fff',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <i className="fa-solid fa-plus"></i>
                <span>Thêm Voucher Mới</span>
              </button>
            )}
          </div>
        </div>

        {/* 1. SUB-TAB ORDERS */}
        {subTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Filter Pills + Search */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {[
                  { key: '', label: 'Tất cả' },
                  { key: 'PENDING', label: 'Chờ xử lý' },
                  { key: 'PROCESSING', label: 'Đang đặt' },
                  { key: 'COMPLETED', label: 'Hoàn thành' },
                  { key: 'CANCELLED', label: 'Đã hủy' }
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => setFilterStatus(item.key)}
                    style={{
                      border: 'none',
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '12.5px',
                      fontWeight: filterStatus === item.key ? '700' : '500',
                      background: filterStatus === item.key ? '#334155' : 'var(--bg-main, #f8fafc)',
                      color: filterStatus === item.key ? '#ffffff' : 'var(--text-muted, #64748b)',
                      cursor: 'pointer'
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ position: 'relative' }}>
                  <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '13px' }}></i>
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') fetchOrders(); }}
                    placeholder="Tìm tên, SĐT, mã đơn..."
                    style={{
                      padding: '8px 12px 8px 34px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-color, #e2e8f0)',
                      background: 'var(--bg-main, #f8fafc)',
                      fontSize: '13px',
                      width: '220px',
                      outline: 'none'
                    }}
                  />
                </div>
                <button
                  onClick={fetchOrders}
                  style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', background: '#f97316', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Tìm
                </button>
              </div>
            </div>

            {/* Orders Table */}
            <div style={{ overflowX: 'auto', border: '1px solid var(--border-color, #f1f5f9)', borderRadius: '14px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-main, #f8fafc)', borderBottom: '1px solid var(--border-color, #f1f5f9)', color: 'var(--text-muted, #64748b)', fontWeight: '700', textTransform: 'uppercase', fontSize: '11px', letterSpacing: '0.4px' }}>
                    <th style={{ padding: '12px 16px' }}>Mã / Ngày</th>
                    <th style={{ padding: '12px 16px' }}>Khách hàng</th>
                    <th style={{ padding: '12px 16px' }}>Địa chỉ</th>
                    <th style={{ padding: '12px 16px' }}>Sản phẩm</th>
                    <th style={{ padding: '12px 16px' }}>Voucher</th>
                    <th style={{ padding: '12px 16px' }}>Trạng thái</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody style={{ divideY: '1px solid var(--border-color, #f1f5f9)' }}>
                  {loadingOrders ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>Đang tải danh sách đơn...</td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>Chưa có đơn hàng nào phù hợp!</td>
                    </tr>
                  ) : (
                    orders.map(ord => (
                      <tr key={ord.id} style={{ borderBottom: '1px solid var(--border-color, #f8fafc)' }}>
                        <td style={{ padding: '14px 16px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                          <div style={{ fontFamily: 'monospace', fontWeight: '800', color: '#6366f1' }}>{ord.orderCode}</div>
                          <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' }}>
                            {ord.createdAt ? new Date(ord.createdAt).toLocaleString('vi-VN') : ''}
                          </div>
                        </td>

                        <td style={{ padding: '14px 16px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                          <div style={{ fontWeight: '700', color: 'var(--text-bright, #0f172a)' }}>{ord.fullName}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted, #64748b)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <i className="fa-solid fa-phone" style={{ fontSize: '10px', color: 'var(--text-muted, #64748b)' }}></i>
                            <span>Nhận: {ord.phone}</span>
                          </div>
                          {ord.zaloPhone && (
                            <div style={{ fontSize: '12px', marginTop: '3px' }}>
                              <a
                                href={`https://zalo.me/${ord.zaloPhone.replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  color: '#0284c7',
                                  textDecoration: 'none',
                                  fontWeight: '600',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                                title="Nhấp để chat Zalo ngay"
                              >
                                <i className="fa-solid fa-comment-dots" style={{ fontSize: '11px' }}></i>
                                <span>Zalo: {ord.zaloPhone}</span>
                              </a>
                            </div>
                          )}
                        </td>

                        <td style={{ padding: '14px 16px', verticalAlign: 'top', maxWidth: '240px' }}>
                          <div style={{ fontWeight: '600', color: 'var(--text-main, #334155)', lineHeight: '1.4' }}>{ord.addressDetail}</div>
                          <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' }}>{ord.ward}, {ord.province}</div>
                        </td>

                        <td style={{ padding: '14px 16px', verticalAlign: 'top', maxWidth: '320px' }}>
                          {(() => {
                            let items = [];
                            if (ord.productsJson) {
                              try {
                                const p = JSON.parse(ord.productsJson);
                                if (Array.isArray(p) && p.length > 0) items = p;
                              } catch (e) {}
                            }
                            if (items.length === 0) {
                              if (ord.product1Link) items.push({ link: ord.product1Link, variant: ord.product1Variant, note: ord.product1Note });
                              if (ord.product2Link) items.push({ link: ord.product2Link, variant: ord.product2Variant, note: ord.product2Note });
                            }

                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                {items.map((prod, idx) => (
                                  <div
                                    key={idx}
                                    style={{
                                      background: idx === 0 ? 'var(--bg-main, #f8fafc)' : 'rgba(16, 185, 129, 0.05)',
                                      padding: '8px 10px',
                                      borderRadius: '8px',
                                      border: idx === 0 ? '1px solid var(--border-color, #f1f5f9)' : '1px solid rgba(16, 185, 129, 0.15)'
                                    }}
                                  >
                                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                      <span style={{ fontSize: '11px', fontWeight: '700', color: idx === 0 ? '#6366f1' : '#059669' }}>
                                        SP{idx + 1}:
                                      </span>
                                      <a
                                        href={prod.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{
                                          color: idx === 0 ? '#6366f1' : '#059669',
                                          textDecoration: 'none',
                                          fontWeight: '600',
                                          textOverflow: 'ellipsis',
                                          overflow: 'hidden',
                                          whiteSpace: 'nowrap',
                                          maxWidth: '220px',
                                          display: 'inline-block'
                                        }}
                                      >
                                        {prod.link}
                                      </a>
                                    </div>
                                    {prod.variant && (
                                      <div style={{ fontSize: '11.5px', color: 'var(--text-main, #475467)', marginTop: '2px' }}>
                                        <b>Phân loại:</b> {prod.variant}
                                      </div>
                                    )}
                                    {prod.imageBase64 && (
                                      <div style={{ marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <img
                                          src={prod.imageBase64}
                                          alt="Ảnh chụp phân loại"
                                          onClick={() => setPreviewImage(prod.imageBase64)}
                                          style={{
                                            width: '42px',
                                            height: '42px',
                                            objectFit: 'cover',
                                            borderRadius: '6px',
                                            border: '1px solid var(--border-color, #cbd5e1)',
                                            cursor: 'pointer'
                                          }}
                                          title="Bấm để xem ảnh phóng to"
                                        />
                                        <span
                                          onClick={() => setPreviewImage(prod.imageBase64)}
                                          style={{ fontSize: '11px', color: '#ea580c', cursor: 'pointer', fontWeight: '600', textDecoration: 'underline' }}
                                        >
                                          Xem ảnh chụp
                                        </span>
                                      </div>
                                    )}
                                    {prod.note && (
                                      <div style={{ fontSize: '11px', color: '#b45309', fontStyle: 'italic', marginTop: '2px' }}>
                                        <b>Ghi chú:</b> {prod.note}
                                      </div>
                                    )}
                                  </div>
                                ))}

                                {ord.adminNote && (
                                  <div style={{ fontSize: '11.5px', color: isDark ? '#c4b5fd' : '#6d28d9', background: isDark ? 'rgba(109, 40, 217, 0.2)' : '#ede9fe', padding: '4px 8px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <i className="fa-solid fa-thumbtack" style={{ fontSize: '10px' }}></i>
                                    <span>Admin: {ord.adminNote}</span>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </td>

                        <td style={{ padding: '14px 16px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                          {ord.voucherCode ? (
                            <span style={{ padding: '4px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: '700', background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a' }}>
                              {ord.voucherCode}
                            </span>
                          ) : (
                            <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Không có</span>
                          )}
                        </td>

                        <td style={{ padding: '14px 16px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                          <select
                            value={ord.status}
                            onChange={(e) => handleUpdateStatus(ord.id, e.target.value)}
                            style={{
                              padding: '6px 10px',
                              borderRadius: '8px',
                              border: '1px solid var(--border-color, #cbd5e1)',
                              fontSize: '12.5px',
                              fontWeight: '600',
                              background: 'var(--bg-card, #fff)',
                              color: 'var(--text-main, #334155)',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="PENDING">Chờ xử lý</option>
                            <option value="PROCESSING">Đang đặt</option>
                            <option value="COMPLETED">Hoàn thành</option>
                            <option value="CANCELLED">Đã hủy</option>
                          </select>
                        </td>

                        <td style={{ padding: '14px 16px', verticalAlign: 'top', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => copyOrder1Touch(ord)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                border: '1px solid rgba(99, 102, 241, 0.3)',
                                background: copiedId === ord.id ? '#d1fae5' : 'rgba(99, 102, 241, 0.08)',
                                color: copiedId === ord.id ? '#059669' : '#6366f1',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: '700'
                              }}
                              title="Sao chép nhanh thông tin đơn"
                            >
                              <i className={copiedId === ord.id ? "fa-solid fa-check" : "fa-regular fa-copy"}></i>
                            </button>

                            <button
                              type="button"
                              onClick={() => { setSelectedOrderForNote(ord); setAdminNoteInput(ord.adminNote || ''); }}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color, #e2e8f0)',
                                background: 'var(--bg-card, #fff)',
                                color: 'var(--text-main, #475467)',
                                cursor: 'pointer',
                                fontSize: '12px'
                              }}
                              title="Ghi chú admin"
                            >
                              <i className="fa-regular fa-pen-to-square"></i>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(ord.id)}
                              style={{
                                padding: '6px 10px',
                                borderRadius: '8px',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                background: 'rgba(239, 68, 68, 0.08)',
                                color: '#dc2626',
                                cursor: 'pointer',
                                fontSize: '12px'
                              }}
                              title="Xóa đơn"
                            >
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. SUB-TAB VOUCHERS */}
        {subTab === 'vouchers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ overflowX: 'auto', border: '1px solid var(--border-color, #f1f5f9)', borderRadius: '14px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-main, #f8fafc)', borderBottom: '1px solid var(--border-color, #f1f5f9)', color: 'var(--text-muted, #64748b)', fontWeight: '700', textTransform: 'uppercase', fontSize: '11px' }}>
                    <th style={{ padding: '12px 16px' }}>Mã Code</th>
                    <th style={{ padding: '12px 16px' }}>Mô tả</th>
                    <th style={{ padding: '12px 16px' }}>Mức giảm</th>
                    <th style={{ padding: '12px 16px' }}>Đơn tối thiểu</th>
                    <th style={{ padding: '12px 16px' }}>Lượt còn lại</th>
                    <th style={{ padding: '12px 16px' }}>Trạng thái</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingVouchers ? (
                    <tr><td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>Đang tải vouchers...</td></tr>
                  ) : vouchers.length === 0 ? (
                    <tr><td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: '#94a3b8' }}>Chưa có voucher nào!</td></tr>
                  ) : (
                    vouchers.map(v => (
                      <tr key={v.id} style={{ borderBottom: '1px solid var(--border-color, #f8fafc)' }}>
                        <td style={{ padding: '14px 16px', fontWeight: '800', fontFamily: 'monospace', color: '#6366f1' }}>{v.code}</td>
                        <td style={{ padding: '14px 16px', color: 'var(--text-main, #334155)', fontWeight: '600' }}>{v.description}</td>
                        <td style={{ padding: '14px 16px', color: '#059669', fontWeight: '700' }}>{Number(v.discountAmount).toLocaleString('vi-VN')} đ</td>
                        <td style={{ padding: '14px 16px', color: 'var(--text-muted, #64748b)' }}>{v.minOrderAmount ? `${Number(v.minOrderAmount).toLocaleString('vi-VN')} đ` : '0 đ'}</td>
                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            fontSize: '12px',
                            fontWeight: '700',
                            color: (v.remainingQuantity <= 0) ? '#ef4444' : '#059669'
                          }}>
                            {v.remainingQuantity <= 0 ? 'HẾT VOUCHER (0)' : `${v.remainingQuantity} lượt`}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          {v.isActive ? (
                            <span style={{ color: '#059669', fontWeight: '700', fontSize: '12px' }}>● Đang bật</span>
                          ) : (
                            <span style={{ color: '#94a3b8', fontWeight: '700', fontSize: '12px' }}>○ Đang tắt</span>
                          )}
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => openVoucherModal(v)}
                              style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)', background: 'var(--bg-main, #f8fafc)', color: 'var(--text-main, #334155)', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                            >
                              Sửa
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteVoucher(v.id)}
                              style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: 'rgba(239, 68, 68, 0.1)', color: '#dc2626', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. SUB-TAB SETTINGS */}
        {subTab === 'settings' && (
          <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '760px' }}>
            {/* Tiêu đề Popup */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: 'var(--text-bright, #0f172a)', marginBottom: '8px' }}>
                Tiêu Đề Popup Nội Quy
              </label>
              <input
                type="text"
                value={rulesTitle}
                onChange={(e) => setRulesTitle(e.target.value)}
                placeholder="Ví dụ: Nội Quy Đặt Hàng"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  background: 'var(--bg-main, #f8fafc)',
                  fontSize: '13px',
                  color: 'var(--text-main, #1e293b)',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Hình ảnh Nội Quy (Upload ảnh hoặc dán link + Preview) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-bright, #0f172a)' }}>
                  Hình Ảnh Nội Quy / Banner Hướng Dẫn (Tùy chọn)
                </label>
                {uploadingRulesImage && (
                  <span style={{ color: '#ea580c', fontSize: '12px', fontWeight: '700' }}>
                    <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '5px' }}></i>
                    Đang tải ảnh lên...
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={rulesImageUrl}
                  onChange={(e) => {
                    setRulesImagePreview('');
                    setRulesImageUrl(e.target.value);
                  }}
                  placeholder="Dán link ảnh https://... hoặc bấm Tải ảnh lên"
                  style={{
                    flex: 1,
                    minWidth: '240px',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color, #e2e8f0)',
                    background: 'var(--bg-main, #f8fafc)',
                    fontSize: '13px',
                    color: 'var(--text-main, #1e293b)',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
                <label
                  style={{
                    padding: '11px 16px',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color, #e2e8f0)',
                    background: 'var(--bg-main, #f8fafc)',
                    color: 'var(--text-main, #475469)',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <i className="fa-solid fa-cloud-arrow-up" style={{ color: 'var(--text-muted, #64748b)' }}></i>
                  <span>Tải ảnh lên</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadRulesImage}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {(rulesImagePreview || rulesImageUrl) && (
                <div style={{
                  marginTop: '12px',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  maxWidth: '400px',
                  background: 'var(--bg-main, #0f172a)'
                }}>
                  <div style={{ width: '100%', maxHeight: '220px', overflow: 'hidden', display: 'flex', justifyContent: 'center' }}>
                    <img
                      src={rulesImagePreview || resolveRulesImageUrl(rulesImageUrl)}
                      alt="Ảnh nội quy hiện tại"
                      style={{ width: '100%', maxHeight: '220px', objectFit: 'contain', display: 'block' }}
                    />
                  </div>
                  <div style={{
                    padding: '8px 12px',
                    background: 'var(--bg-card, #ffffff)',
                    borderTop: '1px solid var(--border-color, #e2e8f0)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted, #64748b)', fontWeight: '600' }}>
                      <i className="fa-regular fa-image" style={{ marginRight: '6px' }}></i>
                      Ảnh popup nội quy
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setRulesImagePreview('');
                        setRulesImageUrl('');
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <i className="fa-solid fa-trash-can"></i>
                      <span>Xóa ảnh</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Nội dung văn bản hỗ trợ Markdown */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: 'var(--text-bright, #0f172a)', marginBottom: '8px' }}>
                Nội Quy Đặt Hàng (Hỗ trợ in đậm & link để khách đọc trong popup)
              </label>
              <textarea
                rows="6"
                value={rulesContent}
                onChange={(e) => setRulesContent(e.target.value)}
                placeholder={'1. **Đơn hàng áp dụng...**\n2. Mọi thắc mắc liên hệ [Zalo Admin](https://zalo.me/...)'}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  background: 'var(--bg-main, #f8fafc)',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  color: 'var(--text-main, #1e293b)',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              <span style={{ fontSize: '12px', color: 'var(--text-muted, #64748b)', marginTop: '6px', display: 'block' }}>
                Mẹo: Dùng <code>**chữ in đậm**</code> để nhấn mạnh lưu ý quan trọng, hoặc <code>[Tên link](https://...)</code> để gắn link Zalo/hướng dẫn.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: 'var(--text-bright, #0f172a)', marginBottom: '8px' }}>
                Danh Sách Email Admin Cho Phép (Phân cách bằng dấu phẩy)
              </label>
              <input
                type="text"
                value={adminEmails}
                onChange={(e) => setAdminEmails(e.target.value)}
                placeholder="admin@gmail.com"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  background: 'var(--bg-main, #f8fafc)',
                  fontSize: '13px',
                  color: 'var(--text-main, #1e293b)',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setPreviewRulesOpen(true)}
                style={{
                  padding: '12px 20px',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color, #e2e8f0)',
                  background: 'var(--bg-main, #f8fafc)',
                  color: 'var(--text-main, #475469)',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                <i className="fa-regular fa-eye" style={{ color: 'var(--text-muted, #64748b)' }}></i>
                <span>Xem Trước Popup Nội Quy</span>
              </button>

              <button
                type="submit"
                disabled={savingSettings}
                style={{
                  padding: '12px 28px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #f97316, #ea580c)',
                  color: '#fff',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(249, 115, 22, 0.25)'
                }}
              >
                {savingSettings ? 'Đang lưu...' : 'Lưu Thay Đổi'}
              </button>
            </div>
          </form>
        )}

      </div>

      {/* MODAL THÊM / SỬA VOUCHER */}
      {showVoucherModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: isDark ? '#1e293b' : '#ffffff', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, borderRadius: '20px', maxWidth: '460px', width: '100%', padding: '24px 28px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${isDark ? '#334155' : '#f1f5f9'}`, paddingBottom: '14px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: isDark ? '#f8fafc' : '#0f172a' }}>
                {editingVoucher ? 'Chỉnh Sửa Voucher' : 'Thêm Voucher Mới'}
              </h3>
              <button
                type="button"
                onClick={() => setShowVoucherModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveVoucher} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: isDark ? '#cbd5e1' : '#334155', marginBottom: '6px' }}>
                  Mã Voucher (Ví dụ: GIAM100K, FREESHIP)
                </label>
                <input
                  type="text"
                  required
                  value={voucherForm.code}
                  onChange={(e) => setVoucherForm({ ...voucherForm, code: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, background: isDark ? '#0f172a' : '#f8fafc', color: isDark ? '#f8fafc' : '#0f172a', fontSize: '13px', fontFamily: 'monospace', fontWeight: '700', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: isDark ? '#cbd5e1' : '#334155', marginBottom: '6px' }}>
                  Mô tả hiển thị (Ví dụ: Giảm 100.000 đ)
                </label>
                <input
                  type="text"
                  required
                  value={voucherForm.description}
                  onChange={(e) => setVoucherForm({ ...voucherForm, description: e.target.value })}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, background: isDark ? '#0f172a' : '#f8fafc', color: isDark ? '#f8fafc' : '#0f172a', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: isDark ? '#cbd5e1' : '#334155', marginBottom: '6px' }}>
                    Mức giảm (VNĐ)
                  </label>
                  <input
                    type="number"
                    value={voucherForm.discountAmount}
                    onChange={(e) => setVoucherForm({ ...voucherForm, discountAmount: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, background: isDark ? '#0f172a' : '#f8fafc', color: isDark ? '#f8fafc' : '#0f172a', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: isDark ? '#cbd5e1' : '#334155', marginBottom: '6px' }}>
                    Đơn tối thiểu (VNĐ)
                  </label>
                  <input
                    type="number"
                    value={voucherForm.minOrderAmount}
                    onChange={(e) => setVoucherForm({ ...voucherForm, minOrderAmount: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, background: isDark ? '#0f172a' : '#f8fafc', color: isDark ? '#f8fafc' : '#0f172a', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: isDark ? '#cbd5e1' : '#334155', marginBottom: '6px' }}>
                    Số lượt còn lại
                  </label>
                  <input
                    type="number"
                    value={voucherForm.remainingQuantity}
                    onChange={(e) => setVoucherForm({ ...voucherForm, remainingQuantity: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, background: isDark ? '#0f172a' : '#f8fafc', color: isDark ? '#f8fafc' : '#0f172a', fontSize: '13px', fontWeight: '700', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: isDark ? '#cbd5e1' : '#334155', marginBottom: '6px' }}>
                    Thứ tự hiển thị
                  </label>
                  <input
                    type="number"
                    value={voucherForm.displayOrder}
                    onChange={(e) => setVoucherForm({ ...voucherForm, displayOrder: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, background: isDark ? '#0f172a' : '#f8fafc', color: isDark ? '#f8fafc' : '#0f172a', fontSize: '13px', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '700', color: isDark ? '#cbd5e1' : '#334155', cursor: 'pointer', marginTop: '6px' }}>
                <input
                  type="checkbox"
                  checked={voucherForm.isActive}
                  onChange={(e) => setVoucherForm({ ...voucherForm, isActive: e.target.checked })}
                  style={{ width: '16px', height: '16px', accentColor: '#10b981' }}
                />
                <span>Kích hoạt voucher này</span>
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '10px', borderTop: `1px solid ${isDark ? '#334155' : '#f1f5f9'}`, paddingTop: '14px' }}>
                <button
                  type="button"
                  onClick={() => setShowVoucherModal(false)}
                  style={{ padding: '8px 18px', borderRadius: '10px', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, background: isDark ? '#0f172a' : '#f8fafc', color: isDark ? '#cbd5e1' : '#334155', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', borderRadius: '10px', border: 'none', background: '#6366f1', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Lưu Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL GHI CHÚ ADMIN */}
      {selectedOrderForNote && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: isDark ? '#1e293b' : '#ffffff', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, borderRadius: '20px', maxWidth: '440px', width: '100%', padding: '24px 28px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${isDark ? '#334155' : '#f1f5f9'}`, paddingBottom: '14px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: isDark ? '#f8fafc' : '#0f172a' }}>
                Ghi chú cho đơn: {selectedOrderForNote.orderCode}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedOrderForNote(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <textarea
              rows="4"
              value={adminNoteInput}
              onChange={(e) => setAdminNoteInput(e.target.value)}
              placeholder="Nhập ghi chú hoặc mã vận đơn (khách có thể thấy khi tra cứu)..."
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
                background: isDark ? '#0f172a' : '#f8fafc',
                color: isDark ? '#f8fafc' : '#0f172a',
                fontSize: '13px',
                lineHeight: '1.5',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '14px' }}>
              <button
                type="button"
                onClick={() => setSelectedOrderForNote(null)}
                style={{ padding: '8px 16px', borderRadius: '10px', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`, background: isDark ? '#0f172a' : '#f8fafc', color: isDark ? '#cbd5e1' : '#334155', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveNote}
                style={{ padding: '8px 18px', borderRadius: '10px', border: 'none', background: '#6366f1', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
              >
                Lưu ghi chú
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal phóng to ảnh chụp màn hình phân loại */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '20px',
            cursor: 'zoom-out'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}
          >
            <img
              src={previewImage}
              alt="Ảnh phân loại phóng to"
              style={{
                maxWidth: '100%',
                maxHeight: '85vh',
                objectFit: 'contain',
                borderRadius: '12px',
                boxShadow: '0 8px 30px rgba(0,0,0,0.5)'
              }}
            />
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              style={{
                position: 'absolute',
                top: '-12px',
                right: '-12px',
                background: '#ef4444',
                color: '#fff',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* PREVIEW POPUP NỘI QUY */}
      <DatDonRulesModal
        isOpen={previewRulesOpen}
        onClose={() => setPreviewRulesOpen(false)}
        title={rulesTitle || 'Nội Quy Đặt Hàng'}
        imageUrl={rulesImagePreview || rulesImageUrl}
        content={rulesContent}
        apiRoot={API_URL_ROOT}
        isPreview={true}
      />

    </div>
  );
}
