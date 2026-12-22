const $ = s => document.querySelector(s);

/* Links shared from the first version of the site used #page addresses */
const moved = { '#about': 'about', '#destinations': 'programmes', '#courses': 'programmes', '#online': 'programmes', '#contact': 'contact' }[location.hash];
if (moved && document.querySelector('.hero')) location.replace(moved + '.html');

/* Mobile menu */
const menu = $('#menu'), nav = $('#nav');
const toggle = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); };
menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); menu.focus(); } });
nav.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });

/* Enquiry form */
const form = $('#enquiry');
if (form) {
  const box = $('#status'), button = form.querySelector('button'), fields = [...form.querySelectorAll('[data-msg]')];
  const asked = new URLSearchParams(location.search);
  for (const id of ['programme', 'subject']) if (asked.get(id)) { const o = [...form[id].options].find(o => o.value === asked.get(id)); if (o) o.selected = true; }
  if (asked.get('about')) $('#message').value = `I would like to know more about: ${asked.get('about').slice(0, 120)}`;

  const check = el => {
    const bad = !el.validity.valid || !el.value.trim();
    let p = $(`#${el.id}-e`);
    if (!p) { p = document.createElement('p'); p.id = el.id + '-e'; p.className = 'err'; el.parentNode.append(p); el.setAttribute('aria-describedby', [el.getAttribute('aria-describedby'), p.id].filter(Boolean).join(' ')); }
    p.textContent = bad ? el.dataset.msg : ''; el.setAttribute('aria-invalid', bad);
    return !bad;
  };
  fields.forEach(el => el.addEventListener('change', () => el.hasAttribute('aria-invalid') && check(el)));

  const say = (kind, title, text, link) => {
    box.className = 'wide ' + kind; box.replaceChildren();
    const h = document.createElement('strong'), p = document.createElement('p'); h.textContent = title; p.textContent = text; box.append(h, p);
    if (link) { const a = document.createElement('a'); a.href = link; a.textContent = 'Send this enquiry by email instead'; box.append(a); }
    box.hidden = false; box.focus();
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = fields.filter(el => !check(el));
    if (bad.length) return bad[0].focus();
    const data = Object.fromEntries(new FormData(form)), url = form.dataset.endpoint, email = url.split('/').pop();
    const body = Object.entries(data).filter(([k, v]) => k[0] !== '_' && v).map(([k, v]) => `${k}: ${v}`).join('\n');
    button.disabled = true; button.textContent = 'Submitting, please wait'; box.hidden = true;
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 60000);
    try {
      const r = await fetch(url, { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...data, _captcha: 'false' }) });
      const out = await r.json();
      if (!r.ok || String(out.success) !== 'true') throw Error(out.message || r.status);
      form.reset(); say('ok', 'Enquiry submitted', 'Thank you. We have received your details and will reply by email or phone.');
    } catch (err) {
      console.warn('Enquiry not delivered:', err.message);
      const slow = err.name === 'AbortError', setup = /activat/i.test(err.message);
      say('fail', slow ? 'We could not confirm that your enquiry was sent' : 'Your enquiry was not sent', `Your details are still in the form. Please use the link below${setup ? '. (Form setup is not complete.)' : ', or try again in a few minutes.'}`, `mailto:${email}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(body)}`);
    } finally { clearTimeout(timer); button.disabled = false; button.textContent = 'Submit Enquiry'; }
  });
}
