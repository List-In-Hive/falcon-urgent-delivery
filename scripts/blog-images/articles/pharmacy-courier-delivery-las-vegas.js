// Images for "Pharmacy Courier Delivery in Las Vegas: A Guide for B2B Runs".
// Run from the repo root: node scripts/blog-images/articles/pharmacy-courier-delivery-las-vegas.js
const { C, text, measure, iconAt, speedLines, save } = require('../lib');

// Horizontal capsule centered on x, y: length l, height h, left half red, right half white.
const capsule = (x, y, l, h) => {
  const r = h / 2;
  return `<path d="M${x} ${y - r} H${x - l / 2 + r} A${r} ${r} 0 0 0 ${x - l / 2 + r} ${y + r} H${x} Z" fill="${C.red}"/>` +
    `<path d="M${x} ${y - r} H${x + l / 2 - r} A${r} ${r} 0 0 1 ${x + l / 2 - r} ${y + r} H${x} Z" fill="#fff"/>`;
};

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

async function main() {
  // Cover: a white pharmacy bag with a capsule label beside a Falcon-labeled cardboard box
  {
    const W = 1600, H = 900;
    let b = `<rect width="${W}" height="${H}" fill="${C.navy}"/>`;
    b += `<path d="M0 700 L${W} 610 L${W} ${H} L0 ${H} Z" fill="${C.navy2}"/>`;
    b += speedLines(170, 380, 1.1);
    // pharmacy bag
    const bx = 470, by = 170, bw = 420, bh = 560;
    b += `<rect x="${bx}" y="${by + 90}" width="${bw}" height="${bh - 90}" rx="18" fill="#fff"/>`;
    // side gussets
    b += `<path d="M${bx + 18} ${by + 110} L${bx + 34} ${by + 130} L${bx + 34} ${by + bh - 20} L${bx + 18} ${by + bh - 36} Z" fill="${C.steel}"/>`;
    b += `<path d="M${bx + bw - 18} ${by + 110} L${bx + bw - 34} ${by + 130} L${bx + bw - 34} ${by + bh - 20} L${bx + bw - 18} ${by + bh - 36} Z" fill="${C.steel}"/>`;
    // folded top
    b += `<rect x="${bx - 10}" y="${by}" width="${bw + 20}" height="110" rx="14" fill="${C.steel}"/>`;
    b += `<rect x="${bx - 10}" y="${by + 86}" width="${bw + 20}" height="24" fill="${C.steel}"/>`;
    // staples
    b += `<rect x="${bx + 120}" y="${by + 50}" width="54" height="10" rx="5" fill="${C.slate}"/>`;
    b += `<rect x="${bx + bw - 174}" y="${by + 50}" width="54" height="10" rx="5" fill="${C.slate}"/>`;
    // label with capsule
    const lx = bx + 60, ly = by + 200, lw = bw - 120, lh = 260;
    b += `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="14" fill="${C.sand}"/>`;
    b += `<circle cx="${lx + lw / 2}" cy="${ly + 100}" r="70" fill="${C.navy}"/>`;
    b += `<g transform="rotate(-35 ${lx + lw / 2} ${ly + 100})">${capsule(lx + lw / 2, ly + 100, 104, 42)}</g>`;
    b += `<rect x="${lx + 40}" y="${ly + 196}" width="${lw - 80}" height="16" rx="8" fill="${C.line}"/>`;
    b += `<rect x="${lx + 70}" y="${ly + 226}" width="${lw - 140}" height="16" rx="8" fill="${C.line}"/>`;
    // cardboard box with Falcon label
    b += kraftBox(960, 420, 400, 300, true);
    await save('blog-pharmacy-runs', b, W, H);
  }

  // Body image: book online vs. request a quote
  {
    const W = 1600, H = 760;
    let b = `<rect width="${W}" height="${H}" fill="${C.sand}"/>`;
    b += `<path fill="${C.navy}" d="${text('cond700', 'Book online or request a quote?', 100, 118, 64).d}"/>`;
    const cols = [
      {
        label: 'Book online',
        sub: 'Flat price, pay by card',
        accent: C.navy,
        mark: 'check',
        items: ['One item', 'Up to 25 miles', 'Weekday business hours', 'Covered up to $100'],
      },
      {
        label: 'Request a quote',
        sub: 'Price and payment link by email',
        accent: C.red,
        mark: 'arrow',
        items: ['Several items or stops', 'Over 25 miles', 'After hours, weekends, holidays', 'Declared value over $100'],
      },
    ];
    const cw = 680, gap = 40, y = 170, ch = 500;
    cols.forEach((c, i) => {
      const x = 100 + i * (cw + gap);
      b += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="16" fill="#fff"/>`;
      b += `<rect x="${x}" y="${y}" width="${cw}" height="16" rx="8" fill="${c.accent}"/>`;
      b += `<path fill="${C.navy}" d="${text('cond800', c.label, x + 48, y + 96, 52).d}"/>`;
      b += `<path fill="${C.slate}" d="${text('barlow500', c.sub, x + 48, y + 142, 28).d}"/>`;
      c.items.forEach((t, j) => {
        const iy = y + 220 + j * 72;
        if (c.mark === 'check') {
          b += `<circle cx="${x + 66}" cy="${iy - 11}" r="20" fill="${C.navy}"/>`;
          b += `<path d="M${x + 56} ${iy - 11} l7 8 l13 -16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
        } else {
          b += `<circle cx="${x + 66}" cy="${iy - 11}" r="20" fill="${C.red}"/>`;
          b += `<path d="M${x + 57} ${iy - 11} h17 m-7 -8 l8 8 l-8 8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
        const w = measure('barlow500', t, 32);
        if (w > cw - 150) throw new Error(`Line too wide: ${t} (${w})`);
        b += `<path fill="${C.navy}" d="${text('barlow500', t, x + 104, iy, 32).d}"/>`;
      });
    });
    await save('blog-pharmacy-runs-quote', b, W, H);
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
