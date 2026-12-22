{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const EMAIL = 'globeeraeducation@gmail.com';

/* ---------- Edit these to change the Courses page ---------- */
const LEVELS = ["Bachelor's", "Master's", 'PhD', 'DBA'];
const YEARS = [["Bachelor's", 3, 4], ["Master's", 1, 2], ['PhD', 3, 6], ['DBA', 3, 5]];
const B = "Bachelor's", M = "Master's", P = 'PhD', D = 'DBA';
// name, description, levels on campus, levels online
const SUBJECTS = [
  ['Business and management', 'Strategy, marketing, operations and people', [B, M, P, D], [M, P, D]],
  ['Finance and accounting', 'Corporate finance, audit and investment', [B, M, P, D], [M, P, D]],
  ['Leadership and entrepreneurship', 'Building, changing and running organisations', [M, D], [M, D]],
  ['Computing and AI', 'Software, machine learning and cyber security', [B, M, P], [M, P]],
  ['Data and analytics', 'Statistics, data engineering and decision-making', [B, M, P], [M, P]],
  ['Engineering', 'Mechanical, electrical, civil and energy', [B, M, P], []],
  ['Hospitality and tourism', 'Hotels, events and destination management', [B, M, P, D], [M, D]],
  ['Health and public health', 'Health management, policy and public health', [B, M, P], [M, P]],
  ['Education', 'Teaching, learning design and school leadership', [B, M, P], [M, P]],
  ['Social sciences', 'Psychology, international relations and sociology', [B, M, P], [P]]
];

/* ---------- Pages ---------- */
const TITLES = { home: 'Globe Era Education', about: 'About us', destinations: 'Study destinations', courses: 'Courses and programmes', contact: 'Contact us' };
const slug = l => 'courses-' + l.toLowerCase().replace("'", '');
function route(first) {
  const id = location.hash.slice(1) || 'home';
  if (id === 'main') return;
  const lv = LEVELS.find(l => slug(l) === id);
  const el = lv ? $('#finder') : document.getElementById(id) || $('#home');
  const view = el.closest('.view') || $('#home');
  $$('.view').forEach(v => v.hidden = v !== view);
  $$('.top nav a').forEach(a => a.getAttribute('href') === '#' + view.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = view.id === 'home' ? TITLES.home : TITLES[view.id] + ' | Globe Era Education';
  $('#closing').hidden = view.id === 'contact';
  $('#closing').style.display = view.id === 'contact' ? 'none' : '';
  menu(false);
  if (lv) { $(`#lv input[value="${lv}"]`).checked = true; list(); }
  if (el === view) scrollTo(0, 0); else el.scrollIntoView();
  if (!first) $('#main').focus({ preventScroll: true });
  if (view.id === 'home') globe.resize();
}
function menu(on) { $('#nav').classList.toggle('open', on); $('#menu').setAttribute('aria-expanded', on); }
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
// Links that carry a choice into the enquiry form; also lets a repeated click on the same link work
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  if (a.dataset.level) $('#level').value = a.dataset.level;
  if (a.dataset.dest) $('#dest').value = a.dataset.dest;
  if (a.dataset.subject && !$('#msg').value) $('#msg').value = `I'd like to know more about ${a.dataset.subject}.`;
  if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
});

/* ---------- Courses ---------- */
$('#years').innerHTML = YEARS.map(([n, a, b]) => `<div><strong style="font-weight:500">${n}</strong><div class="track"><i style="width:${b / 6 * 100}%"></i><b style="width:${a / 6 * 100}%"></b><span style="${b > 4 ? `right:${100 - b / 6 * 100}%;transform:translate(-14px,-50%);background:none` : `left:${b / 6 * 100}%`}">${a} to ${b} years</span></div></div>`).join('');
const radios = (n, opts) => opts.map((o, i) => `<label><input type="radio" name="${n}" id="${n}-${i}" value="${o}" ${i ? '' : 'checked'}><span>${o}</span></label>`).join('');
$('#lv').innerHTML = radios('lvl', ['All', ...LEVELS]);
$('#md').innerHTML = radios('mode', ['Either', 'On campus', 'Online']);
function list() {
  const l = $('#lv :checked').value, m = $('#md :checked').value, ok = a => l === 'All' ? a.length : a.includes(l);
  const rows = SUBJECTS.filter(s => m === 'On campus' ? ok(s[2]) : m === 'Online' ? ok(s[3]) : ok(s[2]) || ok(s[3]));
  $('#count').textContent = `${rows.length} subject area${rows.length === 1 ? '' : 's'}`;
  $('#subjects').innerHTML = rows.map(s => {
    const on = ok(s[3]), camp = ok(s[2]), lv = m === 'Online' ? s[3] : s[2];
    return `<li><h3>${s[0]}</h3><p>${s[1]}</p><small>${l === 'All' ? lv.join(', ') : [camp && 'On campus', on && 'Online'].filter(Boolean).join(' or ')}</small><a href="#contact" aria-label="Enquire about ${s[0]}" data-subject="${s[0].toLowerCase().replace(/\bai\b/, 'AI')}" data-level="${l === 'All' ? 'Not sure yet' : l}" data-dest="${m === 'Online' ? 'Online' : 'Not sure yet'}">Enquire</a></li>`;
  }).join('');
}
$('#finder').addEventListener('change', list); list();

/* ---------- Enquiry form ----------
   Prepares an email in the visitor's own mail app; nothing is stored or sent by the site.
   To receive enquiries directly, POST `body` to your form service here instead. */
$('#enq').addEventListener('submit', e => {
  e.preventDefault();
  const v = i => $('#' + i).value.trim();
  const errs = { name: v('name') ? '' : 'Enter your name.', email: /^\S+@\S+\.\S+$/.test(v('email')) ? '' : 'Enter an email address like name@example.com.', msg: v('msg') ? '' : 'Tell us what you would like to know.' };
  for (const k in errs) { $(`#${k}-e`).textContent = errs[k]; $('#' + k).setAttribute('aria-invalid', !!errs[k]); }
  const bad = Object.keys(errs).find(k => errs[k]);
  if (bad) { $('#ready').hidden = true; return $('#' + bad).focus(); }
  const subject = `Enquiry from ${v('name')}: ${v('level') === 'Not sure yet' ? 'study options' : v('level')}`;
  const body = [`Name: ${v('name')}`, `Email: ${v('email')}`, v('phone') && `Phone: ${v('phone')}`, `Level: ${v('level')}`, `Where: ${v('dest')}`, '', v('msg')].filter(x => x !== false && x !== undefined && !(x === '' && !v('msg'))).filter((x, i) => !(i === 2 && x === '')).join('\n');
  $('#draft').textContent = body;
  $('#openmail').href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $('#copy').textContent = 'Copy message';
  $('#ready').hidden = false; $('#ready').focus();
});
$('#copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('#draft').textContent); $('#copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('#draft')); $('#copy').textContent = 'Selected, now press copy'; }
};
$('#yr').textContent = new Date().getFullYear();

/* ---------- Globe ----------
   Day and night halves are the same map with colours swapped, split along Earth's 23.4° axis. */
const globe = (() => {
  const cv = $('#globe'), c = cv.getContext('2d'), T = 23.4, RAD = Math.PI / 180;
  const PL = [['Malta', 14.4, 35.9, 1.15], ['USA', -98, 39, 1], ['Europe', 10, 50, 1]];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const view = p => [-(p[1] - 16), -p[2] * .62];
  let rot = view(PL[0]), cur = 0, tour = !still, W = 0, H = 0, R = 0, cx = 0, cy = 0, ang = T, raf = 0, timer, seen = true;
  const pr = d3.geoOrthographic().clipAngle(90).precision(.4), grat = d3.geoGraticule().step([20, 20])();
  function resize() {
    const b = cv.getBoundingClientRect(); if (!b.width) return;
    const k = Math.min(devicePixelRatio || 1, 2), small = innerWidth <= 820;
    W = b.width; H = b.height; cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0);
    if (small) { R = Math.min(W * .42, 170); cx = W / 2; cy = H - R - 28; ang = 90 - T; }
    else { R = Math.min(H * .42, W * .21); cx = Math.min(W * .74, W - R - 24); cy = H / 2; ang = T; }
    draw();
  }
  function half() { // night side polygon
    const s = Math.sin(ang * RAD), k = Math.cos(ang * RAD), L = W + H;
    c.beginPath(); c.moveTo(cx + s * L, cy - k * L); c.lineTo(cx - s * L, cy + k * L); c.lineTo(cx - s * L + k * L, cy + k * L + s * L); c.lineTo(cx + s * L + k * L, cy - k * L + s * L); c.closePath();
  }
  function draw() {
    pr.scale(R).translate([cx, cy]).rotate([rot[0], rot[1], T]);
    const mk = o => { const p = new Path2D(); d3.geoPath(pr, p)(o); return p; };
    const land = mk(LAND), g = mk(grat), ball = new Path2D(); ball.arc(cx, cy, R, 0, 7);
    const paint = (bg, line, ink) => { c.fillStyle = bg; c.fill(ball); c.lineWidth = 1; c.strokeStyle = line; c.stroke(g); c.fillStyle = ink; c.fill(land); c.lineWidth = 1.5; c.strokeStyle = ink; c.stroke(ball); };
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); paint('#fff', '#d5dce8', '#0c2247');
    c.save(); half(); c.clip(); c.fillStyle = '#0c2247'; c.fillRect(0, 0, W, H); paint('#0c2247', '#2f4d80', '#fff'); c.restore();
    PL.forEach((p, i) => {
      if (d3.geoDistance([p[1], p[2]], [-rot[0], -rot[1]]) > 1.45 || (i !== cur && cur !== 1 && i !== 1)) return;
      const [x, y] = pr([p[1], p[2]]); 
      c.fillStyle = '#c9a55a'; c.strokeStyle = '#0c2247'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, i === cur ? 8 : 5, 0, 7); c.fill(); c.stroke();
      if (i !== cur) return;
      c.font = '600 17px "Red Hat Display",sans-serif'; const w = c.measureText(p[0]).width + 24;
      c.beginPath(); c.roundRect(x + 16, y - 17, w, 34, 5); c.fill(); c.stroke(); c.fillStyle = '#081733'; c.textBaseline = 'middle'; c.fillText(p[0], x + 28, y + 1);
    });
  }
  function go(i, fast) {
    cur = i; $$('.spin button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const a = [...rot], b = view(PL[i]), dx = ((b[0] - a[0] + 540) % 360 + 360) % 360 - 180, dy = b[1] - a[1], t0 = performance.now(), ms = fast ? 900 : 1800;
    cancelAnimationFrame(raf);
    if (still) { rot = b; return draw(); }
    raf = requestAnimationFrame(function f(t) { const u = Math.min(1, Math.max(0, (t - t0) / ms)), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; rot = [a[0] + dx * e, a[1] + dy * e]; draw(); if (u < 1) raf = requestAnimationFrame(f); });
  }
  const stop = () => { tour = false; clearInterval(timer); };
  $$('.spin button').forEach(b => b.onclick = () => { stop(); go(+b.dataset.p, true); });
  let drag = null;
  cv.onpointerdown = e => { if (Math.hypot(e.offsetX - cx, e.offsetY - cy) > R) return; stop(); cancelAnimationFrame(raf); drag = [e.clientX, e.clientY, ...rot]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drag) return; const k = 57 / R; rot = [drag[2] + (e.clientX - drag[0]) * k, Math.max(-70, Math.min(70, drag[3] - (e.clientY - drag[1]) * k))]; draw(); };
  cv.onpointerup = cv.onpointercancel = () => drag = null;
  const io = new IntersectionObserver(([e]) => seen = e.isIntersecting); io.observe(cv);
  const ro = new ResizeObserver(resize); ro.observe(cv);
  timer = setInterval(() => { if (tour && seen && !document.hidden) go((cur + 1) % 3); }, 6000);
  if (!tour) clearInterval(timer);
  document.fonts?.ready.then(() => W && draw());
  return { resize };
})();

addEventListener('hashchange', () => route()); route(true);
}
