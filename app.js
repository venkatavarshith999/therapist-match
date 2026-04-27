/* ─── TherapistMatch Frontend JS ─── */

// ─── NAVBAR SCROLL ───
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ─── HAMBURGER MENU ───
const hamburger = document.getElementById('hamburger');
const navMobile = document.getElementById('navMobile');
hamburger.addEventListener('click', () => {
  navMobile.classList.toggle('open');
});
navMobile.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => navMobile.classList.remove('open'));
});

// ─── PAGE ROUTING (SPA) ───
const pageSections = document.querySelectorAll('.page-section');
const navLinks = document.querySelectorAll('.nav-link, .nav-mobile a');

function showPage() {
  let hash = window.location.hash || '#home';
  
  // Hide all page sections
  pageSections.forEach(sec => sec.style.display = 'none');
  
  // Custom logic to assemble specific pages
  if (hash === '#home') {
    const homeEl = document.getElementById('home');
    if(homeEl) homeEl.style.display = 'flex';
    const stats = document.getElementById('stats');
    if(stats) stats.style.display = 'flex';
    const testimonials = document.getElementById('testimonials');
    if(testimonials) testimonials.style.display = 'block';
  } else {
    // Show single requested section
    const target = document.querySelector(hash);
    if (target) {
      if(hash === '#booking') {
        target.style.display = 'block';
      } else {
        target.style.display = 'block';
      }
    } else {
      // Fallback to home
      const homeEl = document.getElementById('home');
      if(homeEl) homeEl.style.display = 'flex';
    }
  }

  // Update active navigation styling
  navLinks.forEach(l => l.classList.remove('active'));
  const activeLinks = document.querySelectorAll(`a[href="${hash}"]`);
  activeLinks.forEach(a => a.classList.add('active'));
  
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', showPage);
window.addEventListener('load', showPage);

// ─── PROFILE FILTER ───
const chips = document.querySelectorAll('.filter-chip');
const cards = document.querySelectorAll('.profile-card');

chips.forEach(chip => {
  chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const filter = chip.dataset.filter;
    cards.forEach(card => {
      const tags = card.dataset.tags || '';
      if (filter === 'all' || tags.includes(filter)) {
        card.classList.remove('hidden');
        card.style.animation = 'fadeUp 0.4s ease both';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// ─── SESSION TYPE ───
const typeButtons = document.querySelectorAll('.type-btn');
typeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    typeButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ─── TIME SLOTS ───
const slots = document.querySelectorAll('.slot');
slots.forEach(slot => {
  slot.addEventListener('click', () => {
    slots.forEach(s => s.classList.remove('active'));
    slot.classList.add('active');
  });
});

// ─── CALENDAR ───
const calDays = document.getElementById('calDays');
const calMonthYear = document.getElementById('calMonthYear');
const prevBtn = document.getElementById('prevMonth');
const nextBtn = document.getElementById('nextMonth');

const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

let currentDate = new Date();
let selectedDay = null;

// Simulate available slots on some days
const availableDays = [3,7,9,12,14,16,19,21,23,24,26,28];

function renderCalendar(date) {
  calDays.innerHTML = '';
  calMonthYear.textContent = `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;

  const year = date.getFullYear();
  const month = date.getMonth();
  const today = new Date();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Empty cells
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    calDays.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day';
    cell.textContent = d;

    const cellDate = new Date(year, month, d);
    const isPast = cellDate < new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const isToday = cellDate.toDateString() === today.toDateString();
    const hasSlot = availableDays.includes(d) && !isPast;

    if (isPast) { cell.classList.add('past'); }
    else if (isToday) { cell.classList.add('today'); }

    if (hasSlot) {
      cell.classList.add('has-slot');
      cell.addEventListener('click', () => {
        calDays.querySelectorAll('.cal-day.selected').forEach(c => c.classList.remove('selected'));
        cell.classList.add('selected');
        selectedDay = d;
      });
    } else if (!isPast) {
      cell.style.opacity = '0.5';
    }

    calDays.appendChild(cell);
  }
}

prevBtn.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar(currentDate);
});
nextBtn.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar(currentDate);
});
renderCalendar(currentDate);

// ─── BOOKING MODAL ───
const modalOverlay = document.getElementById('modalOverlay');
const modalClose = document.getElementById('modalClose');
const modalMsg = document.getElementById('modalMsg');
const confirmBooking = document.getElementById('confirmBooking');
const selectedTherapist = document.getElementById('selectedTherapist');

function openBooking(name) {
  selectedTherapist.textContent = name;
  window.location.hash = '#booking';
}

function closeModal() {
  modalOverlay.classList.remove('open');
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

confirmBooking.addEventListener('click', () => {
  const therapist = selectedTherapist.textContent;
  const slot = document.querySelector('.slot.active')?.textContent || '10:00 AM';
  const day = selectedDay || new Date().getDate();
  const month = MONTHS[currentDate.getMonth()];

  modalMsg.innerHTML = `Your session with <strong>${therapist}</strong> is confirmed for <strong>${month} ${day}</strong> at <strong>${slot}</strong>. A confirmation will be sent to your email.`;
  modalOverlay.classList.add('open');

  // Simulate API call to backend
  bookSession(therapist, slot, day, month);
});

// ─── BACKEND API CALL ───
async function bookSession(therapist, slot, day, month) {
  try {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ therapist, slot, day, month })
    });
    const data = await response.json();
    console.log('Booking saved:', data);
  } catch (err) {
    console.log('Backend not connected yet – booking logged locally.');
  }
}

// ─── SCROLL REVEAL (Intersection Observer) ───
const revealEls = document.querySelectorAll('.service-card, .profile-card, .testi-card, .value-card, .tl-item');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.animationDelay = `${i * 0.06}s`;
      entry.target.style.animation = 'fadeUp 0.5s ease both';
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealEls.forEach(el => revealObserver.observe(el));

// ─── STATS COUNTER ANIMATION ───
const statEls = document.querySelectorAll('.stat-item span');
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const text = el.textContent;
      const num = parseFloat(text.replace(/[^0-9.]/g, ''));
      const suffix = text.replace(/[0-9.]/g, '');
      if (!isNaN(num)) {
        let start = 0;
        const duration = 1200;
        const step = 16;
        const increment = num / (duration / step);
        const timer = setInterval(() => {
          start = Math.min(start + increment, num);
          el.textContent = `${Math.floor(start)}${suffix}`;
          if (start >= num) {
            el.textContent = text;
            clearInterval(timer);
          }
        }, step);
      }
      statObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

statEls.forEach(el => statObserver.observe(el));

// ─── DYNAMIC COMPARE CHECKBOXES ───
cards.forEach(card => {
  const checkboxWrap = document.createElement('div');
  checkboxWrap.style.position = 'absolute';
  checkboxWrap.style.top = '12px';
  checkboxWrap.style.left = '12px';
  checkboxWrap.style.zIndex = '10';
  checkboxWrap.innerHTML = '<input type="checkbox" class="compare-cb" style="transform: scale(1.3); cursor: pointer;" title="Select for comparison" />';
  card.style.position = 'relative';
  card.appendChild(checkboxWrap);
});

// ─── COMPARE LOGIC ───
const compareActions = document.getElementById('compareActions');
const btnCompareSelected = document.getElementById('btnCompareSelected');
const compareCount = document.getElementById('compareCount');
const compareModalOverlay = document.getElementById('compareModalOverlay');
const compareClose = document.getElementById('compareClose');
const compareGrid = document.getElementById('compareGrid');
let selectedForCompare = [];

document.body.addEventListener('change', (e) => {
  if (e.target.classList.contains('compare-cb')) {
    const card = e.target.closest('.profile-card');
    if (e.target.checked) {
      if(selectedForCompare.length >= 3) {
        e.target.checked = false;
        alert("You can compare up to 3 therapists at once.");
        return;
      }
      selectedForCompare.push(card);
    } else {
      selectedForCompare = selectedForCompare.filter(c => c !== card);
    }
    compareCount.textContent = selectedForCompare.length;
    if (selectedForCompare.length > 0) {
      compareActions.style.opacity = '1';
      compareActions.style.pointerEvents = 'auto';
    } else {
      compareActions.style.opacity = '0';
      compareActions.style.pointerEvents = 'none';
      selectedForCompare.forEach(c => c.querySelector('.compare-cb').checked = false);
    }
  }
});

btnCompareSelected.addEventListener('click', () => {
  compareGrid.innerHTML = '';
  selectedForCompare.forEach(card => {
    const clone = card.cloneNode(true);
    const cb = clone.querySelector('div[style*="absolute"]');
    if (cb) cb.remove();
    clone.style.minWidth = '260px';
    clone.style.position = 'relative';
    clone.style.display = 'block';
    clone.style.margin = '0';
    compareGrid.appendChild(clone);
  });
  compareModalOverlay.classList.add('open');
});

compareClose.addEventListener('click', () => compareModalOverlay.classList.remove('open'));

// ─── QUIZ LOGIC ───
const quizModalOverlay = document.getElementById('quizModalOverlay');
const quizClose = document.getElementById('quizClose');
const btnSubmitQuiz = document.getElementById('btnSubmitQuiz');

const startQuizLinks = document.querySelectorAll('.s1 .s-link, .hero-actions .btn-primary');
startQuizLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    quizModalOverlay.classList.add('open');
  });
});

quizClose.addEventListener('click', () => quizModalOverlay.classList.remove('open'));

btnSubmitQuiz.addEventListener('click', async () => {
  const concern = document.getElementById('qConcern').value;
  const mode = document.getElementById('qMode').value;
  const budget = document.getElementById('qBudget').value;

  btnSubmitQuiz.textContent = 'Finding matches...';
  try {
    const res = await fetch('/api/quiz/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ concern, mode, budget })
    });
    const data = await res.json();
    
    if (data.success && data.matchCount > 0) {
      const matchIds = data.data.map(t => t.name);
      cards.forEach(card => {
        const name = card.querySelector('.p-name').textContent;
        if (matchIds.includes(name)) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeUp 0.4s ease both';
        } else {
          card.classList.add('hidden');
        }
      });
      // Add a small visual pill to top matched card
      if(matchIds.length > 0) {
          const firstMatchedCard = Array.from(cards).find(c => c.querySelector('.p-name').textContent === matchIds[0]);
          if(firstMatchedCard && !firstMatchedCard.querySelector('.quiz-match-badge')) {
              const b = document.createElement('div');
              b.className = 'quiz-match-badge p-badge';
              b.style.position = 'absolute';
              b.style.top = '-12px';
              b.style.right = '12px';
              b.style.background = 'var(--accent2)';
              b.style.color = '#fff';
              b.textContent = '🎯 Top Match';
              firstMatchedCard.appendChild(b);
          }
      }

      window.location.hash = '#profiles';
    } else {
       cards.forEach(c => {
         c.classList.remove('hidden');
         c.style.animation = 'fadeUp 0.4s ease both';
       });
       alert('No exact match found, showing all verified therapists.');
       window.location.hash = '#profiles';
    }
  } catch(e) {
     console.error('Quiz match error', e);
  }
  
  btnSubmitQuiz.textContent = 'Find My Match →';
  quizModalOverlay.classList.remove('open');
});

