// Turns site.config.json (the one file you edit) into public/assets/js/site.config.js
// Vercel runs this automatically on every deploy. You can also run it with: npm run build
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const src = path.join(root, 'site.config.json');
const out = path.join(root, 'public', 'assets', 'js', 'site.config.js');
let cfg;
try { cfg = JSON.parse(fs.readFileSync(src, 'utf8')); }
catch (e) { console.error('site.config.json is not valid JSON: ' + e.message); process.exit(1); }
const js = '/* Generated from site.config.json by scripts/build.js. Edit site.config.json, not this file. */\n' +
  'window.SITE_CONFIG = ' + JSON.stringify(cfg).replace(/<\/(script)/gi, '<\\/$1') + ';\n';
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, js);
console.log('site.config.js written (' + js.length + ' bytes)');

// One copy of index.html per page address, so /services, /consultation and the rest open directly
// even if the rewrite rule in vercel.json is missing. Each copy gets its own title and canonical link.
const pub = path.join(root, 'public');
const html = fs.readFileSync(path.join(pub, 'index.html'), 'utf8');
const titles = {};
html.replace(/data-view="([a-z-]+)" data-title="([^"]*)"/g, (m, v, t) => { titles[v] = t; return m; });
const routes = ['services', 'results', 'about', 'contact', 'consultation', 'start', 'book-consultation', 'privacy', 'terms', 'cookies']
  .concat((cfg.services || []).map((s) => 'services/' + s.id));
const base = 'https://insidersmedia.xyz';
let made = 0;
routes.forEach((r) => {
  const t = titles[r.split('/')[0]];
  let page = html.replace('href="' + base + '/"', 'href="' + base + '/' + r + '"').replace('content="' + base + '/"', 'content="' + base + '/' + r + '"');
  if (t) page = page.replace(/<title>[^<]*<\/title>/, '<title>' + t + '</title>');
  const dir = path.join(pub, r);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  made++;
});
console.log('page copies written: ' + made);
