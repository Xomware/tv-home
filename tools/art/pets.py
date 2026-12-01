# Melo, Kaia and Kabuki as SVG <symbol>s on a 200x200 box, feet on y=196.
# The rim-light colour comes from --rim on the <use>, so each scene lights them its own way.

CAT_HEAD = "M64 84C62 64 76 52 96 52C116 52 130 64 128 84C126 102 112 112 96 112C80 112 66 102 64 84Z"
DOG_HEAD = "M84 62C84 44 98 36 112 36C128 36 140 48 138 64C137 78 128 88 114 90L100 86Z"


def _grad(pid, a, b, x2="1", y2="1"):
    return (f'<linearGradient id="{pid}" x1="0" y1="0" x2="{x2}" y2="{y2}">'
            f'<stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>')


def cat_head(p, coat, belly, eye, stripes):
    marks = ""
    if stripes:
        marks = (f'<g clip-path="url(#{p}-hc)" stroke="{stripes}" stroke-width="3.6" stroke-linecap="round" fill="none" opacity=".9">'
                 '<path d="M90 55L92 70M96 53V71M102 55L100 70"/><path d="M64 84L78 87M65 92L77 93M128 84L114 87M127 92L115 93"/></g>')
    return f"""
  <path d="M67 78L72 38L97 57Z" fill="url(#{p}-g)"/><path d="M95 57L120 38L127 78Z" fill="url(#{p}-g)"/>
  <path d="M74 67L76 48L89 58Z" fill="#B97A78" opacity=".5"/><path d="M103 58L116 48L120 67Z" fill="#B97A78" opacity=".5"/>
  <path d="{CAT_HEAD}" fill="url(#{p}-g)"/>
  {marks}
  <ellipse cx="96.5" cy="99" rx="14" ry="9.5" fill="{belly}" opacity=".95"/>
  <ellipse cx="84" cy="81.5" rx="6.6" ry="5.4" fill="{eye}"/><ellipse cx="109" cy="81.5" rx="6.6" ry="5.4" fill="{eye}"/>
  <ellipse cx="84" cy="81.4" rx="1.7" ry="4.2" fill="#121014"/><ellipse cx="109" cy="81.4" rx="1.7" ry="4.2" fill="#121014"/>
  <circle cx="85.6" cy="79.6" r="1" fill="#FFF8EE"/><circle cx="110.6" cy="79.6" r="1" fill="#FFF8EE"/>
  <path d="M92.5 93.5H100.5L96.5 98.5Z" fill="#D88A8E"/>
  <g stroke="{belly}" stroke-width="1" opacity=".55" stroke-linecap="round"><path d="M86 100L52 95M86 103.5L54 107M107 100L142 95M107 103.5L140 107"/></g>
  
  <path d="M65 80C64 64 76 53 96 53" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.2" opacity=".55" fill="none"/>"""


def cat_sit(p, coat, dark, belly, eye, stripes=None):
    body = "M66 196C58 172 60 140 78 120C90 108 114 106 128 116C150 132 160 166 154 196Z"
    marks = ""
    if stripes:
        marks = (f'<g clip-path="url(#{p}-bc)" stroke="{stripes}" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85">'
                 '<path d="M118 116C106 130 104 148 110 160M133 126C120 142 118 158 124 172M147 142C134 156 132 172 138 186M154 166C142 174 138 186 142 196"/></g>')
    return f"""<symbol id="{p}" viewBox="0 0 200 200">
  <defs>{_grad(p + '-g', coat, dark)}{_grad(p + '-h', dark, coat, "0", "1")}
  <clipPath id="{p}-bc"><path d="{body}"/></clipPath><clipPath id="{p}-hc"><path d="{CAT_HEAD}"/></clipPath></defs>
  <ellipse cx="108" cy="197" rx="58" ry="4.5" fill="#05040A" opacity=".35"/>
  <path d="M150 193C178 195 192 178 184 160C180 150 172 147 165 151" fill="none" stroke="url(#{p}-g)" stroke-width="13" stroke-linecap="round"/>
  {f'<path d="M150 193C178 195 192 178 184 160C180 150 172 147 165 151" fill="none" stroke="{stripes}" stroke-width="13" stroke-dasharray="5 9" opacity=".8"/>' if stripes else ''}
  <path d="{body}" fill="url(#{p}-g)"/>
  <path d="M108 196C100 170 112 146 134 146C154 148 164 172 158 196Z" fill="url(#{p}-h)" opacity=".55"/>
  {marks}
  <path d="M78 138C80 122 88 114 98 114C106 122 106 140 101 154C94 162 82 156 78 138Z" fill="{belly}" opacity=".85"/>
  <path d="M90 158C89 170 89 182 90 192" stroke="{dark}" stroke-width="2" opacity=".45" fill="none"/>
  <ellipse cx="81" cy="194" rx="9" ry="4.5" fill="{belly}"/><ellipse cx="97" cy="194" rx="9" ry="4.5" fill="{belly}"/>
  <path d="M78 120C90 108 114 106 128 116C150 132 160 166 154 196" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.5" opacity=".6" fill="none"/>
  {cat_head(p, coat, belly, eye, stripes)}
</symbol>"""


def cat_loaf(p, coat, dark, belly, eye, stripes=None):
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
  <path d="M174 190C164 200 132 200 112 196" fill="none" stroke="url(#{p}-g)" stroke-width="12" stroke-linecap="round"/>
  <path d="M60 156C90 140 140 138 170 160" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.5" opacity=".55" fill="none"/>
  <ellipse cx="70" cy="194" rx="10" ry="4.5" fill="{belly}"/><ellipse cx="90" cy="195" rx="10" ry="4.5" fill="{belly}"/>
  <g transform="translate(-22 66) scale(.88)">{cat_head(p, coat, belly, eye, stripes)}</g>
</symbol>"""


def dog_parts(p):
    """Head, ear, eye and collar of the retriever, drawn facing left."""
    return f"""
  <path d="M100 70C114 72 130 82 140 100L104 114C94 100 94 84 100 70Z" fill="url(#{p}-g)"/>
  <path d="{DOG_HEAD}" fill="url(#{p}-g)"/>
  <path d="M96 48C80 48 64 56 60 66C58 78 66 88 84 88C96 88 104 82 108 74Z" fill="url(#{p}-g)"/>
  <path d="M64 78C74 85 88 85 98 81" stroke="#08080A" stroke-width="2" fill="none" opacity=".7"/>
  <ellipse cx="63" cy="67" rx="7.5" ry="6" fill="#09090B"/><ellipse cx="61" cy="65" rx="2.6" ry="1.6" fill="#6B7080"/>
  <circle cx="94" cy="56" r="4.4" fill="#4E3020"/><circle cx="94" cy="56" r="2.6" fill="#0A0A0A"/><circle cx="92.8" cy="54.8" r="1" fill="#F5EEE6"/>
  <path d="M88 50C91 47 97 47 100 50" stroke="#5B6070" stroke-width="1.6" fill="none" opacity=".7"/>
  <path d="M114 44C132 40 144 56 143 78C143 90 140 100 135 106C133 101 131 106 127 107C125 102 122 107 118 104C111 94 106 66 114 44Z" fill="url(#{p}-e)"/>
  <path d="M118 60C124 72 126 88 124 100M128 58C134 72 136 88 134 100" stroke="#3A3D47" stroke-width="1.4" fill="none" opacity=".6"/>
  <path d="M102 90C114 98 126 100 138 96" stroke="var(--collar,#B8483C)" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="112" cy="99" r="4" fill="#D9B45A"/>
  <path d="M86 40C96 33 116 31 132 40C140 46 143 56 141 66" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.4" opacity=".7" fill="none"/>
  <path d="M60 62C66 56 78 52 90 51" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2" opacity=".55" fill="none"/>"""


DOG_DEFS = lambda p: (_grad(p + "-g", "#30333C", "#111216") + _grad(p + "-e", "#272930", "#0E0F12", "0", "1")
                      + _grad(p + "-f", "#2C2F38", "#15161B", "0", "1"))


def dog_sit(p):
    return f"""<symbol id="{p}" viewBox="0 0 200 200">
  <defs>{DOG_DEFS(p)}</defs>
  <ellipse cx="122" cy="197" rx="66" ry="4.5" fill="#05040A" opacity=".35"/>
  <path d="M152 190C172 192 186 186 196 172C194 180 192 182 196 184C188 194 174 198 154 198Z" fill="url(#{p}-f)"/>
  <path d="M82 196C80 168 78 140 84 118C88 100 100 86 116 82C140 82 160 106 168 140C174 164 172 186 164 196Z" fill="url(#{p}-g)"/>
  <path d="M122 196C116 166 132 140 154 144C172 150 178 176 170 196Z" fill="#0F1014" opacity=".55"/>
  <path d="M88 106C74 122 70 144 76 166C80 160 82 168 86 162C90 170 93 160 97 166C99 158 102 162 104 156C106 138 104 120 100 104Z" fill="#3A3D48" opacity=".85"/>
  <path d="M84 126C82 138 82 150 84 160M92 122C90 136 90 150 92 162" stroke="#555A66" stroke-width="1.4" fill="none" opacity=".6"/>
  <path d="M86 150L84 192C84 197 97 197 99 194L100 150Z" fill="url(#{p}-g)"/><path d="M104 150L104 192C104 197 117 197 119 194L118 150Z" fill="url(#{p}-g)"/>
  <path d="M100 166C98 172 100 178 98 184M118 166C116 172 118 178 116 184" stroke="#3A3E48" stroke-width="1.6" fill="none" opacity=".6"/>
  <path d="M116 82C140 82 160 106 168 140C174 164 172 186 164 196" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.6" opacity=".7" fill="none"/>
  <g transform="translate(110 92) scale(1.14) translate(-110 -92)">{dog_parts(p)}</g>
</symbol>"""


def dog_down(p):
    return f"""<symbol id="{p}" viewBox="0 0 240 200">
  <defs>{DOG_DEFS(p)}</defs>
  <ellipse cx="128" cy="197" rx="104" ry="5" fill="#05040A" opacity=".35"/>
  <path d="M200 186C216 186 230 180 238 170C236 180 234 182 238 186C230 196 214 199 198 198Z" fill="url(#{p}-f)"/>
  <path d="M66 196C62 164 84 138 124 136C170 134 204 156 208 196Z" fill="url(#{p}-g)"/>
  <path d="M150 196C146 170 166 152 188 160C204 168 210 184 206 196Z" fill="#0F1014" opacity=".5"/>
  <path d="M28 186C40 180 70 180 92 184L92 197H30C24 196 22 190 28 186Z" fill="url(#{p}-g)"/>
  <path d="M34 168C48 164 74 166 92 172L92 186H36C28 184 28 172 34 168Z" fill="url(#{p}-f)" opacity=".9"/>
  <path d="M84 140C110 132 160 132 200 160" stroke="var(--rim)" filter="url(#rimsoft)" stroke-width="2.6" opacity=".7" fill="none"/>
  <g transform="translate(-28 68) translate(110 92) scale(1.14) translate(-110 -92)">{dog_parts(p)}</g>
</symbol>"""


KAIA = dict(coat="#EBA05A", dark="#B8611F", belly="#F8DDB7", eye="#B9D86A")
KABUKI = dict(coat="#9DA2AA", dark="#5D6168", belly="#D6D8DC", eye="#D8C35A", stripes="#26272B")

PETS = {
    "melo": lambda: dog_sit("melo"),
    "melo-down": lambda: dog_down("melo-down"),
    "kaia": lambda: cat_sit("kaia", **KAIA),
    "kaia-loaf": lambda: cat_loaf("kaia-loaf", **KAIA),
    "kabuki": lambda: cat_sit("kabuki", **KABUKI),
    "kabuki-loaf": lambda: cat_loaf("kabuki-loaf", **KABUKI),
}


def defs(names):
    return ('<svg width="0" height="0" style="position:absolute" aria-hidden="true">'
            '<filter id="rimsoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter>') + "".join(PETS[n]() for n in names) + "</svg>"
