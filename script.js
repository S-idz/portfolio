const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const roleData = {
  ml: {
    blurb: "Building deep learning and ensemble models that hold up on real, noisy data — a hybrid CNN–BiLSTM fault classifier for a defence-grade powertrain, tuned and validated with leave-one-group-out cross-validation.",
    stat: 94.22, suffix: "%", label: "fault-classification accuracy, DRDO powertrain simulation",
    skills: "PyTorch · Scikit-learn · XGBoost · LightGBM · CatBoost · CNN & LSTM · Ensemble Methods"
  },
  ds: {
    blurb: "Taking a dataset from raw to modeled and validated — currency normalization and schema harmonization across two country markets, 35+ engineered features, and a train-validation gap held under 3%.",
    stat: 200, suffix: "K+", label: "property records modeled across 8 source datasets",
    skills: "Pandas · NumPy · Statistical Analysis · Feature Engineering · Scikit-learn · SQL"
  },
  analyst: {
    blurb: "Cleaning, structuring, and visualizing data so the pattern is obvious — statistical and frequency-domain feature extraction on sensor data, plus interactive dashboards with feature-importance charts.",
    stat: 500, suffix: "+", label: "cities encoded into market segments for analysis",
    skills: "SQL · Tableau · Matplotlib / Seaborn · Data Cleaning · Dashboards · Excel"
  },
  python: {
    blurb: "Shipping the backend that makes a model usable — authenticated REST APIs with rate limiting, and the orchestration layer behind a six-agent LLM pipeline running in production.",
    stat: 500, suffix: "ms", label: "sub-500ms API response latency in production",
    skills: "Python · Flask · REST APIs · Git · AWS · Multi-Agent Systems"
  }
};

const panel = document.getElementById('rolePanel');
const tabs = Array.from(document.querySelectorAll('.role-tab'));
const tablist = document.querySelector('.role-tabs');
const workWrap = document.querySelector('#work .wrap');
const projectEls = Array.from(document.querySelectorAll('.proj'));
let currentRole = 'ml';

function updateWorkRelevance(role){
  projectEls.forEach(p => {
    const roles = (p.dataset.roles || '').split(' ');
    p.classList.toggle('proj-match', roles.includes(role));
  });
  const sorted = [...projectEls].sort((a, b) => {
    const am = a.classList.contains('proj-match') ? 0 : 1;
    const bm = b.classList.contains('proj-match') ? 0 : 1;
    return am - bm;
  });
  sorted.forEach(p => workWrap.appendChild(p));
}

function animateCount(el, target, suffix){
  const dur = 850, start = performance.now(), isFloat = target % 1 !== 0;
  function tick(now){
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = target * eased;
    el.textContent = (isFloat ? val.toFixed(2) : Math.round(val)) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
function renderRole(key){
  currentRole = key;
  const d = roleData[key];
  panel.classList.remove('fade-swap'); void panel.offsetWidth; panel.classList.add('fade-swap');
  panel.querySelector('.blurb').textContent = d.blurb;
  panel.querySelector('.role-stat .lbl').textContent = d.label;
  panel.querySelector('.role-skills .items').textContent = d.skills;
  animateCount(panel.querySelector('.num'), d.stat, d.suffix);
  updateWorkRelevance(key);
}

function activateTab(tab, { focus = true } = {}){
  tabs.forEach(t => {
    const isActive = t === tab;
    t.classList.toggle('active', isActive);
    t.setAttribute('aria-selected', String(isActive));
    t.tabIndex = isActive ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', tab.id);
  renderRole(tab.dataset.role);
  if (focus) tab.focus();
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => activateTab(tab, { focus: false }));
});

tablist.addEventListener('keydown', (e) => {
  const currentIndex = tabs.indexOf(document.activeElement);
  if (currentIndex === -1) return;
  let newIndex = null;
  if (e.key === 'ArrowRight') newIndex = (currentIndex + 1) % tabs.length;
  else if (e.key === 'ArrowLeft') newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  else if (e.key === 'Home') newIndex = 0;
  else if (e.key === 'End') newIndex = tabs.length - 1;
  if (newIndex !== null) {
    e.preventDefault();
    activateTab(tabs[newIndex]);
  }
});

updateWorkRelevance('ml');

// Reset the ML stat to 0 only once JS is confirmed running, so a no-JS
// or slow-JS visitor sees the correct static value (94.22%) instead of
// a permanently misleading "0%". The scroll-triggered count-up below
// then animates from this reset baseline for the currently active role.
panel.querySelector('.num').textContent = '0' + roleData.ml.suffix;

let aboutAnimated = false;
const aboutIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting && !aboutAnimated) {
      aboutAnimated = true;
      const d = roleData[currentRole];
      animateCount(panel.querySelector('.num'), d.stat, d.suffix);
    }
  });
}, { threshold: 0.3 });
aboutIO.observe(document.getElementById('about'));
