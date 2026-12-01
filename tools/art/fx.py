# Animated pieces of each scene, as HTML over the art in scene coordinates (1920x760).
# They live outside the scene SVG on purpose: animating anything inside that SVG repaints the whole
# filtered 1920x760 picture every frame, while these are small layers the compositor moves.
# Motion itself is CSS in src/ambience/motion.css.
import math
import random

from scenes import INK, W, H


def box(cls, x, y, w, h, inner="", style=""):
    return f'<i class="{cls}" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;{style}">{inner}</i>'


def pet(name, x, y, h, rim, ratio=1.0, cls=""):
    """A pet standing on y, drawn from the shared symbols in src/art/pets.svg."""
    vw = round(200 * ratio)
    return box(f"fx-pet {cls}", x, y - h, h * ratio, h,
               f'<svg viewBox="0 0 {vw} 200" overflow="visible"><use href="#{name}" width="{vw}" height="200"/></svg>',
               f"--rim:{rim}")


def ball(x, y, size, rim, drop):
    """Melo's ball; drop is how far above it his mouth is, for the drop-and-look-up idle."""
    return box("fx-ball", x, y - size, size, size,
               '<svg viewBox="0 0 40 40" overflow="visible"><use href="#ball" width="40" height="40"/></svg>', f"--rim:{rim};--drop:{drop}px")


def glow(cls, cx, cy, rx, ry, color, style=""):
    return box(cls, cx - rx, cy - ry, 2 * rx, 2 * ry, "",
               f"background:radial-gradient(closest-side,{color},transparent);{style}")


# ---------------------------------------------------------------- per theme

def tobacco_road():
    rnd = random.Random(31)
    lamps = glow("fx-flicker", 1010, 518, 120, 90, "rgba(255,214,150,.55)") + glow(
        "fx-flicker", 1630, 528, 120, 90, "rgba(255,214,150,.55)", "animation-delay:-1.7s")
    shapes = ["M0 0L2 6L8 4L6 10L13 12L7 16L9 22L3 20L1 28H-1L-3 20L-9 22L-7 16L-13 12L-6 10L-8 4L-2 6Z",
              "M0 -14C8 -8 10 4 0 14C-10 4 -8 -8 0 -14Z"]
    leaves = "".join(
        box("fx-leaf", rnd.uniform(1080, 1880), rnd.uniform(140, 420), 26, 30,
            f'<svg viewBox="-14 -14 28 30"><path fill="var(--leaf{1 + i % 3})" d="{shapes[i % 2]}"/></svg>',
            f"--t:{rnd.uniform(9, 14):.1f}s;--d:{-rnd.uniform(0, 14):.1f}s;--dx:{rnd.uniform(-260, -120):.0f}px")
        for i in range(9))
    return lamps + f'<div class="fx-fall">{leaves}</div>'


RAVEN = ('<svg viewBox="0 0 90 34"><path fill="#0A0710" d="M45 14C42 10 38 9 34 11C26 4 12 2 0 8C10 10 16 14 20 20'
         'C26 16 32 17 36 20L40 24L44 26L46 22L50 20C54 17 60 16 66 20C70 14 78 10 90 8C78 2 64 4 56 11C52 9 48 10 45 14Z"/>'
         '<path fill="#0A0710" d="M44 26L42 32L46 30L50 33L48 25Z"/></svg>')


def purple_reign():
    rnd = random.Random(37)
    glints = "".join(
        box("fx-glint", rnd.uniform(1000, 1860), rnd.uniform(540, 700), rnd.uniform(60, 160), 3, "",
            f"background:{rnd.choice(['#FFD58A', '#C6B4FF', '#F0BE5A'])};--t:{rnd.uniform(3, 6):.1f}s;--d:{-rnd.uniform(0, 6):.1f}s")
        for _ in range(14))
    ravens = box("fx-raven", 1880, 222, 72, 28, RAVEN) + box("fx-raven r2", 1900, 252, 50, 20, RAVEN)
    return glints + f'<div class="fx-night">{ravens}</div>'


def honey_bands(r=54, per=3):
    """The honeycomb's walls again, lit, split into column bands that pulse one after another."""
    hh = r * math.sqrt(3) / 2
    cols = int(W / (1.5 * r)) + 2
    out = []
    for b in range(0, cols, per):
        paths = []
        for c in range(b, min(b + per, cols)):
            for row in range(int(H / (2 * hh)) + 2):
                cx, cy = c * 1.5 * r, row * 2 * hh + (hh if c % 2 else 0)
                d = min(math.hypot((cx - x) / W, (cy - y) / H * .62) for x in (0, W) for y in (0, H))
                t = max(0.0, 1 - d / .52)
                if t < .12:
                    continue
                pts = "M" + "L".join(f"{cx + r * math.cos(math.pi / 3 * k):.1f} {cy + r * math.sin(math.pi / 3 * k):.1f}" for k in range(6)) + "Z"
                paths.append(f'<path d="{pts}" opacity="{.3 + .7 * t:.2f}"/>')
        if not paths:
            continue
        x0 = b * 1.5 * r - r - 8
        wd = per * 1.5 * r + 2 * r + 16
        out.append(box("fx-band", x0, 0, wd, H,
                       f'<svg viewBox="{x0:.0f} 0 {wd:.0f} {H}"><g fill="none" stroke="#9FFFF8" stroke-width="2.4" filter="url(#fxb)">{"".join(paths)}</g></svg>',
                       f"--i:{len(out)}"))
    blur = '<svg width="0" height="0" style="position:absolute"><filter id="fxb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2"/></filter></svg>'
    return blur + "".join(out)


def buzz_city():
    return honey_bands() + '<i class="fx-sweep"></i>'


def camden_yards():
    crowd = glow("fx-crowd", 720, 540, 260, 90, "rgba(255,196,120,.45)") + glow("fx-crowd", 1300, 600, 520, 70, "rgba(255,210,150,.3)", "animation-delay:-2s")
    return f'<div class="fx-dark">{crowd}</div>'


def queen_city():
    rnd = random.Random(41)
    blds = [(960, 110, 230), (1060, 92, 320), (1160, 118, 400), (1290, 130, 500), (1430, 96, 300), (1530, 104, 380), (1640, 90, 250)]
    lit = []
    for x, w, h in blds:
        top = 640 - h
        for _ in range(2):
            wx = x + 8 + rnd.randrange(int((w - 14) // 10)) * 10
            wy = top + 46 + rnd.randrange(int((h - 56) // 13)) * 13
            sx, sy = 1920 + (wx - 1920) * .72, 640 + (wy - 640) * .72
            lit.append(box("fx-twinkle", sx, sy, 3, 4, "", f"--t:{rnd.uniform(7, 15):.1f}s;--d:{-rnd.uniform(0, 15):.1f}s"))
    wisps = box("fx-wisp", 0, 150, 900, 70) + box("fx-wisp w2", 0, 230, 700, 50)
    return f'<div class="fx-dark">{"".join(lit)}</div>{wisps}'


def careena():
    return (pet("kaia-swat", 1184, 480, 176, "#FFF0E2", cls="pet-kaia")
            + pet("melo-down", 1004, 514, 196, "#FFD9CC", 1.2, cls="pet-melo")
            + ball(978, 514, 34, "#FFD9CC", 46)
            + pet("kabuki-loaf", 1396, 516, 250, "#FFF0E2", cls="pet-kabuki"))


BIRD = (f'<svg viewBox="-40 -50 80 70" overflow="visible"><g transform="rotate(-12) scale(1.25)" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'
        '<path class="wing back" d="M-6 -8C-8 -30 4 -40 18 -38C12 -26 10 -16 8 -6Z" fill="#E9B814"/>'
        '<path d="M-16 2L-32 -6L-29 4L-34 10Z" fill="#F7CB1F"/>'
        '<ellipse cx="0" cy="2" rx="18" ry="12" fill="#F7CB1F"/><circle cx="16" cy="-6" r="10" fill="#F7CB1F"/>'
        f'<path d="M25 -8L33 -5L25 -2" fill="#E8862A"/><circle cx="18" cy="-8" r="1.6" fill="{INK}" stroke="none"/>'
        '<path class="wing" d="M-2 -4C2 -28 16 -40 30 -36C22 -24 16 -12 12 -2Z" fill="#F7CB1F"/></g></svg>')


def sunday_funnies():
    dots = "".join(f'<circle cx="{150 + math.cos(a) * 140:.1f}" cy="{150 + math.sin(a) * 140:.1f}" r="{5 if i % 2 else 3.4}"/>'
                   for i, a in enumerate(i * math.tau / 48 for i in range(48)))
    ring = box("fx-halftone", 1180 - 150, 500 - 150, 300, 300, f'<svg viewBox="0 0 300 300"><g fill="#E0412E" opacity=".75">{dots}</g></svg>')
    return f'<div class="fx-panel">{ring}{box("fx-bird", 1390, 330, 80, 70, BIRD)}</div>'


def the_crew():
    bulbs = []
    rnd = random.Random(43)
    for i in range(14):
        t = i / 13
        x = 900 + t * 1020
        y = 170 + math.sin(t * math.pi) * 60
        bulbs.append(glow("fx-bulb", x, y, 26, 26, "rgba(255,213,143,.5)", f"--t:{rnd.uniform(2.4, 4.2):.1f}s;--d:{-rnd.uniform(0, 4):.1f}s"))
    return ("".join(bulbs)
            + pet("kabuki-loaf", 944, 516, 220, "var(--cr-rim)", cls="pet-kabuki")
            + pet("melo-tilt", 1170, 522, 380, "var(--cr-rim)", cls="pet-melo")
            + ball(1290, 526, 46, "var(--cr-rim)", 200)
            + pet("kaia-zoom", 1600, 528, 160, "var(--cr-rim)", 1.2, cls="pet-kaia"))


FX = {
    "tobacco-road": tobacco_road, "purple-reign": purple_reign, "buzz-city": buzz_city, "camden-yards": camden_yards,
    "queen-city": queen_city, "careena": careena, "sunday-funnies": sunday_funnies, "the-crew": the_crew,
}
