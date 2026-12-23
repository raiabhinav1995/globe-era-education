// Builds the site from src/ into plain HTML. No dependencies: run `node build.mjs`.
import { readFileSync as read, writeFileSync as write, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const at = p => new URL(p, import.meta.url), text = p => read(at(p), 'utf8');
const cfg = JSON.parse(text('site.config.json')), layout = text('src/layout.html');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const icon = n => text(`src/icons/${n}.svg`).replace(/<!--.*?-->\s*/s, '').replace('<svg', '<svg aria-hidden="true"').replace(/\s*\n\s*/g, ' ').trim();
const version = createHash('sha256').update(text('css/site.css') + text('js/site.js')).digest('hex').slice(0, 8);

const NAV = [['index', 'Home'], ['about', 'About Us'], ['programmes', 'Online Programmes'], ['how-it-works', 'How It Works'], ['contact', 'Contact Us']];
const SUBJECTS = ['Business Administration', 'Management', 'Finance and Accounting', 'Marketing', 'Human Resource Management', 'Information Technology', 'Computer Science', 'Education', 'Healthcare Management', 'Leadership and Strategy', 'Project Management'];
const nav = cur => NAV.map(([f, t]) => `<a href="${f === 'index' ? './' : f + '.html'}"${f === cur ? ' aria-current="page"' : ''}>${t}</a>`).join('');

// Contact details appear only when they are filled in site.config.json
const digits = s => s.replace(/\D/g, '');
const wa = cfg.whatsapp && `https://wa.me/${digits(cfg.whatsapp)}?text=${encodeURIComponent('Hello, I would like to ask about online degree programmes.')}`;
const reach = [
  ['mail', 'Email', `mailto:${cfg.email}`, cfg.email],
  cfg.phone && ['phone', 'Phone', `tel:+${digits(cfg.phone)}`, cfg.phone],
  wa && ['message-circle', 'WhatsApp', wa, cfg.whatsapp]
].filter(Boolean);

// Programme cards: add entries to "programmes" in site.config.json. See README for the fields.
const FIELDS = [['institution', 'Awarding institution'], ['mode', 'Study mode'], ['duration', 'Duration'], ['eligibility', 'Eligibility'], ['fees', 'Tuition fees']];
const programmes = cfg.programmes.length ? `<section class="sec wrap" id="available"><div class="intro"><h2>Available Programmes</h2></div><ul class="offers">${cfg.programmes.map(p => {
  for (const k of ['name', 'level', 'institution', 'mode', 'duration', 'eligibility']) if (!p[k]) throw Error(`Programme "${p.name || '?'}" is missing "${k}"`);
  if (!['Fully online', 'Blended'].includes(p.mode)) throw Error(`"${p.name}": mode must be "Fully online" or "Blended"`);
  return `<li><p class="note">${esc(p.level)}</p><h3>${esc(p.name)}</h3><dl>${FIELDS.filter(([k]) => p[k]).map(([k, l]) => `<div><dt>${l}</dt><dd>${esc(p[k])}</dd></div>`).join('')}</dl><a class="btn line" href="contact.html?about=${encodeURIComponent(p.name)}">Enquire</a></li>`;
}).join('')}</ul></section>` : '';

// The enquiry form opens WhatsApp (when a number is set) or email with the details filled in
const sendButtons = wa ? '<button class="btn" type="submit" value="whatsapp">Send on WhatsApp</button><button class="btn line" type="submit" value="email">Send by Email</button>'
  : '<button class="btn" type="submit" value="email">Send by Email</button>';

const vars = {
  ...cfg, sendButtons, sendNote: wa ? 'WhatsApp or your email app' : 'your email app', waDigits: digits(cfg.whatsapp), programmes, version, year: new Date().getFullYear(),
  subjects: SUBJECTS.map(s => `<li><a href="contact.html?subject=${encodeURIComponent(s)}">${s}${icon('chevron-right')}</a></li>`).join(''),
  subjectOptions: SUBJECTS.map(s => `<option>${s}</option>`).join(''),
  reach: reach.map(([i, l, h, t]) => `<li>${icon(i)}<div><span>${l}</span><a href="${h}">${t}</a></div></li>`).join(''),
  footcontact: reach.map(([, l, h, t]) => `<a href="${h}">${l === 'Email' ? t : `${l}: ${t}`}</a>`).join('') + '<a href="contact.html">Send an enquiry</a>',
  float: wa ? `\n<a class="wa" href="${wa}">${icon('message-circle')}<span class="sr">Chat on WhatsApp</span></a>` : '',
  closing: `<section class="closing"><div class="wrap"><div><h2>Find the Right Online Degree for You</h2><p>Tell us about your background and goals, and we'll help you explore your options.</p></div><a class="btn gold" href="contact.html">Enquire Now</a></div></section>`,
  org: { '@type': 'Organization', '@id': cfg.url + '#organisation', name: 'Globe Era Education', url: cfg.url, logo: cfg.url + 'img/logo-full.webp', email: cfg.email, ...(cfg.phone && { telephone: cfg.phone }), description: "Education consultancy guiding students and working professionals towards online Bachelor's, Master's and Doctoral programmes." }
};
const fill = (s, v) => s.replace(/\{\{icon:([\w-]+)\}\}/g, (_, n) => icon(n)).replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in v)) throw Error('Unknown ' + m); return v[k]; });

const urls = [];
for (const file of readdirSync(at('src/pages'))) {
  const name = file.replace('.html', ''), src = text(`src/pages/${file}`), head = src.match(/^<!--\ntitle: (.*)\ndescription: (.*)\n(?:crumb: (.*)\n)?-->\n/);
  const canonical = cfg.url + (name === 'index' ? '' : file), lost = name === '404';
  if (!lost) urls.push(canonical);
  // Pages with a "crumb" line sit under Online Programmes
  const crumb = head[3], graph = [vars.org, { '@type': 'WebSite', '@id': cfg.url + '#website', url: cfg.url, name: 'Globe Era Education', publisher: { '@id': cfg.url + '#organisation' } }];
  if (!lost) graph.push({ '@type': 'WebPage', url: canonical, name: head[1], description: head[2], inLanguage: 'en', isPartOf: { '@id': cfg.url + '#website' } });
  if (crumb) graph.push({ '@type': 'BreadcrumbList', itemListElement: [['Home', cfg.url], ['Online Programmes', cfg.url + 'programmes.html'], [crumb, canonical]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  const v = { ...vars, crumbs: crumb ? `<nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a> / <a href="programmes.html">Online Programmes</a> / <span aria-current="page">${crumb}</span></nav>` : '',
    jsonld: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }), title: esc(head[1]), description: esc(head[2]), canonical, nav: nav(crumb ? 'programmes' : name), footnav: nav(name),
    base: lost ? `\n<base href="${cfg.url}">` : '', robots: lost ? '\n<meta name="robots" content="noindex">' : '' };
  v.content = fill(src.slice(head[0].length).trim(), v);
  write(at(file), fill(layout, v));
}
write(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write(at('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${cfg.url}sitemap.xml\n`);
console.log(`Built ${urls.length + 1} pages`);
