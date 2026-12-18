// =========================================================================
    // ⚙️ SUPABASE CONFIGURATION (ใส่ค่าจากโปรเจกต์ Supabase เพื่อเปิดระบบจริง Real-time)
    // หากเว้นว่างไว้ แอปจะทำงานในโหมดทดสอบ (Demo Mode) อัตโนมัติ
    // =========================================================================
    const SUPABASE_URL = 'https://eyiqsdjlrjwchstidmwm.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_QDlFg1aPytGSnWd2LK2TWQ_s1B97TUg';

    const IS_LIVE_MODE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && typeof window.supabase !== 'undefined');

    // === V5 FEATURE FLAGS ===
    // เปลี่ยนเป็น true เมื่อตั้งค่า Database Webhook บน Supabase แล้ว (กันสแปม LINE จากเบราว์เซอร์)
    const USE_DB_WEBHOOK_FOR_LINE = true;
    // เปลี่ยนเป็น true เมื่อสร้างบัญชีร้านใน Supabase Authentication > Users แล้ว (ล็อกหน้าหลังบ้าน)
    const SHOP_AUTH_REQUIRED = true;
    let currentShopUser = null;
    let pendingCustSlipBlob = null;
    let pendingCustSlipName = '';
    const supabaseClient = IS_LIVE_MODE ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

    // 51 เมนูจริงของ AJ COFFEE HOUSE (ตรงตาม Code.gs V4 ครบทุกเมนู)
    const DEFAULT_MENUS = [
      { id: 'CF01', category: 'COFFEE', name: 'เอสเพรสโซ่', hot: 35, iced: 45, frappe: 50, available: true },
      { id: 'CF02', category: 'COFFEE', name: 'คาปูชิโน่', hot: 35, iced: 50, frappe: 55, available: true },
      { id: 'CF03', category: 'COFFEE', name: 'ลาเต้', hot: 35, iced: 50, frappe: 55, available: true },
      { id: 'CF04', category: 'COFFEE', name: 'มอคค่า', hot: 35, iced: 50, frappe: 55, available: true },
      { id: 'CF05', category: 'COFFEE', name: 'อเมริกาโน่', hot: 30, iced: 40, frappe: null, available: true },
      { id: 'CF06', category: 'COFFEE', name: 'อเมริกาโน่น้ำผึ้ง', hot: null, iced: 45, frappe: null, available: true },
      { id: 'CF07', category: 'COFFEE', name: 'อเมริกาโน่น้ำผึ้งมะนาว', hot: null, iced: 50, frappe: null, available: true },
      { id: 'CF08', category: 'COFFEE', name: 'อเมริกาโน่น้ำส้ม', hot: null, iced: 45, frappe: null, available: true },
      { id: 'CF09', category: 'COFFEE', name: 'อเมริกาโน่มะพร้าว', hot: null, iced: 50, frappe: null, available: true },
      { id: 'CF10', category: 'COFFEE', name: 'คาราเมลมัคคิอาโต้', hot: 40, iced: 50, frappe: 55, available: true },
      { id: 'CF11', category: 'COFFEE', name: 'ไวท์ช็อกมัคคิอาโต้', hot: 40, iced: 50, frappe: 55, available: true },
      { id: 'CF12', category: 'COFFEE', name: 'วนิลาลาเต้', hot: 40, iced: 50, frappe: 55, available: true },

      { id: 'TE01', category: 'TEA', name: 'ชาไทย', hot: 35, iced: 40, frappe: 45, available: true },
      { id: 'TE02', category: 'TEA', name: 'ชาเขียว', hot: 40, iced: 45, frappe: 50, available: true },
      { id: 'TE03', category: 'TEA', name: 'ชามะนาว', hot: null, iced: 40, frappe: null, available: true },
      { id: 'TE04', category: 'TEA', name: 'ชาพีช', hot: null, iced: 40, frappe: null, available: true },
      { id: 'TE05', category: 'TEA', name: 'ชามะนาวน้ำผึ้ง', hot: null, iced: 45, frappe: null, available: true },
      { id: 'TE06', category: 'TEA', name: 'อัญชันน้ำผึ้งมะนาว', hot: null, iced: 45, frappe: null, available: true },
      { id: 'TE07', category: 'TEA', name: 'ชาดำ', hot: null, iced: 30, frappe: null, available: true },
      { id: 'TE08', category: 'TEA', name: 'มัทฉะลาเต้', hot: null, iced: 45, frappe: 50, available: true },
      { id: 'TE09', category: 'TEA', name: 'มัทฉะลาเต้สตรอเบอร์รี่', hot: null, iced: 50, frappe: 55, available: true },
      { id: 'TE10', category: 'TEA', name: 'ชาไทยลาเต้', hot: null, iced: 40, frappe: null, available: true },
      { id: 'TE11', category: 'TEA', name: 'ชาไทยมะพร้าว', hot: null, iced: null, frappe: 55, available: true },

      { id: 'MK01', category: 'MILK', name: 'นมสด', hot: 30, iced: 35, frappe: 40, available: true },
      { id: 'MK02', category: 'MILK', name: 'นมชมพู', hot: null, iced: 40, frappe: 45, available: true },
      { id: 'MK03', category: 'MILK', name: 'นมสดคาราเมล', hot: null, iced: 40, frappe: 45, available: true },
      { id: 'MK04', category: 'MILK', name: 'นมสดสตรอเบอร์รี่', hot: null, iced: 45, frappe: 50, available: true },
      { id: 'MK05', category: 'MILK', name: 'โกโก้', hot: null, iced: 40, frappe: 45, available: true },
      { id: 'MK06', category: 'MILK', name: 'โอวัลติน', hot: null, iced: 40, frappe: 45, available: true },
      { id: 'MK07', category: 'MILK', name: 'โกโก้มิ้นท์', hot: null, iced: 45, frappe: null, available: true },
      { id: 'MK08', category: 'MILK', name: 'โกโก้สตรอเบอร์รี่', hot: null, iced: 45, frappe: 50, available: true },
      { id: 'MK09', category: 'MILK', name: 'โอริโอ้นมสด', hot: null, iced: 45, frappe: 50, available: true },

      { id: 'SD01', category: 'SODA', name: 'สตรอเบอร์รี่โซดา', hot: null, iced: 40, frappe: null, available: true },
      { id: 'SD02', category: 'SODA', name: 'บลูเบอร์รี่โซดา', hot: null, iced: 40, frappe: null, available: true },
      { id: 'SD03', category: 'SODA', name: 'เสาวรสโซดา', hot: null, iced: 40, frappe: null, available: true },
      { id: 'SD04', category: 'SODA', name: 'ลิ้นจี่โซดา', hot: null, iced: 40, frappe: null, available: true },
      { id: 'SD05', category: 'SODA', name: 'แอปเปิ้ลโซดา', hot: null, iced: 40, frappe: null, available: true },
      { id: 'SD06', category: 'SODA', name: 'พีชโซดา', hot: null, iced: 40, frappe: null, available: true },
      { id: 'SD07', category: 'SODA', name: 'แดงโซดา', hot: null, iced: 35, frappe: null, available: true },
      { id: 'SD08', category: 'SODA', name: 'แดงมะนาวโซดา', hot: null, iced: 40, frappe: null, available: true },
      { id: 'SD09', category: 'SODA', name: 'น้ำผึ้งมะนาวโซดา', hot: null, iced: 40, frappe: null, available: true },
      { id: 'SD10', category: 'SODA', name: 'กีวี่โซดา', hot: null, iced: 40, frappe: null, available: true },

      { id: 'SM01', category: 'SMOOTHIE', name: 'สตรอเบอร์รี่โยเกิร์ต', hot: null, iced: null, frappe: 50, available: true },
      { id: 'SM02', category: 'SMOOTHIE', name: 'บลูเบอร์รี่โยเกิร์ต', hot: null, iced: null, frappe: 50, available: true },
      { id: 'SM03', category: 'SMOOTHIE', name: 'สตรอเบอร์รี่สมูทตี้', hot: null, iced: null, frappe: 50, available: true },
      { id: 'SM04', category: 'SMOOTHIE', name: 'บลูเบอร์รี่สมูทตี้', hot: null, iced: null, frappe: 50, available: true },
      { id: 'SM05', category: 'SMOOTHIE', name: 'แอปเปิ้ลสมูทตี้', hot: null, iced: null, frappe: 50, available: true },
      { id: 'SM06', category: 'SMOOTHIE', name: 'ลิ้นจี่สมูทตี้', hot: null, iced: null, frappe: 50, available: true },
      { id: 'SM07', category: 'SMOOTHIE', name: 'เสาวรสสมูทตี้', hot: null, iced: null, frappe: 50, available: true },
      { id: 'SM08', category: 'SMOOTHIE', name: 'มะพร้าวนมสดปั่น', hot: null, iced: null, frappe: 50, available: true },
      { id: 'SM09', category: 'SMOOTHIE', name: 'กีวี่ปั่น', hot: null, iced: null, frappe: 50, available: true }
    ];

    const STORAGE_KEY_MENUS = 'aj_coffee_demo_menus_v1';
    const STORAGE_KEY_ORDERS = 'aj_coffee_demo_orders_v1';

    let allMenus = DEFAULT_MENUS.map(m => ({ ...m }));
    let demoOrders = [];

    let currentAppRole = 'shop';
    let custCart = [];
    let custPayment = 'เงินสด';
    let custPickupType = 'รับหน้าร้าน';
    let custCategory = 'ALL';
    let custSearch = '';

    let posCart = [];
    let posPayment = 'เงินสด';
    let posCategory = 'ALL';
    let posSearch = '';
    let manageCategory = 'ALL';

    let activeModalTarget = 'cust';
    let activeItem = null;
    let selectedType = 'เย็น';
    let selectedPrice = 0;
    let selectedSweetness = '100%';
    let modalQty = 1;

    let knownOrderIds = new Set();
    let initialQueueLoaded = false;
    let audioContext = null;

    let currentSummaryView = 'daily';
    let currentSummaryDate = getBangkokTodayDateStr();
    let currentSummaryMonth = currentSummaryDate.substring(0, 7);

    const THAI_MONTHS_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
    const THAI_MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const THAI_DAYS_FULL = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];

    // --- Safe LocalStorage Helpers ---
    function loadDemoStorage() {
      try {
        const savedMenus = localStorage.getItem(STORAGE_KEY_MENUS);
        if (savedMenus) {
          const parsed = JSON.parse(savedMenus);
          if (Array.isArray(parsed) && parsed.length > 0) allMenus = parsed;
        }
        const savedOrders = localStorage.getItem(STORAGE_KEY_ORDERS);
        if (savedOrders) {
          const parsedOrd = JSON.parse(savedOrders);
          if (Array.isArray(parsedOrd)) demoOrders = parsedOrd;
        }
      } catch (e) {}
    }

    function saveDemoStorage() {
      try {
        localStorage.setItem(STORAGE_KEY_MENUS, JSON.stringify(allMenus));
        localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(demoOrders));
      } catch (e) {}
    }

    // --- Bangkok Time Helpers ---
    function getBangkokNowParts() {
      try {
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Bangkok',
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit', second: '2-digit',
          hour12: false
        }).formatToParts(new Date());
        const map = {};
        parts.forEach(p => { map[p.type] = p.value; });
        return {
          dateStr: `${map.year}-${map.month}-${map.day}`,
          timeStr: `${map.hour}:${map.minute}:${map.second}`,
          idStamp: `${map.year.slice(2)}${map.month}${map.day}-${map.hour}${map.minute}${map.second}`
        };
      } catch (e) {
        const now = new Date();
        const bkk = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + 25200000);
        const y = String(bkk.getFullYear());
        const m = String(bkk.getMonth() + 1).padStart(2, '0');
        const d = String(bkk.getDate()).padStart(2, '0');
        const hh = String(bkk.getHours()).padStart(2, '0');
        const mm = String(bkk.getMinutes()).padStart(2, '0');
        const ss = String(bkk.getSeconds()).padStart(2, '0');
        return { dateStr: `${y}-${m}-${d}`, timeStr: `${hh}:${mm}:${ss}`, idStamp: `${y.slice(2)}${m}${d}-${hh}${mm}${ss}` };
      }
    }

    function getBangkokTodayDateStr() {
      return getBangkokNowParts().dateStr;
    }

    function formatThaiFullDate(dateStr) {
      if (!dateStr) return '';
      const parts = dateStr.split('-');
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const d = parseInt(parts[2], 10);
      const dt = new Date(y, m, d);
      return `${THAI_DAYS_FULL[dt.getDay()]}ที่ ${d} ${THAI_MONTHS_FULL[m]} ${y + 543}`;
    }

    function formatThaiShortDate(dateStr) {
      if (!dateStr) return '';
      const parts = dateStr.split('-');
      return `${parts[2]} ${THAI_MONTHS_SHORT[parseInt(parts[1], 10) - 1]} ${(parseInt(parts[0], 10) + 543) % 100}`;
    }

    function formatThaiMonth(monthStr) {
      if (!monthStr) return '';
      const parts = monthStr.split('-');
      return `${THAI_MONTHS_FULL[parseInt(parts[1], 10) - 1]} ${parseInt(parts[0], 10) + 543}`;
    }

    function format24HourDisplay(t) {
      if (!t) return '';
      const clean = String(t).replace(/^'/, '').trim();
      return clean.endsWith('น.') ? clean : `${clean} น.`;
    }

    function isValidPrice(val) {
      return val !== null && val !== undefined && val !== '' && !isNaN(Number(val)) && Number(val) > 0;
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    // --- Web Audio Multi-Beat LINE-Style Notification Chime (Auto-Unlock) ---
    function ensureAudioUnlocked() {
      try {
        if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
        if (audioContext.state === 'suspended') {
          audioContext.resume().catch(() => {});
        }
      } catch (e) {}
    }

    // Silently prime Web Audio on the very first touch/click anywhere (iOS/iPadOS autoplay policy)
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(evtName => {
      document.addEventListener(evtName, ensureAudioUnlocked, { once: true, passive: true });
    });

    function playChimeSound() {
      try {
        if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const scheduleNotes = () => {
          const now = audioContext.currentTime + 0.02;
          // Multi-beat LINE-inspired cheerful notification melody (2 rhythmic phrases)
          const notes = [
            // Phrase 1: Bright rising chime (Ding-Da-Ding-Dong!)
            { freq: 880.00, start: 0.00, dur: 0.16, vol: 0.34, type: 'triangle' }, // A5
            { freq: 1174.66, start: 0.11, dur: 0.18, vol: 0.36, type: 'sine' },   // D6
            { freq: 1318.51, start: 0.22, dur: 0.22, vol: 0.38, type: 'sine' },   // E6
            { freq: 1760.00, start: 0.34, dur: 0.36, vol: 0.40, type: 'sine' },   // A6
            // Phrase 2: Quick double-pop accent (like LINE alert follow-up)
            { freq: 1318.51, start: 0.68, dur: 0.16, vol: 0.34, type: 'triangle' }, // E6
            { freq: 1760.00, start: 0.80, dur: 0.42, vol: 0.42, type: 'sine' }      // A6
          ];

          notes.forEach(n => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = n.type;
            osc.frequency.setValueAtTime(n.freq, now + n.start);

            gain.gain.setValueAtTime(0.001, now + n.start);
            gain.gain.linearRampToValueAtTime(n.vol, now + n.start + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

            osc.connect(gain);
            gain.connect(audioContext.destination);
            osc.start(now + n.start);
            osc.stop(now + n.start + n.dur + 0.02);
          });
        };

        if (audioContext.state === 'suspended') {
          audioContext.resume().then(scheduleNotes).catch(() => {});
        } else {
          scheduleNotes();
        }
      } catch (err) {}
    }

    // --- Role & Screen Switching ---
    function setupAppRole(role) {
      currentAppRole = role;
      const swCust = document.getElementById('switcherCustomer');
      const swShop = document.getElementById('switcherShop');
      const brandText = document.getElementById('navBrandText');
      const roleBtnShop = document.getElementById('roleBtnShop');
      const roleBtnCustomer = document.getElementById('roleBtnCustomer');

      if (roleBtnShop) roleBtnShop.classList.toggle('active', role === 'shop');
      if (roleBtnCustomer) roleBtnCustomer.classList.toggle('active', role === 'customer');

      if (role === 'customer') {
        swCust.style.display = 'flex';
        swShop.style.display = 'none';
        brandText.innerText = 'AJ COFFEE HOUSE';
        switchCustomerTab('order');
      } else {
        swCust.style.display = 'none';
        swShop.style.display = 'flex';
        brandText.innerText = 'AJ COFFEE (ร้าน)';
        switchShopTab('kitchen');
      }
    }

    function switchCustomerTab(tab) {
      document.getElementById('btnCustOrderTab').classList.toggle('active', tab === 'order');
      document.getElementById('btnCustQueueTab').classList.toggle('active', tab === 'queue');
      document.getElementById('screenCustOrder').classList.toggle('active-screen', tab === 'order');
      document.getElementById('screenCustQueue').classList.toggle('active-screen', tab === 'queue');
      document.getElementById('screenShopKitchen').classList.remove('active-screen');
      document.getElementById('screenShopPos').classList.remove('active-screen');
      const _hs = document.getElementById('screenShopHistory'); if (_hs) _hs.classList.remove('active-screen');

      if (tab === 'order') {
        renderCustMenuGrid();
        renderCustCart();
      } else {
        refreshOrders(false);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function switchShopTab(tab) {
      document.getElementById('btnShopKitchenTab').classList.toggle('active', tab === 'kitchen');
      document.getElementById('btnShopPosTab').classList.toggle('active', tab === 'pos');
      const histBtn = document.getElementById('btnShopHistoryTab');
      if (histBtn) histBtn.classList.toggle('active', tab === 'history');
      document.getElementById('screenShopKitchen').classList.toggle('active-screen', tab === 'kitchen');
      document.getElementById('screenShopPos').classList.toggle('active-screen', tab === 'pos');
      const histScr = document.getElementById('screenShopHistory');
      if (histScr) histScr.classList.toggle('active-screen', tab === 'history');
      document.getElementById('screenCustOrder').classList.remove('active-screen');
      document.getElementById('screenCustQueue').classList.remove('active-screen');

      if (tab === 'kitchen') {
        refreshOrders(false);
      } else if (tab === 'history') {
        loadShopOrderHistory(false);
      } else {
        renderPosMenuGrid();
        renderPosCart();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // --- Customer Form Controls ---
    function setPickupMode(mode) {
      custPickupType = mode;
      document.getElementById('btnPickupShop').classList.toggle('active', mode === 'รับหน้าร้าน');
      document.getElementById('btnPickupTime').classList.toggle('active', mode === 'ระบุเวลา');
      document.getElementById('btnPickupDelivery').classList.toggle('active', mode === 'ไปส่ง');
      document.getElementById('boxPickupTime').style.display = mode === 'ระบุเวลา' ? 'flex' : 'none';
      document.getElementById('boxPickupDelivery').style.display = mode === 'ไปส่ง' ? 'flex' : 'none';
    }

    function setCustPayment(method) {
      custPayment = method;
      document.getElementById('custPayBtnCash').classList.toggle('active', method === 'เงินสด');
      document.getElementById('custPayBtnThai').classList.toggle('active', method === 'ไทยช่วยไทย');
      document.getElementById('custPayBtnTransfer').classList.toggle('active', method === 'สแกน/โอนธนาคาร');
      document.getElementById('custTransferNote').style.display = method === 'สแกน/โอนธนาคาร' ? 'block' : 'none';
      document.getElementById('custThaiAidNote').style.display = method === 'ไทยช่วยไทย' ? 'block' : 'none';
      const slipSec = document.getElementById('custSlipSection');
      if (slipSec) slipSec.style.display = (method === 'สแกน/โอนธนาคาร' || method === 'ไทยช่วยไทย') ? 'block' : 'none';
    }

    function setCustCategory(cat, btnEl) {
      custCategory = cat;
      document.querySelectorAll('#custCatTabs .cat-tab').forEach(t => t.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      renderCustMenuGrid();
    }

    function filterCustMenu() {
      custSearch = String(document.getElementById('custSearchInput').value || '').trim().toLowerCase();
      renderCustMenuGrid();
    }

    // --- Menu Availability Manager ---
    function openMenuManageModal() {
      renderMenuManageList();
      document.getElementById('menuManageModal').classList.add('open');
    }

    function closeMenuManageModal() {
      document.getElementById('menuManageModal').classList.remove('open');
    }

    function setManageCategory(cat, btnEl) {
      manageCategory = cat;
      document.querySelectorAll('#manageCatTabs .cat-tab').forEach(t => t.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      renderMenuManageList();
    }

    function renderMenuManageList() {
      const container = document.getElementById('menuManageListContainer');
      if (!container) return;
      const search = String(document.getElementById('menuManageSearch').value || '').trim().toLowerCase();

      const filtered = allMenus.filter(m => {
        const matchCat = manageCategory === 'ALL' || m.category === manageCategory;
        const matchSearch = !search || m.name.toLowerCase().includes(search);
        return matchCat && matchSearch;
      });

      if (filtered.length === 0) {
        container.innerHTML = '<div style="text-align:center; color:#888; padding:25px;">ไม่พบรายการเมนู</div>';
        return;
      }

      container.innerHTML = filtered.map(m => {
        const isAvail = m.available !== false;
        return `
          <div class="menu-manage-row" style="flex-direction:column; align-items:stretch; gap:6px; ${isAvail ? '' : 'background:#fff3e0; border-color:#ffcc80;'}">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <div>
                <div style="font-weight:600; font-size:0.9rem;">${escapeHtml(m.name)}</div>
                <div style="font-size:0.74rem; color:${isAvail ? '#2e7d32' : '#d32f2f'}; font-weight:600; margin-top:2px;">
                  ${isAvail ? 'พร้อมขาย' : 'สินค้าหมด'} • ร้อน ${m.priceHot ?? '-'} / เย็น ${m.priceIced ?? '-'} / ปั่น ${m.priceFrappe ?? '-'}
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <button type="button" class="btn-edit-price" onclick="toggleInlinePriceEdit('${m.id}')">แก้ราคา</button>
                <label class="toggle-switch">
                  <input type="checkbox" ${isAvail ? 'checked' : ''} onchange="onToggleMenuSwitch('${m.id}', this.checked)">
                  <span class="slider"></span>
                </label>
              </div>
            </div>
            <div id="priceEditBox-${m.id}" style="display:none; border-top:1px dashed var(--color-border-strong); padding-top:8px;">
              <div class="menu-price-edit-grid">
                <input type="number" id="editHot-${m.id}" class="menu-mini-input" value="${m.priceHot ?? ''}" placeholder="ร้อน (฿)">
                <input type="number" id="editIced-${m.id}" class="menu-mini-input" value="${m.priceIced ?? ''}" placeholder="เย็น (฿)">
                <input type="number" id="editFrappe-${m.id}" class="menu-mini-input" value="${m.priceFrappe ?? ''}" placeholder="ปั่น (฿)">
              </div>
              <div style="display:flex; justify-content:flex-end; gap:6px; margin-top:6px;">
                <button type="button" class="btn-edit-price" onclick="toggleInlinePriceEdit('${m.id}', false)">ปิด</button>
                <button type="button" class="btn-edit-price" style="background:var(--color-primary); color:#fff; border-color:var(--color-primary);" onclick="saveMenuPriceEdit('${m.id}')">บันทึกราคา</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    async function onToggleMenuSwitch(menuId, isChecked) {
      const item = allMenus.find(m => m.id === menuId);
      if (!item) return;
      item.available = isChecked;
      renderCustMenuGrid();
      renderPosMenuGrid();
      renderMenuManageList();
      showToast(isChecked ? `เปิดขาย ${item.name} แล้ว` : `ปิดเมนู ${item.name} (สินค้าหมด)`, isChecked ? 'success' : 'normal');

      if (IS_LIVE_MODE) {
        try {
          const { error } = await supabaseClient.from('menus').update({ available: isChecked }).eq('id', menuId);
          if (error) throw error;
        } catch (err) {
          item.available = !isChecked;
          renderCustMenuGrid();
          renderPosMenuGrid();
          renderMenuManageList();
          showToast('อัปเดตเมนูไม่สำเร็จ: ' + err.message, 'error');
        }
      } else {
        saveDemoStorage();
      }
    }

    // --- Render Menu Grids ---
    function renderCustMenuGrid() {
      const grid = document.getElementById('custMenuGrid');
      if (!grid) return;
      grid.innerHTML = '';

      const filtered = allMenus.filter(item => {
        const matchCat = custCategory === 'ALL' || item.category === custCategory;
        const matchSearch = !custSearch || item.name.toLowerCase().includes(custSearch);
        return matchCat && matchSearch;
      });

      if (filtered.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; color:#888; padding:40px;">ไม่พบรายการเมนูที่ค้นหา</div>';
        return;
      }

      filtered.forEach(item => {
        const isAvail = item.available !== false;
        const card = document.createElement('div');
        card.className = 'menu-card' + (isAvail ? '' : ' is-sold-out');
        card.addEventListener('click', () => {
          if (isAvail) openOptionModal(item, 'cust');
          else showToast(`ขออภัยค่ะ เมนู ${item.name} สินค้าหมดชั่วคราวค่ะ`, 'error');
        });

        const hasHot = isValidPrice(item.hot);
        const hasIced = isValidPrice(item.iced);
        const hasFrappe = isValidPrice(item.frappe);

        card.innerHTML = `
          <div>
            <div class="menu-card-cat">${escapeHtml(item.category)}</div>
            <div class="menu-card-title">${escapeHtml(item.name)}${isAvail ? '' : '<span class="sold-out-badge">หมด</span>'}</div>
          </div>
          <div class="menu-price-tags">
            <span class="tag ${hasHot ? 'tag-hot' : 'tag-disabled'}"><span class="tag-label">ร้อน</span><span class="tag-price">${hasHot ? item.hot + '฿' : '-'}</span></span>
            <span class="tag ${hasIced ? 'tag-iced' : 'tag-disabled'}"><span class="tag-label">เย็น</span><span class="tag-price">${hasIced ? item.iced + '฿' : '-'}</span></span>
            <span class="tag ${hasFrappe ? 'tag-frappe' : 'tag-disabled'}"><span class="tag-label">ปั่น</span><span class="tag-price">${hasFrappe ? item.frappe + '฿' : '-'}</span></span>
          </div>
        `;
        grid.appendChild(card);
      });
    }

    function setPosCategory(cat, btnEl) {
      posCategory = cat;
      document.querySelectorAll('#posCatTabs .cat-tab').forEach(t => t.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      renderPosMenuGrid();
    }

    function filterPosMenu() {
      posSearch = String(document.getElementById('posSearchInput').value || '').trim().toLowerCase();
      renderPosMenuGrid();
    }

    function renderPosMenuGrid() {
      const grid = document.getElementById('posMenuGrid');
      if (!grid) return;
      grid.innerHTML = '';

      const filtered = allMenus.filter(item => {
        const matchCat = posCategory === 'ALL' || item.category === posCategory;
        const matchSearch = !posSearch || item.name.toLowerCase().includes(posSearch);
        return matchCat && matchSearch;
      });

      if (filtered.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; color:#888; padding:40px;">ไม่พบรายการเมนูที่ค้นหา</div>';
        return;
      }

      filtered.forEach(item => {
        const isAvail = item.available !== false;
        const card = document.createElement('div');
        card.className = 'menu-card' + (isAvail ? '' : ' is-sold-out');
        card.addEventListener('click', () => openOptionModal(item, 'pos'));

        const hasHot = isValidPrice(item.hot);
        const hasIced = isValidPrice(item.iced);
        const hasFrappe = isValidPrice(item.frappe);

        card.innerHTML = `
          <div>
            <div class="menu-card-cat">${escapeHtml(item.category)}</div>
            <div class="menu-card-title">${escapeHtml(item.name)}${isAvail ? '' : '<span class="sold-out-badge">หมด</span>'}</div>
          </div>
          <div class="menu-price-tags">
            <span class="tag ${hasHot ? 'tag-hot' : 'tag-disabled'}"><span class="tag-label">ร้อน</span><span class="tag-price">${hasHot ? item.hot + '฿' : '-'}</span></span>
            <span class="tag ${hasIced ? 'tag-iced' : 'tag-disabled'}"><span class="tag-label">เย็น</span><span class="tag-price">${hasIced ? item.iced + '฿' : '-'}</span></span>
            <span class="tag ${hasFrappe ? 'tag-frappe' : 'tag-disabled'}"><span class="tag-label">ปั่น</span><span class="tag-price">${hasFrappe ? item.frappe + '฿' : '-'}</span></span>
          </div>
        `;
        grid.appendChild(card);
      });
    }

    // --- Option Modal ---
    function openOptionModal(item, target) {
      if (target === 'cust' && item.available === false) {
        showToast(`ขออภัยค่ะ เมนู ${item.name} สินค้าหมดชั่วคราวค่ะ`, 'error');
        return;
      }
      activeModalTarget = target;
      activeItem = item;
      modalQty = 1;
      document.getElementById('modalQty').innerText = '1';
      document.getElementById('modalItemName').innerText = item.name;
      document.getElementById('modalItemCat').innerText = item.category || '';

      const hasHot = isValidPrice(item.hot);
      const hasIced = isValidPrice(item.iced);
      const hasFrappe = isValidPrice(item.frappe);

      document.getElementById('priceHot').innerText = hasHot ? `${item.hot}฿` : '-';
      document.getElementById('priceIced').innerText = hasIced ? `${item.iced}฿` : '-';
      document.getElementById('priceFrappe').innerText = hasFrappe ? `${item.frappe}฿` : '-';

      document.getElementById('typeHot').disabled = !hasHot;
      document.getElementById('typeIced').disabled = !hasIced;
      document.getElementById('typeFrappe').disabled = !hasFrappe;

      if (hasIced) selectType('เย็น');
      else if (hasFrappe) selectType('ปั่น');
      else if (hasHot) selectType('ร้อน');

      selectSweetness('100%');
      updateModalTotal();
      document.getElementById('optionModal').classList.add('open');
    }

    function closeOptionModal() {
      document.getElementById('optionModal').classList.remove('open');
    }

    function selectType(type) {
      selectedType = type;
      document.querySelectorAll('#typeOptions .opt-btn').forEach(b => b.classList.remove('active'));
      if (type === 'ร้อน' && isValidPrice(activeItem.hot)) {
        document.getElementById('typeHot').classList.add('active');
        selectedPrice = Number(activeItem.hot);
      } else if (type === 'เย็น' && isValidPrice(activeItem.iced)) {
        document.getElementById('typeIced').classList.add('active');
        selectedPrice = Number(activeItem.iced);
      } else if (type === 'ปั่น' && isValidPrice(activeItem.frappe)) {
        document.getElementById('typeFrappe').classList.add('active');
        selectedPrice = Number(activeItem.frappe);
      }
      updateModalTotal();
    }

    function selectSweetness(sweet) {
      selectedSweetness = sweet;
      document.querySelectorAll('#sweetnessOptions .opt-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-sweet') === sweet);
      });
    }

    function changeModalQty(delta) {
      modalQty = Math.max(1, modalQty + delta);
      document.getElementById('modalQty').innerText = modalQty;
      updateModalTotal();
    }

    function updateModalTotal() {
      document.getElementById('modalTotalPreview').innerText = ((selectedPrice || 0) * modalQty).toLocaleString();
    }

    function confirmAddToCart() {
      if (!activeItem || !selectedPrice) {
        showToast('กรุณาเลือกประเภทเครื่องดื่ม', 'error');
        return;
      }
      const targetCart = activeModalTarget === 'cust' ? custCart : posCart;
      const existing = targetCart.find(c => c.id === activeItem.id && c.type === selectedType && c.sweetness === selectedSweetness);
      if (existing) {
        existing.qty += modalQty;
      } else {
        targetCart.push({
          id: activeItem.id,
          name: activeItem.name,
          category: activeItem.category,
          type: selectedType,
          sweetness: selectedSweetness,
          price: selectedPrice,
          qty: modalQty
        });
      }
      closeOptionModal();
      if (activeModalTarget === 'cust') {
        renderCustCart();
        showToast(`เพิ่ม ${activeItem.name} แล้ว`, 'success');
      } else {
        renderPosCart();
        showToast(`เพิ่ม ${activeItem.name} ลงบิลแล้ว`, 'success');
      }
    }

    // --- Customer Cart ---
    function renderCustCart() {
      const totalCups = custCart.reduce((s, it) => s + it.qty, 0);
      const totalAmount = custCart.reduce((s, it) => s + (it.price * it.qty), 0);

      document.getElementById('custCartCups').innerText = totalCups;
      document.getElementById('custCartCount').innerText = custCart.length;
      document.getElementById('custCartTotal').innerText = totalAmount.toLocaleString();
      document.getElementById('btnCustSubmitOrder').disabled = custCart.length === 0;

      document.getElementById('custCartModalCount').innerText = custCart.length;
      document.getElementById('custCartModalTotal').innerText = totalAmount.toLocaleString();
      const modalItems = document.getElementById('custCartModalItems');

      if (custCart.length === 0) {
        modalItems.innerHTML = '<div style="text-align:center; color:#888; padding:24px;">ยังไม่มีรายการในตะกร้า</div>';
      } else {
        modalItems.innerHTML = custCart.map((c, idx) => `
          <div class="cart-item">
            <div class="cart-item-top">
              <div>
                <div style="font-weight:600; font-size:0.9rem;">${escapeHtml(c.name)} (${escapeHtml(c.type)})</div>
                <div style="font-size:0.75rem; color:#777;">หวาน ${escapeHtml(c.sweetness)} (@${c.price}฿)</div>
              </div>
              <button type="button" class="modal-close" style="font-size:1.1rem;" onclick="removeCustCartItem(${idx})">×</button>
            </div>
            <div class="cart-item-bottom">
              <div class="cart-qty-ctrl">
                <button type="button" class="qty-btn" onclick="updateCustQty(${idx}, -1)">-</button>
                <span class="qty-num">${c.qty}</span>
                <button type="button" class="qty-btn" onclick="updateCustQty(${idx}, 1)">+</button>
              </div>
              <strong style="color:var(--primary);">${(c.price * c.qty).toLocaleString()} ฿</strong>
            </div>
          </div>
        `).join('');
      }
    }

    function updateCustQty(idx, delta) {
      if (!custCart[idx]) return;
      custCart[idx].qty += delta;
      if (custCart[idx].qty <= 0) custCart.splice(idx, 1);
      renderCustCart();
    }

    function removeCustCartItem(idx) {
      custCart.splice(idx, 1);
      renderCustCart();
    }

    function openCustCartModal() {
      renderCustCart();
      document.getElementById('custCartModal').classList.add('open');
    }

    function closeCustCartModal() {
      document.getElementById('custCartModal').classList.remove('open');
    }

    // --- POS Cart ---
    function renderPosCart() {
      const container = document.getElementById('posCartItems');
      const checkoutBtn = document.getElementById('posCheckoutBtn');

      if (posCart.length === 0) {
        container.innerHTML = '<div style="text-align:center; color:#888; padding:40px 10px; font-size:0.85rem;">ยังไม่มีรายการในตะกร้า</div>';
        document.getElementById('posCartCount').innerText = '0';
        document.getElementById('posTotalCups').innerText = '0 แก้ว';
        document.getElementById('posTotalAmount').innerText = '0';
        checkoutBtn.innerText = 'บันทึกยอดขาย (0 ฿)';
        checkoutBtn.disabled = true;
        calcPosChange();
        return;
      }

      const totalAmount = posCart.reduce((s, it) => s + (it.price * it.qty), 0);
      const totalCups = posCart.reduce((s, it) => s + it.qty, 0);

      container.innerHTML = posCart.map((item, idx) => `
        <div class="cart-item">
          <div class="cart-item-top">
            <div>
              <div style="font-weight:600; font-size:0.88rem;">${escapeHtml(item.name)}</div>
              <div style="font-size:0.74rem; color:var(--text-muted);">${escapeHtml(item.type)} | หวาน ${escapeHtml(item.sweetness)} (@${item.price}฿)</div>
            </div>
            <button type="button" class="modal-close" style="font-size:1.1rem;" onclick="removePosCartItem(${idx})">×</button>
          </div>
          <div class="cart-item-bottom">
            <div class="cart-qty-ctrl">
              <button type="button" class="qty-btn" onclick="updatePosQty(${idx}, -1)">-</button>
              <span class="qty-num">${item.qty}</span>
              <button type="button" class="qty-btn" onclick="updatePosQty(${idx}, 1)">+</button>
            </div>
            <div style="font-weight:600; color:var(--primary);">${(item.price * item.qty).toLocaleString()} ฿</div>
          </div>
        </div>
      `).join('');

      document.getElementById('posCartCount').innerText = posCart.length;
      document.getElementById('posTotalCups').innerText = `${totalCups} แก้ว`;
      document.getElementById('posTotalAmount').innerText = totalAmount.toLocaleString();
      checkoutBtn.innerText = `บันทึกยอดขาย (${totalAmount.toLocaleString()} ฿)`;
      checkoutBtn.disabled = false;
      calcPosChange();
    }

    function updatePosQty(idx, delta) {
      if (!posCart[idx]) return;
      posCart[idx].qty += delta;
      if (posCart[idx].qty <= 0) posCart.splice(idx, 1);
      renderPosCart();
    }

    function removePosCartItem(idx) {
      posCart.splice(idx, 1);
      renderPosCart();
    }

    function requestClearPosCart() {
      if (posCart.length === 0) return;
      document.getElementById('confirmClearModal').classList.add('open');
    }

    function closeConfirmClearModal() {
      document.getElementById('confirmClearModal').classList.remove('open');
    }

    function confirmClearPosCart() {
      posCart = [];
      renderPosCart();
      closeConfirmClearModal();
      showToast('ล้างตะกร้าเรียบร้อย', 'normal');
    }

    function setPosPayment(method) {
      posPayment = method;
      document.getElementById('posPayCash').classList.toggle('active', method === 'เงินสด');
      document.getElementById('posPayTransfer').classList.toggle('active', method === 'สแกน/โอนธนาคาร');
      document.getElementById('posPayThai').classList.toggle('active', method === 'ไทยช่วยไทย');
      document.getElementById('posCashBox').style.display = method === 'เงินสด' ? 'flex' : 'none';
      calcPosChange();
    }

    function calcPosChange() {
      if (posPayment !== 'เงินสด') return;
      const total = posCart.reduce((s, it) => s + (it.price * it.qty), 0);
      const rec = Number(document.getElementById('posCashReceived').value) || 0;
      const changeEl = document.getElementById('posChangeAmount');
      if (rec >= total && total > 0) {
        changeEl.innerText = `${(rec - total).toLocaleString()} ฿`;
        changeEl.style.color = 'var(--success)';
      } else {
        changeEl.innerText = '0 ฿';
        changeEl.style.color = '#888';
      }
    }

    // --- Core Order Submission (Dual Mode: Supabase Live vs Demo Mode) ---
    async function createOrderRecord({ source, customerName, customerPhone, pickupDisplay, paymentMethod, note, items, totalAmount, slipUrl = '' }) {
      const { dateStr, timeStr, idStamp } = getBangkokNowParts();
      const rand = Math.floor(100 + Math.random() * 900);
      const orderId = `AJ-${idStamp}-${rand}`;
      const itemsText = items.map(i => `${i.name} (${i.type}) [หวาน ${i.sweetness}] x${i.qty}`).join('\n');
      const contactAndPickup = (customerPhone && customerPhone !== '-') ? `${customerPhone} • ${pickupDisplay}` : pickupDisplay;

      if (IS_LIVE_MODE) {
        const { count } = await supabaseClient
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('order_date', dateStr);
        const qNum = (count || 0) + 1;
        const queueNo = 'Q-' + (qNum < 10 ? '0' + qNum : qNum);

        const insertPayload = {
          id: orderId,
          queue_no: queueNo,
          order_date: dateStr,
          order_time: timeStr,
          customer_name: customerName,
          customer_contact: contactAndPickup,
          pickup_display: pickupDisplay,
          items_text: itemsText,
          total_amount: totalAmount,
          payment_method: paymentMethod,
          source: source,
          note: note,
          status: 'รอดำเนินการ'
        };
        if (slipUrl) insertPayload.slip_url = slipUrl;

        let insertedOrder = null;
        let ordErr = null;
        const insRes = await supabaseClient.from('orders').insert(insertPayload).select('queue_no').single();
        insertedOrder = insRes.data;
        ordErr = insRes.error;
        // Fallback smoothly if slip_url column hasn't been added via SQL yet
        if (ordErr && slipUrl && String(ordErr.message || '').includes('slip_url')) {
          delete insertPayload.slip_url;
          const retry = await supabaseClient.from('orders').insert(insertPayload).select('queue_no').single();
          insertedOrder = retry.data;
          ordErr = retry.error;
        }
        if (ordErr) throw ordErr;
        const finalQueueNo = (insertedOrder && insertedOrder.queue_no) ? insertedOrder.queue_no : queueNo;

        const itemRows = items.map(i => ({
          order_id: orderId,
          order_date: dateStr,
          menu_id: i.id,
          menu_name: i.name,
          category: i.category || '',
          drink_type: i.type || 'เย็น',
          sweetness: i.sweetness || '100%',
          unit_price: Number(i.price) || 0,
          qty: Number(i.qty) || 1,
          line_total: (Number(i.price) || 0) * (Number(i.qty) || 1)
        }));
        const { error: itmErr } = await supabaseClient.from('order_items').insert(itemRows);
        if (itmErr) throw itmErr;

        // Fire LINE notification via Edge Function (skipped automatically if Database Webhook is enabled)
        if (!USE_DB_WEBHOOK_FOR_LINE) {
          const cleanNote = (() => {
            const s = String(note || '');
            const i = s.indexOf('โน้ต:');
            return i !== -1 ? s.slice(i + 5).trim() : '';
          })();
          supabaseClient.functions.invoke('send-line-alert', {
            body: {
              queueNo: finalQueueNo,
              orderId,
              customerName,
              pickupDisplay,
              paymentMethod,
              totalAmount,
              itemsText,
              time: timeStr,
              note: cleanNote,
              slipUrl: slipUrl || ''
            }
          }).catch(() => {});
        }

        return { orderId, queueNo: finalQueueNo, dateStr, timeStr, customerName, pickupDisplay, totalAmount };
      } else {
        const todayCount = demoOrders.filter(o => o.order_date === dateStr).length;
        const qNum = todayCount + 1;
        const queueNo = 'Q-' + (qNum < 10 ? '0' + qNum : qNum);
        const newOrder = {
          id: orderId,
          queue_no: queueNo,
          order_date: dateStr,
          order_time: timeStr,
          customer_name: customerName,
          customer_contact: contactAndPickup,
          pickup_display: pickupDisplay,
          items_text: itemsText,
          items: items.map(i => ({ ...i })),
          total_amount: totalAmount,
          payment_method: paymentMethod,
          source: source,
          note: note,
          status: 'รอดำเนินการ'
        };
        demoOrders.push(newOrder);
        saveDemoStorage();
        return { orderId, queueNo, dateStr, timeStr, customerName, pickupDisplay, totalAmount };
      }
    }

    async function submitCustomerSelfOrder() {
      const soldOutInCart = custCart.find(c => {
        const m = allMenus.find(it => it.id === c.id);
        return m && m.available === false;
      });
      if (soldOutInCart) {
        showToast(`ขออภัยค่ะ เมนู "${soldOutInCart.name}" สินค้าหมดชั่วคราว กรุณาลบออกจากตะกร้าก่อนค่ะ`, 'error');
        return;
      }
      if (custCart.length === 0) {
        showToast('กรุณาเลือกเครื่องดื่มลงตะกร้าก่อนค่ะ', 'error');
        return;
      }

      const nameInput = document.getElementById('custNameInput');
      const custName = String(nameInput.value || '').trim();
      if (!custName) {
        nameInput.classList.add('is-invalid');
        const errEl = document.getElementById('custNameError');
        if (errEl) errEl.classList.add('visible');
        showToast('กรุณากรอกชื่อผู้สั่งด้วยนะคะ', 'error');
        nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        nameInput.focus();
        return;
      }

      const custPhone = String(document.getElementById('custPhoneInput').value || '-').trim();
      const custNote = String(document.getElementById('custNoteInput').value || '').trim();
      let pickupDisplay = custPickupType;
      if (custPickupType === 'ระบุเวลา') {
        const detail = String(document.getElementById('custPickupTimeInput').value || '').trim();
        if (!detail) {
          showToast('กรุณาระบุเวลาที่ต้องการมารับด้วยนะคะ', 'error');
          document.getElementById('custPickupTimeInput').focus();
          return;
        }
        pickupDisplay = 'มารับเวลา ' + detail;
      } else if (custPickupType === 'ไปส่ง') {
        const detail = String(document.getElementById('custDeliveryAddressInput').value || '').trim();
        if (!detail) {
          showToast('กรุณาพิมพ์สถานที่ให้ไปส่งด้วยนะคะ', 'error');
          document.getElementById('custDeliveryAddressInput').focus();
          return;
        }
        pickupDisplay = 'ส่งที่: ' + detail;
      }

      const totalAmount = custCart.reduce((s, it) => s + (it.price * it.qty), 0);
      const submitBtn = document.getElementById('btnCustSubmitOrder');
      submitBtn.disabled = true;
      submitBtn.innerText = 'กำลังส่งออเดอร์...';

      const itemsSnapshot = custCart.map(i => ({ ...i }));
      try {
        let uploadedSlipUrl = '';
        if ((custPayment === 'สแกน/โอนธนาคาร' || custPayment === 'ไทยช่วยไทย') && pendingCustSlipBlob) {
          submitBtn.innerText = 'กำลังอัปโหลดสลิป...';
          uploadedSlipUrl = await uploadCustSlipToStorage(pendingCustSlipBlob);
        }
        submitBtn.innerText = 'กำลังส่งออเดอร์...';
        const res = await createOrderRecord({
          source: 'online',
          customerName: custName,
          customerPhone: custPhone,
          pickupDisplay: pickupDisplay,
          paymentMethod: custPayment,
          note: custNote ? `สั่งออนไลน์ (${custName} | ${pickupDisplay}) | โน้ต: ${custNote}` : `สั่งออนไลน์ (${custName} | ${pickupDisplay})`,
          items: itemsSnapshot,
          totalAmount: totalAmount,
          slipUrl: uploadedSlipUrl
        });
        clearCustSlip();

        document.getElementById('successQueueBadge').innerText = res.queueNo;
        document.getElementById('successCustName').innerText = res.customerName;
        document.getElementById('successOrderTime').innerText = format24HourDisplay(res.timeStr);
        document.getElementById('successPickupDisplay').innerText = res.pickupDisplay;
        document.getElementById('successTotal').innerText = Number(res.totalAmount).toLocaleString();
        document.getElementById('successPayment').innerText = custPayment;
        const noteRow = document.getElementById('successNoteRow');
        if (noteRow) {
          if (custNote) {
            document.getElementById('successCustNote').innerText = custNote;
            noteRow.style.display = 'flex';
          } else {
            noteRow.style.display = 'none';
          }
        }
        document.getElementById('successItemsSummary').innerHTML = itemsSnapshot
          .map(i => `${escapeHtml(i.name)} (${escapeHtml(i.type)}) [หวาน ${escapeHtml(i.sweetness)}] x${i.qty}`)
          .join('<br>');

        document.getElementById('custSuccessModal').classList.add('open');
        playChimeSound();
        custCart = [];
        renderCustCart();
        await refreshOrders(false);
      } catch (err) {
        showToast('ส่งออเดอร์ไม่สำเร็จ: ' + (err.message || err), 'error');
      } finally {
        submitBtn.disabled = custCart.length === 0;
        submitBtn.innerHTML = '<span>สั่งเลย</span>' + '<svg class="ui-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
      }
    }

    function closeSuccessAndShowQueue() {
      document.getElementById('custSuccessModal').classList.remove('open');
      switchCustomerTab('queue');
    }

    function resetCustOrderForm() {
      document.getElementById('custSuccessModal').classList.remove('open');
      document.getElementById('custNameInput').value = '';
      document.getElementById('custPhoneInput').value = '';
      const noteInp = document.getElementById('custNoteInput');
      if (noteInp) noteInp.value = '';
      document.getElementById('custPickupTimeInput').value = '';
      document.getElementById('custDeliveryAddressInput').value = '';
      setPickupMode('รับหน้าร้าน');
    }

    async function submitPosOrder() {
      if (posCart.length === 0) return;
      const totalAmount = posCart.reduce((s, it) => s + (it.price * it.qty), 0);
      const received = Number(document.getElementById('posCashReceived').value) || 0;

      if (posPayment === 'เงินสด' && received > 0 && received < totalAmount) {
        showToast('จำนวนเงินที่รับมาน้อยกว่ายอดชำระ', 'error');
        return;
      }

      const btn = document.getElementById('posCheckoutBtn');
      btn.disabled = true;
      btn.innerText = '⏳ กำลังบันทึกยอดขาย...';

      const posCustName = String(document.getElementById('posCustNameInput').value || '').trim() || 'ลูกค้าหน้าร้าน';
      const note = (posPayment === 'เงินสด' && received > 0) ? `รับ: ${received} ทอน: ${received - totalAmount}` : 'หน้าร้าน (POS)';

      try {
        const res = await createOrderRecord({
          source: 'pos',
          customerName: posCustName,
          customerPhone: '-',
          pickupDisplay: 'สั่งที่เคาน์เตอร์ (POS)',
          paymentMethod: posPayment,
          note: note,
          items: posCart.map(i => ({ ...i })),
          totalAmount: totalAmount
        });
        showToast(`บันทึกบิล ${res.queueNo} สำเร็จ!`, 'success');
        posCart = [];
        document.getElementById('posCashReceived').value = '';
        document.getElementById('posCustNameInput').value = '';
        renderPosCart();
        await refreshOrders(false);
      } catch (err) {
        showToast('บันทึกล้มเหลว: ' + (err.message || err), 'error');
        btn.disabled = false;
        btn.innerText = `บันทึกยอดขาย (${totalAmount.toLocaleString()} ฿)`;
      }
    }

    // --- Queue Loading & Rendering ---
    async function refreshOrders(showToastFlag) {
      const todayStr = getBangkokTodayDateStr();
      let todayOrders = [];

      if (IS_LIVE_MODE) {
        try {
          const { data, error } = await supabaseClient
            .from('orders')
            .select('*')
            .eq('order_date', todayStr)
            .order('created_at', { ascending: true });
          if (error) throw error;
          todayOrders = data || [];
        } catch (err) {
          if (showToastFlag) showToast('โหลดคิวไม่สำเร็จ: ' + err.message, 'error');
          return;
        }
      } else {
        todayOrders = demoOrders.filter(o => o.order_date === todayStr);
      }

      const active = todayOrders.filter(o => o.status === 'รอดำเนินการ');
      const completed = todayOrders.filter(o => o.status !== 'รอดำเนินการ').reverse().slice(0, 15);

      let hasNewOrder = false;
      active.forEach(o => {
        if (!knownOrderIds.has(o.id)) {
          hasNewOrder = true;
          knownOrderIds.add(o.id);
        }
      });

      if (initialQueueLoaded && hasNewOrder && currentAppRole === 'shop') {
        playChimeSound();
        showToast('มีออเดอร์ใหม่เข้ามาค่ะ!', 'success');
      }
      initialQueueLoaded = true;

      renderQueueViews(active, completed, todayOrders.length);
      if (showToastFlag) showToast('อัปเดตคิวล่าสุดแล้ว', 'normal');
    }

    function renderQueueViews(active, completed, todayTotalCount) {
      const custBadge = document.getElementById('custQueueBadge');
      const shopBadge = document.getElementById('shopKitchenBadge');
      if (active.length > 0) {
        custBadge.style.display = 'inline-block';
        custBadge.innerText = active.length;
        shopBadge.style.display = 'inline-block';
        shopBadge.innerText = active.length;
      } else {
        custBadge.style.display = 'none';
        shopBadge.style.display = 'none';
      }

      // Customer Queue
      document.getElementById('custWaitingCount').innerText = active.length;
      document.getElementById('custReadyCount').innerText = completed.length;

      const custWaitingList = document.getElementById('custWaitingList');
      if (active.length === 0) {
        custWaitingList.innerHTML = '<div style="text-align:center; color:#888; padding:22px; background:white; border-radius:10px; border:1px dashed rgba(59,35,20,0.16); border-radius:16px;">ยังไม่มีคิวที่กำลังรอชงค่ะ (พร้อมชงได้ทันที)</div>';
      } else {
        custWaitingList.innerHTML = active.map(o => `
          <div class="cust-ticket-card is-waiting">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="color:#e65100; font-size:1.12rem;">${escapeHtml(o.queue_no)} • คุณ ${escapeHtml(o.customer_name)}</strong>
              <span class="badge-status badge-waiting">กำลังรอชง</span>
            </div>
            <div style="font-size:0.78rem; color:var(--color-text-muted);">สั่งเมื่อ: <strong>${escapeHtml(format24HourDisplay(o.order_time))}</strong></div>
            <div style="font-size:0.82rem; color:#555;">${escapeHtml(String(o.items_text || '').replace(/\r?\n/g, ', '))}</div>
            <div style="font-size:0.75rem; color:#888;">การรับ: ${escapeHtml(o.customer_contact)}</div>
          </div>
        `).join('');
      }

      const custReadyList = document.getElementById('custReadyList');
      if (completed.length === 0) {
        custReadyList.innerHTML = '<div style="text-align:center; color:#888; padding:18px; background:white; border-radius:10px; border:1px dashed rgba(59,35,20,0.16); border-radius:16px;">ยังไม่มีรายการคิวที่เสร็จแล้ว</div>';
      } else {
        custReadyList.innerHTML = completed.map(o => `
          <div class="cust-ticket-card is-ready">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="color:#1b5e20; font-size:1.12rem;">${escapeHtml(o.queue_no)} • คุณ ${escapeHtml(o.customer_name)}</strong>
              <span class="badge-status badge-ready">พร้อมรับแล้ว</span>
            </div>
            <div style="font-size:0.78rem; color:var(--color-success);">สั่งเมื่อ: <strong>${escapeHtml(format24HourDisplay(o.order_time))}</strong></div>
            <div style="font-size:0.82rem; color:#2e7d32;">ชงเสร็จเรียบร้อยแล้ว แวะมารับได้เลยค่ะ</div>
            <div style="font-size:0.75rem; color:#666;">การรับ: ${escapeHtml(o.customer_contact)}</div>
          </div>
        `).join('');
      }

      // Shop Kitchen Display
      document.getElementById('shopWaitingCount').innerText = active.length;
      document.getElementById('shopCompletedTodayCount').innerText = todayTotalCount;

      const kitchenGrid = document.getElementById('kitchenQueueGrid');
      if (active.length === 0) {
        kitchenGrid.innerHTML = `
                    <div class="kitchen-empty-card">
            <div class="mascot-empty-wrap" aria-hidden="true">
              <svg width="84" height="84" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="42" cy="42" r="38" fill="#F5EDE4"/>
                <!-- Cute smiling coffee bean -->
                <ellipse cx="42" cy="44" rx="20" ry="24" transform="rotate(-14 42 44)" fill="#6F4E37"/>
                <path d="M36 22C33 34 45 48 47 65" stroke="#3B2314" stroke-width="2.6" stroke-linecap="round"/>
                <circle cx="34" cy="42" r="2.3" fill="#25150B"/>
                <circle cx="48" cy="39" r="2.3" fill="#25150B"/>
                <circle cx="30" cy="46" r="2.8" fill="#E8A598" opacity="0.7"/>
                <circle cx="52" cy="43" r="2.8" fill="#E8A598" opacity="0.7"/>
                <path d="M38 46.5C39.8 49 43.2 48.5 44.5 46" stroke="#25150B" stroke-width="2" stroke-linecap="round"/>
                <!-- Little sparkle -->
                <path d="M64 20L65.5 23.5L69 25L65.5 26.5L64 30L62.5 26.5L59 25L62.5 23.5L64 20Z" fill="#C7A17A"/>
              </svg>
            </div>
            <h3 style="font-size: 1.15rem; color: var(--primary-dark); font-weight: 700; margin-top: 10px;">ยังไม่มีคิวที่ต้องชงในขณะนี้</h3>
            <p style="font-size: 0.86rem; color: var(--text-muted); margin-top: 6px; max-width: 380px; margin-left: auto; margin-right: auto;">
              ลองสลับไปที่ "ฝั่งลูกค้า" ด้านบน หรือกดสั่งจาก "หน้าร้าน POS" เพื่อดูคิวเด้งเข้าจอได้เลยค่ะ
            </p>
          </div>
            
        `;
        return;
      }

      kitchenGrid.innerHTML = active.map(o => {
        const lines = String(o.items_text || '').split(/\r?\n/).filter(Boolean);
        const itemsHtml = lines.map(l => `<div class="ticket-drink-line">${escapeHtml(l)}</div>`).join('');
        let pickupBadgeClass = 'badge-pickup-shop';
        const contactStr = String(o.customer_contact || '');
        if (contactStr.includes('ส่งที่')) pickupBadgeClass = 'badge-pickup-delivery';
        else if (contactStr.includes('เวลา')) pickupBadgeClass = 'badge-pickup-time';

        return `
          <div class="order-ticket-card" id="ticket-${escapeHtml(o.id)}">
            <div>
              <div class="ticket-top">
                <div>
                  <div class="ticket-queue-num">${escapeHtml(o.queue_no)}</div>
                  <div class="ticket-cust-name"><svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg><span>${escapeHtml(o.customer_name)}</span></div>
                  <span class="pickup-highlight-badge ${pickupBadgeClass}">${escapeHtml(contactStr)}</span>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.78rem; color:var(--color-text-muted);">${escapeHtml(format24HourDisplay(o.order_time))}</div>
                  <div style="margin-top:4px; font-weight:700; color:var(--primary); font-size:0.85rem;">${escapeHtml(o.payment_method)}</div>
                </div>
              </div>
              <div style="margin-bottom: 12px;">
                ${itemsHtml}
                ${(() => {
                  const nStr = String(o.note || '');
                  const idx = nStr.indexOf('โน้ต:');
                  if (idx === -1) return '';
                  const extracted = nStr.slice(idx).trim();
                  return extracted ? `<div class="ticket-note-pill">${escapeHtml(extracted)}</div>` : '';
                })()}
              </div>
            </div>
            <div style="border-top: 1px solid #eee; padding-top: 10px; display: flex; flex-direction: column; gap: 8px;">
              <div style="display:flex; justify-content:space-between; font-size:0.86rem; font-weight:600;">
                <span>ยอดเงิน:</span>
                <strong style="color:var(--primary); font-size:1.1rem;">${Number(o.total_amount || 0).toLocaleString()} ฿</strong>
              </div>
              ${o.slip_url ? `<div style="display:flex; justify-content:flex-end;"><button type="button" class="btn-view-slip" onclick="openSlipLightbox('${escapeHtml(o.slip_url)}')">ดูสลิปโอนเงิน</button></div>` : ''}
              <div class="ticket-actions-row">
                <button type="button" class="btn-complete-ticket" onclick="markKitchenOrderDone('${escapeHtml(o.id)}')">
                  <svg class="ui-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.3 2.3 4.7-4.8"/></svg><span>ชงเสร็จแล้ว</span>
                </button>
                <button type="button" class="btn-cancel-ticket" onclick="cancelShopOrder('${escapeHtml(o.id)}', '${escapeHtml(o.queue_no)}')">ยกเลิก</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    async function markKitchenOrderDone(orderId) {
      const card = document.getElementById('ticket-' + orderId);
      if (card) {
        card.style.opacity = '0.35';
        card.style.pointerEvents = 'none';
      }

      if (IS_LIVE_MODE) {
        try {
          const { error } = await supabaseClient
            .from('orders')
            .update({ status: 'ชงเสร็จแล้ว', completed_at: new Date().toISOString() })
            .eq('id', orderId);
          if (error) throw error;
          showToast('เคลียร์คิวเรียบร้อย', 'success');
          await refreshOrders(false);
        } catch (err) {
          showToast('เกิดข้อผิดพลาด: ' + err.message, 'error');
          if (card) { card.style.opacity = '1'; card.style.pointerEvents = 'auto'; }
        }
      } else {
        const ord = demoOrders.find(o => o.id === orderId);
        if (ord) {
          ord.status = 'ชงเสร็จแล้ว';
          saveDemoStorage();
        }
        showToast('เคลียร์คิวเรียบร้อย', 'success');
        await refreshOrders(false);
      }
    }

    // --- Sales Summary (Daily & Monthly) ---
    function openSalesSummaryModal() {
      currentSummaryDate = getBangkokTodayDateStr();
      currentSummaryMonth = currentSummaryDate.substring(0, 7);
      document.getElementById('summaryDateInput').value = currentSummaryDate;
      document.getElementById('summaryModal').classList.add('open');
      refreshCurrentSummaryView();
    }

    function closeSalesSummaryModal() {
      document.getElementById('summaryModal').classList.remove('open');
    }

    function switchSummaryViewMode(mode) {
      currentSummaryView = mode;
      document.getElementById('btnModeDaily').classList.toggle('active', mode === 'daily');
      document.getElementById('btnModeMonthly').classList.toggle('active', mode === 'monthly');
      document.getElementById('sectionDailyView').style.display = mode === 'daily' ? 'block' : 'none';
      document.getElementById('sectionMonthlyView').style.display = mode === 'monthly' ? 'block' : 'none';
      refreshCurrentSummaryView();
    }

    function refreshCurrentSummaryView() {
      if (currentSummaryView === 'daily') loadDailySalesSummary();
      else loadMonthlySalesSummary();
    }

    function onSummaryDateChange(d) {
      if (!d) return;
      currentSummaryDate = d;
      loadDailySalesSummary();
    }

    function navigateSummaryDate(days) {
      const parts = currentSummaryDate.split('-');
      const dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      dt.setDate(dt.getDate() + days);
      currentSummaryDate = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      document.getElementById('summaryDateInput').value = currentSummaryDate;
      loadDailySalesSummary();
    }

    function jumpToTodaySummary() {
      currentSummaryDate = getBangkokTodayDateStr();
      document.getElementById('summaryDateInput').value = currentSummaryDate;
      loadDailySalesSummary();
    }

    function switchDailySubTab(tabId, btnEl) {
      document.querySelectorAll('#sectionDailyView .modal-tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('#sectionDailyView .modal-tab-content').forEach(c => c.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      const el = document.getElementById(tabId);
      if (el) el.classList.add('active');
    }

    function onSummaryMonthChange(m) {
      if (!m) return;
      currentSummaryMonth = m;
      loadMonthlySalesSummary();
    }

    function navigateSummaryMonth(delta) {
      const parts = currentSummaryMonth.split('-');
      let y = parseInt(parts[0], 10);
      let m = parseInt(parts[1], 10) - 1 + delta;
      if (m < 0) { m = 11; y--; }
      else if (m > 11) { m = 0; y++; }
      currentSummaryMonth = `${y}-${String(m + 1).padStart(2, '0')}`;
      loadMonthlySalesSummary();
    }

    function switchMonthlySubTab(tabId, btnEl) {
      document.querySelectorAll('#sectionMonthlyView .modal-tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('#sectionMonthlyView .modal-tab-content').forEach(c => c.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      const el = document.getElementById(tabId);
      if (el) el.classList.add('active');
    }

    async function fetchAllOrdersForSummary() {
      if (IS_LIVE_MODE) {
        const { data: orders } = await supabaseClient.from('orders').select('*, order_items(*)');
        return (orders || []).map(o => ({
          ...o,
          items: (o.order_items || []).map(it => ({
            name: it.menu_name,
            type: it.drink_type,
            qty: Number(it.qty) || 0,
            price: Number(it.unit_price) || 0
          }))
        }));
      }
      return demoOrders;
    }

    async function loadDailySalesSummary() {
      document.getElementById('sumThaiDateDisplay').innerText = formatThaiFullDate(currentSummaryDate);
      document.getElementById('summaryDateInput').value = currentSummaryDate;

      const allOrders = await fetchAllOrdersForSummary();
      let allTimeRev = 0, allTimeCups = 0;
      let dayRev = 0, dayCups = 0;
      const dayPay = { 'เงินสด': 0, 'สแกน/โอนธนาคาร': 0, 'ไทยช่วยไทย': 0 };
      const dayMenuCount = {};
      const dayOrdersList = [];
      const datesSummary = {};

      allOrders.forEach(o => {
        if (String(o.status || '') === 'ยกเลิก') return;
        const dStr = o.order_date;
        const rev = Number(o.total_amount) || 0;
        const cups = (o.items || []).reduce((s, it) => s + (Number(it.qty) || 0), 0);
        allTimeRev += rev;
        allTimeCups += cups;

        if (!datesSummary[dStr]) datesSummary[dStr] = { revenue: 0, cups: 0, orders: 0 };
        datesSummary[dStr].revenue += rev;
        datesSummary[dStr].cups += cups;
        datesSummary[dStr].orders += 1;

        if (dStr === currentSummaryDate) {
          dayRev += rev;
          dayCups += cups;
          const pm = String(o.payment_method || 'เงินสด');
          if (pm.includes('เงินสด')) dayPay['เงินสด'] += rev;
          else if (pm.includes('ไทยช่วยไทย')) dayPay['ไทยช่วยไทย'] += rev;
          else dayPay['สแกน/โอนธนาคาร'] += rev;

          (o.items || []).forEach(it => {
            dayMenuCount[it.name] = (dayMenuCount[it.name] || 0) + (Number(it.qty) || 0);
          });

          dayOrdersList.push({
            orderId: o.id,
            time: o.order_time,
            payment: pm,
            total: rev,
            items: (o.items || []).map(it => `${it.name} (${it.type}) x${it.qty}`)
          });
        }
      });

      const dayOrdersCount = dayOrdersList.length;
      const avg = dayOrdersCount > 0 ? Math.round(dayRev / dayOrdersCount) : 0;

      document.getElementById('sumDayRev').innerText = dayRev.toLocaleString();
      document.getElementById('sumDayCups').innerText = dayCups.toLocaleString();
      document.getElementById('sumDayOrders').innerText = dayOrdersCount.toLocaleString();
      document.getElementById('sumDayAvg').innerText = avg.toLocaleString();
      document.getElementById('subTabOrderCount').innerText = dayOrdersCount;

      const pct = val => dayRev > 0 ? ((val / dayRev) * 100).toFixed(1) : '0.0';
      document.getElementById('sumPayCash').innerText = `${dayPay['เงินสด'].toLocaleString()} ฿ (${pct(dayPay['เงินสด'])}%)`;
      document.getElementById('sumPayTransfer').innerText = `${dayPay['สแกน/โอนธนาคาร'].toLocaleString()} ฿ (${pct(dayPay['สแกน/โอนธนาคาร'])}%)`;
      document.getElementById('sumPayThai').innerText = `${dayPay['ไทยช่วยไทย'].toLocaleString()} ฿ (${pct(dayPay['ไทยช่วยไทย'])}%)`;

      const topMenus = Object.entries(dayMenuCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
      document.getElementById('topMenuList').innerHTML = topMenus.length > 0
        ? topMenus.map(([name, count], idx) => `<li class="top-menu-item"><span><strong>#${idx + 1}</strong> ${escapeHtml(name)}</span><strong style="color:var(--primary);">${count} แก้ว</strong></li>`).join('')
        : '<li style="color:#999; font-size:0.82rem; text-align:center; padding:12px;">ไม่มีข้อมูลการขายในวันที่เลือก</li>';

      document.getElementById('dayOrdersListContainer').innerHTML = dayOrdersList.length > 0
        ? dayOrdersList.slice().reverse().map(o => `
            <div style="background:#faf8f5; border:1px solid var(--border); border-radius:8px; padding:8px 10px; font-size:0.8rem;">
              <div style="display:flex; justify-content:space-between; font-weight:600; border-bottom:1px dashed #ddd; padding-bottom:4px;">
                <span>${escapeHtml(o.time)} • ${escapeHtml(o.orderId)}</span>
                <span style="color:var(--primary);">${o.total.toLocaleString()} ฿</span>
              </div>
              <div style="color:#555; font-size:0.75rem; margin-top:4px;">${o.items.map(escapeHtml).join('<br>')}</div>
              <div style="font-size:0.72rem; color:#888; margin-top:4px;">ชำระโดย: <strong>${escapeHtml(o.payment)}</strong></div>
            </div>
          `).join('')
        : '<div style="color:#999; font-size:0.82rem; text-align:center; padding:15px;">ไม่มีรายการบิลในวันที่เลือก</div>';

      const recentDates = Object.keys(datesSummary).sort().reverse().slice(0, 14);
      document.getElementById('recentDaysTableBody').innerHTML = recentDates.length > 0
        ? recentDates.map(dt => `
            <tr onclick="currentSummaryDate='${dt}'; loadDailySalesSummary();" style="cursor:pointer;">
              <td><strong>${formatThaiShortDate(dt)}</strong></td>
              <td>${datesSummary[dt].orders} บิล</td>
              <td>${datesSummary[dt].cups} แก้ว</td>
              <td style="text-align:right; font-weight:600; color:var(--primary);">${datesSummary[dt].revenue.toLocaleString()} ฿</td>
            </tr>
          `).join('')
        : '<tr><td colspan="4" style="text-align:center; color:#999;">ยังไม่มีประวัติย้อนหลัง</td></tr>';

      document.getElementById('sumAllTimeRev').innerText = `${allTimeRev.toLocaleString()} ฿`;
      document.getElementById('sumAllTimeCups').innerText = `${allTimeCups.toLocaleString()} แก้ว`;
      document.getElementById('sumAllTimeOrders').innerText = `${allOrders.length.toLocaleString()} บิล`;
    }

    async function loadMonthlySalesSummary() {
      document.getElementById('sumThaiMonthDisplay').innerText = 'สรุปยอดขาย ประจำเดือน ' + formatThaiMonth(currentSummaryMonth);

      const allOrders = await fetchAllOrdersForSummary();
      let monthRev = 0, monthCups = 0, monthOrders = 0;
      const monthPay = { 'เงินสด': 0, 'สแกน/โอนธนาคาร': 0, 'ไทยช่วยไทย': 0 };
      const monthMenuCount = {};
      const daysSummary = {};
      const monthsSet = new Set([currentSummaryMonth]);

      allOrders.forEach(o => {
        const dStr = o.order_date;
        const mStr = dStr.substring(0, 7);
        monthsSet.add(mStr);
        if (mStr === currentSummaryMonth) {
          const rev = Number(o.total_amount) || 0;
          const cups = (o.items || []).reduce((s, it) => s + (Number(it.qty) || 0), 0);
          monthRev += rev;
          monthCups += cups;
          monthOrders += 1;

          const pm = String(o.payment_method || 'เงินสด');
          if (pm.includes('เงินสด')) monthPay['เงินสด'] += rev;
          else if (pm.includes('ไทยช่วยไทย')) monthPay['ไทยช่วยไทย'] += rev;
          else monthPay['สแกน/โอนธนาคาร'] += rev;

          (o.items || []).forEach(it => {
            monthMenuCount[it.name] = (monthMenuCount[it.name] || 0) + (Number(it.qty) || 0);
          });

          if (!daysSummary[dStr]) daysSummary[dStr] = { revenue: 0, cups: 0, orders: 0 };
          daysSummary[dStr].revenue += rev;
          daysSummary[dStr].cups += cups;
          daysSummary[dStr].orders += 1;
        }
      });

      const activeDays = Object.keys(daysSummary).length;
      const avgDay = activeDays > 0 ? Math.round(monthRev / activeDays) : 0;

      document.getElementById('sumMonthRev').innerText = monthRev.toLocaleString();
      document.getElementById('sumMonthCups').innerText = monthCups.toLocaleString();
      document.getElementById('sumMonthOrders').innerText = monthOrders.toLocaleString();
      document.getElementById('sumMonthAvgDay').innerText = avgDay.toLocaleString();
      document.getElementById('monthDaysCount').innerText = activeDays;

      const monthsList = Array.from(monthsSet).sort().reverse();
      document.getElementById('summaryMonthSelect').innerHTML = monthsList
        .map(m => `<option value="${m}" ${m === currentSummaryMonth ? 'selected' : ''}>${formatThaiMonth(m)} (${m})</option>`)
        .join('');

      const pct = val => monthRev > 0 ? ((val / monthRev) * 100).toFixed(1) : '0.0';
      document.getElementById('sumMonthPayCash').innerText = `${monthPay['เงินสด'].toLocaleString()} ฿ (${pct(monthPay['เงินสด'])}%)`;
      document.getElementById('sumMonthPayTransfer').innerText = `${monthPay['สแกน/โอนธนาคาร'].toLocaleString()} ฿ (${pct(monthPay['สแกน/โอนธนาคาร'])}%)`;
      document.getElementById('sumMonthPayThai').innerText = `${monthPay['ไทยช่วยไทย'].toLocaleString()} ฿ (${pct(monthPay['ไทยช่วยไทย'])}%)`;

      const topMenus = Object.entries(monthMenuCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
      document.getElementById('monthTopMenuList').innerHTML = topMenus.length > 0
        ? topMenus.map(([name, count], idx) => `<li class="top-menu-item"><span><strong>#${idx + 1}</strong> ${escapeHtml(name)}</span><strong style="color:var(--primary);">${count} แก้ว</strong></li>`).join('')
        : '<li style="color:#999; font-size:0.82rem; text-align:center; padding:12px;">ไม่มีข้อมูลการขายในเดือนนี้</li>';

      const sortedDays = Object.keys(daysSummary).sort().reverse();
      document.getElementById('monthDaysTableBody').innerHTML = sortedDays.length > 0
        ? sortedDays.map(d => `
            <tr onclick="currentSummaryDate='${d}'; switchSummaryViewMode('daily');" style="cursor:pointer;">
              <td><strong>${formatThaiShortDate(d)}</strong></td>
              <td>${daysSummary[d].orders} บิล</td>
              <td>${daysSummary[d].cups} แก้ว</td>
              <td style="text-align:right; font-weight:600; color:var(--primary);">${daysSummary[d].revenue.toLocaleString()} ฿</td>
            </tr>
          `).join('')
        : '<tr><td colspan="4" style="text-align:center; color:#999;">ไม่มีข้อมูลการขายในเดือนนี้</td></tr>';
    }

    // --- Menu Sync & Supabase Realtime ---
    async function refreshMenuData(showToastFlag) {
      if (IS_LIVE_MODE) {
        try {
          const { data, error } = await supabaseClient.from('menus').select('*').order('id', { ascending: true });
          if (error) throw error;
          if (data && data.length > 0) {
            allMenus = data.map(m => ({
              id: m.id,
              category: m.category,
              name: m.name,
              hot: m.price_hot,
              iced: m.price_iced,
              frappe: m.price_frappe,
              available: m.available !== false
            }));
          }
          renderCustMenuGrid();
          renderPosMenuGrid();
          if (document.getElementById('menuManageModal').classList.contains('open')) renderMenuManageList();
          if (showToastFlag) showToast(`โหลดเมนูสำเร็จ (${allMenus.length} รายการ)`, 'success');
        } catch (err) {
          if (showToastFlag) showToast('โหลดเมนูไม่สำเร็จ: ' + err.message, 'error');
        }
      } else {
        renderCustMenuGrid();
        renderPosMenuGrid();
        if (showToastFlag) showToast(`โหลดเมนูสำเร็จ (${allMenus.length} รายการ)`, 'success');
      }
    }

    function initSupabaseRealtime() {
      if (!IS_LIVE_MODE) return;
      supabaseClient
        .channel('aj-coffee-realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
          refreshOrders(false);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'menus' }, () => {
          refreshMenuData(false);
        })
        .subscribe();
    }

    // --- Toast & Live Clock ---
    let toastTimer = null;
    function showToast(msg, type = 'normal') {
      const t = document.getElementById('toast');
      if (!t) return;
      t.innerText = msg;
      t.className = 'toast show ' + type;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { t.className = 'toast'; }, 3000);
    }

    function updateLiveClock() {
      const { dateStr, timeStr } = getBangkokNowParts();
      const clockEl = document.getElementById('kitchenLiveClock');
      if (clockEl) clockEl.innerText = `${formatThaiFullDate(dateStr)} • ${timeStr} น.`;
    }

    // --- Bootstrap ---
    async function initApp() {
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get('view');

      const isShopPage = window.location.pathname.toLowerCase().endsWith('/shop.html') || window.location.pathname.toLowerCase().endsWith('/shop');
      const isShopMode = IS_LIVE_MODE ? (isShopPage || viewParam === 'shop') : (viewParam !== 'customer' && viewParam !== 'order');

      if (IS_LIVE_MODE) {
        document.getElementById('connStatusDot').classList.add('live');
        document.getElementById('connStatusText').innerText = 'เชื่อมต่อ Supabase Real-time แล้ว';
        if (!isShopMode) {
          document.getElementById('modeBanner').style.display = 'none';
        } else {
          document.getElementById('demoRoleSwitcher').style.display = 'none';
        }
      } else {
        loadDemoStorage();
      }

      updateLiveClock();
      setInterval(updateLiveClock, 1000);

      const initialRole = isShopMode ? 'shop' : 'customer';
      setupAppRole(initialRole);

      await refreshMenuData(false);
      await refreshOrders(false);
      initSupabaseRealtime();
    }

    window.addEventListener('DOMContentLoaded', initApp);
  
    // === UI/UX PRO MAX ACCESSIBILITY HELPERS ===
    function clearCustNameError() {
      const inp = document.getElementById('custNameInput');
      const err = document.getElementById('custNameError');
      if (inp) inp.classList.remove('is-invalid');
      if (err) err.classList.remove('visible');
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const openModals = document.querySelectorAll('.modal-overlay.open');
        openModals.forEach(m => m.classList.remove('open'));
      }
    });

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay && overlay.id !== 'custSuccessModal') {
          overlay.classList.remove('open');
        }
      });
    });

    // === PWA SERVICE WORKER REGISTRATION (Enables Android Chrome Install) ===
    if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  
    // === SHOP ORDER HISTORY & SALES TAB ===
    let shopHistoryCache = [];
    let historyPeriod = 'today';
    let historyPickedDate = '';
    let historyStatusFilter = 'ALL';

    function setHistoryPeriod(period, btnEl) {
      historyPeriod = period;
      historyPickedDate = '';
      const dp = document.getElementById('historyDateFilter');
      if (dp) dp.value = '';
      document.querySelectorAll('[data-hperiod]').forEach(b => b.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      renderShopOrderHistory();
    }

    function onHistoryDatePick(val) {
      if (!val) return;
      historyPeriod = 'date';
      historyPickedDate = val;
      document.querySelectorAll('[data-hperiod]').forEach(b => b.classList.remove('active'));
      renderShopOrderHistory();
    }

    function setHistoryStatus(st, btnEl) {
      historyStatusFilter = st;
      document.querySelectorAll('[data-hstatus]').forEach(b => b.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      renderShopOrderHistory();
    }

    async function loadShopOrderHistory(showFeedback) {
      const listEl = document.getElementById('shopHistoryList');
      if (listEl && !shopHistoryCache.length) {
        listEl.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:32px; color:var(--color-text-muted);">กำลังโหลดประวัติออเดอร์...</div>';
      }
      try {
        const all = await fetchAllOrdersForSummary();
        shopHistoryCache = (all || []).slice().sort((a, b) => {
          const ka = `${a.order_date || ''} ${a.order_time || ''}`;
          const kb = `${b.order_date || ''} ${b.order_time || ''}`;
          return kb.localeCompare(ka);
        });
        renderShopOrderHistory();
        if (showFeedback) showToast('อัปเดตประวัติออเดอร์แล้ว', 'success');
      } catch (err) {
        if (listEl) listEl.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:32px; color:#B42318;">โหลดข้อมูลไม่สำเร็จ ลองกดรีเฟรชอีกครั้ง</div>';
      }
    }

    function getFilteredHistoryOrders() {
      const todayStr = getBangkokTodayDateStr();
      const todayDt = new Date(todayStr + 'T00:00:00');
      const q = (document.getElementById('historySearchInput')?.value || '').trim().toLowerCase();

      return shopHistoryCache.filter(o => {
        const dStr = String(o.order_date || '');
        if (historyPeriod === 'today' && dStr !== todayStr) return false;
        if (historyPeriod === 'date' && dStr !== historyPickedDate) return false;
        if (historyPeriod === 'month' && dStr.substring(0, 7) !== todayStr.substring(0, 7)) return false;
        if (historyPeriod === '7d') {
          const oDt = new Date(dStr + 'T00:00:00');
          const diffDays = (todayDt - oDt) / 86400000;
          if (isNaN(diffDays) || diffDays < 0 || diffDays > 6) return false;
        }
        if (historyStatusFilter !== 'ALL' && String(o.status || '') !== historyStatusFilter) return false;
        if (q) {
          const hay = `${o.id || ''} ${o.queue_no || ''} ${o.customer_name || ''} ${o.pickup_display || ''} ${o.items_text || ''} ${o.payment_method || ''} ${o.note || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function renderShopOrderHistory() {
      const listEl = document.getElementById('shopHistoryList');
      if (!listEl) return;
      const rows = getFilteredHistoryOrders();

      let rev = 0, cups = 0, pendingCnt = 0, doneCnt = 0;
      let cashRev = 0, transferRev = 0, thaiRev = 0;

      rows.forEach(o => {
        const amt = Number(o.total_amount) || 0;
        const st = String(o.status || '');
        if (st === 'ชงเสร็จแล้ว') doneCnt++;
        else if (st === 'รอดำเนินการ') pendingCnt++;
        if (st !== 'ยกเลิก') {
          rev += amt;
          const pm = String(o.payment_method || 'เงินสด');
          if (pm.includes('เงินสด')) cashRev += amt;
          else if (pm.includes('ไทยช่วยไทย')) thaiRev += amt;
          else transferRev += amt;
        }
        const itemCups = (o.items && o.items.length)
          ? o.items.reduce((s, it) => s + (Number(it.qty) || 0), 0)
          : (String(o.items_text || '').match(/x(\d+)/g) || []).reduce((s, m) => s + Number(m.slice(1)), 0);
        cups += itemCups;
      });

      const periodLabels = {
        today: 'วันนี้ (' + getBangkokTodayDateStr() + ')',
        '7d': '7 วันล่าสุด',
        month: 'เดือนนี้',
        all: 'ทั้งหมดทุกรายการ',
        date: 'วันที่ ' + historyPickedDate
      };

      document.getElementById('histKpiRev').textContent = rev.toLocaleString('th-TH') + ' ฿';
      document.getElementById('histKpiPeriodLabel').textContent = periodLabels[historyPeriod] || '';
      document.getElementById('histKpiOrders').textContent = rows.length.toLocaleString('th-TH') + ' บิล';
      document.getElementById('histKpiStatusBreakdown').textContent = `รอชง ${pendingCnt} • เสร็จแล้ว ${doneCnt}`;
      document.getElementById('histKpiCups').textContent = cups.toLocaleString('th-TH') + ' แก้ว';
      document.getElementById('histKpiAvg').textContent = `เฉลี่ย ${rows.length ? Math.round(rev / rows.length).toLocaleString('th-TH') : 0} ฿ / บิล`;
      document.getElementById('histKpiPayCash').textContent = `เงินสด: ${cashRev.toLocaleString('th-TH')} ฿`;
      document.getElementById('histKpiPayTransfer').textContent = `สแกน/โอน: ${transferRev.toLocaleString('th-TH')} ฿`;
      document.getElementById('histKpiPayThai').textContent = `ไทยช่วยไทย: ${thaiRev.toLocaleString('th-TH')} ฿`;

      if (!rows.length) {
        listEl.innerHTML = '<div style="grid-column:1/-1; background:var(--color-surface); border:1px dashed var(--color-border-strong); border-radius:20px; padding:36px 20px; text-align:center; color:var(--color-text-muted); font-weight:600;">ไม่พบออเดอร์ในช่วงเวลาหรือเงื่อนไขที่เลือก</div>';
        return;
      }

      const esc = (s) => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      listEl.innerHTML = rows.map(o => {
        const st = String(o.status || 'รอดำเนินการ');
        const isDone = st === 'ชงเสร็จแล้ว';
        const isCancel = st === 'ยกเลิก';
        const statusCls = isDone ? 'history-status-done' : (isCancel ? 'history-status-cancel' : 'history-status-pending');
        const cleanHistNote = (() => {
          const raw = String(o.note || '').trim();
          if (!raw) return '';
          const idx = raw.indexOf('โน้ต:');
          if (idx !== -1) return raw.slice(idx + 5).trim();
          if (raw.startsWith('สั่งออนไลน์')) return '';
          return raw;
        })();
        const noteHtml = cleanHistNote
          ? `<div class="history-note-box"><strong>โน้ตถึงร้าน:</strong> ${esc(cleanHistNote)}</div>`
          : '';
        const slipBtnHtml = o.slip_url
          ? `<button type="button" class="btn-view-slip" onclick="openSlipLightbox('${esc(o.slip_url)}')">ดูสลิป</button>`
          : '';
        const actionBtn = (!isDone && !isCancel)
          ? `<div style="display:flex; gap:6px; align-items:center;">${slipBtnHtml}<button type="button" class="history-pill-btn active" style="min-height:34px; padding:4px 11px; font-size:0.76rem;" onclick="completeOrderFromHistory('${esc(o.id)}')">ชงเสร็จ</button><button type="button" class="btn-cancel-ticket" style="min-height:34px; padding:4px 10px; font-size:0.76rem; border-radius:999px;" onclick="cancelOrderFromHistory('${esc(o.id)}', '${esc(o.queue_no)}')">ยกเลิก</button></div>`
          : `<div style="display:flex; gap:8px; align-items:center;">${slipBtnHtml}<span style="font-size:0.76rem; color:var(--color-text-muted);">${esc(o.source || 'ลูกค้าออนไลน์')}</span></div>`;

        return `
          <article class="history-order-card">
            <div class="history-order-top">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="history-q-pill">${esc(o.queue_no || '-')}</span>
                <span style="font-size:0.78rem; font-weight:700; color:var(--color-text-muted);">${esc(o.order_date)} • ${esc(o.order_time)}</span>
              </div>
              <span class="history-status-badge ${statusCls}">${esc(o.status || 'รอดำเนินการ')}</span>
            </div>
            <div class="history-meta">
              <div><strong style="color:var(--color-primary);">ลูกค้า:</strong> ${esc(o.customer_name || '-')}</div>
              <div><strong style="color:var(--color-primary);">วิธีรับ:</strong> ${esc(o.pickup_display || '-')} &nbsp;|&nbsp; <strong style="color:var(--color-primary);">ชำระ:</strong> ${esc(o.payment_method || '-')}</div>
              <div style="font-size:0.74rem; color:var(--color-text-muted);">รหัสบิล: ${esc(o.id || '-')}</div>
            </div>
            <div class="history-items-box">${esc(o.items_text || '-')}</div>
            ${noteHtml}
            <div class="history-order-foot">
              <div style="font-size:1.05rem; font-weight:800; color:var(--color-primary);">${Number(o.total_amount || 0).toLocaleString('th-TH')} ฿</div>
              ${actionBtn}
            </div>
          </article>
        `;
      }).join('');
    }

    async function completeOrderFromHistory(orderId) {
      await markKitchenOrderDone(orderId);
      await loadShopOrderHistory(false);
    }

    function exportHistoryCsv() {
      const rows = getFilteredHistoryOrders();
      if (!rows.length) { showToast('ไม่มีข้อมูลสำหรับส่งออก', 'warning'); return; }
      const headers = ['รหัสบิล','คิว','วันที่','เวลา','ชื่อลูกค้า','วิธีรับ','รายการเครื่องดื่ม','ยอดรวม','วิธีชำระเงิน','ช่องทาง','โน้ตถึงร้าน','สถานะ'];
      const csvCell = (v) => '"' + String(v ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' | ') + '"';
      const lines = [headers.map(csvCell).join(',')];
      rows.forEach(o => {
        lines.push([
          o.id, o.queue_no, o.order_date, o.order_time, o.customer_name,
          o.pickup_display, o.items_text, o.total_amount, o.payment_method,
          o.source, o.note, o.status
        ].map(csvCell).join(','));
      });
      const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `aj-coffee-orders-${getBangkokTodayDateStr()}.csv`;
      a.click();
      showToast('ดาวน์โหลดไฟล์ CSV เรียบร้อย', 'success');
    }

  

    // === V5 UPGRADE FUNCTIONS ===

    // 1. Cancel Order (Kitchen & History)
    async function cancelShopOrder(orderId, queueNo) {
      if (!confirm(`ต้องการยกเลิกออเดอร์คิว ${queueNo || ''} ใช่ไหมคะ? (จะไม่ถูกนับรวมในยอดขาย)`)) return;
      const card = document.getElementById('ticket-' + orderId);
      if (card) { card.style.opacity = '0.35'; card.style.pointerEvents = 'none'; }

      if (IS_LIVE_MODE) {
        try {
          const { error } = await supabaseClient
            .from('orders')
            .update({ status: 'ยกเลิก', completed_at: new Date().toISOString() })
            .eq('id', orderId);
          if (error) throw error;
          showToast(`ยกเลิกคิว ${queueNo || ''} แล้ว`, 'normal');
          await refreshOrders(false);
        } catch (err) {
          showToast('ยกเลิกไม่สำเร็จ: ' + err.message, 'error');
          if (card) { card.style.opacity = '1'; card.style.pointerEvents = 'auto'; }
        }
      } else {
        const ord = demoOrders.find(o => o.id === orderId);
        if (ord) { ord.status = 'ยกเลิก'; saveDemoStorage(); }
        showToast(`ยกเลิกคิว ${queueNo || ''} แล้ว`, 'normal');
        await refreshOrders(false);
      }
    }

    async function cancelOrderFromHistory(orderId, queueNo) {
      await cancelShopOrder(orderId, queueNo);
      await loadShopOrderHistory(false);
    }

    // 2. Payment Slip Upload (Client-side compress + Supabase Storage 'slips' bucket)
    function onCustSlipSelected(inputEl) {
      const file = inputEl && inputEl.files && inputEl.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 960;
          let w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) { h = Math.round(h * maxDim / w); w = maxDim; }
            else { w = Math.round(w * maxDim / h); h = maxDim; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          canvas.toBlob((blob) => {
            pendingCustSlipBlob = blob;
            pendingCustSlipName = file.name || 'slip.jpg';
            document.getElementById('custSlipPreviewImg').src = canvas.toDataURL('image/jpeg', 0.8);
            document.getElementById('custSlipFileName').textContent = pendingCustSlipName;
            document.getElementById('custSlipPreviewWrap').style.display = 'flex';
          }, 'image/jpeg', 0.82);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    function clearCustSlip() {
      pendingCustSlipBlob = null;
      pendingCustSlipName = '';
      const inp = document.getElementById('custSlipInput');
      if (inp) inp.value = '';
      const wrap = document.getElementById('custSlipPreviewWrap');
      if (wrap) wrap.style.display = 'none';
    }

    async function uploadCustSlipToStorage(blob) {
      if (!IS_LIVE_MODE || !blob) return '';
      try {
        const path = `${getBangkokTodayDateStr()}/slip-${Date.now()}-${Math.floor(100+Math.random()*900)}.jpg`;
        const { error } = await supabaseClient.storage.from('slips').upload(path, blob, {
          contentType: 'image/jpeg',
          upsert: false
        });
        if (error) {
          console.warn('Slip upload skipped:', error.message);
          return '';
        }
        const { data } = supabaseClient.storage.from('slips').getPublicUrl(path);
        return (data && data.publicUrl) ? data.publicUrl : '';
      } catch (e) {
        return '';
      }
    }

    function openSlipLightbox(url) {
      if (!url) return;
      document.getElementById('slipLightboxImg').src = url;
      document.getElementById('slipLightboxLink').href = url;
      document.getElementById('slipLightboxModal').classList.add('open');
    }

    function closeSlipLightbox() {
      document.getElementById('slipLightboxModal').classList.remove('open');
    }

    // 3. Menu Price Editor & Add New Menu Item
    function toggleInlinePriceEdit(menuId, forceOpen) {
      const box = document.getElementById('priceEditBox-' + menuId);
      if (!box) return;
      const shouldShow = typeof forceOpen === 'boolean' ? forceOpen : box.style.display === 'none';
      box.style.display = shouldShow ? 'block' : 'none';
    }

    async function saveMenuPriceEdit(menuId) {
      const item = allMenus.find(m => m.id === menuId);
      if (!item) return;
      const parsePrice = (elId) => {
        const v = String(document.getElementById(elId)?.value || '').trim();
        return v === '' ? null : Number(v);
      };
      const pHot = parsePrice('editHot-' + menuId);
      const pIced = parsePrice('editIced-' + menuId);
      const pFrappe = parsePrice('editFrappe-' + menuId);

      if (pHot === null && pIced === null && pFrappe === null) {
        showToast('กรุณาใส่อย่างน้อย 1 ราคาค่ะ', 'error');
        return;
      }

      if (IS_LIVE_MODE) {
        const { error } = await supabaseClient.from('menus').update({
          price_hot: pHot,
          price_iced: pIced,
          price_frappe: pFrappe,
          updated_at: new Date().toISOString()
        }).eq('id', menuId);
        if (error) { showToast('แก้ราคาไม่สำเร็จ: ' + error.message, 'error'); return; }
      }
      item.priceHot = pHot;
      item.priceIced = pIced;
      item.priceFrappe = pFrappe;
      if (!IS_LIVE_MODE) saveDemoStorage();
      renderCustMenuGrid();
      renderPosMenuGrid();
      renderMenuManageList();
      showToast(`อัปเดตราคา ${item.name} แล้ว`, 'success');
    }

    function toggleAddMenuForm(forceOpen) {
      const card = document.getElementById('addMenuFormCard');
      if (!card) return;
      const open = typeof forceOpen === 'boolean' ? forceOpen : !card.classList.contains('open');
      card.classList.toggle('open', open);
    }

    async function saveNewMenuItem() {
      const cat = document.getElementById('newMenuCat').value;
      const name = String(document.getElementById('newMenuName').value || '').trim();
      const parseVal = (id) => {
        const v = String(document.getElementById(id).value || '').trim();
        return v === '' ? null : Number(v);
      };
      const pHot = parseVal('newMenuHot');
      const pIced = parseVal('newMenuIced');
      const pFrappe = parseVal('newMenuFrappe');

      if (!name) { showToast('กรุณากรอกชื่อเมนูใหม่ค่ะ', 'error'); return; }
      if (pHot === null && pIced === null && pFrappe === null) { showToast('กรุณาใส่อย่างน้อย 1 ราคาค่ะ', 'error'); return; }

      const prefixMap = { COFFEE: 'CF', TEA: 'TE', MILK: 'MK', SODA: 'SD', SMOOTHIE: 'SM' };
      const prefix = prefixMap[cat] || 'MN';
      const newId = `${prefix}${Date.now().toString().slice(-4)}`;

      if (IS_LIVE_MODE) {
        const { error } = await supabaseClient.from('menus').insert({
          id: newId,
          category: cat,
          name: name,
          price_hot: pHot,
          price_iced: pIced,
          price_frappe: pFrappe,
          available: true
        });
        if (error) { showToast('เพิ่มเมนูไม่สำเร็จ: ' + error.message, 'error'); return; }
      }

      allMenus.push({ id: newId, category: cat, name, priceHot: pHot, priceIced: pIced, priceFrappe: pFrappe, available: true });
      if (!IS_LIVE_MODE) saveDemoStorage();
      document.getElementById('newMenuName').value = '';
      document.getElementById('newMenuHot').value = '';
      document.getElementById('newMenuIced').value = '';
      document.getElementById('newMenuFrappe').value = '';
      toggleAddMenuForm(false);
      renderCustMenuGrid();
      renderPosMenuGrid();
      renderMenuManageList();
      showToast(`เพิ่มเมนู "${name}" เรียบร้อยแล้ว`, 'success');
    }

    // 4. Optional Shop Auth Gate (Step 6 — activates when SHOP_AUTH_REQUIRED = true)
    async function checkShopAuthGuard() {
      if (!SHOP_AUTH_REQUIRED || !IS_LIVE_MODE) return true;
      const { data } = await supabaseClient.auth.getSession();
      currentShopUser = data && data.session ? data.session.user : null;
      if (!currentShopUser) {
        document.getElementById('shopAuthModal').classList.add('open');
        return false;
      }
      document.getElementById('shopAuthModal').classList.remove('open');
      return true;
    }

    async function submitShopLogin() {
      const email = String(document.getElementById('shopAuthEmail').value || '').trim();
      const password = String(document.getElementById('shopAuthPass').value || '');
      const errEl = document.getElementById('shopAuthError');
      const btn = document.getElementById('btnShopAuthSubmit');
      errEl.style.display = 'none';
      if (!email || !password) {
        errEl.textContent = 'กรุณากรอกอีเมลและรหัสผ่านให้ครบ';
        errEl.style.display = 'block';
        return;
      }
      btn.disabled = true;
      btn.textContent = 'กำลังตรวจสอบ...';
      const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
      btn.disabled = false;
      btn.textContent = 'เข้าสู่ระบบฝั่งร้าน';
      if (error) {
        errEl.textContent = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง: ' + error.message;
        errEl.style.display = 'block';
        return;
      }
      currentShopUser = data.user;
      document.getElementById('shopAuthModal').classList.remove('open');
      showToast('เข้าสู่ระบบฝั่งร้านสำเร็จ', 'success');
      refreshOrders(false);
    }

    function closeShopAuthToCustomer() {
      document.getElementById('shopAuthModal').classList.remove('open');
      if (typeof setAppRole === 'function') setAppRole('customer');
    }

    // Auto-check shop auth when opening shop view
    window.addEventListener('DOMContentLoaded', () => {
      if (SHOP_AUTH_REQUIRED && (window.location.pathname.includes('shop') || new URLSearchParams(window.location.search).get('view') === 'shop')) {
        checkShopAuthGuard();
      }
    });
