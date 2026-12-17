"""Draws the nine agent portraits as SVG (original characters, inked comic style).
Each agent gets a black-and-white file and a colour file: public/agents/<slug>.svg and <slug>-c.svg.
Run from the project root: python scripts/gen-agent-art.py
"""
import io
import os

OUT = "public/agents"
INK = "#0b0b0c"


def p(d, fill="none", stroke=INK, w=4, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'


def flat(d, fill, extra=""):
    return f'<path d="{d}" fill="{fill}" {extra}/>'


def strands(lines, color, w=3):
    return "".join(p(d, "none", color, w) for d in lines)


FACE = "M118,212 C116,134 152,100 202,100 C254,100 286,136 284,212 C283,252 279,288 268,320 C256,352 232,384 203,390 C172,390 144,358 132,324 C122,292 119,252 118,212 Z"


def eyes(c):
    out = ""
    for dx, flip in ((0, 1), (72, 1)):
        g = f'<g transform="translate({dx},0)">'
        g += flat("M146,233 Q166,218 188,232 Q168,243 146,233 Z", "#f4f1ea")
        g += f'<circle cx="169" cy="230" r="7.5" fill="{c["iris"]}"/><circle cx="169" cy="230" r="3.5" fill="{INK}"/><circle cx="172" cy="227" r="2" fill="#fff"/>'
        g += p("M141,234 Q164,212 192,231", w=6)
        g += p("M152,242 Q168,247 182,240", w=2)
        g += "</g>"
        out += g
    return out


def brows(c, lift=0):
    return (f'<g transform="translate(0,{lift})">' + flat("M136,209 Q160,188 193,202 L191,212 Q163,201 139,216 Z", c["brow"])
            + flat("M210,202 Q242,188 266,209 L263,216 Q239,201 212,212 Z", c["brow"]) + "</g>")


def nose_mouth(c):
    return (flat("M206,232 C209,258 214,278 225,294 L205,303 C213,289 205,268 206,232 Z", c["shade"])
            + p("M181,298 Q189,309 201,303 Q214,309 222,296", w=3.5)
            + p("M187,300 Q191,296 196,300", w=2)
            + flat("M168,338 Q185,322 201,330 Q216,321 234,336 Q201,342 168,338 Z", c["lip1"])
            + flat("M174,339 Q201,344 230,338 Q219,358 201,359 Q184,358 174,339 Z", c["lip2"])
            + p("M168,338 Q201,345 234,336", w=3)
            + p("M190,352 Q201,355 213,351", "none", "#ffffff", 2.5, 'opacity=".55"')
            + p("M188,370 Q202,376 216,369", w=2.5))


def body(c, tie):
    s = p("M22,610 C36,505 98,458 160,432 L202,486 L246,430 C312,454 368,505 382,610 Z", c["jacket"])
    s += p("M160,432 L202,540 L246,430 L228,420 L202,466 L178,420 Z", c["shirt"])
    if tie:
        s += p("M193,470 L211,470 L218,488 L210,492 L224,600 L182,600 L196,492 L186,488 Z", c["tie"])
    s += p("M160,432 L134,462 L158,478 L148,496 L202,610", "none", INK, 4)
    s += p("M246,430 L272,462 L248,478 L258,498 L206,610", "none", INK, 4)
    s += strands(["M70,540 Q84,520 108,508", "M336,540 Q322,518 300,506", "M54,590 Q60,560 76,548"], c["fold"], 3)
    return s


def head(c):
    s = p("M160,330 L157,436 Q202,482 248,434 L244,330 Z", c["skin"])
    s += flat("M159,352 Q203,408 245,346 L246,392 Q208,432 159,400 Z", c["shade"])
    s += p("M119,226 C100,216 94,240 104,262 C110,278 120,286 130,282 Z", c["skin"])
    s += p("M283,226 C302,216 308,240 298,262 C292,278 282,286 272,282 Z", c["shade"])
    s += p(FACE, c["skin"])
    # hard comic shadow on the right side, with a halftone screen over it
    shadow = "M284,212 C283,252 279,288 268,320 C256,352 232,384 203,390 C236,362 250,322 251,282 C264,256 264,226 256,188 C272,178 283,192 284,212 Z"
    s += flat(shadow, c["shade"]) + flat(shadow, "url(#dots)")
    s += flat("M134,268 Q146,300 168,312 Q150,318 138,306 Z", c["shade"], 'opacity=".8"')
    s += p(FACE, "none")
    return s


# ---- hair and accessories: (behind the head, in front of the head) ----
def hair(style, c):
    h, hi = c["hair"], c["hairhi"]
    if style == "swept":
        back = p("M112,240 C90,130 140,66 214,68 C290,70 316,142 292,246 L272,200 L130,196 Z", h)
        front = p("M116,208 C104,124 150,78 214,80 C268,80 296,118 286,196 C270,150 240,132 206,132 C190,148 150,156 132,160 C124,174 120,190 116,208 Z", h)
        front += strands(["M140,140 C170,100 220,92 268,120", "M132,158 C158,124 196,114 246,126", "M168,92 C200,84 236,88 262,108"], hi)
    elif style == "curly":
        blobs = [(130, 170, 34), (142, 126, 38), (176, 100, 40), (220, 96, 42), (262, 120, 38), (280, 164, 32), (118, 208, 22), (286, 204, 22), (196, 122, 34), (240, 132, 32), (156, 148, 28)]
        back = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{h}" stroke="{INK}" stroke-width="4"/>' for x, y, r in blobs[:8])
        front = "".join(f'<circle cx="{x}" cy="{y}" r="{r - 6}" fill="{h}" stroke="{INK}" stroke-width="3"/>' for x, y, r in blobs[1:5] + blobs[8:])
        front += strands(["M150,112 q14,-18 30,-4", "M204,92 q18,-12 32,6", "M246,112 q16,-6 22,14", "M134,156 q6,-18 24,-14", "M188,126 q12,-14 26,-2"], hi)
    elif style == "crop":
        back = ""
        front = p("M120,200 C114,126 150,94 204,94 C258,94 290,128 282,202 C274,166 268,150 250,142 C200,150 160,148 142,140 C130,154 124,172 120,200 Z", h)
        front += flat("M120,200 C122,226 126,240 132,248 L132,188 Z", h) + flat("M282,202 C280,228 276,240 270,250 L270,188 Z", h)
        front += strands(["M160,116 l8,14", "M186,106 l5,18", "M214,106 l2,18", "M240,112 l-4,16", "M140,134 l12,10"], hi)
    elif style == "long":
        back = p("M112,180 C96,260 108,318 76,388 C58,424 78,458 112,452 C96,486 132,500 162,478 L170,300 L246,300 L250,478 C282,502 320,486 302,452 C338,456 352,420 328,388 C298,330 316,250 292,176 C272,84 136,82 112,180 Z", h)
        front = p("M116,232 C104,130 148,84 210,84 C266,84 298,128 286,236 C280,190 262,158 236,138 C224,176 184,196 140,196 C130,206 120,218 116,232 Z", h)
        front += strands(["M148,124 C170,100 204,96 228,104", "M136,176 C170,170 204,154 222,128", "M98,300 C104,350 86,380 88,418", "M306,300 C300,352 322,382 318,420", "M128,390 C134,424 120,448 126,468"], hi)
    elif style == "part":
        back = p("M118,236 C102,136 148,80 206,80 C270,80 304,134 286,238 L268,186 L134,186 Z", h)
        front = p("M118,214 C106,126 150,86 206,84 C262,82 298,122 286,212 C278,164 262,138 232,128 C200,140 176,128 168,112 C150,130 128,160 118,214 Z", h)
        front += strands(["M168,112 C160,100 172,92 182,92", "M186,104 C216,96 250,108 270,140", "M196,122 C222,116 248,126 264,154", "M148,124 C138,140 130,158 128,180"], hi)
    elif style == "fringe":
        back = p("M108,268 C90,140 138,76 208,76 C284,76 318,148 296,270 L268,232 L136,232 Z", h)
        front = p("M112,232 C98,124 146,78 208,78 C274,78 310,130 290,230 C284,196 276,178 264,164 L250,196 L236,152 L214,194 L200,146 L170,200 L166,154 L138,196 C130,190 118,206 112,232 Z", h)
        front += strands(["M150,120 C176,96 214,90 246,104", "M236,152 C250,128 262,126 276,140", "M166,154 C172,132 186,120 202,116"], hi)
    elif style == "bald":
        back = ""
        front = p("M122,188 C128,124 160,98 204,98 C246,98 274,122 282,186", "none", INK, 4)
        front += p("M160,120 Q180,108 204,108", "none", "#ffffff", 5, 'opacity=".45"')
    elif style == "bun":
        back = f'<circle cx="214" cy="68" r="42" fill="{h}" stroke="{INK}" stroke-width="4"/>' + strands(["M190,56 q24,-20 48,2", "M192,78 q22,14 46,-4"], hi)
        front = p("M118,218 C104,126 150,90 206,90 C262,90 296,128 284,216 C274,166 256,142 224,134 C186,150 146,146 138,154 C128,170 122,190 118,218 Z", h)
        front += strands(["M146,134 C170,110 196,100 214,96", "M172,140 C196,124 214,110 222,98", "M254,148 C246,122 234,108 222,98"], hi)
    else:  # flat-top
        back = ""
        front = p("M122,196 L120,96 Q122,70 150,66 L256,64 Q286,68 284,98 L282,196 C274,166 264,150 252,142 L150,144 C136,154 128,170 122,196 Z", h)
        front += strands(["M144,84 l0,42", "M170,78 l0,50", "M196,76 l0,50", "M222,76 l0,50", "M248,80 l0,46"], hi)
    return back, front


def glasses(kind):
    if kind == "round":
        return (f'<g fill="#ffffff" fill-opacity=".10" stroke="{INK}" stroke-width="6"><circle cx="167" cy="232" r="33"/><circle cx="240" cy="232" r="33"/></g>'
                + p("M200,228 q4,-8 8,0", w=5) + p("M134,226 L112,220", w=5) + p("M273,226 L292,220", w=5)
                + p("M150,214 l14,-6", "none", "#ffffff", 4, 'opacity=".7"') + p("M224,214 l14,-6", "none", "#ffffff", 4, 'opacity=".7"'))
    return (f'<g fill="#ffffff" fill-opacity=".10" stroke="{INK}" stroke-width="7" stroke-linejoin="round"><path d="M134,214 L198,214 L192,254 L142,254 Z"/><path d="M208,214 L272,214 L264,254 L214,254 Z"/></g>'
            + p("M198,222 L208,222", w=6) + p("M134,220 L113,218", w=5) + p("M272,220 L291,218", w=5)
            + p("M148,224 l16,-4", "none", "#ffffff", 4, 'opacity=".7"'))


def headset(c):
    return (p("M112,246 C100,128 152,74 204,74 C262,74 302,130 290,246", "none", INK, 12)
            + p("M112,246 C100,128 152,74 204,74 C262,74 302,130 290,246", "none", c["gear"], 5)
            + p("M96,230 h24 a10,10 0 0 1 10,10 v36 a10,10 0 0 1 -10,10 h-14 a14,14 0 0 1 -14,-14 v-30 a12,12 0 0 1 4,-12 Z", c["gear"])
            + p("M306,230 h-24 a10,10 0 0 0 -10,10 v36 a10,10 0 0 0 10,10 h14 a14,14 0 0 0 14,-14 v-30 a12,12 0 0 0 -4,-12 Z", c["gear"])
            + p("M110,286 C114,330 138,352 172,352", "none", INK, 7) + p("M168,343 h18 a9,9 0 0 1 0,18 h-18 Z", INK))


def beard(c, full):
    if full:
        return (p("M132,296 C136,350 164,404 203,410 C242,406 268,354 270,294 C258,330 244,326 234,322 C222,314 210,316 201,320 C190,314 178,316 168,322 C156,326 144,328 132,296 Z", c["hair"])
                + flat("M172,336 Q201,326 232,335 Q218,358 201,358 Q184,357 172,336 Z", c["lip2"]) + p("M170,337 Q201,345 232,335", w=3)
                + strands(["M156,362 l8,18", "M180,380 l4,18", "M222,380 l-4,18", "M246,360 l-8,18", "M201,384 l0,16"], c["hairhi"], 2.5))
    dots = "".join(f'<circle cx="{150 + (i % 9) * 13 + (i // 9 % 2) * 6}" cy="{352 + (i // 9) * 9}" r="1.6" fill="{INK}" opacity=".55"/>' for i in range(36))
    return f'<g clip-path="url(#face)">{dots}</g>'


def pen(c):
    return (p("M300,600 C292,540 300,500 322,474 L352,486 C362,520 354,566 356,600 Z", c["jacket"])
            + p("M306,478 C296,452 302,428 322,420 C346,412 366,428 364,456 C362,478 348,492 330,490 Z", c["skin"])
            + p("M316,446 L268,350 L284,341 L338,434 Z", c["gear"]) + p("M268,350 L262,326 L284,341 Z", "#f4f1ea")
            + p("M308,446 C322,438 338,440 346,448", w=4) + p("M306,462 C322,454 340,456 350,464", w=4))


GREY = dict(jacket="#232326", shirt="#e9e6df", tie="#111113", fold="#55555a", gear="#3a3a40", iris="#55565a", lip1="#4d4a47", lip2="#77726d")

# slug: (hair style, glasses, extras, grey tones, colour tones)
AGENTS = {
    "business-learning": ("swept", "round", [], dict(skin="#d5d1c9", shade="#9a958d", hair="#8d8b88", hairhi="#dedbd5", brow="#4c4a47"), dict(skin="#f0c3a0", shade="#c98b6b", hair="#c9ced8", hairhi="#ffffff", brow="#6b6f7a", jacket="#1d3f7a", tie="#3b82f6", tint="#3b82f6")),
    "keyword-research": ("curly", None, [], dict(skin="#b3ada4", shade="#77726a", hair="#201f20", hairhi="#8c8a88", brow="#171617"), dict(skin="#c98a5e", shade="#955f3d", hair="#3a2314", hairhi="#b9793f", brow="#24160c", jacket="#7a4a06", tie="#f59e0b", tint="#f59e0b")),
    "lead-finding": ("crop", None, ["headset"], dict(skin="#8b857d", shade="#55514c", hair="#161618", hairhi="#6d6b69", brow="#121213"), dict(skin="#8a5436", shade="#5e3522", hair="#17110f", hairhi="#6a4a3a", brow="#120c0a", jacket="#8a3a0c", tie="#f97316", tint="#f97316", gear="#f97316")),
    "whatsapp": ("long", None, ["headset"], dict(skin="#cfcac1", shade="#928d85", hair="#2a292b", hairhi="#a19e9a", brow="#1c1b1d"), dict(skin="#e8b08c", shade="#bd7c5c", hair="#2b1a14", hairhi="#8a5a3c", brow="#22130d", jacket="#0f5c33", tie="#25d366", tint="#25d366", gear="#25d366")),
    "email": ("part", None, ["stubble", "tie"], dict(skin="#dcd8d0", shade="#a09b93", hair="#444346", hairhi="#b3b0ab", brow="#262527"), dict(skin="#f2c9a8", shade="#cc9272", hair="#6b3d1f", hairhi="#d89a62", brow="#43240f", jacket="#7c1f17", tie="#ea4335", tint="#ea4335")),
    "articles": ("fringe", "square", ["pen"], dict(skin="#cbc6bd", shade="#8e8981", hair="#1b1a1c", hairhi="#8a8783", brow="#141315"), dict(skin="#d99d74", shade="#a76d4b", hair="#1f1426", hairhi="#8b5cf6", brow="#160e1b", jacket="#3d1f7a", tie="#8b5cf6", tint="#8b5cf6", gear="#8b5cf6")),
    "seo-check": ("bald", "square", ["beard"], dict(skin="#a19b92", shade="#66625b", hair="#222123", hairhi="#8b8885", brow="#141315"), dict(skin="#a86b45", shade="#74452a", hair="#231712", hairhi="#7c5a48", brow="#160e0a", jacket="#14532d", tie="#22c55e", tint="#22c55e")),
    "images-and-social": ("bun", None, ["earring"], dict(skin="#d2cdc4", shade="#96918a", hair="#343335", hairhi="#aaa7a2", brow="#1f1e20"), dict(skin="#edba93", shade="#c38563", hair="#8a4b16", hairhi="#f0b45a", brow="#4a2708", jacket="#6b5606", tie="#eab308", tint="#eab308", gear="#eab308")),
    "website-audit": ("flattop", "round", ["tie"], dict(skin="#77726a", shade="#46433f", hair="#111113", hairhi="#5f5d5c", brow="#0f0f10"), dict(skin="#70422a", shade="#48281a", hair="#140d0b", hairhi="#5a3e33", brow="#0e0807", jacket="#4c1d70", tie="#a855f7", tint="#a855f7")),
}


def draw(style, specs, extras, c, colour):
    back, front = hair(style, c)
    s = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">'
         '<defs><pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="2" cy="2" r="1.5" fill="#000" opacity=".45"/></pattern>'
         f'<clipPath id="face"><path d="{FACE}"/></clipPath></defs>')
    if colour:
        s += f'<circle cx="202" cy="230" r="196" fill="{c["tint"]}" opacity=".85"/><circle cx="202" cy="230" r="196" fill="url(#dots)" opacity=".5"/>'
    s += back + body(c, "tie" in extras) + head(c) + eyes(c) + brows(c, -4 if specs else 0) + nose_mouth(c)
    if "stubble" in extras:
        s += beard(c, False)
    if "beard" in extras:
        s += beard(c, True)
    s += front
    if specs:
        s += glasses(specs)
    if "headset" in extras:
        s += headset(c)
    if "earring" in extras:
        s += f'<circle cx="112" cy="288" r="9" fill="none" stroke="{c["gear"]}" stroke-width="5"/>'
    if "pen" in extras:
        s += pen(c)
    return s + "</svg>"


os.makedirs(OUT, exist_ok=True)
for slug, (style, specs, extras, grey, col) in AGENTS.items():
    for suffix, tones, is_col in (("", {**GREY, **grey}, False), ("-c", {**GREY, "iris": "#3d2a1c", "lip1": "#9c4f45", "lip2": "#c4766a", "shirt": "#fbf7ef", "fold": "#ffffff55", **col}, True)):
        io.open(f"{OUT}/{slug}{suffix}.svg", "w", encoding="utf-8").write(draw(style, specs, extras, tones, is_col))
print("wrote", len(AGENTS) * 2, "portraits")
