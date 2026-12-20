// Images for "Lab Courier Delivery in Las Vegas: A Guide for Clinic Runs".
// Run from the repo root: node scripts/blog-images/articles/lab-courier-delivery-las-vegas.js
const { C, text, measure, iconAt, speedLines, save } = require('../lib');

// Kraft box with tape and optional Falcon label.
const kraftBox = (x, y, w, h, label) => {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${C.kraft}"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${Math.round(h * 0.15)}" fill="${C.kraftDark}" opacity="0.6"/>`;
  s += `<rect x="${x + w / 2 - w * 0.07}" y="${y}" width="${w * 0.14}" height="${h}" fill="${C.kraftLight}" opacity="0.85"/>`;
  if (label) {
    s += `<rect x="${x + 36}" y="${y + h * 0.4}" width="210" height="120" rx="8" fill="#fff"/>`;
    s += iconAt(x + 48, y + h * 0.4 + 14, 60);
    s += `<rect x="${x + 122}" y="${y + h * 0.4 + 24}" width="100" height="13" rx="6.5" fill="${C.line}"/>`;
    s += `<rect x="${x + 122}" y="${y + h * 0.4 + 50}" width="72" height="13" rx="6.5" fill="${C.line}"/>`;
    s += `<rect x="${x + 56}" y="${y + h * 0.4 + 90}" width="170" height="13" rx="6.5" fill="${C.line}"/>`;
  }
  return s;
};

// Test tube: top-left x, y, width w, length h, cap color.
const tube = (x, y, w, h, cap) => {
  const r = w / 2;
  let s = `<path d="M${x} ${y + 30} V${y + h - r} A${r} ${r} 0 0 0 ${x + w} ${y + h - r} V${y + 30} Z" fill="#fff"/>`;
  s += `<rect x="${x + 14}" y="${y + 90}" width="${w - 28}" height="70" rx="8" fill="${C.line}"/>`;
  s += `<rect x="${x - 8}" y="${y}" width="${w + 16}" height="44" rx="10" fill="${cap}"/>`;
  return s;
};

async function main() {
  // Cover: a rack of capped test tubes beside a Falcon-labeled cardboard box
  {
    const W = 1600, H = 900;
    let b = `<rect width="${W}" height="${H}" fill="${C.navy}"/>`;
    b += `<path d="M0 700 L${W} 610 L${W} ${H} L0 ${H} Z" fill="${C.navy2}"/>`;
    b += speedLines(160, 380, 1.1);
    // rack: back rail, tubes, front rail, feet
    const rx = 420, rw = 480;
    b += `<rect x="${rx}" y="330" width="${rw}" height="40" rx="12" fill="${C.steel}"/>`;
    const caps = [C.red, C.navy3, C.red, C.slate];
    caps.forEach((cap, i) => {
      b += tube(rx + 52 + i * 106, 210 + (i % 2) * 30, 64, 440 - (i % 2) * 30, cap);
    });
    b += `<rect x="${rx}" y="520" width="${rw}" height="56" rx="14" fill="${C.steel}"/>`;
    b += `<rect x="${rx + 10}" y="690" width="${rw - 20}" height="34" rx="12" fill="${C.steel}"/>`;
    b += `<rect x="${rx + 20}" y="576" width="26" height="114" rx="8" fill="${C.steel}"/>`;
    b += `<rect x="${rx + rw - 46}" y="576" width="26" height="114" rx="8" fill="${C.steel}"/>`;
    // cardboard box with Falcon label
    b += kraftBox(980, 424, 400, 300, true);
    await save('blog-lab-runs', b, W, H);
  }

  // Body image: checklist before booking a lab run
  {
    const W = 1600, H = 760;
    let b = `<rect width="${W}" height="${H}" fill="${C.sand}"/>`;
    b += `<path fill="${C.navy}" d="${text('cond700', 'Before you book a lab run', 100, 118, 64).d}"/>`;
    const rows = [
      ['Pack and seal it', "Your lab's and clinic's own rules"],
      ['Weigh it packed', 'Envelope, medium box to 25 lb, big box 25 to 50 lb'],
      ['Pick the speed', 'Rush in 60 to 90 minutes, or Same Day: order by 2 PM'],
      ['Name a contact at each end', 'Name and phone for pickup and drop-off'],
      ['Add instructions', 'Suite, door or receiving hours'],
      ['Worth over $100?', 'Arrange a higher value by quote first'],
    ];
    const x = 100, w = 1400, rh = 76, gap = 10, y0 = 166;
    rows.forEach(([label, sub], i) => {
      const y = y0 + i * (rh + gap);
      b += `<rect x="${x}" y="${y}" width="${w}" height="${rh}" rx="14" fill="#fff"/>`;
      const accent = i === rows.length - 1 ? C.red : C.navy;
      b += `<circle cx="${x + 48}" cy="${y + rh / 2}" r="22" fill="${accent}"/>`;
      b += `<path d="M${x + 37} ${y + rh / 2} l8 9 l14 -18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      b += `<path fill="${C.navy}" d="${text('cond800', label, x + 96, y + 52, 38).d}"/>`;
      const lw = measure('cond800', label, 38);
      const sw = measure('barlow500', sub, 28);
      if (96 + lw + 40 + sw > w - 36) throw new Error(`Row too wide: ${label}`);
      b += `<path fill="${C.slate}" d="${text('barlow500', sub, x + w - 36, y + 49, 28, { align: 'end' }).d}"/>`;
    });
    await save('blog-lab-runs-checklist', b, W, H);
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
