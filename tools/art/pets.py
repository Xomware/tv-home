# Melo, Kaia and Kabuki as SVG <symbol>s on a 200x200 box, feet on y=196.
# The rim-light colour comes from --rim on the <use>, so each scene lights them its own way.

CAT_HEAD = "M64 84C62 64 76 52 96 52C116 52 130 64 128 84C126 102 112 112 96 112C80 112 66 102 64 84Z"
DOG_HEAD = "M84 62C84 44 98 36 112 36C128 36 140 48 138 64C137 78 128 88 114 90L100 86Z"


def _grad(pid, a, b, x2="1", y2="1"):
    return (f'<linearGradient id="{pid}" x1="0" y1="0" x2="{x2}" y2="{y2}">'
            f'<stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>')


def cat_head(p, coat, belly, eye, stripes, lids=0.0, mouth=None):
    """lids: how far the upper lids sit over the eyes at rest (Kabuki's unimpressed look).
    The .blink lids close fully when ambient CSS animates them; .ears tilt back the same way."""
    marks = ""
    if stripes:
        marks = (f'<g clip-path="url(#{p}-hc)" stroke="{stripes}" stroke-width="3.6" stroke-linecap="round" fill="none" opacity=".9">'
                 '<path d="M90 55L92 70M96 53V71M102 55L100 70"/><path d="M64 84L78 87M65 92L77 93M128 84L114 87M127 92L115 93"/></g>')
    return f"""
  <g class="ear ear-l" style="transform-origin:82px 70px"><path d="M67 78L72 38L97 57Z" fill="url(#{p}-g)"/><path d="M74 67L76 48L89 58Z" fill="#B97A78" opacity=".5"/></g>
  <g class="ear ear-r" style="transform-origin:111px 70px"><path d="M95 57L120 38L127 78Z" fill="url(#{p}-g)"/><path d="M103 58L116 48L120 67Z" fill="#B97A78" opacity=".5"/></g>
  <path d="{CAT_HEAD}" fill="url(#{p}-g)"/>
  {marks}
  <ellipse cx="96.5" cy="99" rx="14" ry="9.5" fill="{belly}" opacity=".95"/>
  <ellipse cx="84" cy="81.5" rx="6.6" ry="5.4" fill="{eye}"/><ellipse cx="109" cy="81.5" rx="6.6" ry="5.4" fill="{eye}"/>
  <ellipse cx="84" cy="81.4" rx="1.7" ry="4.2" fill="#121014"/><ellipse cx="109" cy="81.4" rx="1.7" ry="4.2" fill="#121014"/>
  <circle cx="85.6" cy="79.6" r="1" fill="#FFF8EE"/><circle cx="110.6" cy="79.6" r="1" fill="#FFF8EE"/>
  {_lids(coat, lids)}
  <path d="M92.5 93.5H100.5L96.5 98.5Z" fill="#D88A8E"/>
  {_mouth(mouth)}
  <g stroke="{belly}" stroke-width="1" opacity=".55" stroke-linecap="round"><path d="M86 100L52 95M86 103.5L54 107M107 100L142 95M107 103.5L140 107"/></g>
  
  <path d="M65 80C64 64 76 53 96 53" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.2" opacity=".55" fill="none"/>"""


def _lids(coat, rest):
    # Each lid is a coat-coloured cap over one eye, scaled from its top edge: rest is the share of
    # the eye it covers when idle, and a blink animates it to 1.
    out = []
    for cx in (84, 109):
        out.append(f'<g class="blink" style="--lid:{rest}"><path d="M{cx - 7.4} 76.2C{cx - 4} 75 {cx + 4} 75 {cx + 7.4} 76.2V87C{cx + 4} 89 {cx - 4} 89 {cx - 7.4} 87Z" fill="{coat}"/>'
                   f'<path d="M{cx - 7.2} 87C{cx - 4} 89 {cx + 4} 89 {cx + 7.2} 87" stroke="#2A2628" stroke-width="1.3" fill="none" opacity=".8"/></g>')
    return "".join(out)


def _mouth(kind):
    if kind != "yell":
        return ""
    return ('<path d="M89 99C90 108 103 108 104 99C100 101 93 101 89 99Z" fill="#3A1418"/>'
            '<path d="M92 104C94 107 99 107 101 104C99 103 94 103 92 104Z" fill="#E07A84"/>'
            '<path class="yowl" d="M112 100c4-3 8 3 12 0s8 3 12 0M114 108c4-3 8 3 12 0" stroke="#FFF2E4" stroke-width="2" fill="none" stroke-linecap="round" opacity="0"/>')


def cat_sit(p, coat, dark, belly, eye, stripes=None, lids=0.0, mouth=None, swat=False):
    body = "M66 196C58 172 60 140 78 120C90 108 114 106 128 116C150 132 160 166 154 196Z"
    marks = ""
    if stripes:
        marks = (f'<g clip-path="url(#{p}-bc)" stroke="{stripes}" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85">'
                 '<path d="M118 116C106 130 104 148 110 160M133 126C120 142 118 158 124 172M147 142C134 156 132 172 138 186M154 166C142 174 138 186 142 196"/></g>')
    return f"""<symbol id="{p}" viewBox="0 0 200 200">
  <defs>{_grad(p + '-g', coat, dark)}{_grad(p + '-h', dark, coat, "0", "1")}
  <clipPath id="{p}-bc"><path d="{body}"/></clipPath><clipPath id="{p}-hc"><path d="{CAT_HEAD}"/></clipPath></defs>
  <ellipse cx="108" cy="197" rx="58" ry="4.5" fill="#05040A" opacity=".35"/>
  <g class="tail" style="transform-origin:150px 193px"><path d="M150 193C178 195 192 178 184 160C180 150 172 147 165 151" fill="none" stroke="url(#{p}-g)" stroke-width="13" stroke-linecap="round"/>
  {f'<path d="M150 193C178 195 192 178 184 160C180 150 172 147 165 151" fill="none" stroke="{stripes}" stroke-width="13" stroke-dasharray="5 9" opacity=".8"/>' if stripes else ''}</g>
  <path d="{body}" fill="url(#{p}-g)"/>
  <path d="M108 196C100 170 112 146 134 146C154 148 164 172 158 196Z" fill="url(#{p}-h)" opacity=".55"/>
  {marks}
  <path d="M78 138C80 122 88 114 98 114C106 122 106 140 101 154C94 162 82 156 78 138Z" fill="{belly}" opacity=".85"/>
  <path d="M90 158C89 170 89 182 90 192" stroke="{dark}" stroke-width="2" opacity=".45" fill="none"/>
  <ellipse cx="81" cy="194" rx="9" ry="4.5" fill="{belly}"/><ellipse cx="97" cy="194" rx="9" ry="4.5" fill="{belly}"/>
  <path d="M78 120C90 108 114 106 128 116C150 132 160 166 154 196" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.5" opacity=".6" fill="none"/>
  {_swat(p, belly) if swat else ""}
  {cat_head(p, coat, belly, eye, stripes, lids, mouth)}
</symbol>"""


def _swat(p, belly):
    """A foreleg reaching out to the left, mid-bat, for knocking things off ledges."""
    return (f'<g class="swat"><path d="M84 150C70 140 54 128 38 124" stroke="url(#{p}-g)" stroke-width="15" stroke-linecap="round" fill="none"/>'
            f'<ellipse cx="34" cy="122" rx="10" ry="8" fill="{belly}"/></g>')


def cat_loaf(p, coat, dark, belly, eye, stripes=None, lids=0.0, mouth=None):
    body = "M44 196C40 164 66 140 108 140C150 140 176 162 176 196Z"
    marks = ""
    if stripes:
        marks = (f'<g clip-path="url(#{p}-bc)" stroke="{stripes}" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85">'
                 '<path d="M112 140C106 154 106 170 112 182M130 142C124 158 124 174 130 188M148 148C142 162 142 178 148 192M164 160C158 172 158 186 162 196"/></g>')
    return f"""<symbol id="{p}" viewBox="0 0 200 200">
  <defs>{_grad(p + '-g', coat, dark)}
  <clipPath id="{p}-bc"><path d="{body}"/></clipPath><clipPath id="{p}-hc"><path d="{CAT_HEAD}"/></clipPath></defs>
  <ellipse cx="110" cy="197" rx="70" ry="4.5" fill="#05040A" opacity=".35"/>
  <path d="{body}" fill="url(#{p}-g)"/>
  {marks}
  <g class="tail" style="transform-origin:174px 190px"><path d="M174 190C164 200 132 200 112 196" fill="none" stroke="url(#{p}-g)" stroke-width="12" stroke-linecap="round"/></g>
  <path d="M60 156C90 140 140 138 170 160" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.5" opacity=".55" fill="none"/>
  <ellipse cx="70" cy="194" rx="10" ry="4.5" fill="{belly}"/><ellipse cx="90" cy="195" rx="10" ry="4.5" fill="{belly}"/>
  <g transform="translate(-22 66) scale(.88)">{cat_head(p, coat, belly, eye, stripes, lids, mouth)}</g>
</symbol>"""


def dog_parts(p):
    """Head, ear, eye and collar of the retriever, drawn facing left."""
    return f"""
  <path d="M100 70C114 72 130 82 140 100L104 114C94 100 94 84 100 70Z" fill="url(#{p}-g)"/>
  <path d="{DOG_HEAD}" fill="url(#{p}-g)"/>
  <path d="M96 48C80 48 64 56 60 66C58 78 66 88 84 88C96 88 104 82 108 74Z" fill="url(#{p}-g)"/>
  <path d="M64 78C74 85 88 85 98 81" stroke="#08080A" stroke-width="2" fill="none" opacity=".7"/>
  <ellipse cx="63" cy="67" rx="7.5" ry="6" fill="#09090B"/><ellipse cx="61" cy="65" rx="2.6" ry="1.6" fill="#6B7080"/>
  <circle cx="94" cy="56" r="5.6" fill="#5A3622"/><circle cx="94" cy="56.4" r="3.6" fill="#0A0A0A"/>
  <circle cx="92.2" cy="54.4" r="1.7" fill="#F5EEE6"/><circle cx="96" cy="58.2" r=".8" fill="#F5EEE6" opacity=".8"/>
  <g class="blink" style="--lid:0"><path d="M88 50.6C91 48.6 97 48.6 100 50.6V61C97 63 91 63 88 61Z" fill="#2A2C33"/></g>
  <path d="M86 47C89 42 95 41 100 45" stroke="#6A7080" stroke-width="1.8" fill="none" opacity=".75" stroke-linecap="round"/>
  <path d="M114 44C132 40 144 56 143 78C143 90 140 100 135 106C133 101 131 106 127 107C125 102 122 107 118 104C111 94 106 66 114 44Z" fill="url(#{p}-e)"/>
  <path d="M118 60C124 72 126 88 124 100M128 58C134 72 136 88 134 100" stroke="#3A3D47" stroke-width="1.4" fill="none" opacity=".6"/>
  <path d="M102 90C114 98 126 100 138 96" stroke="var(--collar,#B8483C)" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="112" cy="99" r="4" fill="#D9B45A"/>
  <path d="M86 40C96 33 116 31 132 40C140 46 143 56 141 66" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.4" opacity=".7" fill="none"/>
  <path d="M60 62C66 56 78 52 90 51" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2" opacity=".55" fill="none"/>"""


DOG_DEFS = lambda p: (_grad(p + "-g", "#30333C", "#111216") + _grad(p + "-e", "#272930", "#0E0F12", "0", "1")
                      + _grad(p + "-f", "#2C2F38", "#15161B", "0", "1"))


def dog_sit(p, tilt=0):
    return f"""<symbol id="{p}" viewBox="0 0 200 200">
  <defs>{DOG_DEFS(p)}</defs>
  <ellipse cx="122" cy="197" rx="66" ry="4.5" fill="#05040A" opacity=".35"/>
  <path class="wag" style="transform-origin:154px 194px" d="M152 190C172 192 186 186 196 172C194 180 192 182 196 184C188 194 174 198 154 198Z" fill="url(#{p}-f)"/>
  <path d="M82 196C80 168 78 140 84 118C88 100 100 86 116 82C140 82 160 106 168 140C174 164 172 186 164 196Z" fill="url(#{p}-g)"/>
  <path d="M122 196C116 166 132 140 154 144C172 150 178 176 170 196Z" fill="#0F1014" opacity=".55"/>
  <path d="M88 106C74 122 70 144 76 166C80 160 82 168 86 162C90 170 93 160 97 166C99 158 102 162 104 156C106 138 104 120 100 104Z" fill="#3A3D48" opacity=".85"/>
  <path d="M84 126C82 138 82 150 84 160M92 122C90 136 90 150 92 162" stroke="#555A66" stroke-width="1.4" fill="none" opacity=".6"/>
  <path d="M86 150L84 192C84 197 97 197 99 194L100 150Z" fill="url(#{p}-g)"/><path d="M104 150L104 192C104 197 117 197 119 194L118 150Z" fill="url(#{p}-g)"/>
  <path d="M100 166C98 172 100 178 98 184M118 166C116 172 118 178 116 184" stroke="#3A3E48" stroke-width="1.6" fill="none" opacity=".6"/>
  <path d="M116 82C140 82 160 106 168 140C174 164 172 186 164 196" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.6" opacity=".7" fill="none"/>
  <g class="head" style="transform-origin:112px 96px"><g transform="translate(110 92) rotate({tilt}) scale(1.14) translate(-110 -92)">{dog_parts(p)}</g></g>
</symbol>"""


def dog_down(p):
    return f"""<symbol id="{p}" viewBox="0 0 240 200">
  <defs>{DOG_DEFS(p)}</defs>
  <ellipse cx="128" cy="197" rx="104" ry="5" fill="#05040A" opacity=".35"/>
  <path class="wag" style="transform-origin:200px 192px" d="M200 186C216 186 230 180 238 170C236 180 234 182 238 186C230 196 214 199 198 198Z" fill="url(#{p}-f)"/>
  <path d="M66 196C62 164 84 138 124 136C170 134 204 156 208 196Z" fill="url(#{p}-g)"/>
  <path d="M150 196C146 170 166 152 188 160C204 168 210 184 206 196Z" fill="#0F1014" opacity=".5"/>
  <path d="M28 186C40 180 70 180 92 184L92 197H30C24 196 22 190 28 186Z" fill="url(#{p}-g)"/>
  <path d="M34 168C48 164 74 166 92 172L92 186H36C28 184 28 172 34 168Z" fill="url(#{p}-f)" opacity=".9"/>
  <path d="M84 140C110 132 160 132 200 160" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.6" opacity=".7" fill="none"/>
  <g class="head" style="transform-origin:84px 160px"><g transform="translate(-28 68) translate(110 92) scale(1.14) translate(-110 -92)">{dog_parts(p)}</g></g>
</symbol>"""


KAIA = dict(coat="#EBA05A", dark="#B8611F", belly="#F8DDB7", eye="#B9D86A")
KABUKI = dict(coat="#9DA2AA", dark="#5D6168", belly="#D6D8DC", eye="#D8C35A", stripes="#26272B")

# Kabuki's lids sit half shut: he is unimpressed. Melo tilts his head; Kaia yells and swats.
PETS = {
    "melo": lambda: dog_sit("melo"),
    "melo-tilt": lambda: dog_sit("melo-tilt", tilt=-14),
    "melo-down": lambda: dog_down("melo-down"),
    "kaia": lambda: cat_sit("kaia", **KAIA),
    "kaia-loaf": lambda: cat_loaf("kaia-loaf", **KAIA),
    "kaia-swat": lambda: cat_sit("kaia-swat", **KAIA, mouth="yell", swat=True),
    "kaia-zoom": lambda: cat_zoom("kaia-zoom", **KAIA),
    "kabuki": lambda: cat_sit("kabuki", **KABUKI, lids=.45),
    "kabuki-loaf": lambda: cat_loaf("kabuki-loaf", **KABUKI, lids=.5),
}


def cat_zoom(p, coat, dark, belly, eye, stripes=None):
    """Mid-sprint, all four legs out, tail streaming: zoomies."""
    return f"""<symbol id="{p}" viewBox="0 0 240 200">
  <defs>{_grad(p + '-g', coat, dark)}<clipPath id="{p}-hc"><path d="{CAT_HEAD}"/></clipPath></defs>
  <ellipse cx="120" cy="197" rx="70" ry="4" fill="#05040A" opacity=".3"/>
  <g stroke="var(--rim)" stroke-width="3" stroke-linecap="round" opacity=".35"><path d="M8 120H44M2 140H36M14 160H40"/></g>
  <g class="tail" style="transform-origin:60px 132px"><path d="M60 132C40 120 30 98 36 76" fill="none" stroke="url(#{p}-g)" stroke-width="13" stroke-linecap="round"/></g>
  <path d="M74 150L34 178" stroke="url(#{p}-g)" stroke-width="15" stroke-linecap="round"/>
  <path d="M86 156L58 190" stroke="{dark}" stroke-width="14" stroke-linecap="round"/>
  <path d="M60 146C60 124 88 112 124 112C156 112 182 120 190 138C194 154 178 166 146 168C116 170 84 168 70 164C62 160 60 154 60 146Z" fill="url(#{p}-g)"/>
  <path d="M96 116C92 130 94 146 102 158M120 112C116 128 118 146 126 160M144 114C140 130 142 146 150 162" stroke="{dark}" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>
  <path d="M168 156L214 170" stroke="url(#{p}-g)" stroke-width="14" stroke-linecap="round"/>
  <path d="M158 160L196 186" stroke="{dark}" stroke-width="13" stroke-linecap="round"/>
  <ellipse cx="217" cy="171" rx="8" ry="5" fill="{belly}"/><ellipse cx="199" cy="188" rx="8" ry="5" fill="{belly}"/>
  <ellipse cx="31" cy="180" rx="8" ry="5" fill="{belly}"/><ellipse cx="55" cy="192" rx="8" ry="5" fill="{belly}"/>
  <path d="M70 128C90 114 140 108 186 130" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.5" opacity=".55" fill="none"/>
  <g transform="translate(205 100) rotate(8) scale(.82) translate(-96 -82)">{cat_head(p, coat, belly, eye, stripes, 0, "yell")}</g>
</symbol>"""


BALL = """<symbol id="ball" viewBox="0 0 40 40">
  <defs><radialGradient id="ball-g" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#E8F27A"/><stop offset=".6" stop-color="#C6D93A"/><stop offset="1" stop-color="#7E8E1E"/></radialGradient></defs>
  <ellipse cx="20" cy="38.5" rx="14" ry="2" fill="#05040A" opacity=".35"/>
  <circle cx="20" cy="20" r="18" fill="url(#ball-g)"/>
  <path d="M6 9C14 14 14 26 6 31M34 9C26 14 26 26 34 31" stroke="#F6F8EE" stroke-width="2.4" fill="none" opacity=".9"/>
  <path d="M8 12C16 8 26 8 32 12" stroke="var(--rim)" stroke-width="1.6" fill="none" opacity=".5"/>
</symbol>"""


def defs(names):
    return ('<svg width="0" height="0" style="position:absolute" aria-hidden="true">'
            '<filter id="rimsoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter>') + "".join(PETS[n]() for n in names) + BALL + "</svg>"
