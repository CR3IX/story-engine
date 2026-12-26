#!/usr/bin/env python3
"""The Blue Hour: Kofi's logbook, in two lights (logbook.svg and logbook_left.svg).

The right page is the blank page under the torn-out one. It carries the pen grooves of two nights:
Thursday (pressed hard: deep) and Wednesday (shallow), the pad slipped 16 down and 10 right between them.
- logbook.svg, "Torch from the right" (Felix's photo): every groove catches the light the same way, so both
  nights read at the same weight, one row of each in turn. Nothing stands out.
- logbook_left.svg, "Torch from the left": deep grooves keep their shadow, shallow ones vanish into the paper.
The two nights differ in one line only (02:25), and both lines fit the answer boxes. Proof: tools/puzzle-checks/blue-hour.ts.
Run: python3 tools/art/blue-hour-logbook.py  (writes into cases/blue-hour/assets/art/)
"""
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / 'cases/blue-hour/assets/art'
THU = ['22:00 LOCKED UP', '23:00 ROUND OK', '00:00 ROUND OK', '01:00 ROUND OK', '02:05 ROOF - AMA', '02:25 STUDIO LIGHT ON', '03:00 ROUND OK', '05:00 ROUND OK']
WED = ['22:00 LOCKED UP', '23:00 ROUND OK', '00:00 ROUND OK', '01:00 ROUND OK', '02:05 ROOF - AMA', '02:25 STAIRS LIGHT ON', '03:00 ROUND OK', '05:00 ROUND OK']
NEAT = ['22:00 Locked up', '23:00 Round OK', '00:00 Round OK', '01:00 Round OK', '02:00 Round OK', '03:00 Round OK', '04:00 Round OK', '05:00 Round OK']
DX, DY = 10, 16  # the pad slipped between the two nights
FONT = "font-family=\"'Archivo', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif\""
W, H = 300, 500
X0 = 160  # Thursday's left margin on the right page


def fit(text: str, size: float, room: float) -> str:
    """textLength so a line never runs off its page (condensed caps, about 0.6 em a glyph)."""
    natural = 0.6 * size * len(text)
    return f' textLength="{min(natural, room):.0f}" lengthAdjust="spacingAndGlyphs"' if natural > room * 0.9 else ''


def groove(x: float, y: float, text: str, size: float, light: str, deep: bool, room: float) -> str:
    """One line of indented writing. light: 'right' (as photographed) or 'left'."""
    t = text.replace('&', '&amp;')
    tl = fit(text, size, room)
    common = f'{FONT} font-size="{size}" font-weight="700" letter-spacing="0.3"{tl}'
    if light == 'right':
        # every groove: a bright lip on the left, a soft shadow on the right; both nights the same
        return (f'<text x="{x - 0.7}" y="{y}" {common} fill="#ece4d0" opacity="0.75">{t}</text>'
                f'<text x="{x + 0.6}" y="{y + 0.4}" {common} fill="#857b66" opacity="0.4">{t}</text>')
    if deep:
        return (f'<text x="{x + 1.3}" y="{y + 1.3}" {common} fill="#4f4636" opacity="0.85">{t}</text>'
                f'<text x="{x}" y="{y}" {common} fill="#fbf6ea">{t}</text>')
    return f'<text x="{x}" y="{y}" {common} fill="#efe8d6" opacity="0.07">{t}</text>'


def book(light: str) -> str:
    s = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" id="logbook{"_left" if light == "left" else ""}">',
         f'<rect width="{W}" height="{H}" fill="#3a2a24"/>']
    for y in range(6, H, 22):
        s.append(f'<path d="M0 {y} Q150 {y + 6} 300 {y}" fill="none" stroke="#2f241f" stroke-width="1.5"/>')
    # biro on the desk
    s.append('<g transform="translate(150 12) rotate(-4)"><rect x="0" y="-4" width="110" height="8" rx="3" fill="#e8e4dc" stroke="#20242c" stroke-width="1.5"/>'
             '<rect x="74" y="-5" width="36" height="10" rx="3" fill="#2a4a9a" stroke="#20242c" stroke-width="1.5"/>'
             '<polygon points="0,-4 -10,0 0,4" fill="#c9b48a" stroke="#20242c" stroke-width="1.5" stroke-linejoin="round"/></g>')
    # cover, left page, gutter, right page
    s.append(f'<rect x="4" y="24" width="292" height="{H - 34}" rx="5" fill="#6a2e2a" stroke="#20242c" stroke-width="3"/>')
    s.append(f'<rect x="8" y="30" width="130" height="{H - 46}" fill="#f4efe2" stroke="#20242c" stroke-width="1.5"/>')
    page = '#b3aa95' if light == 'right' else '#a39a84'
    s.append(f'<defs><linearGradient id="lit{light}" x1="{0 if light == "left" else 1}" y1="0" x2="{1 if light == "left" else 0}" y2="0">'
             f'<stop offset="0" stop-color="#d9d1bc"/><stop offset="0.55" stop-color="{page}"/><stop offset="1" stop-color="#8f8671"/></linearGradient></defs>')
    s.append(f'<rect x="146" y="30" width="148" height="{H - 46}" fill="url(#lit{light})" stroke="#20242c" stroke-width="1.5"/>')
    s.append(f'<rect x="138" y="30" width="8" height="{H - 46}" fill="#4a3a30"/>')
    # rules on both pages
    for k in range(10):
        y = 80 + 40 * k
        if k < 8:
            s.append(f'<line x1="12" y1="{y + 4}" x2="134" y2="{y + 4}" stroke="#b9c3dc" stroke-width="1.5"/>')
        s.append(f'<line x1="156" y1="{y + 4}" x2="290" y2="{y + 4}" stroke="#8a8270" stroke-width="1" opacity="0.6"/>')
    # torn stub along the gutter: the page that pressed through is gone
    pts = ['146,31']
    y = 31.0
    flip = True
    while y < H - 18:
        y += 9
        pts.append(f'{157 if flip else 151},{y:.1f}')
        flip = not flip
    pts.append(f'146,{H - 17}')
    s.append(f'<polygon points="{" ".join(pts)}" fill="#cdc4ae" stroke="#20242c" stroke-width="1.5" stroke-linejoin="round"/>')
    # left page: the neat rewrite in blue biro
    s.append(f'<text x="14" y="58" {FONT} font-size="14" font-weight="700" fill="#2a4a9a">THU</text>')
    for k, line in enumerate(NEAT):
        s.append(f'<text x="14" y="{80 + 40 * k}" {FONT} font-size="14" font-style="italic" fill="#2a4a9a"{fit(line, 14, 118)}>{line}</text>')
    s.append(f'<text x="96" y="412" {FONT} font-size="15" font-weight="700" font-style="italic" fill="#2a4a9a">K.M.</text>')
    s.append('<path d="M84 418 Q104 426 128 416" fill="none" stroke="#2a4a9a" stroke-width="1.5"/>')
    # pre-printed box at the foot of the left page
    s.append('<rect x="14" y="430" width="118" height="44" rx="3" fill="none" stroke="#7a2e2a" stroke-width="1.5"/>')
    s.append(f'<text x="20" y="447" {FONT} font-size="12" font-weight="700" fill="#7a2e2a" letter-spacing="0.4" textLength="104" lengthAdjust="spacingAndGlyphs">GUARD\'S BELT KEYS</text>')
    s.append(f'<text x="20" y="465" {FONT} font-size="13" font-weight="700" fill="#7a2e2a">ROOF · LADDER</text>')
    # right page: the grooves
    room = 288 - X0
    s.append(groove(X0, 58, 'THU', 14, light, True, room))
    s.append(groove(X0 + DX, 58 + DY, 'WED', 14, light, False, room))
    for k, line in enumerate(THU):
        s.append(groove(X0, 80 + 40 * k + 18, line, 13.5, light, True, room))
    for k, line in enumerate(WED):
        s.append(groove(X0 + DX, 80 + 40 * k + 18 + DY, line, 13.5, light, False, room - DX))
    # the torch, lying where it lights from
    if light == 'right':
        s.append('<g transform="translate(262 452) rotate(-20)"><rect x="0" y="-9" width="44" height="18" rx="4" fill="#2b3340" stroke="#20242c" stroke-width="2"/>'
                 '<rect x="-8" y="-11" width="10" height="22" rx="2" fill="#7f8a99" stroke="#20242c" stroke-width="2"/><rect x="18" y="-4" width="10" height="8" rx="2" fill="#e8b04a"/></g>')
    else:
        s.append('<g transform="translate(110 486) rotate(-8)"><rect x="0" y="-9" width="44" height="18" rx="4" fill="#2b3340" stroke="#20242c" stroke-width="2"/>'
                 '<rect x="42" y="-11" width="10" height="22" rx="2" fill="#7f8a99" stroke="#20242c" stroke-width="2"/><rect x="16" y="-4" width="10" height="8" rx="2" fill="#e8b04a"/></g>')
    s.append('</svg>')
    return ''.join(s)


(OUT / 'logbook.svg').write_text(book('right'))
(OUT / 'logbook_left.svg').write_text(book('left'))
print('wrote logbook.svg, logbook_left.svg')
