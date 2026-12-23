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
  const box = $('#status'), fields = [...form.querySelectorAll('[data-msg]')];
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

  // The visitor sends the message from their own app, so the page never claims it was sent
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = fields.filter(el => !check(el));
    if (bad.length) return bad[0].focus();
    const text = [...form.elements].filter(el => el.name && el.value.trim()).map(el => `${el.name}: ${el.value.trim()}`).join('\n');
    const { email, whatsapp } = form.dataset, useWa = e.submitter?.value === 'whatsapp', enc = encodeURIComponent;
    const title = `Website enquiry from ${$('#name').value.trim()}`;
    const mail = `mailto:${email}?subject=${enc(title)}&body=${enc(text.replace(/\n/g, '\r\n'))}`;
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(email)}&su=${enc(title)}&body=${enc(text)}`;
    const wa = `https://wa.me/${whatsapp}?text=${enc(`New enquiry from the website\n\n${text}`)}`;

    const add = (tag, words, props) => Object.assign(document.createElement(tag), { textContent: words, ...props });
    const tab = { target: '_blank', rel: 'noopener' };
    const copy = add('button', 'Copy details', { type: 'button', onclick: async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; }
      catch { copy.textContent = 'Could not copy'; }
    } });
    box.className = 'wide';
    box.replaceChildren(
      add('strong', 'One more step: press send'),
      add('p', useWa ? 'WhatsApp should now be open with your details. Press send there to reach us.' : `Your email app should now be open with your details. Press send there. If nothing opened, use Gmail, or copy the details and email them to ${email}.`),
      add('a', useWa ? 'Open WhatsApp again' : 'Open in Gmail', { href: useWa ? wa : gmail, ...tab }), copy);
    box.hidden = false; box.focus();
    if (useWa) open(wa, '_blank', 'noopener'); else location.href = mail;
  });
}
