# Hero backdrops, one per theme: 1920x760 SVG, art weighted to the right so the hero copy
# on the left sits over sky. gen.py fades the bottom into the theme base colour.
import math
import random

W, H = 1920, 760


def svg(body, defs="", css=""):
    style = f"<style>{css}</style>" if css else ""
    return (f'<svg viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">'
            f'{style}<defs>{BLURS}{defs}</defs>{body}</svg>')


# Live ambience: the stage carries data-tod (dawn, day, golden, dusk, night). Colours that change
# with the light are CSS variables set per time of day; each palette lists them in that order.
TODS = ("dawn", "day", "golden", "dusk", "night")


def tod_css(table):
    """table: {var: (dawn, day, golden, dusk, night)} -> rules setting each var on .art per time of day."""
    return "".join(f'[data-tod="{t}"] .art{{{";".join(f"--{k}:{v[i]}" for k, v in table.items())}}}'
                   for i, t in enumerate(TODS))


def tgrad(gid, offsets, base, x2=0, y2=1):
    """Gradient whose stops read --{gid}0, --{gid}1... falling back to the base colours."""
    stops = "".join(f'<stop offset="{o}" style="stop-color:var(--{gid}{i},{c})"/>' for i, (o, c) in enumerate(zip(offsets, base)))
    return f'<linearGradient id="{gid}" x1="0" y1="0" x2="{x2}" y2="{y2}">{stops}</linearGradient>'


def stops_css(gid, pal):
    """pal: per-time-of-day lists of stop colours for tgrad(gid)."""
    return tod_css({f"{gid}{i}": tuple(p[i] for p in pal) for i in range(len(pal[0]))})


# Foliage takes its colour from the season (--leaf1..3, set in ambience.css) and darkens with the light.
def foliage(n):
    return f"color-mix(in srgb, var(--leaf{n}) var(--lit), var(--shade, #06080C))"


def moon(cx, cy, r=26, color="#F4EEE2", gid=None):
    g = glow(gid, cx, cy, r * 7) if gid else ""
    return f'<g class="amb-moon">{g}<circle cx="{cx}" cy="{cy}" r="{r}" fill="{color}"/></g>'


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
    return f'<g class="amb-lit">{"".join(out)}</g>'


def canopy(rnd, cx, cy, rx, ry, n, fill, rmin=40, rmax=110, cls="amb-leaf"):
    out = []
    n, rmin, rmax = n * 5, rmin * .45, rmax * .45
    for _ in range(n):
        a = rnd.random() * math.tau
        d = rnd.random() ** 0.6
        r = rnd.uniform(rmin, rmax)
        out.append(f'<circle cx="{cx + math.cos(a) * rx * d:.0f}" cy="{cy + math.sin(a) * ry * d:.0f}" r="{r:.0f}"/>')
    return f'<g class="{cls}" style="fill:{fill}">{"".join(out)}</g>'


def stars(rnd, n, y1, op=0.7):
    return '<g class="amb-stars">' + "".join(f'<circle cx="{rnd.uniform(700, W):.0f}" cy="{rnd.uniform(0, y1):.0f}" r="{rnd.uniform(.6, 1.6):.1f}" '
                   f'fill="#F4EEFF" opacity="{rnd.uniform(.2, op):.2f}"/>' for _ in range(n)) + '</g>'


# ---------------------------------------------------------------- Tobacco Road

def old_well(cx, base):
    s = []
    s.append(f'<g transform="translate({cx} {base})">')
    s.append('<ellipse class="amb-lit" cx="0" cy="-150" rx="190" ry="120" fill="url(#tr-lamp)"/>')
    for x in (-112, -38, 38, 112):
        s.append(f'<rect x="{x - 9}" y="-248" width="18" height="168" fill="var(--tr-in)"/>')
    s.append('<path d="M-22 -80L-14 -132H14L22 -80Z" fill="var(--tr-dk)"/><ellipse cx="0" cy="-136" rx="34" ry="8" fill="var(--tr-dk)"/>')
    for x in (-168, -78, 78, 168):
        s.append(f'<rect x="{x - 13}" y="-252" width="26" height="174" fill="url(#tr-col)"/>'
                 f'<rect x="{x - 19}" y="-262" width="38" height="12" fill="var(--tr-trim)"/><rect x="{x - 18}" y="-90" width="36" height="12" fill="var(--tr-trim)"/>')
    s.append('<path d="M-230 -78H230V-56H-230Z" fill="var(--tr-step1)"/><path d="M-252 -56H252V-30H-252Z" fill="var(--tr-step2)"/>'
             '<path d="M-276 -30H276V0H-276Z" fill="var(--tr-step3)"/>')
    s.append('<path d="M-206 -298H206V-262H-206Z" fill="var(--tr-trim)"/><path d="M-222 -310H222V-296H-222Z" fill="var(--tr-dk)"/>')
    s.append('<path d="M-196 -308C-188 -404 -96 -436 0 -438C96 -436 188 -404 196 -308Z" fill="url(#tr-dome)"/>')
    s.append('<path d="M-6 -436V-460M-12 -452H12" stroke="var(--tr-dk)" stroke-width="5"/><circle cx="0" cy="-464" r="7" fill="var(--tr-dk)"/>')
    s.append('<path d="M-194 -312C-186 -400 -96 -432 0 -434" fill="none" stroke="#9CC4E6" stroke-width="2.5" opacity=".45"/>')
    s.append('</g>')
    return "".join(s)


TR_SKY = [  # dawn, day, golden, dusk, night
    ["#1E2F55", "#4A6A9A", "#9DB6D8", "#E8C9C0", "#F7D7B0"],
    ["#3F86C6", "#5C9FD8", "#8EC1E6", "#BFDDF2", "#E4F0F8"],
    ["#2E5F98", "#5E8DBE", "#B7BCC0", "#F0C48E", "#F8B072"],
    ["#12284A", "#2B5A8A", "#6EA3D0", "#B4D0E6", "#F1D2B4"],
    ["#040A16", "#081630", "#10264A", "#1A3658", "#243E5E"],
]
# The Old Well is white marble: lit by day, a navy silhouette after dark.
TR_WELL = {
    "tr-col0": ("#7C98B8", "#F4F7FA", "#F6E6D2", "#5A7898", "#24476B"),
    "tr-col1": ("#4A6688", "#C9D6E2", "#D8BFA6", "#2E4A68", "#132A42"),
    "tr-col2": ("#2E4868", "#8EA4BA", "#A08A78", "#1E3450", "#0D1C2D"),
    "tr-dome0": ("#6A86A8", "#E8EEF4", "#F2DCC2", "#4A6888", "#2B5277"),
    "tr-dome1": ("#22385A", "#8AA2BC", "#9A8270", "#14263E", "#0D1B2B"),
    "tr-in": ("#2E4A6A", "#7E96B0", "#8A7466", "#1E3858", "#1A3550"),
    "tr-trim": ("#3A5676", "#D8E2EC", "#E2CCB4", "#22385A", "#0E1D2E"),
    "tr-dk": ("#1E3452", "#5E7690", "#6A5648", "#12223A", "#0C1928"),
    "tr-step1": ("#2A4464", "#B8C6D4", "#C8B098", "#1A2E48", "#0D1B2B"),
    "tr-step2": ("#22385A", "#A2B2C2", "#B49C86", "#15283E", "#0B1726"),
    "tr-step3": ("#1A2E4A", "#8C9CAE", "#9C8672", "#102036", "#09131F"),
    "tr-lawn0": ("#1E3A40", "#3E6A3A", "#4A5A34", "#162E3C", "#0C1C2C"),
    "tr-lawn1": ("#0C1A24", "#1E3A1E", "#24301A", "#0A1520", "#050C16"),
    "shade": ("#0A1424", "#1A2A1A", "#2A1E14", "#081220", "#03070E"),
}


def tobacco_road():
    rnd = random.Random(7)
    sky = [0, .3, .55, .74, .86]
    defs = (tgrad("tr-sky", sky, TR_SKY[3])
            + rgrad("tr-sun", "#FFD7A6", .75, .25) + rgrad("tr-lamp", "#FFC77A", .55, .15) + rgrad("tr-bulb", "#FFE2B0", 1, .4)
            + rgrad("tr-moon", "#DCEBFF", .35, .06)
            + '<linearGradient id="tr-col" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--tr-col0)"/>'
              '<stop offset=".35" style="stop-color:var(--tr-col1)"/><stop offset="1" style="stop-color:var(--tr-col2)"/></linearGradient>'
            + '<linearGradient id="tr-dome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--tr-dome0)"/>'
              '<stop offset="1" style="stop-color:var(--tr-dome1)"/></linearGradient>'
            + '<linearGradient id="tr-lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--tr-lawn0)"/>'
              '<stop offset="1" style="stop-color:var(--tr-lawn1)"/></linearGradient>'
            + '<pattern id="tr-arg" width="160" height="240" patternUnits="userSpaceOnUse">'
              '<path d="M80 0L160 120L80 240L0 120Z" fill="none" stroke="#DCEBF7" stroke-width="1.2"/>'
              '<path d="M0 0L160 240M160 0L0 240" stroke="#DCEBF7" stroke-width="1" stroke-dasharray="6 10"/></pattern>'
            + vgrad("tr-argm", [(0, "#fff", .9), (.7, "#fff", 0)])
            + '<mask id="tr-am"><rect width="1920" height="760" fill="url(#tr-argm)"/></mask>')
    body = [
        '<rect width="1920" height="760" fill="url(#tr-sky)"/>',
        f'<g class="amb-sun">{glow("tr-sun", 1300, 640, 900, 360)}</g>',
        '<rect width="1920" height="760" fill="url(#tr-arg)" opacity=".07" mask="url(#tr-am)"/>',
        stars(rnd, 50, 220, .5),
        moon(1560, 150, 24, "#EEF4FF", "tr-moon"),
        f'<g filter="url(#b4)" opacity=".75">{canopy(rnd, 1000, 600, 600, 30, 40, foliage(1), 30, 70)}</g>',
        f'<g filter="url(#b2)">{canopy(rnd, 1250, 620, 760, 26, 46, foliage(2), 30, 80)}</g>',
        '<path d="M0 640C400 618 1100 612 1920 630V760H0Z" fill="url(#tr-lawn)"/>',
        '<path d="M1180 760L1288 648H1352L1460 760Z" fill="#1C344A" opacity=".55"/>',
        old_well(1320, 652),
        f'<g filter="url(#b2)">{canopy(rnd, 1860, 250, 150, 200, 34, foliage(3), 60, 130)}</g>',
        '<path d="M1800 760L1812 420C1814 380 1830 380 1834 420L1848 760Z" fill="#07111C"/>',
        '<path d="M1010 650V520M1630 652V530" stroke="#08121E" stroke-width="6"/>',
        '<rect x="1000" y="506" width="20" height="18" rx="4" fill="#3A4656"/><rect x="1620" y="516" width="20" height="18" rx="4" fill="#3A4656"/>',
        '<g class="amb-lit">',
        '<rect x="1000" y="506" width="20" height="18" rx="4" fill="#FFE2B0"/><rect x="1620" y="516" width="20" height="18" rx="4" fill="#FFE2B0"/>',
        glow("tr-bulb", 1010, 515, 46), glow("tr-bulb", 1630, 525, 46),
        glow("tr-lamp", 1010, 520, 220, 140), glow("tr-lamp", 1630, 530, 220, 140),
        '</g>',
    ]
    return svg("".join(body), defs, stops_css("tr-sky", TR_SKY) + tod_css(TR_WELL))


# ---------------------------------------------------------------- Purple Reign

def baltimore(rnd, base):
    out = []
    far = [(1000, 70, 90), (1070, 60, 130), (1140, 90, 100), (1560, 80, 120), (1640, 70, 160), (1720, 100, 110), (1820, 80, 140), (1890, 60, 100)]
    for x, w, h in far:
        out.append(f'<rect x="{x}" y="{base - h}" width="{w}" height="{h}" fill="var(--pr-far)"/>')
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


# Baltimore stays purple all day: lavender by day, violet at dusk, ink at night.
PR_SKY = [
    ["#2A2050", "#5A4A8A", "#B28AB4", "#F0B4A8", "#2A1E48"],
    ["#5A50B0", "#8478CC", "#B8AEE4", "#DCD2F0", "#4A3C7E"],
    ["#3A2A6E", "#7A5A9E", "#D08A9A", "#F4B482", "#3A2650"],
    ["#120B26", "#2E1B55", "#6A3A80", "#C0668A", "#1A1030"],
    ["#07050F", "#150D2A", "#33205A", "#6A4688", "#140C24"],
]
PR_BLD = [["#3A2C60", "#22183E"], ["#6A5C9C", "#45387A"], ["#4A3266", "#2E1E48"], ["#2A1C4A", "#170F2C"], ["#21173C", "#120C22"]]
PR_WATER = [
    ["#5A4A88", "#2A1E4A", "#100A1E"],
    ["#7C70C0", "#4A3E86", "#221A4A"],
    ["#A06A9A", "#4A2E5E", "#1A1028"],
    ["#4A2E66", "#1E1236", "#0A0614"],
    ["#2A1A48", "#120B22", "#07050D"],
]


def purple_reign():
    rnd = random.Random(11)
    base = 520
    defs = (tgrad("pr-sky", [0, .38, .6, .68, .69], PR_SKY[4])
            + tgrad("pr-bld", [0, 1], PR_BLD[4], 1, 0)
            + tgrad("pr-water", [0, .4, 1], PR_WATER[4])
            + rgrad("pr-moon", "#E8E0FF", .5, .08) + rgrad("pr-red", "#FF5A4A", .8, .2) + rgrad("pr-gold", "#F0BE5A", .55, .12))
    sky = baltimore(rnd, base)
    sign = ('<rect x="1720" y="470" width="160" height="50" fill="#120C22"/><rect x="1740" y="448" width="120" height="24" fill="#120C22"/>'
            + glow("pr-red", 1800, 460, 110, 40)
            + '<text x="1800" y="468" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="26" fill="#FF7A6A">Domino Sugars</text>')
    body = [
        '<rect width="1920" height="760" fill="url(#pr-sky)"/>',
        stars(rnd, 90, 330),
        f'<g class="amb-moon">{glow("pr-moon", 1840, 250, 190)}<circle cx="1840" cy="250" r="26" fill="#EEE8FF"/></g>',
        f'<g class="amb-lit">{glow("pr-gold", 1440, base, 760, 110)}</g>',
        sky, sign,
        f'<rect y="{base}" width="1920" height="{760 - base}" fill="url(#pr-water)"/>',
        f'<g transform="translate(0 {2 * base}) scale(1 -1)" opacity=".3" filter="url(#b4)">{sky}{sign}</g>',
        '<g filter="url(#b2)" opacity=".8" class="amb-lit">'
        + "".join(f'<rect x="{rnd.randint(1240, 1900)}" y="{rnd.randint(base + 6, base + 30)}" width="{rnd.randint(2, 5)}" height="{rnd.randint(40, 130)}" fill="{rnd.choice(["#FFD58A", "#C6B4FF", "#F0BE5A"])}"/>' for _ in range(50))
        + '</g>',
        glow("pr-red", 1800, base + 60, 30, 90),
        '<g stroke="#D8C8FF" stroke-width="1.4" opacity=".16">'
        + "".join(f'<path d="M{rnd.randint(900, 1880)} {y}h{rnd.randint(40, 160)}"/>' for y in range(base + 8, 760, 8)) + '</g>',
        ship(1080, base + 24),
    ]
    css = stops_css("pr-sky", PR_SKY) + stops_css("pr-bld", PR_BLD) + stops_css("pr-water", PR_WATER)
    return svg("".join(body), defs, css + tod_css({"pr-far": ("#4A3A78", "#8A7CC0", "#6A4A7E", "#2E2050", "#2B1E4C")}))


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
    defs = ('<radialGradient id="bz-bg" cx=".62" cy=".42" r=".75"><stop offset="0" style="stop-color:var(--bz-bg0)"/>'
            '<stop offset=".55" style="stop-color:var(--bz-bg1)"/><stop offset="1" style="stop-color:var(--bz-bg2)"/></radialGradient>'
            + vgrad("bz-wall", [(0, "#5FF0EA"), (.5, "#22B8BC"), (1, "#0E7F8C")])
            + rgrad("bz-teal", "#33D1CF", .4, .1) + rgrad("bz-moon", "#BFFFFA", .3, .05) + rgrad("bz-purp", "#8B5BFF", .45, .1)
            + '<pattern id="bz-pin" width="22" height="760" patternUnits="userSpaceOnUse">'
              '<rect width="2" height="760" fill="#8C74E0"/></pattern>')
    body = [
        '<rect width="1920" height="760" fill="url(#bz-bg)"/>',
        '<rect width="1920" height="760" fill="url(#bz-pin)" opacity=".16"/>',
        stars(random.Random(5), 50, 300, .6),
        moon(1040, 230, 24, "#E8FFFD", "bz-moon"),
        glow("bz-purp", 1240, 330, 620, 340),
        glow("bz-teal", 1920, 0, 520, 320), glow("bz-teal", 1920, 760, 520, 260),
        honeycomb(),
    ]
    # Purple all day: violet by daylight, magenta at golden hour, near-black indigo at night.
    return svg("".join(body), defs, tod_css({
        "bz-bg0": ("#6A3A9A", "#7454D8", "#B04A9E", "#4A2390", "#2C1A6E"),
        "bz-bg1": ("#3A1E70", "#5236B0", "#5E2480", "#2C1466", "#1A0E48"),
        "bz-bg2": ("#180C40", "#2C1A6A", "#2A1250", "#170B40", "#0C0626"),
    }))


QC_SKY = [
    ["#2A3458", "#7A7A9E", "#D8A496", "#F2C29A"],
    ["#3C78BA", "#6EA2D6", "#A8CBEA", "#DDE9F2"],
    ["#4A5A84", "#A08AA0", "#E8A878", "#F6C88A"],
    ["#141A33", "#3A3A66", "#9A5E70", "#E49A6A"],
    ["#07090E", "#121823", "#242C3A", "#4A4440"],
]
# Uptown by daylight is slate glass against blue; after dark it's a silhouette.
QC = {
    "qc-body": ("#1E2438", "#2C394C", "#2A2630", "#161A2A", "#0F131C"),
    "qc-far": ("#3A4262", "#6E86A2", "#5A4E5E", "#262640", "#1A202B"),
    "qc-ground0": ("#121626", "#1A2230", "#1A1418", "#0E101C", "#0B0D13"),
    "shade": ("#0A0E18", "#141C14", "#1A1410", "#080A12", "#05070A"),
}


def queen_city():
    rnd = random.Random(3)
    defs = (tgrad("qc-sky", [0, .45, .72, .84], QC_SKY[4])
            + rgrad("qc-moon", "#F2EBDD", .35, .06) + rgrad("qc-haze", "#E9B77A", .5, .12) + rgrad("qc-bokeh", "#FFD9A0", .7, .3)
            + '<linearGradient id="qc-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--qc-ground0)"/>'
              '<stop offset="1" stop-color="#06070A"/></linearGradient>')
    body = [
        '<rect width="1920" height="760" fill="url(#qc-sky)"/>',
        stars(rnd, 70, 320, .45),
        moon(1760, 260, 26, "#F4EEE2", "qc-moon"),
        f'<g class="amb-lit">{glow("qc-haze", 1300, 640, 900, 140)}</g>',
        charlotte(rnd, 640, "var(--qc-body)", "#E8D6B8", .25, "#F6EEDC", ["#F3D9A6", "#F7E7C6", "#D9DEE8"], "var(--qc-far)", .72),
        '<rect y="636" width="1920" height="124" fill="url(#qc-ground)"/>',
        f'<g filter="url(#b2)" opacity=".9">{canopy(rnd, 860, 690, 160, 30, 20, foliage(3), 30, 70)}{canopy(rnd, 1840, 680, 140, 40, 20, foliage(3), 30, 80)}</g>',
        '<g filter="url(#b16)" class="amb-lit">'
        + "".join(f'<circle cx="{rnd.randint(900, 1900)}" cy="{rnd.randint(660, 740)}" r="{rnd.randint(10, 26)}" fill="url(#qc-bokeh)" opacity="{rnd.uniform(.3, .8):.2f}"/>' for _ in range(22))
        + '</g>',
    ]
    return svg("".join(body), defs, stops_css("qc-sky", QC_SKY) + tod_css(QC))


# ---------------------------------------------------------------- Camden Yards

def warehouse(rnd):
    """B&O Warehouse receding to the left: near end at x=1920, far end at x=880."""
    x0, x1 = 880, 1960
    t0, t1 = 430, 150
    b0, b1 = 600, 640
    lit = []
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
            d = f'M{xa:.1f} {pa1:.1f}L{xb:.1f} {pb1:.1f}L{xb:.1f} {pb2:.1f}L{xa:.1f} {pa2:.1f}Z'
            out.append(f'<path d="{d}" fill="#2A140E" opacity=".75"/>')
            if rnd.random() < .18:
                lit.append(f'<path d="{d}" fill="#FFC46B" opacity=".9"/>')
    return "".join(out) + f'<g class="amb-lit">{"".join(lit)}</g>'


def light_tower(x, top, base):
    s = [f'<g fill="#120A0A" stroke="#120A0A">',
         f'<path d="M{x - 10} {base}L{x - 4} {top + 60}H{x + 4}L{x + 10} {base}Z" stroke="none"/>',
         f'<rect x="{x - 56}" y="{top}" width="112" height="62" stroke="none"/>']
    bulbs = "".join(f'<circle cx="{x - 45 + c * 15}" cy="{top + 12 + r * 19}" r="6"/>' for r in range(3) for c in range(7))
    s.append(f'<g fill="#5A5248" stroke="none">{bulbs}</g></g>')
    s.append(f'<g class="amb-lit cy-tower"><g fill="#FFF2D2">{bulbs}</g>'
             f'<ellipse cx="{x}" cy="{top + 31}" rx="150" ry="90" fill="url(#cy-flood)"/></g>')
    return "".join(s)


CY_SKY = [
    ["#2A3560", "#6A6A90", "#D89A90", "#F2C0A0", "#F8DCC0"],
    ["#2F6FB0", "#5E95CC", "#9CC2E4", "#C8DDEE", "#E6EEF2"],
    ["#1E3557", "#5C6A86", "#D98C5A", "#F2B36E", "#F8D59A"],
    ["#121C38", "#3A3560", "#8A4A5A", "#C86A48", "#E0905A"],
    ["#05080F", "#0B1428", "#152240", "#1E2E4E", "#2A3A58"],
]
CY_BRICK = [
    ["#5A2A1C", "#7A3824", "#8E4428"],
    ["#8A3E28", "#B0502E", "#C86038"],
    ["#7A3624", "#A4492B", "#C55C33"],
    ["#4A2216", "#62301E", "#743A24"],
    ["#2E140E", "#3C1C12", "#4A2216"],
]


def camden_yards():
    rnd = random.Random(9)
    defs = (tgrad("cy-sky", [0, .38, .6, .78, .88], CY_SKY[2])
            + tgrad("cy-brick", [0, .5, 1], CY_BRICK[2], 1, 0)
            + rgrad("cy-sun", "#FFE0A0", .9, .35) + rgrad("cy-flood", "#FFF0C8", .55, .12) + rgrad("cy-moon", "#E6ECFF", .3, .05)
            + '<linearGradient id="cy-grass" x1="0" y1="0" x2="0" y2="1">'
              '<stop offset="0" style="stop-color:color-mix(in srgb, var(--grass) var(--lit), #050805)"/><stop offset="1" stop-color="#0F1A0C"/></linearGradient>')
    stripes = "".join(f'<path d="M{-400 + i * 180} 760L{620 + i * 60} 612L{650 + i * 60} 612L{-310 + i * 180} 760Z" fill="#5A7A3C" opacity=".22"/>' for i in range(0, 22, 2))
    body = [
        '<rect width="1920" height="760" fill="url(#cy-sky)"/>',
        stars(random.Random(19), 60, 300, .5),
        moon(1200, 220, 22, "#EEF2FF", "cy-moon"),
        f'<g class="amb-sun">{glow("cy-sun", 700, 560, 700, 300)}<circle cx="700" cy="560" r="48" fill="#FFE7B4" opacity=".85"/></g>',
        '<path d="M560 610L560 520C640 500 760 496 860 500L880 610Z" fill="var(--cy-stand)" opacity=".85"/>',
        '<path d="M0 610V560C140 520 320 510 520 520L560 610Z" fill="var(--cy-stand)" opacity=".8"/>',
        warehouse(rnd),
        light_tower(700, 300, 560), light_tower(1060, 250, 560),
        '<rect y="606" width="1920" height="12" fill="#1F3A24"/>',
        '<rect y="612" width="1920" height="148" fill="url(#cy-grass)"/>',
        stripes,
        '<path d="M0 612H1920" stroke="#F6D7A0" stroke-width="2" opacity=".35"/>',
        '<path d="M880 430V380M920 418V372" stroke="#2A1610" stroke-width="3"/>',
        '<path d="M880 382h30v16h-30z" fill="#DF4601"/><path d="M920 374h30v16h-30z" fill="#1A1A1A"/>',
    ]
    css = stops_css("cy-sky", CY_SKY) + stops_css("cy-brick", CY_BRICK)
    return svg("".join(body), defs, css + tod_css({"cy-stand": ("#2A2030", "#4A4A5A", "#2C1C1E", "#1A1220", "#0C0A10")}))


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


def ball(x, y, size, rim, cls=""):
    return (f'<svg class="{cls}" x="{x}" y="{y - size}" width="{size}" height="{size}" viewBox="0 0 40 40" overflow="visible" style="--rim:{rim}">'
            '<use href="#ball" width="40" height="40"/></svg>')


def careena_spot():
    """Careena's end of the window seat: a folded throw and her pillow, with a dent where she sits."""
    return ('<g transform="translate(1238 0)">'
            '<path d="M0 470C40 462 120 460 168 466C176 476 176 494 168 504H4C-4 494 -6 480 0 470Z" fill="#D9A3B2"/>'
            '<path d="M2 482H170M4 494H168" stroke="#B8708A" stroke-width="3" opacity=".8"/>'
            '<path d="M30 466V504M70 462V504M110 462V504M150 464V504" stroke="#F4D6DE" stroke-width="2" opacity=".55"/>'
            '<path d="M0 470C40 462 120 460 168 466" stroke="var(--rim, #FFE6DE)" stroke-width="2" fill="none" opacity=".5"/>'
            '<path d="M122 456C108 426 134 414 146 430C158 414 186 426 170 456C162 470 150 476 146 478C142 476 130 470 122 456Z" fill="#F1C4CE"/>'
            '</g>')


def tipping_pot(x, y):
    """A little potted plant on its way off the windowsill."""
    return (f'<g transform="translate({x} {y}) rotate(-24)">'
            '<path d="M-12 0H12L9 -20H-9Z" fill="#C8704A"/><rect x="-13" y="-24" width="26" height="6" rx="2" fill="#A85A3A"/>'
            '<path d="M0 -24C-4 -36 -14 -40 -18 -46M0 -24C2 -38 8 -44 14 -50M0 -24C0 -34 -2 -44 2 -54" stroke="#4E7A3A" stroke-width="4" fill="none" stroke-linecap="round"/>'
            '</g>')


def leaf(x, y, s, rot, fill):
    return (f'<path transform="translate({x} {y}) rotate({rot}) scale({s})" fill="{fill}" '
            'd="M0 0C-40 -30 -60 -90 -30 -150C-10 -180 20 -180 40 -150C70 -100 50 -30 0 0ZM-6 -20C-10 -60 -8 -110 4 -158" />')


CA_WALL = [
    ["#4A2234", "#663046", "#542638"],
    ["#5E2C40", "#7E3E56", "#6A3248"],
    ["#4E2234", "#6E3248", "#5A283A"],
    ["#3A1828", "#56243A", "#46202E"],
    ["#2A1020", "#3E1A2C", "#341624"],
]
CA_OUT = [
    ["#B8B4DA", "#F2C8C8", "#F8DCD0", "#E0A0A8"],
    ["#8EC0EA", "#B8DAF2", "#E2EEF4", "#C6DCEA"],
    ["#F1C4C4", "#F8DCD0", "#EFA7B0", "#C9708A"],
    ["#4A4A8A", "#9A7AAE", "#E09AA8", "#B8607E"],
    ["#0E1230", "#1A2048", "#2A2A58", "#3A3060"],
]


def careena():
    defs = (tgrad("ca-wall", [0, .6, 1], CA_WALL[2])
            + tgrad("ca-out", [0, .5, .78, 1], CA_OUT[2])
            + rgrad("ca-sun", "#FFF1DE", .9, .4) + rgrad("ca-lamp", "#FFC9A8", .45, .12)
            + vgrad("ca-cush", [(0, "#EAA9B4"), (1, "#B8627A")])
            + vgrad("ca-seat", [(0, "#7A3A50"), (1, "#3A1826")])
            + '<linearGradient id="ca-fold" x1="0" x2="1"><stop offset="0" stop-color="#8E4560"/><stop offset=".25" stop-color="#B0607C"/>'
              '<stop offset=".5" stop-color="#8A4058"/><stop offset=".75" stop-color="#AA5A76"/><stop offset="1" stop-color="#7E3A52"/></linearGradient>'
            + '<clipPath id="ca-win"><path d="M1170 480V250C1170 160 1280 100 1400 100C1520 100 1630 160 1630 250V480Z"/></clipPath>')
    body = [
        '<rect width="1920" height="760" fill="url(#ca-wall)"/>',
        f'<g class="amb-lit">{glow("ca-lamp", 420, 300, 600, 380)}</g>',
        f'<g class="amb-sun">{glow("ca-sun", 1400, 420, 640, 300)}</g>',
        '<g clip-path="url(#ca-win)">',
        '<rect x="1160" y="90" width="480" height="400" fill="url(#ca-out)"/>',
        stars(random.Random(23), 90, 330, .8),
        f'<g class="amb-sun">{glow("ca-sun", 1420, 420, 260, 140)}</g>',
        f'<path d="M1160 420C1260 390 1340 398 1420 410C1500 392 1580 386 1640 400V490H1160Z" style="fill:{foliage(1)}" opacity=".7"/>',
        f'<path d="M1160 446C1260 424 1360 436 1440 442C1530 428 1600 424 1640 432V490H1160Z" style="fill:{foliage(2)}" opacity=".8"/>',
        '<path class="amb-moon" d="M1530 170A26 26 0 1 0 1556 206A21 21 0 0 1 1530 170Z" fill="#FFF6EE" opacity=".92"/>',
        '</g>',
        '<path d="M1170 480V250C1170 160 1280 100 1400 100C1520 100 1630 160 1630 250V480" fill="none" stroke="#EECDCB" stroke-width="14"/>',
        '<path d="M1400 106V480M1176 300H1624" stroke="#EECDCB" stroke-width="7"/>',
        '<path d="M1140 474H1660V494H1140Z" fill="#F1D2D0"/>',
        '<path d="M1060 70H1740" stroke="#2E1420" stroke-width="6" stroke-linecap="round"/>',
        '<path d="M1070 74H1190C1186 200 1178 340 1196 520H1060Z" fill="url(#ca-fold)"/>',
        '<path d="M1610 74H1730V520H1604C1622 340 1614 200 1610 74Z" fill="url(#ca-fold)"/>',
        '<path d="M1010 520H1790V640H1010Z" fill="url(#ca-seat)"/>',
        '<rect x="1000" y="500" width="800" height="36" rx="18" fill="url(#ca-cush)"/>',
        tipping_pot(1196, 472),
        pet("kaia-swat", 1184, 480, 176, "#FFF0E2"),
        pet("melo-down", 1004, 514, 196, "#FFD9CC", 1.2),
        ball(978, 514, 34, "#FFD9CC", "melo-ball"),
        careena_spot(),
        pet("kabuki-loaf", 1396, 516, 250, "#FFF0E2"),
    ]
    return svg("".join(body), defs, stops_css("ca-wall", CA_WALL) + stops_css("ca-out", CA_OUT)
               + tod_css({"shade": ("#3A2A40", "#2A3A2A", "#4A2A30", "#2A1A30", "#0E0A18")}))


# ---------------------------------------------------------------- The Crew

CR_SKY = [
    ["#3A4670", "#A08AA8", "#F0B8A0", "#F8DCB8"],
    ["#3E7CC0", "#78A8D8", "#B4D2EC", "#E2EEF6"],
    ["#3B4A6B", "#B8735A", "#EFA35E", "#F9CF86"],
    ["#1A1E3A", "#4A3A66", "#A0587A", "#E0866A"],
    ["#05070F", "#0C1226", "#16203A", "#22304A"],
]
CR_DECK = [["#7A5034", "#22140C"], ["#A8744A", "#3A2414"], ["#9A6238", "#2A170D"], ["#5A3A26", "#1A0E08"], ["#3A2618", "#0E0805"]]


def the_crew():
    rnd = random.Random(4)
    defs = (tgrad("cr-sky", [0, .3, .5, .62], CR_SKY[2])
            + rgrad("cr-sun", "#FFE6B0", .95, .4) + rgrad("cr-bulb", "#FFD58F", .9, .3) + rgrad("cr-moon", "#E8EEFF", .3, .05)
            + tgrad("cr-deck", [0, 1], CR_DECK[2])
            + vgrad("cr-rail", [(0, "#3A2214"), (1, "#24150C")])
            + vgrad("cr-rmg", [(0, "#fff", 0), (.42, "#fff", 0), (.56, "#fff", 1)], 1, 0)
            + '<mask id="cr-rm"><rect width="1920" height="760" fill="url(#cr-rmg)"/></mask>')
    vx, top = 1300, 476
    planks = "".join(f'<path d="M{vx + (i - 14) * 24} {top}L{vx + (i - 14) * 150} 760" stroke="#2A170D" stroke-width="2" opacity=".5"/>' for i in range(29))
    bulbs, glows = [], []
    for i in range(14):
        t = i / 13
        x = 900 + t * 1020
        y = 170 + math.sin(t * math.pi) * 60
        # Bulb colours are variables so the Christmas lights can go multicolour.
        bulbs.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="6" style="fill:var(--bulb{i % 4}, #FFE6B8)"/>')
        glows.append(glow("cr-bulb", round(x), round(y), 30))
    body = [
        '<rect width="1920" height="760" fill="url(#cr-sky)"/>',
        stars(random.Random(29), 60, 300, .55),
        moon(1640, 120, 22, "#F2F4FF", "cr-moon"),
        f'<g class="amb-sun">{glow("cr-sun", 1720, 380, 700, 260)}<circle cx="1720" cy="388" r="48" fill="#FFF0C8" opacity=".9"/></g>',
        f'<g filter="url(#b4)" opacity=".75">{canopy(rnd, 1250, 380, 760, 30, 50, foliage(1), 30, 90)}</g>',
        f'<g filter="url(#b1)">{canopy(rnd, 1300, 410, 800, 24, 50, foliage(2), 30, 80)}</g>',
        '<path d="M900 170Q1410 290 1920 170" stroke="#2A1A12" stroke-width="2" fill="none" opacity=".6"/>',
        f'<g class="amb-lit">{"".join(glows)}</g>', f'<g class="cr-bulbs">{"".join(bulbs)}</g>',
        '<g mask="url(#cr-rm)"><path d="M0 392H1920V408H0Z" fill="url(#cr-rail)"/><path d="M0 440H1920V452H0Z" fill="url(#cr-rail)"/>',
        "".join(f'<rect x="{x}" y="392" width="{22 if x % 480 == 60 else 7}" height="{top - 392}" fill="#24150C"/>' for x in range(60, 1920, 60)),
        '</g>',
        f'<path d="M0 {top}H1920V760H0Z" fill="url(#cr-deck)"/>', planks,
        f'<path d="M0 {top}H1920" stroke="#F7C98A" stroke-width="2" opacity=".45"/>',
        '<ellipse cx="1330" cy="516" rx="420" ry="26" fill="#140A04" opacity=".35" filter="url(#b8)"/>',
        pet("kabuki-loaf", 944, 516, 220, "var(--cr-rim)"),
        pet("melo-tilt", 1170, 522, 380, "var(--cr-rim)"),
        ball(1290, 526, 46, "var(--cr-rim)", "melo-ball"),
        pet("kaia-zoom", 1600, 528, 160, "var(--cr-rim)", 1.2),
    ]
    css = stops_css("cr-sky", CR_SKY) + stops_css("cr-deck", CR_DECK)
    return svg("".join(body), defs, css + tod_css({
        "cr-rim": ("#FFD8C0", "#FFF6E8", "#FFD08A", "#E8B0A0", "#FFD58F"),
        "shade": ("#1A1420", "#1A2014", "#2A1810", "#120E1A", "#06060A"),
    }))


# ---------------------------------------------------------------- Sunday Funnies

INK = "#1D1B18"


def sunday_funnies():
    defs = ('<pattern id="sf-dot" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="7" cy="7" r="3.4" style="fill:var(--sf-dot)"/></pattern>'
            '<pattern id="sf-dot2" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="7" cy="7" r="2.2" style="fill:var(--sf-dot)"/></pattern>'
            '<pattern id="sf-ydot" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(15)"><circle cx="6" cy="6" r="2.6" style="fill:var(--sf-ydot)"/></pattern>'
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
    tree = (f'<g stroke="{INK}" stroke-width="3" stroke-linejoin="round"><path d="M1560 452V392" stroke-width="8" stroke-linecap="round"/>'
            f'<path class="amb-leaf" style="fill:var(--leaf1)" d="M1560 300C1592 298 1612 320 1608 346C1624 362 1614 392 1590 394C1580 408 1540 408 1530 394C1506 392 1496 362 1512 346C1508 320 1528 298 1560 300Z"/></g>')
    house = (f'<g transform="translate(1330 450)" fill="{INK}">'
             '<path fill-rule="evenodd" d="M-52 2V-58L0 -100L52 -58V2ZM-17 2V-26A17 17 0 0 1 17 -26V2Z"/>'
             '<path d="M-64 -52L0 -106L64 -52L58 -46L0 -94L-58 -46Z"/>'
             '<path d="M-17 2V-26A17 17 0 0 1 17 -26V2Z" fill="#3A2A22"/></g>')
    body = [
        '<rect width="1920" height="760" fill="#F2EBDA"/>',
        '<g clip-path="url(#sf-panel)"><g transform="translate(0 30)">',
        '<rect x="96" y="120" width="1728" height="460" style="fill:var(--sf-sky)"/>',
        '<rect x="96" y="120" width="1728" height="460" fill="url(#sf-ydot)" opacity=".7"/>',
        '<rect x="96" y="330" width="1728" height="220" fill="url(#sf-dot2)" opacity=".9" mask="url(#sf-mk)"/>',
        '<rect x="96" y="420" width="1728" height="130" fill="url(#sf-dot)" mask="url(#sf-mk)"/>',
        '<g class="amb-sun"><circle cx="1180" cy="470" r="120" style="fill:var(--sf-sun)"/>',
        '<circle cx="1180" cy="470" r="120" fill="none" stroke="' + INK + '" stroke-width="3"/></g>',
        f'<g class="amb-stars" fill="#F7D774" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round">'
        + "".join(f'<path transform="translate({x} {y}) scale({k})" d="M0 -14L4 -4L14 0L4 4L0 14L-4 4L-14 0L-4 -4Z"/>'
                  for x, y, k in ((760, 200, 1), (1010, 160, .7), (1320, 190, .8), (1700, 170, 1.1), (1480, 300, .6)))
        + '</g>',
        f'<g class="amb-moon"><path d="M1300 250A70 70 0 1 0 1370 340A56 56 0 0 1 1300 250Z" fill="#F7E9A8" stroke="{INK}" stroke-width="3"/></g>',
        cloud(1540, 230, 1.1), cloud(860, 250, .9),
        f'<path d="M640 550C760 470 980 420 1180 410C1420 400 1600 450 1840 520V560H640Z" fill="{INK}"/>',
        tree,
        house,
        bird,
        '</g></g>',
        f'<rect x="96" y="196" width="1728" height="360" fill="none" stroke="{INK}" stroke-width="6"/>',
    ]
    return svg("".join(body), defs, tod_css({
        "sf-sky": ("#F6C2B4", "#A8D8F0", "#F7D774", "#F29A5A", "#2E3E78"),
        "sf-ydot": ("#EE9A8A", "#7CC0E6", "#F2B02A", "#E07040", "#43559A"),
        "sf-dot": ("#E0412E", "#4E9AD0", "#E0412E", "#C8321F", "#1F2A5A"),
        "sf-sun": ("#F28A3A", "#F7C21F", "#E0412E", "#C8321F", "#E0412E"),
    }))


SCENES = {
    "tobacco-road": tobacco_road, "purple-reign": purple_reign, "buzz-city": buzz_city, "camden-yards": camden_yards,
    "game-day": game_day, "queen-city": queen_city, "careena": careena, "sunday-funnies": sunday_funnies, "the-crew": the_crew,
}
