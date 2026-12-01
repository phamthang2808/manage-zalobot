import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import ThemeToggle from '../common/ThemeToggle';
import RunningCatMascot from '../common/RunningCatMascot';

// Danh sách 34 Tỉnh / Thành Phố Việt Nam mới nhất sau đợt sáp nhập hành chính (Xếp thứ tự A - Z chuẩn Shopee)
const PROVINCES_34_DATA = [
  { name: "Tỉnh An Giang", aliases: ["an giang", "kiên giang", "kien giang", "phú quốc", "rạch giá"], note: "Bao gồm An Giang, Kiên Giang" },
  { name: "Tỉnh Bắc Ninh", aliases: ["bắc ninh", "bac ninh", "bắc giang", "bac giang"], note: "Bao gồm Bắc Ninh, Bắc Giang" },
  { name: "Tỉnh Cà Mau", aliases: ["cà mau", "ca mau", "bạc liêu", "bac lieu"], note: "Bao gồm Cà Mau, Bạc Liêu" },
  { name: "Tỉnh Cao Bằng", aliases: ["cao bằng", "cao bang"], note: "Tỉnh Cao Bằng" },
  { name: "Thành phố Cần Thơ", aliases: ["cần thơ", "can tho", "hậu giang", "hau giang", "sóc trăng", "soc trang"], note: "Bao gồm Cần Thơ, Hậu Giang, Sóc Trăng" },
  { name: "Thành phố Đà Nẵng", aliases: ["đà nẵng", "da nang", "quảng nam", "quang nam", "hội an", "tam kỳ"], note: "Bao gồm Đà Nẵng, Quảng Nam" },
  { name: "Tỉnh Đắk Lắk", aliases: ["đắk lắk", "dak lak", "daklak", "phú yên", "phu yen", "buôn ma thuột", "tuy hòa"], note: "Bao gồm Đắk Lắk, Phú Yên" },
  { name: "Tỉnh Điện Biên", aliases: ["điện biên", "dien bien"], note: "Tỉnh Điện Biên" },
  { name: "Tỉnh Đồng Nai", aliases: ["đồng nai", "dong nai", "bình phước", "binh phuoc", "biên hòa", "đồng xoài"], note: "Bao gồm Đồng Nai, Bình Phước" },
  { name: "Tỉnh Đồng Tháp", aliases: ["đồng tháp", "dong thap", "tiền giang", "tien giang", "cao lãnh", "mỹ tho"], note: "Bao gồm Đồng Tháp, Tiền Giang" },
  { name: "Tỉnh Gia Lai", aliases: ["gia lai", "gialai", "bình định", "binh dinh", "pleiku", "quy nhơn"], note: "Bao gồm Gia Lai, Bình Định" },
  { name: "Thành phố Hà Nội", aliases: ["hà nội", "ha noi", "hanoi"], note: "Thủ đô Hà Nội" },
  { name: "Tỉnh Hà Tĩnh", aliases: ["hà tĩnh", "ha tinh"], note: "Tỉnh Hà Tĩnh" },
  { name: "Thành phố Hải Phòng", aliases: ["hải phòng", "hai phong", "hải dương", "hai duong"], note: "Bao gồm Hải Phòng, Hải Dương" },
  { name: "Thành phố Hồ Chí Minh", aliases: ["hồ chí minh", "ho chi minh", "tphcm", "tp hcm", "sài gòn", "bình dương", "binh duong", "bà rịa", "ba ria", "vũng tàu", "vung tau"], note: "Bao gồm TP.HCM, Bình Dương, Bà Rịa - Vũng Tàu" },
  { name: "Thành phố Huế", aliases: ["huế", "hue", "thừa thiên huế", "thua thien hue"], note: "Thành phố Huế trực thuộc TW" },
  { name: "Tỉnh Hưng Yên", aliases: ["hưng yên", "hung yen", "thái bình", "thai binh"], note: "Bao gồm Hưng Yên, Thái Bình" },
  { name: "Tỉnh Khánh Hòa", aliases: ["khánh hòa", "khanh hoa", "ninh thuận", "ninh thuan", "nha trang", "phan rang"], note: "Bao gồm Khánh Hòa, Ninh Thuận" },
  { name: "Tỉnh Lai Châu", aliases: ["lai châu", "lai chau"], note: "Tỉnh Lai Châu" },
  { name: "Tỉnh Lâm Đồng", aliases: ["lâm đồng", "lam dong", "đắk nông", "dak nong", "bình thuận", "binh thuan", "đà lạt", "phan thiết", "gia nghĩa"], note: "Bao gồm Lâm Đồng, Đắk Nông, Bình Thuận" },
  { name: "Tỉnh Lạng Sơn", aliases: ["lạng sơn", "lang son"], note: "Tỉnh Lạng Sơn" },
  { name: "Tỉnh Lào Cai", aliases: ["lào cai", "lao cai", "yên bái", "yen bai", "sa pa"], note: "Bao gồm Lào Cai, Yên Bái" },
  { name: "Tỉnh Nghệ An", aliases: ["nghệ an", "nghe an", "vinh"], note: "Tỉnh Nghệ An" },
  { name: "Tỉnh Ninh Bình", aliases: ["ninh bình", "ninh binh", "nam định", "nam dinh", "hà nam", "ha nam", "phủ lý"], note: "Bao gồm Ninh Bình, Nam Định, Hà Nam" },
  { name: "Tỉnh Phú Thọ", aliases: ["phú thọ", "phu tho", "vĩnh phúc", "vinh phuc", "hòa bình", "hoa binh", "việt trì", "vĩnh yên"], note: "Bao gồm Phú Thọ, Vĩnh Phúc, Hòa Bình" },
  { name: "Tỉnh Quảng Ngãi", aliases: ["quảng ngãi", "quang ngai", "kon tum", "kontum"], note: "Bao gồm Quảng Ngãi, Kon Tum" },
  { name: "Tỉnh Quảng Ninh", aliases: ["quảng ninh", "quang ninh", "hạ long", "móng cái"], note: "Tỉnh Quảng Ninh" },
  { name: "Tỉnh Quảng Trị", aliases: ["quảng trị", "quang tri", "quảng bình", "quang binh", "đồng hới", "đông hà"], note: "Bao gồm Quảng Trị, Quảng Bình" },
  { name: "Tỉnh Sơn La", aliases: ["sơn la", "son la", "mộc châu"], note: "Tỉnh Sơn La" },
  { name: "Tỉnh Tây Ninh", aliases: ["tây ninh", "tay ninh", "long an", "long an", "tân an"], note: "Bao gồm Tây Ninh, Long An" },
  { name: "Tỉnh Thái Nguyên", aliases: ["thái nguyên", "thai nguyen", "bắc kạn", "bac kan"], note: "Bao gồm Thái Nguyên, Bắc Kạn" },
  { name: "Tỉnh Thanh Hóa", aliases: ["thanh hóa", "thanh hoa", "sầm sơn"], note: "Tỉnh Thanh Hóa" },
  { name: "Tỉnh Tuyên Quang", aliases: ["tuyên quang", "tuyen quang", "hà giang", "ha giang"], note: "Bao gồm Tuyên Quang, Hà Giang" },
  { name: "Tỉnh Vĩnh Long", aliases: ["vĩnh long", "vinh long", "bến tre", "ben tre", "trà vinh", "tra vinh"], note: "Bao gồm Vĩnh Long, Bến Tre, Trà Vinh" }
];

export default function DatDonView() {
  const { API_URL_ROOT, showToast, isAdmin, setView, setActiveTab, token, user } = useApp();

  // 1. Thông tin người nhận
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [sameZalo, setSameZalo] = useState(true);
  const [zaloPhone, setZaloPhone] = useState('');

  // 2. Địa chỉ nhận hàng (Theo mô hình 2 cấp sau sáp nhập chuẩn Shopee)
  const [addressMode, setAddressMode] = useState('select'); // 'select' | 'manual'
  const [manualFullAddress, setManualFullAddress] = useState('');
  const [province, setProvince] = useState('');
  const [ward, setWard] = useState('');
  const [addressDetail, setAddressDetail] = useState('');
  
  // Shopee-style 2-Step Address Picker (Tỉnh/Thành ➔ Phường/Xã)
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [pickerStep, setPickerStep] = useState('province'); // 'province' | 'ward'
  const [selectedProvince, setSelectedProvince] = useState('');
  const [addressSearch, setAddressSearch] = useState('');
  const [locating, setLocating] = useState(false);
  const [wardsData, setWardsData] = useState({});

  // 3. Danh sách sản phẩm động (SP 1, SP 2, SP 3...)
  const [products, setProducts] = useState([
    { id: 1, link: '', variant: '', note: '', imageBase64: null }
  ]);

  // 4. Voucher
  const [voucherCode, setVoucherCode] = useState('');
  const [vouchers, setVouchers] = useState([]);
  const [loadingVouchers, setLoadingVouchers] = useState(true);

  // 5. Nội quy & Cam kết
  const [rulesAgreed, setRulesAgreed] = useState(false);
  const [rulesError, setRulesError] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [rulesContent, setRulesContent] = useState('');

  // Submission & Tracking
  const [submitting, setSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);
  const [showTrackModal, setShowTrackModal] = useState(false);
  const [trackPhone, setTrackPhone] = useState('');
  const [trackingOrders, setTrackingOrders] = useState([]);
  const [loadingTrack, setLoadingTrack] = useState(false);
  const [hasTracked, setHasTracked] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    fetchVouchers();
    fetchRules();
    // Tải danh mục Phường/Xã cho 34 Tỉnh/Thành
    import('../../data/vietnam_34_wards.json')
      .then(mod => setWardsData(mod.default || mod))
      .catch(() => {
        fetch('/data/vietnam_34_wards.json')
          .then(r => r.json())
          .then(d => setWardsData(d))
          .catch(e => console.warn('Lỗi nạp danh mục Phường/Xã', e));
      });
  }, [API_URL_ROOT]);

  const openProvincePicker = () => {
    setPickerStep('province');
    setSelectedProvince(province || '');
    setAddressSearch('');
    setShowAddressPicker(true);
  };

  const openWardPicker = () => {
    if (province) {
      setSelectedProvince(province);
      setPickerStep('ward');
      setAddressSearch('');
      setShowAddressPicker(true);
    } else {
      setPickerStep('province');
      setSelectedProvince('');
      setAddressSearch('');
      setShowAddressPicker(true);
    }
  };

  // Khi phone đổi và sameZalo = true thì cập nhật luôn zaloPhone
  useEffect(() => {
    if (sameZalo) {
      setZaloPhone(phone);
    }
  }, [phone, sameZalo]);

  const fetchVouchers = async () => {
    try {
      setLoadingVouchers(true);
      const res = await fetch(`${API_URL_ROOT}/api/dat-don/public/vouchers`);
      const data = await res.json();
      if (data && data.success && Array.isArray(data.data)) {
        setVouchers(data.data);
      } else if (Array.isArray(data)) {
        setVouchers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingVouchers(false);
    }
  };

  const fetchRules = async () => {
    try {
      const res = await fetch(`${API_URL_ROOT}/api/dat-don/public/rules`);
      const data = await res.json();
      if (data && data.success && data.data) {
        setRulesContent(data.data.content || data.rules || '');
      } else if (data && data.rules) {
        setRulesContent(data.rules);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCloseAndAgreeRules = () => {
    setRulesAgreed(true);
    setRulesError(false);
    setShowRulesModal(false);
  };

  // Định vị GPS lấy địa chỉ tự động
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      if (showToast) showToast('Trình duyệt của bạn không hỗ trợ định vị GPS!', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=vi`);
          const data = await res.json();
          if (data && data.address) {
            const addr = data.address;
            const foundProv = (addr.city || addr.state || addr.province || '').toLowerCase();
            const foundWard = addr.suburb || addr.quarter || addr.village || addr.neighbourhood || '';
            const foundRoad = [addr.house_number, addr.road].filter(Boolean).join(' ') || data.display_name.split(',')[0];

            // Tìm tỉnh thành mới tương ứng trong 34 đơn vị hành chính sau sáp nhập
            let matched = PROVINCES_34_DATA.find(p =>
              p.name.toLowerCase().includes(foundProv.replace(/thành phố|tỉnh/gi, '').trim()) ||
              p.aliases.some(a => foundProv.includes(a))
            );

            if (matched) {
              setProvince(matched.name);
            } else if (addr.city || addr.state || addr.province) {
              setProvince(addr.city || addr.state || addr.province);
            }

            if (foundWard) setWard(foundWard);
            if (foundRoad) setAddressDetail(foundRoad);

            setShowAddressPicker(false);
            if (showToast) showToast('Đã tự động lấy vị trí hiện tại thành công!', 'success');
          } else {
            if (showToast) showToast('Không thể giải mã địa chỉ từ GPS. Vui lòng chọn trong danh sách!', 'warning');
          }
        } catch (e) {
          console.error(e);
          if (showToast) showToast('Lỗi truy vấn vị trí. Vui lòng chọn trong danh sách!', 'warning');
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        console.warn(err);
        if (showToast) showToast('Không được cấp quyền truy cập vị trí. Vui lòng chọn thủ công!', 'warning');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Thêm sản phẩm tiếp theo
  const handleAddProduct = () => {
    const last = products[products.length - 1];
    if (!last.link.trim()) {
      if (showToast) showToast(`Vui lòng điền Link cho Sản phẩm ${products.length} trước khi thêm sản phẩm tiếp theo!`, 'warning');
      return;
    }
    setProducts([...products, { id: Date.now(), link: '', variant: '', note: '', imageBase64: null }]);
  };

  // Xóa sản phẩm
  const handleRemoveProduct = (idx) => {
    if (products.length <= 1) return;
    setProducts(products.filter((_, i) => i !== idx));
  };

  // Cập nhật trường của từng sản phẩm
  const handleProductChange = (idx, field, value) => {
    const next = [...products];
    next[idx][field] = value;
    setProducts(next);
  };

  // Xử lý upload ảnh phân loại (Base64)
  const handleImageUpload = (idx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      if (showToast) showToast('Ảnh vượt quá dung lượng 5MB. Vui lòng chọn ảnh nhẹ hơn!', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      handleProductChange(idx, 'imageBase64', ev.target.result);
      if (showToast) showToast('Đã tải ảnh chụp phân loại Shopee!', 'success');
    };
    reader.readAsDataURL(file);
  };

  // Gửi đơn hàng
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fullName.trim()) return showToast ? showToast('Vui lòng nhập Họ và tên người nhận!', 'warning') : alert('Nhập Họ và tên');
    if (!phone.trim()) return showToast ? showToast('Vui lòng nhập Số điện thoại nhận hàng!', 'warning') : alert('Nhập SĐT nhận');
    
    const finalZalo = sameZalo ? phone.trim() : (zaloPhone.trim() || phone.trim());

    if (addressMode === 'manual') {
      if (!manualFullAddress.trim()) return showToast ? showToast('Vui lòng nhập Địa chỉ nhận hàng!', 'warning') : alert('Nhập địa chỉ');
    } else {
      if (!province.trim()) return showToast ? showToast('Vui lòng chọn Tỉnh / Thành phố!', 'warning') : alert('Chọn Tỉnh/Thành');
      if (!ward.trim()) return showToast ? showToast('Vui lòng nhập Phường / Xã!', 'warning') : alert('Nhập Phường/Xã');
      if (!addressDetail.trim()) return showToast ? showToast('Vui lòng nhập Số nhà, tên đường chi tiết!', 'warning') : alert('Nhập số nhà');
    }

    if (!products[0].link.trim()) {
      return showToast ? showToast('Vui lòng nhập Link sản phẩm thứ nhất!', 'warning') : alert('Nhập link SP1');
    }

    if (!rulesAgreed) {
      setRulesError(true);
      if (showToast) {
        showToast('Lưu ý: Bạn chưa tích chọn "Tôi đã đọc và đồng ý với nội quy đặt hàng"!', 'warning');
      } else {
        alert('Lưu ý: Bạn chưa tích chọn "Tôi đã đọc và đồng ý với nội quy đặt hàng"!');
      }
      return;
    }
    setRulesError(false);

    setSubmitting(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        zaloPhone: finalZalo,
        province: addressMode === 'manual' ? 'Địa chỉ nhập tay' : province.trim(),
        ward: addressMode === 'manual' ? 'Toàn phần' : ward.trim(),
        addressDetail: addressMode === 'manual' ? manualFullAddress.trim() : addressDetail.trim(),
        product1Link: products[0].link.trim(),
        product1Variant: products[0].variant.trim(),
        product1Note: products[0].note.trim(),
        product2Link: products.length > 1 ? products[1].link.trim() : null,
        product2Variant: products.length > 1 ? products[1].variant.trim() : null,
        product2Note: products.length > 1 ? products[1].note.trim() : null,
        productsJson: JSON.stringify(products),
        voucherCode: voucherCode || null
      };

      const res = await fetch(`${API_URL_ROOT}/api/dat-don/public/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setSuccessOrder(result.data || { orderCode: 'DD' + Math.floor(100000 + Math.random() * 900000), ...payload });
        // Reset form
        setFullName('');
        setPhone('');
        setZaloPhone('');
        setProvince('');
        setWard('');
        setAddressDetail('');
        setManualFullAddress('');
        setProducts([{ id: 1, link: '', variant: '', note: '', imageBase64: null }]);
        setVoucherCode('');
        setRulesAgreed(false);
        fetchVouchers(); // Refresh số lượng còn lại real-time
        if (showToast) showToast('Đặt đơn thành công! Admin sẽ xử lý ngay.', 'success');
      } else {
        if (showToast) showToast(result.message || 'Lỗi đặt đơn! Vui lòng thử lại.', 'error');
      }
    } catch (err) {
      console.error(err);
      if (showToast) showToast('Lỗi kết nối máy chủ! Vui lòng kiểm tra lại.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackOrders = async (e) => {
    e.preventDefault();
    if (!trackPhone.trim()) return;

    try {
      setLoadingTrack(true);
      setHasTracked(true);
      const res = await fetch(`${API_URL_ROOT}/api/dat-don/public/orders/track?phone=${encodeURIComponent(trackPhone.trim())}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setTrackingOrders(data.data);
      } else {
        setTrackingOrders([]);
      }
    } catch (err) {
      console.error(err);
      setTrackingOrders([]);
    } finally {
      setLoadingTrack(false);
    }
  };

  const copyOrderCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    if (showToast) showToast('Đã sao chép mã đơn: ' + code, 'success');
  };

  const filteredProvinces = PROVINCES_34_DATA.filter(p => {
    const s = addressSearch.toLowerCase().trim();
    if (!s) return true;
    return p.name.toLowerCase().includes(s) || p.aliases.some(a => a.toLowerCase().includes(s)) || (p.note && p.note.toLowerCase().includes(s));
  });

  const currentProvinceWards = (selectedProvince && wardsData[selectedProvince]) || [];
  const filteredWards = currentProvinceWards.filter(w => {
    const s = addressSearch.toLowerCase().trim();
    if (!s) return true;
    const name = typeof w === 'string' ? w : (w.name || '');
    const aliases = (w && Array.isArray(w.aliases)) ? w.aliases : [];
    return name.toLowerCase().includes(s) || aliases.some(a => a.toLowerCase().includes(s));
  });

  return (
    <div className="dat-don-root" style={{
      minHeight: '100vh',
      width: '100%',
      background: 'var(--bg-main)',
      color: 'var(--text-main)',
      fontFamily: 'var(--font-sans)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      position: 'relative',
      paddingBottom: '60px'
    }}>

      {/* TOP HEADER NHỎ GỌN TỐI ƯU MOBILE */}
      <header style={{
        width: '100%',
        maxWidth: '540px',
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border-color)',
        boxSizing: 'border-box',
        background: 'var(--bg-card)'
      }}>
        {/* Logo 28Symues */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <img
            src="/28symueslogomanin.png?v=7"
            alt="Logo"
            style={{ height: '34px', width: 'auto', objectFit: 'contain' }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '13.5px', fontWeight: '800', color: 'var(--color-primary, #ea580c)', lineHeight: '1.2' }}>
              28SYMUES
            </span>
            <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
              Đặt Hộ Mã Giảm Giá
            </span>
          </div>
        </div>

        {/* Nút Tra cứu & ThemeToggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setShowTrackModal(true)}
            style={{
              padding: '5px 10px',
              borderRadius: '16px',
              border: '1px solid var(--border-color)',
              background: 'transparent',
              color: 'var(--text-main)',
              fontSize: '11px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <i className="fa-solid fa-magnifying-glass" style={{ fontSize: '10px', color: 'var(--text-muted)' }}></i>
            <span>Tra cứu</span>
          </button>

          <ThemeToggle style={{ width: '30px', height: '30px' }} />
        </div>
      </header>

      {/* KHỐI FORM CHÍNH: FORM GỌN GÀNG MAX-WIDTH 520PX CHO MOBILE */}
      <main style={{
        width: '100%',
        maxWidth: '520px',
        padding: '12px 12px 30px',
        boxSizing: 'border-box'
      }}>

        {/* Thông báo thành công nếu có */}
        {successOrder && (
          <div style={{
            background: 'var(--bg-card)',
            border: '1.5px solid #10b981',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '14px',
            textAlign: 'center',
            boxShadow: '0 4px 16px rgba(16, 185, 129, 0.15)'
          }}>
            <div style={{ fontSize: '16px', fontWeight: '800', color: '#10b981', marginBottom: '4px' }}>
              🎉 Đặt Đơn Thành Công!
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
              Mã đơn hàng: <b style={{ color: 'var(--text-bright)', fontSize: '14px' }}>{successOrder.orderCode}</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => copyOrderCode(successOrder.orderCode)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#10b981',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {copiedCode ? 'Đã sao chép!' : 'Sao chép mã'}
              </button>
              <button
                type="button"
                onClick={() => setSuccessOrder(null)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  background: 'transparent',
                  color: 'var(--text-main)',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Đặt thêm đơn
              </button>
            </div>
          </div>
        )}

        {/* THẺ FORM GỌN GÀNG */}
        <form noValidate onSubmit={handleSubmit} style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          padding: '16px 14px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>

          {/* Tiêu đề ngắn gọn, không rườm rà */}
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            <h1 style={{ fontSize: '16px', fontWeight: '800', margin: '0 0 2px 0', color: 'var(--text-bright)' }}>
              Đặt Hộ Mã Giảm Giá
            </h1>
            <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', margin: 0 }}>
              Gửi link và phân loại – Admin sẽ áp mã cao nhất cho bạn!
            </p>
          </div>

          {/* 1. THÔNG TIN NGƯỜI NHẬN & ZALO */}
          <div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-bright)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i className="fa-solid fa-user" style={{ color: 'var(--text-muted)', fontSize: '12px' }}></i>
              <span>1. Người Nhận & Số Zalo</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {/* Họ và tên */}
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '3px' }}>
                  Họ và tên người nhận <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tên người nhận hàng..."
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 12px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    fontSize: '13px',
                    color: 'var(--text-bright)',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Số điện thoại nhận hàng */}
              <div>
                <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '3px' }}>
                  Số điện thoại nhận hàng (Shipper gọi) <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Nhập số điện thoại..."
                  style={{
                    width: '100%',
                    height: '38px',
                    padding: '0 12px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    fontSize: '13px',
                    color: 'var(--text-bright)',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Tùy chọn Số Zalo */}
              <div style={{ paddingTop: '2px' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-main)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={sameZalo}
                    onChange={(e) => setSameZalo(e.target.checked)}
                    style={{ accentColor: '#ea580c', cursor: 'pointer' }}
                  />
                  <span>Số Zalo trùng với số nhận hàng ở trên</span>
                </label>

                {!sameZalo && (
                  <div style={{ marginTop: '6px' }}>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '600', color: 'var(--color-primary, #ea580c)', marginBottom: '3px' }}>
                      Số Zalo để Admin liên hệ xác nhận đơn: <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="tel"
                      required={!sameZalo}
                      value={zaloPhone}
                      onChange={(e) => setZaloPhone(e.target.value)}
                      placeholder="Nhập số điện thoại Zalo của bạn..."
                      style={{
                        width: '100%',
                        height: '38px',
                        padding: '0 12px',
                        background: 'var(--bg-main)',
                        border: '1.5px solid var(--color-primary, #ea580c)',
                        borderRadius: '10px',
                        fontSize: '13px',
                        color: 'var(--text-bright)',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={{ height: '1px', background: 'var(--border-color)' }}></div>

          {/* 2. ĐỊA CHỈ NHẬN HÀNG (SHOPEE STYLE) */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-bright)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <i className="fa-solid fa-location-dot" style={{ color: 'var(--text-muted)', fontSize: '12px' }}></i>
                <span>2. Địa Chỉ Giao Hàng</span>
              </div>
              <button
                type="button"
                onClick={() => setAddressMode(m => m === 'select' ? 'manual' : 'select')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-primary, #ea580c)',
                  fontSize: '11.5px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {addressMode === 'select' ? '✍️ Tự gõ tay cả cụm' : '📋 Chọn Tỉnh/Phường'}
              </button>
            </div>

            {addressMode === 'manual' ? (
              <div>
                <textarea
                  rows={2}
                  required={addressMode === 'manual'}
                  value={manualFullAddress}
                  onChange={(e) => setManualFullAddress(e.target.value)}
                  placeholder="Gõ đầy đủ: Số nhà, đường, Phường/Xã, Quận/Huyện, Tỉnh/Thành..."
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    fontSize: '13px',
                    color: 'var(--text-bright)',
                    outline: 'none',
                    boxSizing: 'border-box',
                    resize: 'none'
                  }}
                />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {/* Chọn Tỉnh / Thành phố (34 Tỉnh/Thành sau sáp nhập) */}
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '3px' }}>
                    Tỉnh / Thành phố (Sau sáp nhập) <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div
                    onClick={openProvincePicker}
                    style={{
                      width: '100%',
                      height: '38px',
                      padding: '0 12px',
                      background: 'var(--bg-main)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      fontSize: '13px',
                      color: province ? 'var(--text-bright)' : 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      boxSizing: 'border-box'
                    }}
                  >
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {province || 'Bấm để chọn Tỉnh / Thành phố (34 Tỉnh/Thành)...'}
                    </span>
                    <i className="fa-solid fa-chevron-right" style={{ fontSize: '11px', color: 'var(--text-muted)', flexShrink: 0 }}></i>
                  </div>
                </div>

                {/* Phường / Xã (Chuẩn Shopee: Bấm vào để chọn tiếp danh sách Phường/Xã) */}
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '3px' }}>
                    Phường / Xã / Thị trấn (Sau sáp nhập) <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div
                    onClick={openWardPicker}
                    style={{
                      width: '100%',
                      height: '38px',
                      padding: '0 12px',
                      background: 'var(--bg-main)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      fontSize: '13px',
                      color: ward ? 'var(--text-bright)' : 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      boxSizing: 'border-box'
                    }}
                  >
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {ward || (province ? `Bấm để chọn Phường / Xã tại ${province}...` : 'Bấm để chọn Phường / Xã...')}
                    </span>
                    <i className="fa-solid fa-chevron-right" style={{ fontSize: '11px', color: 'var(--text-muted)', flexShrink: 0 }}></i>
                  </div>
                </div>

                {/* Địa chỉ chi tiết */}
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '3px' }}>
                    Số nhà, tên đường chi tiết <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required={addressMode === 'select'}
                    value={addressDetail}
                    onChange={(e) => setAddressDetail(e.target.value)}
                    placeholder="Số 12, Ngõ 34, Đường Nguyễn Huệ..."
                    style={{
                      width: '100%',
                      height: '38px',
                      padding: '0 12px',
                      background: 'var(--bg-main)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      fontSize: '13px',
                      color: 'var(--text-bright)',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div style={{ height: '1px', background: 'var(--border-color)' }}></div>

          {/* 3. SẢN PHẨM ĐẶT MUA (ĐỘNG: SP 1, SP 2, SP 3...) */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-bright)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <i className="fa-solid fa-basket-shopping" style={{ color: 'var(--text-muted)', fontSize: '12px' }}></i>
                <span>3. Sản Phẩm Đặt Mua ({products.length})</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {products.map((prod, idx) => (
                <div key={prod.id || idx} style={{
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  {/* Header sản phẩm & nút xóa */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-bright)' }}>
                      Sản phẩm {idx + 1}
                    </span>
                    {products.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveProduct(idx)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#ef4444',
                          fontSize: '11px',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        ✕ Xóa SP {idx + 1}
                      </button>
                    )}
                  </div>

                  {/* Link sản phẩm */}
                  <div>
                    <input
                      type="url"
                      required
                      value={prod.link}
                      onChange={(e) => handleProductChange(idx, 'link', e.target.value)}
                      placeholder={`Dán link Shopee / TikTok / Lazada ${idx + 1}...`}
                      style={{
                        width: '100%',
                        height: '36px',
                        padding: '0 10px',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        fontSize: '12.5px',
                        color: 'var(--text-bright)',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {/* Phân loại: Cho phép nhập tay HOẶC tải ảnh chụp Shopee */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
                      <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)' }}>
                        Phân loại (Màu, size, số lượng)
                      </span>
                      <label style={{
                        fontSize: '11px',
                        color: 'var(--color-primary, #ea580c)',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        fontWeight: '600'
                      }}>
                        <i className="fa-solid fa-camera"></i>
                        <span>{prod.imageBase64 ? 'Đổi ảnh' : 'Chụp / Tải ảnh'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => handleImageUpload(idx, e)}
                        />
                      </label>
                    </div>

                    <input
                      type="text"
                      value={prod.variant}
                      onChange={(e) => handleProductChange(idx, 'variant', e.target.value)}
                      placeholder="Màu sắc, kích thước, size..."
                      style={{
                        width: '100%',
                        height: '36px',
                        padding: '0 10px',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        fontSize: '12.5px',
                        color: 'var(--text-bright)',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />

                    {/* Preview ảnh chụp Shopee nếu đã tải */}
                    {prod.imageBase64 && (
                      <div style={{ marginTop: '6px', position: 'relative', display: 'inline-block' }}>
                        <img
                          src={prod.imageBase64}
                          alt="Ảnh chụp phân loại"
                          style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                        />
                        <button
                          type="button"
                          onClick={() => handleProductChange(idx, 'imageBase64', null)}
                          style={{
                            position: 'absolute',
                            top: '-5px',
                            right: '-5px',
                            background: '#ef4444',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '50%',
                            width: '18px',
                            height: '18px',
                            fontSize: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer'
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Ghi chú sản phẩm */}
                  <div>
                    <input
                      type="text"
                      value={prod.note}
                      onChange={(e) => handleProductChange(idx, 'note', e.target.value)}
                      placeholder="Ghi chú (không nhận canh đúng giá mới đặt...)"
                      style={{
                        width: '100%',
                        height: '34px',
                        padding: '0 10px',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: 'var(--text-bright)',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>
              ))}

              {/* Nút thêm sản phẩm tiếp theo */}
              <button
                type="button"
                onClick={handleAddProduct}
                style={{
                  width: '100%',
                  padding: '9px',
                  borderRadius: '10px',
                  border: '1px dashed var(--color-primary, #ea580c)',
                  background: 'transparent',
                  color: 'var(--color-primary, #ea580c)',
                  fontWeight: '700',
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <i className="fa-solid fa-plus"></i>
                <span>Thêm sản phẩm {products.length + 1}</span>
              </button>
            </div>
          </div>

          <div style={{ height: '1px', background: 'var(--border-color)' }}></div>

          {/* 4. CHỌN MÃ GIẢM GIÁ (VOUCHER) */}
          <div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-bright)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i className="fa-solid fa-ticket" style={{ color: 'var(--text-muted)', fontSize: '12px' }}></i>
              <span>4. Chọn Voucher Ưu Đãi</span>
            </div>

            <select
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 10px',
                background: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '10px',
                fontSize: '12.5px',
                fontWeight: '600',
                color: 'var(--text-bright)',
                outline: 'none',
                cursor: 'pointer',
                boxSizing: 'border-box'
              }}
            >
              <option value="">-- Không sử dụng voucher --</option>
              {vouchers.map((v) => {
                const isOutOfStock = v.remainingQuantity !== undefined ? v.remainingQuantity <= 0 : (v.remainingCount <= 0);
                return (
                  <option
                    key={v.id}
                    value={v.code}
                    disabled={isOutOfStock}
                    style={{ color: isOutOfStock ? '#ef4444' : 'inherit' }}
                  >
                    {v.code} {v.minOrderAmount ? `(ĐƠN ${v.minOrderAmount / 1000}K)` : ''} - {isOutOfStock ? `HẾT LƯỢT` : `Giảm ${Number(v.discountAmount).toLocaleString('vi-VN')}đ (Còn ${v.remainingQuantity ?? v.remainingCount} lượt)`}
                  </option>
                );
              })}
            </select>
          </div>

          {/* 5. NỘI QUY & CAM KẾT (GỌN GÀNG KHÔNG MÀU NỀN RƯỜM RÀ) */}
          <div style={{
            borderTop: '1px solid var(--border-color)',
            paddingTop: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)' }}>
                Quy định dịch vụ:
              </span>
              <button
                type="button"
                onClick={() => setShowRulesModal(true)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-primary, #ea580c)',
                  fontSize: '12px',
                  fontWeight: '700',
                  textDecoration: 'underline',
                  cursor: 'pointer'
                }}
              >
                Đọc nội quy đặt hàng
              </button>
            </div>

            <label style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              fontSize: '12px',
              color: 'var(--text-main)',
              cursor: 'pointer',
              padding: rulesError && !rulesAgreed ? '6px 8px' : '0',
              borderRadius: '8px',
              border: rulesError && !rulesAgreed ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid transparent',
              background: rulesError && !rulesAgreed ? 'rgba(245, 158, 11, 0.08)' : 'transparent',
              transition: 'all 0.2s'
            }}>
              <input
                type="checkbox"
                checked={rulesAgreed}
                onChange={() => {
                  if (!rulesAgreed) {
                    setShowRulesModal(true);
                  } else {
                    setRulesAgreed(false);
                  }
                }}
                style={{ marginTop: '2px', accentColor: '#ea580c', cursor: 'pointer' }}
              />
              <span>Tôi đã đọc và đồng ý với nội quy đặt hàng.</span>
            </label>

            {rulesError && !rulesAgreed && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 10px',
                borderRadius: '8px',
                background: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.35)',
                color: '#d97706',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                <i className="fa-solid fa-triangle-exclamation"></i>
                <span>Lưu ý: Bạn chưa tích đồng ý nội quy đặt hàng! Hãy tích chọn ô trên trước khi đặt đơn.</span>
              </div>
            )}
          </div>

          {/* 6. NÚT XÁC NHẬN ĐẶT ĐƠN */}
          <div>
            <button
              type="submit"
              disabled={submitting}
              style={{
                width: '100%',
                height: '46px',
                borderRadius: '12px',
                border: 'none',
                background: submitting ? '#94a2b3' : 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                color: '#ffffff',
                fontWeight: '800',
                fontSize: '14.5px',
                cursor: submitting ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: submitting ? 'none' : '0 4px 16px rgba(234, 88, 12, 0.3)'
              }}
            >
              {submitting ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  <span>Đang gửi đơn...</span>
                </>
              ) : (
                <>
                  <span>Xác Nhận Đặt Đơn</span>
                  <i className="fa-solid fa-arrow-right"></i>
                </>
              )}
            </button>
          </div>

        </form>
      </main>

      {/* Mascot mèo chạy nhỏ góc */}
      <RunningCatMascot />

      {/* MODAL CHỌN 34 TỈNH/THÀNH VÀ PHƯỜNG/XÃ (CĂN GIỮA MÀN HÌNH CHUẨN CẢ MOBILE LẪN PC) */}
      {showAddressPicker && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          boxSizing: 'border-box',
          zIndex: 10000
        }}>
          <div style={{
            background: 'var(--bg-card)',
            borderRadius: '18px',
            border: '1px solid var(--border-color)',
            width: '100%',
            maxWidth: '520px',
            maxHeight: '85vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
          }}>
            {/* Header Shopee style */}
            <div style={{
              padding: '12px 14px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <button
                type="button"
                onClick={() => {
                  if (pickerStep === 'ward') {
                    setPickerStep('province');
                    setAddressSearch('');
                  } else {
                    setShowAddressPicker(false);
                  }
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '16px',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title={pickerStep === 'ward' ? 'Quay lại chọn Tỉnh/Thành' : 'Đóng'}
              >
                <i className="fa-solid fa-arrow-left"></i>
              </button>

              <div style={{ flex: 1, position: 'relative' }}>
                <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '12px' }}></i>
                <input
                  type="text"
                  autoFocus
                  value={addressSearch}
                  onChange={(e) => setAddressSearch(e.target.value)}
                  placeholder={pickerStep === 'province' ? "Tìm kiếm Tỉnh / Thành Phố..." : `Tìm kiếm Phường / Xã tại ${selectedProvince}...`}
                  style={{
                    width: '100%',
                    height: '36px',
                    padding: '0 30px 0 32px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    fontSize: '13px',
                    color: 'var(--text-bright)',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
                {addressSearch && (
                  <button
                    type="button"
                    onClick={() => setAddressSearch('')}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowAddressPicker(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '16px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                ✕
              </button>
            </div>

            {/* Breadcrumb / Chỉ báo các bước (Chuẩn Shopee) */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 16px',
              background: 'var(--bg-main)',
              borderBottom: '1px solid var(--border-color)',
              fontSize: '12px',
              gap: '6px'
            }}>
              <span
                onClick={() => {
                  setPickerStep('province');
                  setAddressSearch('');
                }}
                style={{
                  cursor: 'pointer',
                  color: pickerStep === 'province' ? 'var(--color-primary, #ea580c)' : 'var(--text-muted)',
                  fontWeight: pickerStep === 'province' ? '700' : '500'
                }}
              >
                {selectedProvince ? `${selectedProvince} (Đổi)` : '1. Chọn Tỉnh / Thành phố'}
              </span>
              {selectedProvince && (
                <>
                  <i className="fa-solid fa-chevron-right" style={{ fontSize: '9px', color: 'var(--text-muted)' }}></i>
                  <span style={{
                    color: pickerStep === 'ward' ? 'var(--color-primary, #ea580c)' : 'var(--text-muted)',
                    fontWeight: pickerStep === 'ward' ? '700' : '500'
                  }}>
                    2. Chọn Phường / Xã
                  </span>
                </>
              )}
            </div>

            {/* BƯỚC 1: DANH SÁCH 34 TỈNH / THÀNH PHỐ SAU SÁP NHẬP */}
            {pickerStep === 'province' && (
              <>
                {/* Nút Định vị GPS Hiện Tại (Chuẩn Shopee) */}
                <div style={{ padding: '8px 14px', borderBottom: '1px solid var(--border-color)' }}>
                  <button
                    type="button"
                    onClick={handleGetLocation}
                    disabled={locating}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-main)',
                      color: 'var(--text-bright)',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: locating ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <i className="fa-solid fa-location-crosshairs" style={{ color: '#ea580c' }}></i>
                    <span>{locating ? 'Đang định vị GPS...' : 'Sử dụng vị trí hiện tại của tôi'}</span>
                  </button>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
                  <div style={{ padding: '8px 16px', fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Tỉnh / Thành Phố ({filteredProvinces.length} / 34 đơn vị sau sáp nhập)
                  </div>
                  {filteredProvinces.map((p, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setSelectedProvince(p.name);
                        setPickerStep('ward');
                        setAddressSearch('');
                      }}
                      style={{
                        padding: '12px 18px',
                        borderBottom: '1px solid var(--border-color)',
                        fontSize: '13.5px',
                        color: selectedProvince === p.name ? 'var(--color-primary, #ea580c)' : 'var(--text-main)',
                        fontWeight: selectedProvince === p.name ? '700' : '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span>{p.name}</span>
                        {p.note && (
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                            {p.note}
                          </span>
                        )}
                      </div>
                      <i className="fa-solid fa-chevron-right" style={{ fontSize: '11px', color: 'var(--text-muted)' }}></i>
                    </div>
                  ))}
                  {filteredProvinces.length === 0 && (
                    <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                      Không tìm thấy Tỉnh/Thành nào khớp với "{addressSearch}"
                    </div>
                  )}
                </div>
              </>
            )}

            {/* BƯỚC 2: DANH SÁCH PHƯỜNG / XÃ THUỘC TỈNH ĐÃ CHỌN (CHUẨN SHOPEE) */}
            {pickerStep === 'ward' && (
              <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
                <div style={{
                  padding: '8px 16px',
                  fontSize: '11px',
                  fontWeight: '700',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <span>Phường / Xã thuộc {selectedProvince}</span>
                  <span>{filteredWards.length} đơn vị</span>
                </div>

                {/* Option chọn nhanh tên vừa gõ */}
                {addressSearch.trim() && (
                  <div
                    onClick={() => {
                      setProvince(selectedProvince);
                      setWard(addressSearch.trim());
                      setShowAddressPicker(false);
                      setAddressSearch('');
                      if (showToast) showToast(`Đã chọn: ${addressSearch.trim()}, ${selectedProvince}`, 'success');
                    }}
                    style={{
                      padding: '10px 18px',
                      background: 'rgba(234, 88, 12, 0.08)',
                      borderBottom: '1px solid var(--border-color)',
                      fontSize: '12.5px',
                      color: 'var(--color-primary, #ea580c)',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <i className="fa-solid fa-pen"></i>
                    <span>Dùng trực tiếp tên bạn gõ: "{addressSearch.trim()}"</span>
                  </div>
                )}

                {filteredWards.map((w, idx) => {
                  const wardName = typeof w === 'string' ? w : (w.name || '');
                  const isSelected = ward === wardName;
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        setProvince(selectedProvince);
                        setWard(wardName);
                        setShowAddressPicker(false);
                        setAddressSearch('');
                        if (showToast) showToast(`Đã chọn: ${wardName}, ${selectedProvince}`, 'success');
                      }}
                      style={{
                        padding: '12px 18px',
                        borderBottom: '1px solid var(--border-color)',
                        fontSize: '13.5px',
                        color: isSelected ? 'var(--color-primary, #ea580c)' : 'var(--text-bright)',
                        fontWeight: isSelected ? '700' : '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span>{wardName}</span>
                      {isSelected && <i className="fa-solid fa-check" style={{ color: '#ea580c' }}></i>}
                    </div>
                  );
                })}

                {filteredWards.length === 0 && !addressSearch.trim() && (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    Đang nạp danh sách Phường / Xã... Vui lòng đợi trong giây lát.
                  </div>
                )}

                {filteredWards.length === 0 && addressSearch.trim() && (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                    Không tìm thấy Phường / Xã nào khớp với "{addressSearch}". Bạn có thể bấm vào dòng cam ở trên để chọn tên vừa gõ!
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL NỘI QUY */}
      {showRulesModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseAndAgreeRules();
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '16px'
          }}
        >
          <div style={{
            background: 'var(--bg-card)',
            borderRadius: '16px',
            maxWidth: '480px',
            width: '100%',
            padding: '18px',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: 'var(--text-bright)' }}>
                Nội Quy Đặt Hàng
              </h3>
              <button
                type="button"
                onClick={handleCloseAndAgreeRules}
                style={{ border: 'none', background: 'transparent', fontSize: '16px', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <div style={{
              flex: 1,
              overflowY: 'auto',
              fontSize: '13px',
              lineHeight: '1.6',
              color: 'var(--text-main)',
              whiteSpace: 'pre-line',
              marginBottom: '14px',
              padding: '10px',
              background: 'var(--bg-main)',
              borderRadius: '10px'
            }}>
              {rulesContent || 'Đang tải nội quy...'}
            </div>
            <button
              type="button"
              onClick={handleCloseAndAgreeRules}
              style={{
                width: '100%',
                height: '40px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                color: '#fff',
                fontWeight: '700',
                fontSize: '13.5px',
                cursor: 'pointer'
              }}
            >
              Tôi Đã Hiểu Và Đồng Ý
            </button>
          </div>
        </div>
      )}

      {/* MODAL TRA CỨU ĐƠN */}
      {showTrackModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '16px'
        }}>
          <div style={{
            background: 'var(--bg-card)',
            borderRadius: '16px',
            maxWidth: '500px',
            width: '100%',
            padding: '18px',
            maxHeight: '85vh',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: 'var(--text-bright)' }}>
                Tra Cứu Đơn Đặt Hộ
              </h3>
              <button
                type="button"
                onClick={() => setShowTrackModal(false)}
                style={{ border: 'none', background: 'transparent', fontSize: '16px', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleTrackOrders} style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <input
                type="tel"
                required
                value={trackPhone}
                onChange={(e) => setTrackPhone(e.target.value)}
                placeholder="Nhập SĐT nhận hoặc số Zalo..."
                style={{
                  flex: 1,
                  height: '38px',
                  padding: '0 12px',
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  fontSize: '13px',
                  outline: 'none',
                  color: 'var(--text-bright)'
                }}
              />
              <button
                type="submit"
                disabled={loadingTrack}
                style={{
                  padding: '0 16px',
                  height: '38px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                  color: '#fff',
                  fontWeight: '700',
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                {loadingTrack ? 'Tìm...' : 'Tìm'}
              </button>
            </form>

            <div style={{ flex: 1, overflowY: 'auto' }}>
              {hasTracked && trackingOrders.length === 0 && !loadingTrack && (
                <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  Không tìm thấy đơn hàng nào với SĐT này!
                </div>
              )}
              {trackingOrders.map((ord) => (
                <div key={ord.id} style={{
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-main)',
                  borderRadius: '12px',
                  padding: '12px',
                  marginBottom: '8px',
                  fontSize: '12.5px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontWeight: '800', color: 'var(--color-primary, #ea580c)' }}>
                      {ord.orderCode}
                    </span>
                    <span style={{ fontWeight: '700', fontSize: '11px', color: ord.status === 'COMPLETED' ? '#10b981' : (ord.status === 'CANCELLED' ? '#ef4444' : '#f59e0b') }}>
                      {ord.status === 'PENDING' ? '⏳ Chờ xử lý' : (ord.status === 'PROCESSING' ? '🚀 Đang đặt' : (ord.status === 'COMPLETED' ? '✅ Hoàn thành' : '❌ Đã hủy'))}
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-main)', lineHeight: '1.5' }}>
                    <div><b>Khách:</b> {ord.fullName} - {ord.phone}</div>
                    <div><b>Địa chỉ:</b> {ord.addressDetail}, {ord.ward}, {ord.province}</div>
                    {ord.adminNote && (
                      <div style={{ marginTop: '4px', color: '#ea580c' }}>
                        <b>Admin:</b> {ord.adminNote}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
