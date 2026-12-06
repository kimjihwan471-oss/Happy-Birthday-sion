import { createIcons, icons } from 'https://cdn.jsdelivr.net/npm/lucide@0.469.0/+esm';

const $ = (s) => document.querySelector(s);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

// 카드 색 (작성 순서/문서 ID에 따라 자동 배정)
const CARD_COLORS = ['#FFFFFF', '#EEF3FA', '#F4ECDC', '#E3EEF9'];

createIcons({ icons });

// ---------- 공통 UI ----------
const nav = $('#nav');
const cta = nav.querySelector('.nav-cta');
function onScroll() {
  const solid = window.scrollY > window.innerHeight * 0.75;
  nav.classList.toggle('bg-white/90', solid);
  nav.classList.toggle('backdrop-blur', solid);
  nav.classList.toggle('border-b', solid);
  nav.classList.toggle('border-navy/5', solid);
  nav.classList.toggle('text-navy', solid);
  nav.classList.toggle('text-white', !solid);
  cta.className = 'nav-cta text-[13px] font-semibold tracking-wider px-5 py-2.5 rounded-full border transition-colors ' +
    (solid ? 'bg-navy text-white border-navy hover:bg-navy2' : 'border-white/50 hover:bg-white hover:text-navy');
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('opacity-0', 'translate-y-3');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('opacity-0', 'translate-y-3'), 2600);
}
const setStatus = (t) => { $('#status').textContent = t; };

// ---------- 입장 (이름 · 작성 날짜) ----------
let me = { name: '', day: ymd(new Date()) };
try {
  const s = JSON.parse(localStorage.getItem('rp-me') || 'null');
  if (s && s.name) me.name = String(s.name).slice(0, 20);
} catch (e) {}

const intro = $('#intro');
function openIntro() {
  $('#i-name').value = me.name;
  $('#i-day').value = me.day;
  $('#i-err').classList.add('hidden');
  intro.classList.remove('hidden');
  intro.classList.add('flex');
  setTimeout(() => $('#i-name').focus(), 50);
}
function closeIntro() {
  intro.classList.add('hidden');
  intro.classList.remove('flex');
}
function enter() {
  const n = $('#i-name').value.trim();
  if (!n) {
    const err = $('#i-err');
    err.textContent = '이름을 입력해 주세요.';
    err.classList.remove('hidden');
    $('#i-name').classList.add('invalid');
    $('#i-name').focus();
    return;
  }
  me = { name: n, day: ymd(new Date()) };
  try { localStorage.setItem('rp-me', JSON.stringify({ name: n })); } catch (e) {}
  $('#who').textContent = n + ' · ' + me.day.replace(/-/g, '.');
  $('#i-name').classList.remove('invalid');
  closeIntro();
}
$('#i-form').addEventListener('submit', (e) => { e.preventDefault(); enter(); });
$('#i-name').addEventListener('input', () => { $('#i-name').classList.remove('invalid'); $('#i-err').classList.add('hidden'); });
$('#edit').addEventListener('click', openIntro);
openIntro();

// ---------- 글자 수 / 검증 ----------
const msg = $('#msg');
msg.addEventListener('input', () => {
  $('#cnt-msg').textContent = msg.value.length;
  msg.classList.remove('invalid');
  $('#msgErr').classList.add('hidden');
});
function msgError(t) {
  const p = $('#msgErr');
  p.textContent = t;
  p.classList.remove('hidden');
  msg.classList.add('invalid');
}

// ---------- 롤링페이퍼 보드 ----------
function render(list) {
  const b = $('#board');
  b.textContent = '';
  list.forEach((n, i) => {
    const d = document.createElement('div');
    d.className = 'note';
    d.style.background = n.color || CARD_COLORS[0];
    d.style.animationDelay = Math.min(i * 60, 600) + 'ms';
    const p = document.createElement('p');
    p.textContent = n.text || '';
    const w = document.createElement('b');
    w.textContent = '— ' + (n.name || '익명') + (n.day ? ' · ' + String(n.day).replace(/-/g, '.') : '');
    d.append(p, w);
    b.appendChild(d);
  });
  $('#count').textContent = list.length;
  setStatus(list.length ? '' : '첫 번째 축하 메시지를 남겨보세요');
}

// ---------- Firebase (Firestore) ----------
function configReady(cfg) {
  return !!(window.firebase && cfg && cfg.projectId && cfg.apiKey &&
    !/내프로젝트|YOUR_|여기/.test(cfg.projectId) && !String(cfg.apiKey).includes('...'));
}

(function initFirebase() {
  const cfg = window.FIREBASE_CONFIG;
  const send = $('#send');
  if (!configReady(cfg)) {
    setStatus('config.js의 FIREBASE_CONFIG를 먼저 채워주세요.');
    send.disabled = true;
    return;
  }
  firebase.initializeApp(cfg);
  const col = firebase.firestore().collection('birthdayMessages');

  col.orderBy('createdAt', 'asc').onSnapshot((snap) => {
    render(snap.docs.map((d) => {
      const v = d.data();
      const t = v.createdAt && v.createdAt.toDate ? v.createdAt.toDate() : new Date();
      return { name: v.name, text: v.content, day: ymd(t), color: CARD_COLORS[hue(d.id) % CARD_COLORS.length] };
    }));
  }, (e) => setStatus('불러오지 못했어요 (' + (e.code || '오류') + ')'));

  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('#formError').classList.add('hidden');
    if (!me.name) { openIntro(); return; }
    const content = msg.value.trim();
    if (!content) { msgError('축하 메시지를 입력해 주세요.'); return; }
    send.disabled = true;
    send.innerHTML = '<i data-lucide="loader-circle" class="w-4 h-4 spin"></i><span>전송 중...</span>';
    createIcons({ icons });
    try {
      await col.add({ name: me.name, content, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
      msg.value = '';
      $('#cnt-msg').textContent = '0';
      toast('메시지가 전달되었어요 🎉');
    } catch (err) {
      const fe = $('#formError');
      fe.textContent = '저장하지 못했어요 (' + (err.code || '오류') + ')';
      fe.classList.remove('hidden');
    }
    send.disabled = false;
    send.innerHTML = '<span>SEND</span><i data-lucide="send" class="w-4 h-4"></i>';
    createIcons({ icons });
  });
})();
