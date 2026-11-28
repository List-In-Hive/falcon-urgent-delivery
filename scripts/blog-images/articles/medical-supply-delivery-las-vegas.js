// Images for "Medical Supply Delivery in Las Vegas: A Guide for Offices".
// Run from the repo root: node scripts/blog-images/articles/medical-supply-delivery-las-vegas.js
const { C, text, measure, iconAt, speedLines, save } = require('../lib');

// Rounded plus sign centered on x, y, arm length s.
const plus = (x, y, s, fill) => {
  const t = s * 0.34;
  return `<rect x="${x - t / 2}" y="${y - s / 2}" width="${t}" height="${s}" rx="${t / 4}" fill="${fill}"/>` +
    `<rect x="${x - s / 2}" y="${y - t / 2}" width="${s}" height="${t}" rx="${t / 4}" fill="${fill}"/>`;
};

// Kraft box with tape and optional Falcon label.
const kraftBox = (x, y, w, h, label) => {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${C.kraft}"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${Math.round(h * 0.15)}" fill="${C.kraftDark}" opacity="0.6"/>`;
  s += `<rect x="${x + w / 2 - w * 0.07}" y="${y}" width="${w * 0.14}" height="${h}" fill="${C.kraftLight}" opacity="0.85"/>`;
  if (label) {
    s += `<rect x="${x + 36}" y="${y + h * 0.36}" width="210" height="120" rx="8" fill="#fff"/>`;
    s += iconAt(x + 48, y + h * 0.36 + 14, 60);
    s += `<rect x="${x + 122}" y="${y + h * 0.36 + 24}" width="100" height="13" rx="6.5" fill="${C.line}"/>`;
    s += `<rect x="${x + 122}" y="${y + h * 0.36 + 50}" width="72" height="13" rx="6.5" fill="${C.line}"/>`;
    s += `<rect x="${x + 56}" y="${y + h * 0.36 + 90}" width="170" height="13" rx="6.5" fill="${C.line}"/>`;
  }
  return s;
};

async function main() {
  // Cover: a hand truck carrying a white medical supply carton and a Falcon-labeled cardboard box
  {
    const W = 1600, H = 900;
    let b = `<rect width="${W}" height="${H}" fill="${C.navy}"/>`;
    b += `<path d="M0 700 L${W} 610 L${W} ${H} L0 ${H} Z" fill="${C.navy2}"/>`;
    b += speedLines(150, 360, 1.1);
    // hand truck frame (steel)
    const fx = 640, top = 150, base = 760;
    b += `<rect x="${fx}" y="${top}" width="30" height="${base - top}" rx="15" fill="${C.steel}"/>`;
    b += `<rect x="${fx - 40}" y="${top - 10}" width="110" height="30" rx="15" fill="${C.steel}"/>`;
    b += `<rect x="${fx}" y="${base - 26}" width="470" height="30" rx="12" fill="${C.steel}"/>`;
    b += `<circle cx="${fx + 40}" cy="${base + 26}" r="52" fill="${C.navy3}"/>`;
    b += `<circle cx="${fx + 40}" cy="${base + 26}" r="20" fill="${C.steel}"/>`;
    // bottom: white medical supply carton with plus label
    const mx = fx + 44, my = 430, mw = 440, mh = 300;
    b += `<rect x="${mx}" y="${my}" width="${mw}" height="${mh}" rx="16" fill="#fff"/>`;
    b += `<rect x="${mx}" y="${my}" width="${mw}" height="40" rx="16" fill="${C.steel}"/>`;
    b += `<rect x="${mx}" y="${my + 24}" width="${mw}" height="16" fill="${C.steel}"/>`;
    b += `<circle cx="${mx + 130}" cy="${my + 170}" r="78" fill="${C.navy}"/>`;
    b += plus(mx + 130, my + 170, 92, '#fff');
    b += `<rect x="${mx + 240}" y="${my + 120}" width="150" height="16" rx="8" fill="${C.line}"/>`;
    b += `<rect x="${mx + 240}" y="${my + 158}" width="120" height="16" rx="8" fill="${C.line}"/>`;
    b += `<rect x="${mx + 240}" y="${my + 196}" width="90" height="16" rx="8" fill="${C.red}"/>`;
    // top: cardboard box with Falcon label
    b += kraftBox(mx + 40, 180, 360, 250, true);
    // second white carton beside the hand truck
    const sx = 1190, sy = 560, sw = 280, sh = 200;
    b += `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="14" fill="#fff"/>`;
    b += `<rect x="${sx}" y="${sy}" width="${sw}" height="34" rx="14" fill="${C.steel}"/>`;
    b += `<rect x="${sx}" y="${sy + 20}" width="${sw}" height="14" fill="${C.steel}"/>`;
    b += plus(sx + 80, sy + 112, 64, C.navy);
    b += `<rect x="${sx + 140}" y="${sy + 90}" width="100" height="14" rx="7" fill="${C.line}"/>`;
    b += `<rect x="${sx + 140}" y="${sy + 122}" width="70" height="14" rx="7" fill="${C.line}"/>`;
    await save('blog-medical-supplies', b, W, H);
  }

  // Body image: four size classes
  {
    const W = 1600, H = 760;
    let b = `<rect width="${W}" height="${H}" fill="${C.sand}"/>`;
    b += `<path fill="${C.navy}" d="${text('cond700', 'Which size is your shipment?', 100, 118, 64).d}"/>`;
    const cols = [
      { label: 'Envelope', sub: ['Any size'], price: 'From $39', icon: 'env' },
      { label: 'Medium box', sub: ['Up to 25 lb'], price: 'From $49', icon: 'med' },
      { label: 'Big box', sub: ['25 to 50 lb'], price: 'From $59', icon: 'big' },
      { label: 'Over 50 lb', sub: ['or oversized,', 'up to 1,500 lb', 'per trip'], price: 'By quote', icon: 'over' },
    ];
    const cw = 320, gap = 40, y = 170, ch = 470;
    cols.forEach((c, i) => {
      const x = 100 + i * (cw + gap);
      b += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="16" fill="#fff"/>`;
      b += `<rect x="${x}" y="${y}" width="${cw}" height="16" rx="8" fill="${i === 3 ? C.red : C.navy}"/>`;
      // icon area, bottom aligned at y + 175
      const ib = y + 175, icx = x + cw / 2;
      if (c.icon === 'env') {
        b += `<rect x="${icx - 80}" y="${ib - 100}" width="160" height="100" rx="8" fill="${C.navy}"/>`;
        b += `<path d="M${icx - 80} ${ib - 92} L${icx} ${ib - 44} L${icx + 80} ${ib - 92}" fill="none" stroke="${C.navy3}" stroke-width="10" stroke-linejoin="round"/>`;
      } else if (c.icon === 'med') {
        b += kraftBoxSmall(icx - 65, ib - 100, 130, 100);
      } else if (c.icon === 'big') {
        b += kraftBoxSmall(icx - 90, ib - 130, 180, 130);
      } else {
        b += `<rect x="${icx - 115}" y="${ib - 140}" width="230" height="140" rx="12" fill="${C.steel}"/>`;
        b += `<rect x="${icx - 95}" y="${ib - 120}" width="190" height="100" rx="8" fill="#fff"/>`;
        b += plus(icx, ib - 70, 56, C.navy);
      }
      const lw = measure('cond800', c.label, 44);
      if (lw > cw - 80) throw new Error(`Label too wide: ${c.label} (${lw})`);
      b += `<path fill="${C.navy}" d="${text('cond800', c.label, x + 40, y + 250, 44).d}"/>`;
      c.sub.forEach((l, j) => {
        const w = measure('barlow500', l, 30);
        if (w > cw - 70) throw new Error(`Line too wide: ${l} (${w})`);
        b += `<path fill="${C.slate}" d="${text('barlow500', l, x + 40, y + 296 + j * 40, 30).d}"/>`;
      });
      b += `<path fill="${C.red}" d="${text('cond800', c.price, x + 40, y + ch - 36, 40).d}"/>`;
    });
    b += `<path fill="${C.slate}" d="${text('barlow500', 'Prices from: Same Day, up to 7.5 miles', 100, 694, 28).d}"/>`;
    await save('blog-medical-supplies-sizes', b, W, H);
  }
}

// Plain kraft box for small icons.
function kraftBoxSmall(x, y, w, h) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${C.kraft}"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${Math.round(h * 0.16)}" fill="${C.kraftDark}" opacity="0.6"/>`;
  s += `<rect x="${x + w / 2 - w * 0.08}" y="${y}" width="${w * 0.16}" height="${h}" fill="${C.kraftLight}" opacity="0.85"/>`;
  return s;
}

main().catch((e) => { console.error(e.message); process.exit(1); });
