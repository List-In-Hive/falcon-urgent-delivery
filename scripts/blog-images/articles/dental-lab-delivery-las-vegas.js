// Images for "Dental Lab Delivery in Las Vegas: Move Cases on Schedule".
// Run from the repo root: node scripts/blog-images/articles/dental-lab-delivery-las-vegas.js
const { C, text, measure, iconAt, speedLines, save } = require('../lib');

// Simple tooth outline, about 100 x 130 at s = 1, centered on x, y.
const tooth = (x, y, s, fill) =>
  `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M-50 -40 C-50 -72 -22 -74 0 -60 C22 -74 50 -72 50 -40 C50 -10 42 12 34 40 C29 64 16 66 12 42 C8 22 -8 22 -12 42 C-16 66 -29 64 -34 40 C-42 12 -50 -10 -50 -40 Z"/>`;

async function main() {
  // Cover: a white dental case box with a tooth label beside a labeled cardboard box
  {
    const W = 1600, H = 900;
    let b = `<rect width="${W}" height="${H}" fill="${C.navy}"/>`;
    b += `<path d="M0 680 L${W} 590 L${W} ${H} L0 ${H} Z" fill="${C.navy2}"/>`;
    b += speedLines(120, 330, 1.1);
    // dental case box: white body, steel lid, latch, label with a tooth
    const cx = 380, cy = 330, cw = 560, ch = 380;
    b += `<rect x="${cx}" y="${cy + 70}" width="${cw}" height="${ch - 70}" rx="28" fill="#fff"/>`;
    b += `<rect x="${cx - 16}" y="${cy}" width="${cw + 32}" height="110" rx="28" fill="${C.steel}"/>`;
    b += `<rect x="${cx + cw / 2 - 50}" y="${cy + 92}" width="100" height="44" rx="12" fill="${C.navy3}"/>`;
    b += `<rect x="${cx + 70}" y="${cy + 170}" width="${cw - 140}" height="170" rx="14" fill="${C.sand}"/>`;
    b += tooth(cx + 170, cy + 258, 0.95, C.navy);
    b += `<rect x="${cx + 260}" y="${cy + 210}" width="190" height="16" rx="8" fill="${C.line}"/>`;
    b += `<rect x="${cx + 260}" y="${cy + 246}" width="150" height="16" rx="8" fill="${C.line}"/>`;
    b += `<rect x="${cx + 260}" y="${cy + 282}" width="110" height="16" rx="8" fill="${C.red}"/>`;
    // cardboard box with Falcon label
    const bx = 1040, by = 420, bw = 420, bh = 300;
    b += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="10" fill="${C.kraft}"/>`;
    b += `<rect x="${bx}" y="${by}" width="${bw}" height="48" fill="${C.kraftDark}" opacity="0.6"/>`;
    b += `<rect x="${bx + bw / 2 - 32}" y="${by}" width="64" height="${bh}" fill="${C.kraftLight}" opacity="0.85"/>`;
    b += `<rect x="${bx + 40}" y="${by + 110}" width="230" height="140" rx="8" fill="#fff"/>`;
    b += iconAt(bx + 52, by + 124, 70);
    b += `<rect x="${bx + 136}" y="${by + 140}" width="110" height="14" rx="7" fill="${C.line}"/>`;
    b += `<rect x="${bx + 136}" y="${by + 168}" width="80" height="14" rx="7" fill="${C.line}"/>`;
    b += `<rect x="${bx + 60}" y="${by + 210}" width="190" height="14" rx="7" fill="${C.line}"/>`;
    await save('blog-dental-cases', b, W, H);
  }

  // Body image: four steps for a dental case run
  {
    const W = 1600, H = 760;
    let b = `<rect width="${W}" height="${H}" fill="${C.sand}"/>`;
    b += `<path fill="${C.navy}" d="${text('cond700', 'Sending a case, step by step', 100, 118, 64).d}"/>`;
    const steps = [
      { label: 'Pack and seal', lines: ['Case box sealed', 'in a bag or box,', 'lab slip attached'] },
      { label: 'Label it', lines: ['Lab or office', 'Contact name', 'Case number'] },
      { label: 'Book', lines: ['Rush in 60 to', '90 minutes, or', 'Same Day by 2 PM'] },
      { label: 'Hand off', lines: ['Delivery time and', "receiver's name", 'are recorded'] },
    ];
    const cw = 320, gap = 40, y = 190, ch = 490;
    steps.forEach((s, i) => {
      const x = 100 + i * (cw + gap);
      b += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="16" fill="#fff"/>`;
      b += `<rect x="${x}" y="${y}" width="${cw}" height="16" rx="8" fill="${i === 2 ? C.red : C.navy}"/>`;
      b += `<circle cx="${x + 80}" cy="${y + 110}" r="44" fill="${C.red}"/>`;
      b += `<path fill="#fff" d="${text('cond800', String(i + 1), x + 80, y + 128, 52, { align: 'middle' }).d}"/>`;
      const lw = measure('cond800', s.label, 44);
      if (lw > cw - 80) throw new Error(`Label too wide: ${s.label} (${lw})`);
      b += `<path fill="${C.navy}" d="${text('cond800', s.label, x + 40, y + 240, 44).d}"/>`;
      s.lines.forEach((l, j) => {
        const w = measure('barlow500', l, 30);
        if (w > cw - 70) throw new Error(`Line too wide: ${l} (${w})`);
        b += `<path fill="${C.slate}" d="${text('barlow500', l, x + 40, y + 310 + j * 46, 30).d}"/>`;
      });
    });
    await save('blog-dental-cases-steps', b, W, H);
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
