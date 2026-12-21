// Downloads the nine heading fonts once, cut down to the characters index.html uses in headings and words.
// Run again after adding a new accent or character there:  node fonts.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync(new URL('index.html', import.meta.url), 'utf8');
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const used = [...html.matchAll(/<(h1|h2|b|em)\b[^>]*>(.*?)<\/\1>/gs)].map(m => m[2].replace(/<[^>]+>/g, '')).join('');
const text = [...new Set(ascii + '’' + used.normalize('NFC') + used)].filter(c => c >= ' ').join('');
const fams = ['Alegreya:wght@700', 'Bodoni+Moda:wght@600', 'Cormorant+Garamond:wght@700', 'Fraunces:wght@600', 'Ma+Shan+Zheng', 'Nanum+Brush+Script', 'Noto+Serif+KR:wght@700', 'Noto+Serif:wght@700', 'Shippori+Mincho:wght@700'];
const UA = { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36' } };
const get = async u => { const r = await fetch(u, UA); if (!r.ok) throw new Error(`${r.status} ${u.slice(0, 90)}`); return r; };
mkdirSync(new URL('fonts/', import.meta.url), { recursive: true });
const faces = await Promise.all(fams.map(async f => {
  const css = await (await get(`https://fonts.googleapis.com/css2?family=${f}&display=swap&text=${encodeURIComponent(text)}`)).text();
  const urls = [...css.matchAll(/url\((https:[^)]+)\) format\('woff2'\)/g)];
  if (urls.length !== 1) throw new Error(`${f}: expected one woff2, got ${urls.length}`);
  const name = f.split(':')[0], file = name.toLowerCase().replaceAll('+', '-') + '.woff2', data = Buffer.from(await (await get(urls[0][1])).arrayBuffer());
  writeFileSync(new URL('fonts/' + file, import.meta.url), data);
  console.log(file, Math.round(data.length / 1024) + ' KB');
  return `@font-face{font-family:"${name.replaceAll('+', ' ')}";font-weight:${f.split('@')[1] || 400};font-display:swap;src:url(${file}) format("woff2")}`;
}));
writeFileSync(new URL('fonts/fonts.css', import.meta.url), '/* Made by fonts.mjs. All nine fonts are under the SIL Open Font License (openfontlicense.org), from Google Fonts. */\n' + faces.join('\n') + '\n');
