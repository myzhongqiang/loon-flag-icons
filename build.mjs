import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const root = path.dirname(new URL(import.meta.url).pathname);
const srcDir = path.join(root, 'node_modules/flag-icons/flags/1x1');
const outDir = path.join(root, 'flags');
fs.mkdirSync(outDir, { recursive: true });
const countries = JSON.parse(fs.readFileSync(path.join(root,'node_modules/flag-icons/country.json'),'utf8'));
const zh = JSON.parse(fs.readFileSync(path.join(root,'node_modules/cldr-localenames-full/main/zh/territories.json'),'utf8'))
  .main.zh.localeDisplayNames.territories;
const zhOverride = {
  cn:'中国', hk:'香港', mo:'澳门', tw:'台湾', gb:'英国', us:'美国', kr:'韩国', kp:'朝鲜',
  asean:'东盟', arab:'阿拉伯国家联盟', cefta:'中欧自由贸易协定', eac:'东非共同体',
  eu:'欧盟', un:'联合国', xx:'未知', 'gb-eng':'英格兰', 'gb-sct':'苏格兰', 'gb-wls':'威尔士',
  'gb-nir':'北爱尔兰', 'es-ct':'加泰罗尼亚', 'es-pv':'巴斯克', 'es-ga':'加利西亚',
  'sh-ac':'阿森松岛', 'sh-hl':'圣赫勒拿', 'sh-ta':'特里斯坦-达库尼亚', ic:'加那利群岛',
  cp:'克利珀顿岛', dg:'迪戈加西亚', pc:'太平洋共同体', xk:'科索沃', va:'梵蒂冈',
  ru:'俄罗斯', vn:'越南', la:'老挝', mm:'缅甸', bn:'文莱', ps:'巴勒斯坦', sy:'叙利亚',
  ir:'伊朗', bo:'玻利维亚', ve:'委内瑞拉', md:'摩尔多瓦', tz:'坦桑尼亚', fm:'密克罗尼西亚',
};
const DARK = '#16213a';
// A white shape stays white if it is a simple axis-aligned rectangle (field/stripe);
// complex white shapes are emblems (flower, lotus, crescent, stars...) -> dark navy, like the reference.
function isSimpleRect(d) {
  const s = d.trim();
  if (s.length > 90) return false;
  // only M/m H/h V/v L/l Z/z and numbers, few commands
  if (/[CcSsQqTtAa]/.test(s)) return false;
  const cmds = s.match(/[MmHhVvLlZz]/g) || [];
  return cmds.length <= 8;
}
// Only these flags get the reference style (white emblem -> dark navy on a
// saturated field, e.g. HK flower, MO lotus, SG/TR crescent, AU stars).
// Every other flag keeps its original colours: structural white (crosses,
// discs, serrated bands, Union Jack cantons, coats of arms) must stay white.
const darkEmblem = new Set(['au','az','bt','fm','gb','hk','hm','jo','kh','km','mo','nz','pk','sa','sg','so','tg','tm','tr','tw','un']);
const darkGroup = new Set(['tw','pk','kh','bt']); // <g fill="#fff"> emblems -> dark
const darkCircle = new Set(['tw','az']); // white disc/crescent -> dark
function recolorWhiteEmblems(svg, code) {
  if (!darkEmblem.has(code)) return svg;
  if (darkGroup.has(code)) svg = svg.replace(/<g fill="#(?:fff|FFF)"/g, `<g fill="${DARK}"`);
  if (darkCircle.has(code)) svg = svg.replace(/(<circle[^>]*fill=")#(?:fff|FFF)(")/g, `$1${DARK}$2`);
  return svg.replace(/<path\b[^>]*>/g, (tag) => {
    if (!/fill="#(?:fff|FFF|ffffff|FFFFFF)"/.test(tag)) return tag;
    const d = (tag.match(/\bd="([^"]*)"/) || [])[1] || '';
    if (isSimpleRect(d)) return tag;
    return tag.replace(/fill="#(?:fff|FFF|ffffff|FFFFFF)"/, `fill="${DARK}"`);
  });
}
function starPath(cx, cy, r, fill) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.382 : r;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return `<path fill="${fill}" d="M${pts.join('L')}z"/>`;
}
// resvg does not render SVG markers, so the US/UM canton stars (drawn with
// marker-mid upstream) are expanded into explicit star paths.
function expandUsStars(svg) {
  svg = svg.replace(/<marker[\s\S]*?<\/marker>/, '');
  svg = svg.replace(/<path[^>]*marker-mid[^>]*>/, '');
  const rowsY = [11, 39, 66, 94, 121, 149, 177, 205, 232];
  let stars = '';
  rowsY.forEach((y, row) => {
    const xs = row % 2 ? [51, 116, 181, 246, 311] : [18, 83, 148, 213, 278, 344];
    for (const x of xs) stars += starPath(x + 15, y + 14.3, 15, '#fff');
  });
  return svg + stars;
}
// resvg drops Tajikistan's seven stars (huge coordinates scaled by 0.00005
// inside <use>), so they are redrawn explicitly above the crown.
function addTjStars(svg) {
  const offsets = [[0,-140],[-70,-121.2],[-121.2,-70],[-140,0],[70,-121.2],[121.2,-70],[140,0]];
  let stars = '';
  for (const [dx, dy] of offsets) {
    const cx = -256 + 0.73143 * (700 + dx);
    const cy = 0.73143 * (380 + dy);
    stars += starPath(cx, cy, 18.8, '#f8c300');
  }
  return svg + stars;
}
function styledSvg(code) {
  let svg = fs.readFileSync(path.join(srcDir, code + '.svg'), 'utf8');
  const rootFill = (svg.match(/<svg[^>]*\bfill="([^"]*)"/) || [])[1];
  let inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  if (rootFill) inner = `<g fill="${rootFill}">${inner}</g>`; // e.g. MN soyombo gold
  inner = recolorWhiteEmblems(inner, code);
  if (code === 'us' || code === 'um') inner = expandUsStars(inner);
  if (code === 'tj') inner = addTjStars(inner);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512">
<defs>
<clipPath id="zz-clip"><rect width="512" height="512" rx="115"/></clipPath>
<linearGradient id="zz-grad" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#ffffff" stop-opacity="0.30"/>
<stop offset="0.45" stop-color="#ffffff" stop-opacity="0"/>
<stop offset="1" stop-color="#000814" stop-opacity="0.20"/>
</linearGradient>
</defs>
<g clip-path="url(#zz-clip)">
${inner}
<rect width="512" height="512" fill="url(#zz-grad)"/>
<rect x="4" y="4" width="504" height="504" rx="112" fill="none" stroke="#0a1023" stroke-opacity="0.22" stroke-width="8"/>
</g>
</svg>`;
}
const common = ['cn','hk','mo','tw','jp','kr','sg','us','gb','de','fr','ca','au','ru','nl','ch','se','no','fi','dk','ie','it','es','pt','pl','tr','ae','in','id','my','th','vn','ph','nz','br','mx','ar','za','eg','ng','ke','il','sa','qa','kw','pk','bd','lk','np','kh','la','mm','bn','mn','kz','ua','cz','at','be','gr','hu','ro','bg','hr','sk','si','lt','lv','ee','is','lu','mt','cy'];
const byCode = new Map(countries.map(c => [c.code, c]));
const ordered = [];
for (const code of common) if (byCode.has(code)) { ordered.push(byCode.get(code)); byCode.delete(code); }
ordered.push(...[...byCode.values()].sort((a,b)=>a.name.localeCompare(b.name)));

const icons = [];
let total = 0;
for (const c of ordered) {
  const file = c.code.toUpperCase() + '.png';
  const png = new Resvg(styledSvg(c.code), { fitTo: { mode: 'width', value: 256 } }).render().asPng();
  fs.writeFileSync(path.join(outDir, file), png);
  total += png.length;
  const zhName = zhOverride[c.code] || zh[c.code.toUpperCase()] || '';
  const name = [zhName, c.code.toUpperCase(), c.name].filter(Boolean).join(' ');
  icons.push({ name, url: `https://raw.githubusercontent.com/myzhongqiang/loon-flag-icons/main/flags/${file}` });
  if (c.code === 'gb') { // UK alias, Orz-3 uses UK
    fs.writeFileSync(path.join(outDir, 'UK.png'), png);
    icons.push({ name: '英国 UK United Kingdom', url: 'https://raw.githubusercontent.com/myzhongqiang/loon-flag-icons/main/flags/UK.png' });
  }
}
const set = { name: '国旗 Flags', description: 'Rounded-square country flag icons for Loon, 272 flags', icons };
fs.writeFileSync(path.join(root,'flags.json'), JSON.stringify(set, null, 2) + '\n');
console.log('icons', icons.length, 'png MB', (total/1048576).toFixed(2));
console.log(icons.slice(0,14).map(i=>i.name).join('\n'));
