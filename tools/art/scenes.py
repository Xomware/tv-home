# Hero backdrops, one per theme: 1920x760 SVG, art weighted to the right so the hero copy
# on the left sits over sky. gen.py fades the bottom into the theme base colour.
import math
import random

W, H = 1920, 760


def svg(body, defs=""):
    return (f'<svg viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">'
            f'<defs>{BLURS}{defs}</defs>{body}</svg>')


BLURS = "".join(f'<filter id="b{n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="{n}"/></filter>'
                for n in (1, 2, 4, 8, 16, 32, 60))


def vgrad(gid, stops, x2=0, y2=1):
    s = "".join(f'<stop offset="{o}" stop-color="{c}"{f" stop-opacity={chr(34)}{a}{chr(34)}" if a != 1 else ""}/>'
                for o, c, a in [(st + (1,))[:3] for st in stops])
    return f'<linearGradient id="{gid}" x1="0" y1="0" x2="{x2}" y2="{y2}">{s}</linearGradient>'


def rgrad(gid, color, op=1.0, mid=None):
    m = f'<stop offset=".45" stop-color="{color}" stop-opacity="{mid}"/>' if mid is not None else ""
    return (f'<radialGradient id="{gid}"><stop offset="0" stop-color="{color}" stop-opacity="{op}"/>{m}'
            f'<stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient>')


def glow(gid, cx, cy, rx, ry=None):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry or rx}" fill="url(#{gid})"/>'


def windows(rnd, x, y, w, h, cw, ch, gx, gy, p, colors):
    out = []
    cols, rows = int(w // gx), int(h // gy)
    for r in range(rows):
        for c in range(cols):
            if rnd.random() < p:
                op = 0.35 + rnd.random() * 0.6
                out.append(f'<rect x="{x + c * gx:.1f}" y="{y + r * gy:.1f}" width="{cw}" height="{ch}" fill="{rnd.choice(colors)}" opacity="{op:.2f}"/>')
    return "".join(out)


def canopy(rnd, cx, cy, rx, ry, n, fill, rmin=40, rmax=110):
    out = []
    n, rmin, rmax = n * 5, rmin * .45, rmax * .45
    for _ in range(n):
        a = rnd.random() * math.tau
        d = rnd.random() ** 0.6
        r = rnd.uniform(rmin, rmax)
        out.append(f'<circle cx="{cx + math.cos(a) * rx * d:.0f}" cy="{cy + math.sin(a) * ry * d:.0f}" r="{r:.0f}"/>')
    return f'<g fill="{fill}">{"".join(out)}</g>'


def stars(rnd, n, y1, op=0.7):
    return "".join(f'<circle cx="{rnd.uniform(700, W):.0f}" cy="{rnd.uniform(0, y1):.0f}" r="{rnd.uniform(.6, 1.6):.1f}" '
                   f'fill="#F4EEFF" opacity="{rnd.uniform(.2, op):.2f}"/>' for _ in range(n))


# ---------------------------------------------------------------- Tobacco Road

def old_well(cx, base):
    s = []
    s.append(f'<g transform="translate({cx} {base})">')
    s.append('<ellipse cx="0" cy="-150" rx="190" ry="120" fill="url(#tr-lamp)"/>')
    for x in (-112, -38, 38, 112):
        s.append(f'<rect x="{x - 9}" y="-248" width="18" height="168" fill="#1A3550"/>')
    s.append('<path d="M-22 -80L-14 -132H14L22 -80Z" fill="#0C1A2A"/><ellipse cx="0" cy="-136" rx="34" ry="8" fill="#0C1A2A"/>')
    for x in (-168, -78, 78, 168):
        s.append(f'<rect x="{x - 13}" y="-252" width="26" height="174" fill="url(#tr-col)"/>'
                 f'<rect x="{x - 19}" y="-262" width="38" height="12" fill="#0E1D2E"/><rect x="{x - 18}" y="-90" width="36" height="12" fill="#0E1D2E"/>')
    s.append('<path d="M-230 -78H230V-56H-230Z" fill="#0D1B2B"/><path d="M-252 -56H252V-30H-252Z" fill="#0B1726"/>'
             '<path d="M-276 -30H276V0H-276Z" fill="#09131F"/>')
    s.append('<path d="M-206 -298H206V-262H-206Z" fill="#0E1D2E"/><path d="M-222 -310H222V-296H-222Z" fill="#0C1928"/>')
    s.append('<path d="M-196 -308C-188 -404 -96 -436 0 -438C96 -436 188 -404 196 -308Z" fill="url(#tr-dome)"/>')
    s.append('<path d="M-6 -436V-460M-12 -452H12" stroke="#0C1928" stroke-width="5"/><circle cx="0" cy="-464" r="7" fill="#0C1928"/>')
    s.append('<path d="M-194 -312C-186 -400 -96 -432 0 -434" fill="none" stroke="#9CC4E6" stroke-width="2.5" opacity=".45"/>')
    s.append('</g>')
    return "".join(s)


def tobacco_road():
    rnd = random.Random(7)
    defs = (vgrad("tr-sky", [(0, "#12284A"), (.3, "#2B5A8A"), (.55, "#6EA3D0"), (.74, "#B4D0E6"), (.86, "#F1D2B4")])
            + rgrad("tr-sun", "#FFD7A6", .75, .25) + rgrad("tr-lamp", "#FFC77A", .55, .15) + rgrad("tr-bulb", "#FFE2B0", 1, .4)
            + vgrad("tr-col", [(0, "#24476B"), (.35, "#132A42"), (1, "#0D1C2D")], 1, 0)
            + vgrad("tr-dome", [(0, "#2B5277"), (1, "#0D1B2B")])
            + vgrad("tr-lawn", [(0, "#13283C"), (1, "#081320")])
            + '<pattern id="tr-arg" width="160" height="240" patternUnits="userSpaceOnUse">'
              '<path d="M80 0L160 120L80 240L0 120Z" fill="none" stroke="#DCEBF7" stroke-width="1.2"/>'
              '<path d="M0 0L160 240M160 0L0 240" stroke="#DCEBF7" stroke-width="1" stroke-dasharray="6 10"/></pattern>'
            + vgrad("tr-argm", [(0, "#fff", .9), (.7, "#fff", 0)])
            + '<mask id="tr-am"><rect width="1920" height="760" fill="url(#tr-argm)"/></mask>')
    body = [
        '<rect width="1920" height="760" fill="url(#tr-sky)"/>',
        glow("tr-sun", 1300, 640, 900, 360),
        '<rect width="1920" height="760" fill="url(#tr-arg)" opacity=".07" mask="url(#tr-am)"/>',
        stars(rnd, 50, 220, .5),
        f'<g filter="url(#b4)" opacity=".75">{canopy(rnd, 1000, 600, 600, 30, 40, "#5E83A6", 30, 70)}</g>',
        f'<g filter="url(#b2)">{canopy(rnd, 1250, 620, 760, 26, 46, "#36587A", 30, 80)}</g>',
        '<path d="M0 640C400 618 1100 612 1920 630V760H0Z" fill="url(#tr-lawn)"/>',
        '<path d="M1180 760L1288 648H1352L1460 760Z" fill="#1C344A" opacity=".55"/>',
        old_well(1320, 652),
        f'<g filter="url(#b2)">{canopy(rnd, 1860, 250, 150, 200, 34, "#07111C", 60, 130)}</g>',
        '<path d="M1800 760L1812 420C1814 380 1830 380 1834 420L1848 760Z" fill="#07111C"/>',
        
        '<path d="M1010 650V520M1630 652V530" stroke="#08121E" stroke-width="6"/>',
        '<rect x="1000" y="506" width="20" height="18" rx="4" fill="#FFE2B0"/><rect x="1620" y="516" width="20" height="18" rx="4" fill="#FFE2B0"/>',
        glow("tr-bulb", 1010, 515, 46), glow("tr-bulb", 1630, 525, 46),
        glow("tr-lamp", 1010, 520, 220, 140), glow("tr-lamp", 1630, 530, 220, 140),
    ]
    return svg("".join(body), defs)


# ---------------------------------------------------------------- Purple Reign

def baltimore(rnd, base):
    out = []
    far = [(1000, 70, 90), (1070, 60, 130), (1140, 90, 100), (1560, 80, 120), (1640, 70, 160), (1720, 100, 110), (1820, 80, 140), (1890, 60, 100)]
    for x, w, h in far:
        out.append(f'<rect x="{x}" y="{base - h}" width="{w}" height="{h}" fill="#2B1E4C"/>')
    out.append('<g opacity=".6">' + "".join(windows(rnd, x + 6, base - h + 10, w - 12, h - 14, 3, 4, 9, 12, .22, ["#F7D08A", "#CFC4FF"]) for x, w, h in far) + '</g>')
    near = [(1230, 100, 190, "flat"), (1330, 84, 260, "wtc"), (1414, 92, 220, "flat"), (1506, 86, 300, "boa"), (1592, 104, 200, "flat"), (1696, 80, 240, "ant")]
    for x, w, h, kind in near:
        top = base - h
        out.append(f'<rect x="{x}" y="{top}" width="{w}" height="{h}" fill="url(#pr-bld)"/>')
        out.append(f'<rect x="{x}" y="{top}" width="2" height="{h}" fill="#C9B4FF" opacity=".28"/>')
        out.append(windows(rnd, x + 8, top + 14, w - 16, h - 20, 4, 5, 10, 13, .3, ["#FFD58A", "#FFE7BC", "#BFB2FF"]))
        if kind == "boa":
            out.append(f'<path d="M{x} {top}L{x + w / 2} {top - 90}L{x + w} {top}Z" fill="#3C7A66"/>'
                       f'<path d="M{x + w / 2} {top - 90}L{x + w} {top}H{x + w / 2 + 10}Z" fill="#2A5649"/>'
                       f'<path d="M{x + w / 2} {top - 90}V{top - 120}" stroke="#2A1D48" stroke-width="3"/>')
        if kind == "wtc":
            out.append(f'<path d="M{x} {top}L{x + w / 2} {top - 18}L{x + w} {top}Z" fill="#1A1230"/>')
        if kind == "ant":
            out.append(f'<path d="M{x + w / 2} {top}V{top - 50}" stroke="#1A1230" stroke-width="3"/><circle cx="{x + w / 2}" cy="{top - 50}" r="3" fill="#FF5A5A"/>')
    return "".join(out)


def ship(x, y):
    """USS Constellation in silhouette: hull, three masts with yards and rigging."""
    s = [f'<g transform="translate({x} {y})" fill="#07050D" stroke="#07050D">',
         '<path d="M-170 0L-154 30H146L180 -4L128 -2Z" stroke="none"/>',
         '<path d="M128 -2L214 -34" stroke-width="3"/>']
    for mx, mh in ((-100, 220), (-8, 250), (84, 200)):
        s.append(f'<path d="M{mx} 0V{-mh}" stroke-width="4"/>')
        for i, f in enumerate((.35, .6, .82)):
            yw = 104 - i * 30
            s.append(f'<path d="M{mx - yw / 2} {-mh * f}H{mx + yw / 2}" stroke-width="3"/>')
        s.append(f'<path d="M{mx} {-mh}L{mx - 60} 0M{mx} {-mh}L{mx + 60} 0" stroke-width="1" opacity=".7" fill="none"/>')
    s.append('</g>')
    s.append(''.join(f'<circle cx="{x - 130 + i * 26}" cy="{y + 12}" r="2.4" fill="#FFD58A" opacity=".9"/>' for i in range(11)))
    return "".join(s)


def purple_reign():
    rnd = random.Random(11)
    base = 520
    defs = (vgrad("pr-sky", [(0, "#07050F"), (.38, "#150D2A"), (.6, "#33205A"), (.68, "#6A4688"), (.69, "#140C24")])
            + vgrad("pr-bld", [(0, "#21173C"), (1, "#120C22")], 1, 0)
            + vgrad("pr-water", [(0, "#2A1A48"), (.4, "#120B22"), (1, "#07050D")])
            + rgrad("pr-moon", "#E8E0FF", .5, .08) + rgrad("pr-red", "#FF5A4A", .8, .2) + rgrad("pr-gold", "#F0BE5A", .55, .12))
    sky = baltimore(rnd, base)
    sign = ('<rect x="1720" y="470" width="160" height="50" fill="#120C22"/><rect x="1740" y="448" width="120" height="24" fill="#120C22"/>'
            + glow("pr-red", 1800, 460, 110, 40)
            + '<text x="1800" y="468" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="26" fill="#FF7A6A">Domino Sugars</text>')
    body = [
        '<rect width="1920" height="760" fill="url(#pr-sky)"/>',
        stars(rnd, 90, 330),
        glow("pr-moon", 1840, 250, 190), '<circle cx="1840" cy="250" r="26" fill="#EEE8FF"/>',
        glow("pr-gold", 1440, base, 760, 110),
        sky, sign,
        f'<rect y="{base}" width="1920" height="{760 - base}" fill="url(#pr-water)"/>',
        f'<g transform="translate(0 {2 * base}) scale(1 -1)" opacity=".3" filter="url(#b4)">{sky}{sign}</g>',
        '<g filter="url(#b2)" opacity=".8">'
        + "".join(f'<rect x="{rnd.randint(1240, 1900)}" y="{rnd.randint(base + 6, base + 30)}" width="{rnd.randint(2, 5)}" height="{rnd.randint(40, 130)}" fill="{rnd.choice(["#FFD58A", "#C6B4FF", "#F0BE5A"])}"/>' for _ in range(50))
        + '</g>',
        glow("pr-red", 1800, base + 60, 30, 90),
        '<g stroke="#D8C8FF" stroke-width="1.4" opacity=".16">'
        + "".join(f'<path d="M{rnd.randint(900, 1880)} {y}h{rnd.randint(40, 160)}"/>' for y in range(base + 8, 760, 8)) + '</g>',
        ship(1080, base + 24),
    ]
    return svg("".join(body), defs)


# ---------------------------------------------------------------- Charlotte skyline (Buzz City + Queen City)

def charlotte(rnd, base, body_fill, edge, edge_op, crown, lit, far_fill, scale=1.0):
    out = [f'<g transform="translate(1920 {base}) scale({scale}) translate(-1920 {-base})">']
    far = [(820, 90, 110), (900, 70, 150), (1700, 90, 140), (1780, 70, 200), (1850, 70, 120), (1000, 80, 120)]
    for x, w, h in far:
        out.append(f'<rect x="{x}" y="{base - h}" width="{w}" height="{h}" fill="{far_fill}"/>')
    blds = [
        (960, 110, 230, "flat"), (1060, 92, 320, "tryon"), (1160, 118, 400, "duke"),
        (1290, 130, 500, "boa"), (1430, 96, 300, "flat"), (1530, 104, 380, "truist"), (1640, 90, 250, "flat"),
    ]
    for x, w, h, kind in blds:
        top = base - h
        if kind == "boa":
            out.append(f'<path d="M{x} {base}V{top + 40}C{x + 8} {top + 10} {x + w - 8} {top + 10} {x + w} {top + 40}V{base}Z" fill="{body_fill}"/>')
            for i in range(9):
                px = x + 14 + i * (w - 28) / 8
                ph = 90 - abs(i - 4) * 18
                out.append(f'<rect x="{px - 2.5:.1f}" y="{top + 24 - ph}" width="5" height="{ph + 10}" fill="{crown}" opacity=".85"/>')
            out.append(f'<ellipse cx="{x + w / 2}" cy="{top - 20}" rx="70" ry="80" fill="{crown}" opacity=".12" filter="url(#b16)"/>')
        elif kind == "duke":
            out.append(f'<path d="M{x} {base}V{top + 30}L{x + w * .35} {top}L{x + w} {top + 50}V{base}Z" fill="{body_fill}"/>')
            out.append(f'<path d="M{x + 6} {top + 34}L{x + w * .35} {top + 8}L{x + w - 6} {top + 54}" stroke="{crown}" stroke-width="3" fill="none" opacity=".9"/>')
        elif kind == "truist":
            out.append(f'<rect x="{x}" y="{top}" width="{w}" height="{h}" fill="{body_fill}"/>')
            for px in (x + 6, x + w / 2, x + w - 6):
                out.append(f'<path d="M{px - 6} {top}L{px} {top - 46}L{px + 6} {top}Z" fill="{body_fill}"/>')
            out.append(f'<path d="M{x} {top + 10}H{x + w}" stroke="{crown}" stroke-width="3" opacity=".8"/>')
        elif kind == "tryon":
            out.append(f'<path d="M{x} {base}V{top + 24}Q{x + w / 2} {top - 18} {x + w} {top + 24}V{base}Z" fill="{body_fill}"/>')
            out.append(f'<path d="M{x + 4} {top + 22}Q{x + w / 2} {top - 14} {x + w - 4} {top + 22}" stroke="{crown}" stroke-width="2.5" fill="none" opacity=".8"/>')
        else:
            out.append(f'<rect x="{x}" y="{top}" width="{w}" height="{h}" fill="{body_fill}"/>')
        out.append(f'<rect x="{x}" y="{top + 30}" width="3" height="{h - 30}" fill="{edge}" opacity="{edge_op}"/>')
        out.append(windows(rnd, x + 8, top + 46, w - 14, h - 56, 4, 5, 10, 13, .26, lit))
    out.append('</g>')
    return "".join(out)


def honeycomb(r=54):
    """Flat-top hex cells whose teal walls thicken toward the corners and thin out to nothing mid-screen."""
    hh = r * math.sqrt(3) / 2
    out = []
    for c in range(int(W / (1.5 * r)) + 2):
        for row in range(int(H / (2 * hh)) + 2):
            cx, cy = c * 1.5 * r, row * 2 * hh + (hh if c % 2 else 0)
            d = min(math.hypot((cx - x) / W, (cy - y) / H * .62) for x in (0, W) for y in (0, H))
            t = max(0.0, 1 - d / .52)
            if t < .04:
                continue
            wall = 1.6 + 13 * t ** 1.6
            inner = r - wall
            pts = lambda rad: "M" + "L".join(f"{cx + rad * math.cos(math.pi / 3 * k):.1f} {cy + rad * math.sin(math.pi / 3 * k):.1f}" for k in range(6)) + "Z"
            out.append(f'<path d="{pts(r)}{pts(inner)}" opacity="{.25 + .75 * t:.2f}"/>')
    return f'<g fill="url(#bz-wall)" fill-rule="evenodd">{"".join(out)}</g>'


def buzz_city():
    defs = ('<radialGradient id="bz-bg" cx=".62" cy=".42" r=".75"><stop offset="0" stop-color="#3B2385"/>'
            '<stop offset=".55" stop-color="#25145E"/><stop offset="1" stop-color="#160B3C"/></radialGradient>'
            + vgrad("bz-wall", [(0, "#5FF0EA"), (.5, "#22B8BC"), (1, "#0E7F8C")])
            + rgrad("bz-teal", "#33D1CF", .4, .1) + rgrad("bz-purp", "#8B5BFF", .45, .1)
            + '<pattern id="bz-pin" width="22" height="760" patternUnits="userSpaceOnUse">'
              '<rect width="2" height="760" fill="#8C74E0"/></pattern>')
    body = [
        '<rect width="1920" height="760" fill="url(#bz-bg)"/>',
        '<rect width="1920" height="760" fill="url(#bz-pin)" opacity=".16"/>',
        glow("bz-purp", 1240, 330, 620, 340),
        glow("bz-teal", 1920, 0, 520, 320), glow("bz-teal", 1920, 760, 520, 260),
        honeycomb(),
    ]
    return svg("".join(body), defs)


def queen_city():
    rnd = random.Random(3)
    defs = (vgrad("qc-sky", [(0, "#07090E"), (.45, "#121823"), (.72, "#242C3A"), (.84, "#4A4440")])
            + rgrad("qc-moon", "#F2EBDD", .35, .06) + rgrad("qc-haze", "#E9B77A", .5, .12) + rgrad("qc-bokeh", "#FFD9A0", .7, .3)
            + vgrad("qc-ground", [(0, "#0B0D13"), (1, "#06070A")]))
    body = [
        '<rect width="1920" height="760" fill="url(#qc-sky)"/>',
        stars(rnd, 70, 320, .45),
        glow("qc-moon", 1760, 260, 180), '<circle cx="1760" cy="260" r="26" fill="#F4EEE2"/>',
        glow("qc-haze", 1300, 640, 900, 140),
        charlotte(rnd, 640, "#0F131C", "#E8D6B8", .25, "#F6EEDC", ["#F3D9A6", "#F7E7C6", "#D9DEE8"], "#1A202B", .72),
        '<rect y="636" width="1920" height="124" fill="url(#qc-ground)"/>',
        f'<g filter="url(#b2)" opacity=".9">{canopy(rnd, 860, 690, 160, 30, 20, "#05070A", 30, 70)}{canopy(rnd, 1840, 680, 140, 40, 20, "#05070A", 30, 80)}</g>',
        '<g filter="url(#b16)">'
        + "".join(f'<circle cx="{rnd.randint(900, 1900)}" cy="{rnd.randint(660, 740)}" r="{rnd.randint(10, 26)}" fill="url(#qc-bokeh)" opacity="{rnd.uniform(.3, .8):.2f}"/>' for _ in range(22))
        + '</g>',
    ]
    return svg("".join(body), defs)


# ---------------------------------------------------------------- Camden Yards

def warehouse(rnd):
    """B&O Warehouse receding to the left: near end at x=1920, far end at x=880."""
    x0, x1 = 880, 1960
    t0, t1 = 430, 150
    b0, b1 = 600, 640
    out = [f'<path d="M{x0} {b0}L{x0} {t0}L{x1} {t1}L{x1} {b1}Z" fill="url(#cy-brick)"/>',
           f'<path d="M{x0} {t0}L{x1} {t1}L{x1} {t1 + 10}L{x0} {t0 + 4}Z" fill="#5A2A1C"/>']
    n = 46
    for i in range(n):
        f0 = (i + .25) / n
        f1 = (i + .75) / n
        e = lambda f: f ** 1.6
        xa, xb = x0 + (x1 - x0) * e(f0), x0 + (x1 - x0) * e(f1)
        ta, tb = t0 + (t1 - t0) * e(f0), t0 + (t1 - t0) * e(f1)
        ba, bb = b0 + (b1 - b0) * e(f0), b0 + (b1 - b0) * e(f1)
        for r in range(8):
            ya, yb = r / 8 + .03, r / 8 + .09
            pa1, pa2 = ta + (ba - ta) * ya, ta + (ba - ta) * yb
            pb1, pb2 = tb + (bb - tb) * ya, tb + (bb - tb) * yb
            lit = rnd.random() < .18
            col = "#FFC46B" if lit else "#2A140E"
            out.append(f'<path d="M{xa:.1f} {pa1:.1f}L{xb:.1f} {pb1:.1f}L{xb:.1f} {pb2:.1f}L{xa:.1f} {pa2:.1f}Z" fill="{col}" opacity="{.9 if lit else .75}"/>')
    return "".join(out)


def light_tower(x, top, base):
    s = [f'<g fill="#120A0A" stroke="#120A0A">',
         f'<path d="M{x - 10} {base}L{x - 4} {top + 60}H{x + 4}L{x + 10} {base}Z" stroke="none"/>',
         f'<rect x="{x - 56}" y="{top}" width="112" height="62" stroke="none"/>']
    for r in range(3):
        for c in range(7):
            s.append(f'<circle cx="{x - 45 + c * 15}" cy="{top + 12 + r * 19}" r="6" fill="#FFF2D2" stroke="none"/>')
    s.append('</g>')
    s.append(f'<ellipse cx="{x}" cy="{top + 31}" rx="150" ry="90" fill="url(#cy-flood)"/>')
    return "".join(s)


def camden_yards():
    rnd = random.Random(9)
    defs = (vgrad("cy-sky", [(0, "#1E3557"), (.38, "#5C6A86"), (.6, "#D98C5A"), (.78, "#F2B36E"), (.88, "#F8D59A")])
            + vgrad("cy-brick", [(0, "#7A3624"), (.5, "#A4492B"), (1, "#C55C33")], 1, 0)
            + rgrad("cy-sun", "#FFE0A0", .9, .35) + rgrad("cy-flood", "#FFF0C8", .55, .12)
            + vgrad("cy-grass", [(0, "#2E4A22"), (1, "#0F1A0C")]))
    stripes = "".join(f'<path d="M{-400 + i * 180} 760L{620 + i * 60} 612L{650 + i * 60} 612L{-310 + i * 180} 760Z" fill="#3D5E2C" opacity=".55"/>' for i in range(0, 22, 2))
    body = [
        '<rect width="1920" height="760" fill="url(#cy-sky)"/>',
        glow("cy-sun", 700, 560, 700, 300),
        '<circle cx="700" cy="560" r="48" fill="#FFE7B4" opacity=".85"/>',
        '<path d="M560 610L560 520C640 500 760 496 860 500L880 610Z" fill="#2C1C1E" opacity=".85"/>',
        '<path d="M0 610V560C140 520 320 510 520 520L560 610Z" fill="#241719" opacity=".8"/>',
        warehouse(rnd),
        light_tower(700, 300, 560), light_tower(1060, 250, 560),
        '<rect y="606" width="1920" height="12" fill="#1F3A24"/>',
        '<rect y="612" width="1920" height="148" fill="url(#cy-grass)"/>',
        stripes,
        '<path d="M0 612H1920" stroke="#F6D7A0" stroke-width="2" opacity=".35"/>',
        '<path d="M880 430V380M920 418V372" stroke="#2A1610" stroke-width="3"/>',
        '<path d="M880 382h30v16h-30z" fill="#DF4601"/><path d="M920 374h30v16h-30z" fill="#1A1A1A"/>',
    ]
    return svg("".join(body), defs)


# ---------------------------------------------------------------- Game Day

def game_day():
    rnd = random.Random(2)
    defs = (vgrad("gd-bg", [(0, "#050812"), (.6, "#0B1426"), (1, "#101B30")])
            + rgrad("gd-unc", "#7BAFD4", .55, .15) + rgrad("gd-duke", "#1F4FB8", .6, .18) + rgrad("gd-light", "#FFF4DE", .9, .3)
            + vgrad("gd-floor", [(0, "#8A6A44", .55), (1, "#2A1E14", 0)]))
    lights = "".join(f'<circle cx="{220 + i * 210}" cy="{14 + (i % 2) * 8}" r="7" fill="#FFF4DE"/>' for i in range(9))
    crowd = "".join(f'<circle cx="{rnd.uniform(0, 1920):.0f}" cy="{rnd.uniform(300, 600):.0f}" r="{rnd.uniform(1, 3):.1f}" fill="{rnd.choice(["#7BAFD4", "#F2F4F8", "#2A5BD7", "#C9D3E0"])}" opacity="{rnd.uniform(.15, .45):.2f}"/>' for _ in range(900))
    body = [
        '<rect width="1920" height="760" fill="url(#gd-bg)"/>',
        glow("gd-unc", 380, 380, 760, 420), glow("gd-duke", 1560, 380, 760, 420),
        f'<g filter="url(#b1)">{crowd}</g>',
        f'<g filter="url(#b4)" opacity=".5">{lights}</g>',
        '<path d="M-200 760L560 560H1360L2120 760Z" fill="url(#gd-floor)"/>',
        '<ellipse cx="960" cy="650" rx="260" ry="34" fill="none" stroke="#E8D7B8" stroke-width="3" opacity=".18"/>',
    ]
    return svg("".join(body), defs)


# ---------------------------------------------------------------- Careena

def pet(name, x, y, h, rim, ratio=1.0, extra=""):
    w = h * ratio
    return (f'<svg x="{x}" y="{y - h}" width="{w}" height="{h}" viewBox="0 0 {200 * ratio:.0f} 200" overflow="visible" style="--rim:{rim}{extra}">'
            f'<use href="#{name}" width="{200 * ratio:.0f}" height="200"/></svg>')


def leaf(x, y, s, rot, fill):
    return (f'<path transform="translate({x} {y}) rotate({rot}) scale({s})" fill="{fill}" '
            'd="M0 0C-40 -30 -60 -90 -30 -150C-10 -180 20 -180 40 -150C70 -100 50 -30 0 0ZM-6 -20C-10 -60 -8 -110 4 -158" />')


def careena():
    defs = (vgrad("ca-wall", [(0, "#4E2234"), (.6, "#6E3248"), (1, "#5A283A")])
            + vgrad("ca-out", [(0, "#F1C4C4"), (.5, "#F8DCD0"), (.78, "#EFA7B0"), (1, "#C9708A")])
            + rgrad("ca-sun", "#FFF1DE", .9, .4) + rgrad("ca-lamp", "#FFC9A8", .45, .12)
            + vgrad("ca-cush", [(0, "#EAA9B4"), (1, "#B8627A")])
            + vgrad("ca-seat", [(0, "#7A3A50"), (1, "#3A1826")])
            + '<linearGradient id="ca-fold" x1="0" x2="1"><stop offset="0" stop-color="#8E4560"/><stop offset=".25" stop-color="#B0607C"/>'
              '<stop offset=".5" stop-color="#8A4058"/><stop offset=".75" stop-color="#AA5A76"/><stop offset="1" stop-color="#7E3A52"/></linearGradient>'
            + '<clipPath id="ca-win"><path d="M1170 480V250C1170 160 1280 100 1400 100C1520 100 1630 160 1630 250V480Z"/></clipPath>')
    body = [
        '<rect width="1920" height="760" fill="url(#ca-wall)"/>',
        glow("ca-lamp", 420, 300, 600, 380),
        glow("ca-sun", 1400, 420, 640, 300),
        '<g clip-path="url(#ca-win)">',
        '<rect x="1160" y="90" width="480" height="400" fill="url(#ca-out)"/>',
        glow("ca-sun", 1420, 420, 260, 140),
        '<path d="M1160 420C1260 390 1340 398 1420 410C1500 392 1580 386 1640 400V490H1160Z" fill="#DA8C9E" opacity=".6"/>',
        '<path d="M1160 446C1260 424 1360 436 1440 442C1530 428 1600 424 1640 432V490H1160Z" fill="#B9637E" opacity=".65"/>',
        '<path d="M1530 170A26 26 0 1 0 1556 206A21 21 0 0 1 1530 170Z" fill="#FFF6EE" opacity=".92"/>',
        '</g>',
        '<path d="M1170 480V250C1170 160 1280 100 1400 100C1520 100 1630 160 1630 250V480" fill="none" stroke="#EECDCB" stroke-width="14"/>',
        '<path d="M1400 106V480M1176 300H1624" stroke="#EECDCB" stroke-width="7"/>',
        '<path d="M1140 474H1660V494H1140Z" fill="#F1D2D0"/>',
        '<path d="M1060 70H1740" stroke="#2E1420" stroke-width="6" stroke-linecap="round"/>',
        '<path d="M1070 74H1190C1186 200 1178 340 1196 520H1060Z" fill="url(#ca-fold)"/>',
        '<path d="M1610 74H1730V520H1604C1622 340 1614 200 1610 74Z" fill="url(#ca-fold)"/>',
        '<path d="M1010 520H1790V640H1010Z" fill="url(#ca-seat)"/>',
        '<rect x="1000" y="500" width="800" height="36" rx="18" fill="url(#ca-cush)"/>',
        pet("melo-down", 1020, 512, 170, "#FFD9CC", 1.2),
        pet("kaia-loaf", 1250, 512, 200, "#FFF0E2"),
        pet("kabuki", 1450, 512, 300, "#FFF0E2"),
    ]
    return svg("".join(body), defs)


# ---------------------------------------------------------------- The Crew

def the_crew():
    rnd = random.Random(4)
    defs = (vgrad("cr-sky", [(0, "#3B4A6B"), (.3, "#B8735A"), (.5, "#EFA35E"), (.62, "#F9CF86")])
            + rgrad("cr-sun", "#FFE6B0", .95, .4) + rgrad("cr-bulb", "#FFD58F", .9, .3)
            + vgrad("cr-deck", [(0, "#9A6238"), (1, "#2A170D")])
            + vgrad("cr-rail", [(0, "#3A2214"), (1, "#24150C")])
            + vgrad("cr-rmg", [(0, "#fff", 0), (.42, "#fff", 0), (.56, "#fff", 1)], 1, 0)
            + '<mask id="cr-rm"><rect width="1920" height="760" fill="url(#cr-rmg)"/></mask>')
    vx, top = 1300, 476
    planks = "".join(f'<path d="M{vx + (i - 14) * 24} {top}L{vx + (i - 14) * 150} 760" stroke="#2A170D" stroke-width="2" opacity=".5"/>' for i in range(29))
    bulbs = []
    for i in range(14):
        t = i / 13
        x = 900 + t * 1020
        y = 170 + math.sin(t * math.pi) * 60
        bulbs.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="6" fill="#FFE6B8"/>' + glow("cr-bulb", round(x), round(y), 30))
    body = [
        '<rect width="1920" height="760" fill="url(#cr-sky)"/>',
        glow("cr-sun", 1720, 380, 700, 260), '<circle cx="1720" cy="388" r="48" fill="#FFF0C8" opacity=".9"/>',
        f'<g filter="url(#b4)" opacity=".75">{canopy(rnd, 1250, 380, 760, 30, 50, "#8A6158", 30, 90)}</g>',
        f'<g filter="url(#b1)">{canopy(rnd, 1300, 410, 800, 24, 50, "#5A3C36", 30, 80)}</g>',
        '<path d="M900 170Q1410 290 1920 170" stroke="#2A1A12" stroke-width="2" fill="none" opacity=".6"/>',
        "".join(bulbs),
        '<g mask="url(#cr-rm)"><path d="M0 392H1920V408H0Z" fill="url(#cr-rail)"/><path d="M0 440H1920V452H0Z" fill="url(#cr-rail)"/>',
        "".join(f'<rect x="{x}" y="392" width="{22 if x % 480 == 60 else 7}" height="{top - 392}" fill="#24150C"/>' for x in range(60, 1920, 60)),
        '</g>',
        f'<path d="M0 {top}H1920V760H0Z" fill="url(#cr-deck)"/>', planks,
        f'<path d="M0 {top}H1920" stroke="#F7C98A" stroke-width="2" opacity=".45"/>',
        '<ellipse cx="1330" cy="548" rx="420" ry="30" fill="#140A04" opacity=".35" filter="url(#b8)"/>',
        pet("kabuki", 990, 552, 270, "#FFD08A"),
        pet("melo", 1170, 556, 390, "#FFD08A"),
        pet("kaia-loaf", 1530, 552, 210, "#FFD08A"),
    ]
    return svg("".join(body), defs)


# ---------------------------------------------------------------- Sunday Funnies

INK = "#1D1B18"


def sunday_funnies():
    defs = ('<pattern id="sf-dot" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="7" cy="7" r="3.4" fill="#E0412E"/></pattern>'
            '<pattern id="sf-dot2" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="7" cy="7" r="2.2" fill="#E0412E"/></pattern>'
            '<pattern id="sf-ydot" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(15)"><circle cx="6" cy="6" r="2.6" fill="#F2B02A"/></pattern>'
            + vgrad("sf-m1", [(0, "#fff", 0), (1, "#fff", 1)]) + '<mask id="sf-mk"><rect width="1920" height="760" fill="url(#sf-m1)"/></mask>'
            + '<clipPath id="sf-panel"><rect x="96" y="196" width="1728" height="360"/></clipPath>')
    cloud = lambda x, y, s: (f'<path transform="translate({x} {y}) scale({s})" fill="#F6F0E0" stroke="{INK}" stroke-width="3" stroke-linejoin="round" '
                             'd="M0 0C-10 -26 20 -40 40 -28C50 -52 92 -54 104 -30C126 -44 156 -30 150 -6C170 0 166 20 150 22H6C-14 22 -20 6 0 0Z"/>')
    bird = (f'<g transform="translate(1430 340) rotate(-12) scale(1.25)" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'
            '<path d="M-6 -8C-8 -30 4 -40 18 -38C12 -26 10 -16 8 -6Z" fill="#E9B814"/>'
            '<path d="M-16 2L-32 -6L-29 4L-34 10Z" fill="#F7CB1F"/>'
            '<ellipse cx="0" cy="2" rx="18" ry="12" fill="#F7CB1F"/><circle cx="16" cy="-6" r="10" fill="#F7CB1F"/>'
            '<path d="M25 -8L33 -5L25 -2" fill="#E8862A"/><circle cx="18" cy="-8" r="1.6" fill="' + INK + '" stroke="none"/>'
            '<path d="M-2 -4C2 -28 16 -40 30 -36C22 -24 16 -12 12 -2Z" fill="#F7CB1F"/></g>'
            f'<path d="M1382 358C1350 370 1318 364 1296 350" stroke="{INK}" stroke-width="2.5" fill="none" stroke-dasharray="2 10" stroke-linecap="round"/>')
    house = (f'<g transform="translate(1330 450)" fill="{INK}">'
             '<path fill-rule="evenodd" d="M-52 2V-58L0 -100L52 -58V2ZM-17 2V-26A17 17 0 0 1 17 -26V2Z"/>'
             '<path d="M-64 -52L0 -106L64 -52L58 -46L0 -94L-58 -46Z"/>'
             '<path d="M-17 2V-26A17 17 0 0 1 17 -26V2Z" fill="#3A2A22"/></g>')
    body = [
        '<rect width="1920" height="760" fill="#F2EBDA"/>',
        '<g clip-path="url(#sf-panel)"><g transform="translate(0 30)">',
        '<rect x="96" y="120" width="1728" height="460" fill="#F7D774"/>',
        '<rect x="96" y="120" width="1728" height="460" fill="url(#sf-ydot)" opacity=".7"/>',
        '<rect x="96" y="330" width="1728" height="220" fill="url(#sf-dot2)" opacity=".9" mask="url(#sf-mk)"/>',
        '<rect x="96" y="420" width="1728" height="130" fill="url(#sf-dot)" mask="url(#sf-mk)"/>',
        '<circle cx="1180" cy="470" r="120" fill="#E0412E"/>',
        '<circle cx="1180" cy="470" r="120" fill="none" stroke="' + INK + '" stroke-width="3"/>',
        cloud(1540, 230, 1.1), cloud(860, 250, .9),
        f'<path d="M640 550C760 470 980 420 1180 410C1420 400 1600 450 1840 520V560H640Z" fill="{INK}"/>',
        house,
        bird,
        '</g></g>',
        f'<rect x="96" y="196" width="1728" height="360" fill="none" stroke="{INK}" stroke-width="6"/>',
    ]
    return svg("".join(body), defs)


SCENES = {
    "tobacco-road": tobacco_road, "purple-reign": purple_reign, "buzz-city": buzz_city, "camden-yards": camden_yards,
    "game-day": game_day, "queen-city": queen_city, "careena": careena, "sunday-funnies": sunday_funnies, "the-crew": the_crew,
}
