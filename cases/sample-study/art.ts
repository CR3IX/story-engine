/** Simple generated SVG art for the sample case. */

export function clock(h: number, m: number): string {
  const ha = ((h % 12) + m / 60) * 30;
  const ma = m * 6;
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const r1 = i % 3 ? 40 : 36;
    return `<line x1="${50 + Math.sin(a) * r1}" y1="${50 - Math.cos(a) * r1}" x2="${50 + Math.sin(a) * 44}" y2="${50 - Math.cos(a) * 44}" stroke="#2a1524" stroke-width="${i % 3 ? 1.5 : 3}"/>`;
  }).join('');
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" fill="#e9dccb"/>
  <circle cx="50" cy="50" r="46" fill="#fbf6ef" stroke="#6b4a3a" stroke-width="3"/>${ticks}
  <line x1="50" y1="50" x2="${50 + Math.sin((ha * Math.PI) / 180) * 24}" y2="${50 - Math.cos((ha * Math.PI) / 180) * 24}" stroke="#2a1524" stroke-width="4" stroke-linecap="round"/>
  <line x1="50" y1="50" x2="${50 + Math.sin((ma * Math.PI) / 180) * 36}" y2="${50 - Math.cos((ma * Math.PI) / 180) * 36}" stroke="#c8423b" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="50" cy="50" r="3" fill="#2a1524"/></svg>`;
}

export function step(n: number, chalk: boolean): string {
  return `<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="70" fill="#4a2a2e"/>
  <rect x="0" y="18" width="100" height="52" fill="#6b4a3a"/>
  <rect x="0" y="12" width="100" height="10" fill="#8a6247"/>
  <text x="50" y="56" font-size="22" font-family="Archivo, sans-serif" font-weight="800" fill="#e9dccb" text-anchor="middle">${n}</text>
  ${chalk ? '<path d="M70 30 l14 14 M84 30 l-14 14" stroke="#fbf6ef" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>' : ''}
  </svg>`;
}

export const hallNote = `<svg viewBox="0 0 300 120" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="120" fill="#4a2a2e"/>
  <g transform="rotate(-3 150 60)"><rect x="60" y="14" width="180" height="92" fill="#fbf6ef"/>
  <text x="76" y="44" font-size="15" font-family="Georgia, serif" fill="#2a1524">Stair rule:</text>
  <text x="76" y="70" font-size="15" font-family="Georgia, serif" fill="#2a1524">add the marked steps.</text>
  <text x="200" y="94" font-size="13" font-family="Georgia, serif" fill="#6b4a3a">I.V.</text></g>
</svg>`;
