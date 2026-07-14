/* ============================================================
   PARKSMART – script.js
   Smart Parking System – Complete JavaScript
   ============================================================ */

'use strict';

/* ===== GLOBAL STATE ===== */
const STATE = {
  currentPage: 'home',
  theme: localStorage.getItem('ps-theme') || 'light',
  slotFilter: 'all',
  zoneFilter: 'all',
  testimonialIndex: 0,
  bookings: JSON.parse(localStorage.getItem('ps-bookings') || '[]'),
  slots: [],
  countersAnimated: new Set(),
};

/* ===== SLOT DATA ===== */
function generateSlots() {
  const zones  = ['A', 'B', 'C', 'D'];
  const counts = { A: 16, B: 16, C: 12, D: 8 };
  const statusWeights = ['available','available','available','occupied','occupied','reserved','maintenance'];
  const slots = [];

  zones.forEach(zone => {
    const count = counts[zone];
    for (let i = 1; i <= count; i++) {
      const id = `${zone}${i}`;
      let status;
      if (zone === 'A') {
        if (i <= 5)        status = 'available';
        else if (i <= 10)  status = 'occupied';
        else if (i <= 13)  status = 'reserved';
        else               status = 'maintenance';
      } else {
        status = statusWeights[Math.floor(Math.random() * statusWeights.length)];
      }
      slots.push({ id, zone, number: i, status });
    }
  });

  return slots;
}

/* ===== RECENT BOOKINGS DATA ===== */
const SAMPLE_BOOKINGS = [
  { id: 'BK2461', vehicle: 'KA01AB1234', slot: 'A5',  zone: 'A', datetime: '2025-07-14 09:30', duration: '2 hrs', status: 'active'    },
  { id: 'BK2460', vehicle: 'MH02CD5678', slot: 'B3',  zone: 'B', datetime: '2025-07-14 08:15', duration: '3 hrs', status: 'active'    },
  { id: 'BK2459', vehicle: 'TN03EF9012', slot: 'C7',  zone: 'C', datetime: '2025-07-14 07:00', duration: '4 hrs', status: 'reserved'  },
  { id: 'BK2458', vehicle: 'DL04GH3456', slot: 'A12', zone: 'A', datetime: '2025-07-13 18:45', duration: '1 hr',  status: 'cancelled' },
  { id: 'BK2457', vehicle: 'RJ05IJ7890', slot: 'B9',  zone: 'B', datetime: '2025-07-13 17:30', duration: '2 hrs', status: 'completed' },
  { id: 'BK2456', vehicle: 'GJ06KL1234', slot: 'D2',  zone: 'D', datetime: '2025-07-13 16:00', duration: '5 hrs', status: 'completed' },
];

/* ===== LOADER ===== */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
    // Start initial animations
    initAnimations();
    initCounters();
  }, 1800);
});

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(STATE.theme);
  initClock();
  initNavbar();
  initSidebar();
  initNavLinks();
  initScrollTop();
  initFAQ();
  initTestimonials();
  initTypingEffect();
  STATE.slots = generateSlots();
  populateRecentBookings();
  initBookingForm();
  initScrollReveal();
  initRipple();
  initParkingSimulation();
});

/* ===== THEME ===== */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  STATE.theme = theme;
  localStorage.setItem('ps-theme', theme);
  const icon = document.getElementById('themeIcon');
  if (icon) {
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
}

document.getElementById('themeToggle')?.addEventListener('click', () => {
  applyTheme(STATE.theme === 'dark' ? 'light' : 'dark');
});

/* ===== CLOCK ===== */
function initClock() {
  function tick() {
    const now  = new Date();
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const timeStr = now.toTimeString().slice(0, 8);
    const dateStr = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]}`;
    const fullDate = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

    const el = id => document.getElementById(id);
    if (el('navTime'))     el('navTime').textContent     = timeStr;
    if (el('navDate'))     el('navDate').textContent     = dateStr;
    if (el('sidebarTime')) el('sidebarTime').textContent = timeStr;
    if (el('sidebarDate')) el('sidebarDate').textContent = fullDate;
  }
  tick();
  setInterval(tick, 1000);
}

/* ===== NAVBAR ===== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });
}

/* ===== NAV LINKS ===== */
function initNavLinks() {
  document.querySelectorAll('.nav-link[data-section]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const page = link.dataset.section;
      navigateTo(page);
    });
  });
}

/* ===== NAVIGATION ===== */
function navigateTo(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Show target
  const target = document.getElementById(page);
  if (target) {
    target.classList.add('active');
    STATE.currentPage = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update nav links
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.section === page);
  });

  // Update sidebar links
  document.querySelectorAll('.sidebar-link').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });

  // Close sidebar
  closeSidebarPanel();

  // Page-specific init
  if (page === 'slots') {
    renderSlots();
    initScrollReveal();
  }
  if (page === 'dashboard') {
    setTimeout(initCounters, 200);
    initScrollReveal();
  }
  if (page === 'home') {
    setTimeout(initCounters, 200);
    initScrollReveal();
  }

  // Trigger reveal on new page
  setTimeout(() => {
    document.querySelectorAll(`#${page} .reveal`).forEach(el => {
      el.classList.add('visible');
    });
  }, 100);
}

/* ===== SIDEBAR ===== */
function initSidebar() {
  document.getElementById('openSidebar')?.addEventListener('click', openSidebarPanel);
  document.getElementById('closeSidebar')?.addEventListener('click', closeSidebarPanel);
  document.getElementById('sidebarOverlay')?.addEventListener('click', closeSidebarPanel);

  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const page = link.dataset.page;
      navigateTo(page);
    });
  });
}

function openSidebarPanel() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeSidebarPanel() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('active');
  document.body.style.overflow = '';
}

/* ===== SCROLL TO TOP ===== */
function initScrollTop() {
  const btn = document.getElementById('scrollTopBtn');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ===== SCROLL REVEAL ===== */
function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Trigger counters if inside stat sections
        const counters = entry.target.querySelectorAll('[data-count]');
        counters.forEach(c => animateCounter(c));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function initAnimations() {
  initScrollReveal();
}

/* ===== ANIMATED COUNTERS ===== */
function initCounters() {
  document.querySelectorAll('[data-count]').forEach(el => animateCounter(el));
}

function animateCounter(el) {
  if (STATE.countersAnimated.has(el)) return;
  STATE.countersAnimated.add(el);

  const target   = parseInt(el.dataset.count);
  const duration = 2000;
  const start    = performance.now();

  function update(ts) {
    const elapsed  = ts - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target.toLocaleString();
  }

  requestAnimationFrame(update);
}

/* ===== TYPING EFFECT ===== */
function initTypingEffect() {
  const el    = document.getElementById('typingText');
  if (!el) return;
  const words = ['Parking', 'Your Spot', 'Smart Slots', 'Easy'];
  let wi = 0, ci = 0, deleting = false;

  function type() {
    const word = words[wi];
    if (!deleting) {
      el.textContent = word.slice(0, ci + 1);
      ci++;
      if (ci === word.length) {
        deleting = true;
        setTimeout(type, 1800);
        return;
      }
    } else {
      el.textContent = word.slice(0, ci - 1);
      ci--;
      if (ci === 0) {
        deleting = false;
        wi = (wi + 1) % words.length;
      }
    }
    setTimeout(type, deleting ? 60 : 110);
  }
  type();
}

/* ===== FAQ ACCORDION ===== */
function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ===== TESTIMONIALS SLIDER ===== */
function initTestimonials() {
  const track  = document.getElementById('testimonialTrack');
  const dots   = document.querySelectorAll('.testimonial-dots .dot');
  const cards  = document.querySelectorAll('.testimonial-card');
  const total  = cards.length;
  let idx = 0, autoTimer;

  function goTo(n) {
    idx = (n + total) % total;
    track.style.transform = `translateX(-${idx * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  document.getElementById('nextTestimonial')?.addEventListener('click', () => {
    clearInterval(autoTimer);
    goTo(idx + 1);
    startAuto();
  });
  document.getElementById('prevTestimonial')?.addEventListener('click', () => {
    clearInterval(autoTimer);
    goTo(idx - 1);
    startAuto();
  });
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

  function startAuto() {
    autoTimer = setInterval(() => goTo(idx + 1), 5000);
  }
  startAuto();
}

/* ===== RIPPLE EFFECT ===== */
function initRipple() {
  document.querySelectorAll('.btn-ripple').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect   = this.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position:absolute;
        width:10px;height:10px;
        border-radius:50%;
        background:rgba(255,255,255,0.4);
        left:${x-5}px;top:${y-5}px;
        pointer-events:none;
        animation:rippleAnim 0.6s linear;
      `;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  // Inject keyframe once
  if (!document.getElementById('rippleKF')) {
    const s = document.createElement('style');
    s.id = 'rippleKF';
    s.textContent = `@keyframes rippleAnim{to{transform:scale(30);opacity:0}}`;
    document.head.appendChild(s);
  }
}

/* ===== RENDER PARKING SLOTS ===== */
function renderSlots() {
  const grid    = document.getElementById('slotsGrid');
  if (!grid) return;
  const search  = (document.getElementById('slotSearch')?.value || '').toLowerCase();
  const status  = STATE.slotFilter;
  const zone    = document.getElementById('zoneFilter')?.value || 'all';

  let filtered = STATE.slots.filter(slot => {
    const matchSearch = slot.id.toLowerCase().includes(search);
    const matchStatus = status === 'all' || slot.status === status;
    const matchZone   = zone   === 'all' || slot.zone   === zone;
    return matchSearch && matchStatus && matchZone;
  });

  grid.innerHTML = '';

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:40px">
      <i class="fas fa-search" style="font-size:2rem;margin-bottom:12px;display:block"></i>
      No slots match your search criteria
    </div>`;
    return;
  }

  const iconMap = {
    available:   'fa-check-circle',
    occupied:    'fa-times-circle',
    reserved:    'fa-clock',
    maintenance: 'fa-tools',
  };

  filtered.forEach(slot => {
    const div = document.createElement('div');
    div.className = `slot-card ${slot.status}`;
    div.setAttribute('title', `Slot ${slot.id} – ${capitalize(slot.status)}`);
    div.dataset.id = slot.id;
    div.innerHTML = `
      <div class="slot-id">${slot.id}</div>
      <i class="fas ${iconMap[slot.status]} slot-icon"></i>
      <div class="slot-zone">Zone ${slot.zone}</div>
    `;
    if (slot.status === 'available') {
      div.addEventListener('click', () => openSlotInfo(slot));
    }
    grid.appendChild(div);
  });
}

function filterSlots() {
  renderSlots();
}

function filterByStatus(status, btn) {
  STATE.slotFilter = status;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderSlots();
}

function openSlotInfo(slot) {
  // Deselect previous
  document.querySelectorAll('.slot-card.selected').forEach(c => c.classList.remove('selected'));
  // Select current
  const card = document.querySelector(`.slot-card[data-id="${slot.id}"]`);
  if (card) card.classList.add('selected');

  const panel   = document.getElementById('slotInfoPanel');
  const content = document.getElementById('slotPanelContent');

  content.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px">
      <div>
        <h4 style="font-size:1.2rem;font-weight:700;color:var(--primary)">Slot ${slot.id}</h4>
        <p style="color:var(--text-muted);font-size:0.85rem">Zone ${slot.zone} – Ground Floor</p>
        <span style="display:inline-block;margin-top:6px;padding:4px 12px;border-radius:100px;background:rgba(34,197,94,0.12);color:#16A34A;font-size:0.78rem;font-weight:600">
          <i class="fas fa-check-circle"></i> Available
        </span>
      </div>
      <div style="display:flex;gap:12px;align-items:center">
        <div style="text-align:center">
          <div style="font-size:1.4rem;font-weight:700;color:var(--primary)">$2.00</div>
          <div style="font-size:0.72rem;color:var(--text-muted)">per hour</div>
        </div>
        <button class="btn btn-primary btn-ripple" onclick="bookFromSlot('${slot.id}','${slot.zone}')">
          <i class="fas fa-calendar-check"></i> Book Now
        </button>
        <button class="btn btn-outline" onclick="closeSlotPanel()">
          Cancel
        </button>
      </div>
    </div>
  `;

  panel.style.display = 'block';
}

function closeSlotPanel() {
  document.getElementById('slotInfoPanel').style.display = 'none';
  document.querySelectorAll('.slot-card.selected').forEach(c => c.classList.remove('selected'));
}

function bookFromSlot(slotId, zone) {
  navigateTo('booking');
  setTimeout(() => {
    const sel = document.getElementById('slotSelect');
    if (sel) {
      const opt = document.createElement('option');
      opt.value = slotId;
      opt.textContent = `Slot ${slotId} – Zone ${zone}`;
      opt.selected = true;
      // Check if already exists
      if (!sel.querySelector(`option[value="${slotId}"]`)) {
        sel.appendChild(opt);
      } else {
        sel.value = slotId;
      }
    }
    showToast(`Slot ${slotId} selected. Fill in your details to confirm.`, 'info');
  }, 400);
}

/* ===== POPULATE BOOKINGS TABLE ===== */
function populateRecentBookings() {
  const tbody = document.getElementById('recentBookingsTable');
  if (!tbody) return;

  const badgeClass = {
    active:    'badge-info',
    reserved:  'badge-warning',
    completed: 'badge-success',
    cancelled: 'badge-danger',
  };

  SAMPLE_BOOKINGS.forEach(b => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${b.id}</td>
      <td>${b.vehicle}</td>
      <td><strong>${b.slot}</strong></td>
      <td>Zone ${b.zone}</td>
      <td>${b.datetime}</td>
      <td>${b.duration}</td>
      <td><span class="badge ${badgeClass[b.status]}">${capitalize(b.status)}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

/* ===== BOOKING FORM ===== */
function initBookingForm() {
  const startDate = document.getElementById('startDate');
  const endDate   = document.getElementById('endDate');
  const vType     = document.getElementById('vehicleType');

  // Set minimum date to now
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  const minVal = now.toISOString().slice(0, 16);
  if (startDate) startDate.min = minVal;
  if (endDate)   endDate.min   = minVal;

  function calcPrice() {
    const rates = { car: 2, bike: 0.5, truck: 3, ev: 2.5, '': 2 };
    const rate  = rates[vType?.value] || 2;
    const s = startDate?.value ? new Date(startDate.value) : null;
    const e = endDate?.value   ? new Date(endDate.value)   : null;
    const rateEl = document.getElementById('calcRate');
    const durEl  = document.getElementById('calcDuration');
    const totEl  = document.getElementById('calcTotal');
    if (rateEl) rateEl.textContent = `$${rate.toFixed(2)}/hr`;

    if (s && e && e > s) {
      const hours = Math.max(0, (e - s) / 3600000);
      const total = hours * rate + 1;
      if (durEl) durEl.textContent = `${hours.toFixed(1)} hours`;
      if (totEl) totEl.textContent = `$${total.toFixed(2)}`;
    } else {
      if (durEl) durEl.textContent = '0 hours';
      if (totEl) totEl.textContent = '$1.00';
    }
  }

  startDate?.addEventListener('change', () => {
    if (endDate) endDate.min = startDate.value;
    calcPrice();
  });
  endDate?.addEventListener('change', calcPrice);
  vType?.addEventListener('change', calcPrice);
}

/* ===== HANDLE BOOKING FORM SUBMIT ===== */
function handleBooking(e) {
  e.preventDefault();

  const vehicleNum  = document.getElementById('vehicleNumber').value.trim();
  const vehicleType = document.getElementById('vehicleType').value;
  const ownerName   = document.getElementById('ownerName').value.trim();
  const ownerPhone  = document.getElementById('ownerPhone').value.trim();
  const location    = document.getElementById('parkingLocation').value;
  const slot        = document.getElementById('slotSelect').value;
  const startDT     = document.getElementById('startDate').value;
  const endDT       = document.getElementById('endDate').value;

  let valid = true;

  // Validate vehicle number
  if (!/^[A-Z0-9]{5,12}$/i.test(vehicleNum.replace(/\s/g,''))) {
    document.getElementById('vehicleError').textContent = 'Enter a valid vehicle number (5-12 alphanumeric characters)';
    valid = false;
  } else {
    document.getElementById('vehicleError').textContent = '';
  }

  // Validate phone
  if (!/^[\+\d\s\-\(\)]{8,16}$/.test(ownerPhone)) {
    document.getElementById('phoneError').textContent = 'Enter a valid phone number';
    valid = false;
  } else {
    document.getElementById('phoneError').textContent = '';
  }

  if (!vehicleType) {
    document.getElementById('typeError').textContent = 'Please select a vehicle type';
    valid = false;
  } else {
    document.getElementById('typeError').textContent = '';
  }

  if (!valid) {
    showToast('Please fix the errors before submitting.', 'danger');
    return;
  }

  // Generate booking ID
  const bookingId = 'BK' + (Math.floor(Math.random() * 9000) + 1000);
  const total     = document.getElementById('calcTotal').textContent;

  // Build booking data
  const booking = {
    id: bookingId,
    vehicle: vehicleNum.toUpperCase(),
    vehicleType,
    owner: ownerName,
    phone: ownerPhone,
    location,
    slot,
    start: startDT,
    end: endDT,
    total,
    status: 'active',
    timestamp: new Date().toISOString(),
  };

  // Save to state and localStorage
  STATE.bookings.unshift(booking);
  localStorage.setItem('ps-bookings', JSON.stringify(STATE.bookings));

  // Update slot status in simulation
  const slotObj = STATE.slots.find(s => s.id === slot);
  if (slotObj) slotObj.status = 'reserved';

  // Show confirmation modal
  showBookingModal(booking);

  // Add to recent bookings table
  addToRecentBookings(booking);
}

function showBookingModal(booking) {
  const details = document.getElementById('modalDetails');
  const locNames = {
    downtown: 'Downtown Plaza',
    airport:  'Airport Terminal',
    mall:     'City Mall',
    stadium:  'Sports Stadium',
    hospital: 'City Hospital',
  };
  const typeNames = { car: 'Car', bike: 'Bike/Motorcycle', truck: 'Truck/SUV', ev: 'Electric Vehicle' };

  details.innerHTML = `
    <div class="modal-detail-row"><span>Booking ID</span><span>${booking.id}</span></div>
    <div class="modal-detail-row"><span>Vehicle</span><span>${booking.vehicle}</span></div>
    <div class="modal-detail-row"><span>Type</span><span>${typeNames[booking.vehicleType] || booking.vehicleType}</span></div>
    <div class="modal-detail-row"><span>Location</span><span>${locNames[booking.location] || booking.location}</span></div>
    <div class="modal-detail-row"><span>Slot</span><span>${booking.slot}</span></div>
    <div class="modal-detail-row"><span>Amount</span><span>${booking.total}</span></div>
  `;

  // Generate QR pattern
  generateQR(booking.id);

  document.getElementById('bookingModal').classList.add('active');
  showToast(`Booking ${booking.id} confirmed!`, 'success');
}

function generateQR(seed) {
  const grid = document.getElementById('qrGrid');
  if (!grid) return;
  grid.innerHTML = '';
  // Pseudo-random QR pattern from seed
  let h = 0;
  for (let c of seed) h = (h * 31 + c.charCodeAt(0)) & 0xFFFFFFFF;

  for (let i = 0; i < 64; i++) {
    const cell = document.createElement('div');
    cell.className = 'qr-cell';
    const bit = (h >> (i % 32)) & 1;
    cell.style.background = bit ? '#000' : '#fff';
    // Corner squares
    if ((i < 8 && (i % 8 < 3 || i % 8 > 4)) ||
        (i > 55 && i < 64 && (i % 8 < 3))   ||
        (i >= 0 && i < 64 && i % 8 === 0 && i < 24)) {
      cell.style.background = '#000';
    }
    grid.appendChild(cell);
    h = (h * 1103515245 + 12345) & 0xFFFFFFFF;
  }
}

function closeModal() {
  document.getElementById('bookingModal').classList.remove('active');
  document.getElementById('bookingForm').reset();
  document.getElementById('calcDuration').textContent = '0 hours';
  document.getElementById('calcTotal').textContent = '$1.00';
  STATE.countersAnimated = new Set(); // Allow re-animation
}

function addToRecentBookings(booking) {
  const tbody = document.getElementById('recentBookingsTable');
  if (!tbody) return;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${booking.id}</td>
    <td>${booking.vehicle}</td>
    <td><strong>${booking.slot}</strong></td>
    <td>Zone ${booking.slot?.[0] || '?'}</td>
    <td>${new Date(booking.start).toLocaleString()}</td>
    <td>Auto</td>
    <td><span class="badge badge-info">Active</span></td>
  `;
  tbody.insertBefore(tr, tbody.firstChild);
}

/* ===== CONTACT FORM ===== */
function handleContact(e) {
  e.preventDefault();
  const name    = document.getElementById('contactName').value.trim();
  const email   = document.getElementById('contactEmail').value.trim();
  const subject = document.getElementById('contactSubject').value;
  const message = document.getElementById('contactMessage').value.trim();

  // Email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById('contactEmailError').textContent = 'Please enter a valid email address';
    return;
  }
  document.getElementById('contactEmailError').textContent = '';

  showToast(`Thank you, ${name}! We received your message and will reply within 24 hours.`, 'success');
  e.target.reset();
}

/* ===== NEWSLETTER ===== */
function handleNewsletter(e) {
  e.preventDefault();
  const email = document.getElementById('newsletterEmail').value;
  showToast(`Successfully subscribed with ${email}!`, 'success');
  e.target.reset();
}

/* ===== LOGIN / REGISTER ===== */
function switchTab(tab) {
  const loginForm    = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginTab     = document.getElementById('loginTab');
  const registerTab  = document.getElementById('registerTab');

  if (tab === 'login') {
    loginForm.style.display    = 'block';
    registerForm.style.display = 'none';
    loginTab.classList.add('active');
    registerTab.classList.remove('active');
  } else {
    loginForm.style.display    = 'none';
    registerForm.style.display = 'block';
    loginTab.classList.remove('active');
    registerTab.classList.add('active');
  }
}

function handleLogin(e) {
  e.preventDefault();
  const email    = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  showToast(`Welcome back! Logged in as ${email}`, 'success');
  closeLoginModal();
}

function handleRegister(e) {
  e.preventDefault();
  const first = document.getElementById('regFirst').value;
  const last  = document.getElementById('regLast').value;
  showToast(`Account created for ${first} ${last}! Welcome to ParkSmart!`, 'success');
  closeLoginModal();
}

function closeLoginModal() {
  document.getElementById('loginModal').classList.remove('active');
}

function togglePw(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPass = input.type === 'password';
  input.type   = isPass ? 'text' : 'password';
  btn.innerHTML = isPass ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
}

/* ===== TOAST NOTIFICATIONS ===== */
function showToast(message, type = 'default', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const icons = {
    success: 'fa-check-circle',
    warning: 'fa-exclamation-triangle',
    danger:  'fa-times-circle',
    info:    'fa-info-circle',
    default: 'fa-bell',
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fas ${icons[type] || icons.default}"></i>
    <div class="toast-body">
      <strong>${capitalize(type)}</strong>
      <span>${message}</span>
    </div>
    <button class="toast-close" onclick="dismissToast(this.closest('.toast'))">
      <i class="fas fa-times"></i>
    </button>
  `;
  container.appendChild(toast);

  setTimeout(() => dismissToast(toast), duration);
}

function dismissToast(toast) {
  if (!toast || toast.classList.contains('removing')) return;
  toast.classList.add('removing');
  setTimeout(() => toast.remove(), 300);
}

/* ===== PARKING SIMULATION ===== */
function initParkingSimulation() {
  // Randomly flicker slot statuses every 5s to simulate live data
  setInterval(() => {
    if (STATE.currentPage !== 'slots' && STATE.currentPage !== 'dashboard') return;

    const changeable = STATE.slots.filter(s => s.status !== 'maintenance');
    if (!changeable.length) return;

    const slot   = changeable[Math.floor(Math.random() * changeable.length)];
    const from   = slot.status;
    const next   = ['available','occupied','reserved'].filter(s => s !== from);
    slot.status  = next[Math.floor(Math.random() * next.length)];

    if (STATE.currentPage === 'slots') renderSlots();
    updateLiveCounters();
  }, 6000);
}

function updateLiveCounters() {
  const avail = STATE.slots.filter(s => s.status === 'available').length;
  const occ   = STATE.slots.filter(s => s.status === 'occupied').length;
  const res   = STATE.slots.filter(s => s.status === 'reserved').length;
  const maint = STATE.slots.filter(s => s.status === 'maintenance').length;

  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('availCount', avail);
  setEl('occupiedCount', occ);
  setEl('reservedCount', res);
  setEl('maintenanceCount', maint);
  setEl('dashAvail', avail);
  setEl('dashOccupied', occ);
  setEl('dashReserved', res);
}

/* ===== UTILITY ===== */
function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

/* ===== KEYBOARD SHORTCUTS ===== */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeSidebarPanel();
    closeModal();
    closeLoginModal();
    closeSlotPanel();
  }
});

/* ===== PREVENT HREF SCROLL ===== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  if (a.onclick) return; // Already has handler
  a.addEventListener('click', e => e.preventDefault());
});
