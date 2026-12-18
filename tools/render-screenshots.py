#!/usr/bin/env python3
"""Render 4 distinct mid-action 1024x640 shots of THE SLEEPER CAR POST."""
import math, os
from PIL import Image, ImageDraw, ImageFont
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def F(s, b=True): return ImageFont.truetype(B if b else R, s)
INK = (18, 51, 50); TEAL = (18, 51, 50); AMBER = (245, 166, 35)
RED = (178, 44, 36); CREAM = (243, 233, 210); PAPER = (255, 250, 238)
OUT = os.path.join(os.path.dirname(__file__), "..", "screenshots")

def pill(d, cx, cy, text, size=20, fill=PAPER, fg=INK, outline=(150, 130, 95)):
    f = F(size); w = d.textlength(text, font=f)
    d.rounded_rectangle([cx - w/2 - 10, cy - size/2 - 6, cx + w/2 + 10, cy + size/2 + 8],
                        12, fill=fill, outline=outline, width=2)
    d.text((cx, cy), text, font=f, fill=fg, anchor="mm")
    return w + 20

def header(d, level="LEVEL 164 OF 384 · Velvet Sleeper · Third Night", wary="76%", clock="0:38", par="par 0:47"):
    d.rectangle([0, 0, 1024, 58], fill=TEAL)
    d.text((16, 6), "THE SLEEPER CAR POST", font=F(25), fill=(255, 255, 255))
    d.text((16, 36), level, font=F(15), fill=(200, 225, 215))
    pill(d, 500, 18, "1 Lift mailbag", 15)
    pill(d, 638, 18, "2 Post unseen", 15)
    pill(d, 570, 44, "sway bends cones 7 s", 14, fill=(255, 240, 200))
    d.text((790, 2), "WARY", font=F(17), fill=(255, 255, 255))
    d.rectangle([790, 24, 880, 40], fill=(90, 90, 90))
    d.rectangle([790, 24, 790 + int(90 * int(wary[:-1]) / 100), 40], fill=RED)
    d.text((835, 32), wary, font=F(15), fill=(255, 255, 255), anchor="mm")
    d.text((1008, 4), clock, font=F(28), fill=(255, 255, 255), anchor="ra")
    d.text((1008, 36), par, font=F(14), fill=(200, 225, 215), anchor="ra")

def banner(d, text, y=84, size=27):
    f = F(size); w = d.textlength(text, font=f)
    d.rounded_rectangle([512 - w/2 - 22, y - 24, 512 + w/2 + 22, y + 26], 24,
                        fill=(255, 255, 255), outline=(170, 150, 110), width=2)
    d.text((512, y), text, font=f, fill=INK, anchor="mm")

def windows(d, y=118):
    for x in range(24, 990, 148):
        d.rounded_rectangle([x, y, x + 122, y + 88], 36, fill=(29, 53, 87), outline=(120, 90, 50), width=4)
        d.ellipse([x + 78, y + 12, x + 104, y + 38], fill=(247, 232, 160))
        for sx, sy in [(18, 20), (44, 44), (66, 16), (30, 64)]:
            d.ellipse([x + sx, y + sy, x + sx + 5, y + sy + 5], fill=(255, 255, 230))

def berths(d, rows=((218, "BERTH Zz 22%"), (330, "BERTH Zz 22%"))):
    for y, label in rows:
        for x in (28, 272):
            if y == 330 and x == 272: continue
            d.rectangle([x, y, x + 216, y + 66], fill=(122, 74, 107), outline=INK, width=3)
            d.rectangle([x, y, x + 216, y + 20], fill=(150, 96, 132))
            d.ellipse([x + 14, y + 26, x + 62, y + 52], fill=(255, 250, 238), outline=INK, width=2)
            d.text((x + 70, y + 32), label, font=F(15), fill=(255, 255, 255))
    # luggage rack cover
    d.rectangle([516, 218, 716, 284], fill=(138, 90, 51), outline=INK, width=3)
    for i, c in enumerate([(178, 44, 36), (36, 86, 166), (29, 122, 58)]):
        d.rectangle([530 + i * 62, 230, 582 + i * 62, 272], fill=c, outline=INK, width=2)
    d.text((616, 292), "LUGGAGE", font=F(16), fill=INK, anchor="ma")

def cone(d, x, y, ang, length=430, half=0.42, alpha=92):
    pts = [(x, y)]
    for i in range(25):
        a = ang - half + 2 * half * i / 24
        pts.append((x + length * math.cos(a), y + length * math.sin(a)))
    d.polygon(pts, fill=(245, 166, 35, alpha))
    for s in (-half, half):
        d.line([(x, y), (x + length * math.cos(ang + s), y + length * math.sin(ang + s))],
               fill=(220, 130, 20, 200), width=4)

def person(d, x, y, coat, scale=1.0, hat=(18, 51, 50)):
    h, w = int(86 * scale), int(40 * scale)
    d.line([(x - 9*scale, y), (x - 14*scale, y + 26*scale)], fill=INK, width=int(8*scale))
    d.line([(x + 9*scale, y), (x + 15*scale, y + 26*scale)], fill=INK, width=int(8*scale))
    d.rectangle([x - w//2, y - h + 34*scale, x + w//2, y], fill=coat, outline=INK, width=3)
    d.rectangle([x - w//2, y - h + 34*scale, x + w//2, y - h + 46*scale], fill=AMBER)
    d.ellipse([x - 17*scale, y - h, x + 17*scale, y - h + 34*scale], fill=(232, 190, 150), outline=INK, width=3)
    d.rectangle([x - 19*scale, y - h - 8*scale, x + 19*scale, y - h + 4*scale], fill=hat, outline=INK, width=2)
    for ex in (-7, 7):
        d.ellipse([x + ex*scale - 3, y - h + 15*scale, x + ex*scale + 3, y - h + 21*scale], fill=INK)
    d.arc([x - 8*scale, y - h + 18*scale, x + 8*scale, y - h + 30*scale], 15, 165, fill=INK, width=3)
    d.ellipse([x + 18*scale, y - 40*scale, x + 38*scale, y - 20*scale], fill=AMBER, outline=INK, width=2)

def ghost(d, x, y, scale=1.0):
    for i in range(30):
        a = i / 30 * 2 * math.pi
        px, py = x + 27*scale*math.cos(a), y + 42*scale*math.sin(a)
        d.ellipse([px - 3, py - 3, px + 3, py + 3], fill=(70, 80, 90))
    d.ellipse([x - 14*scale, y - 58*scale, x + 14*scale, y - 30*scale], outline=(70, 80, 90), width=3)
    d.text((x, y - 6), "?", font=F(int(40*scale)), fill=RED, anchor="mm")

def prints(d, pts, washed_from=99):
    for i, (x, y) in enumerate(pts):
        c = (90, 95, 100, 80) if i >= washed_from else (40, 44, 54, 220)
        d.ellipse([x - 8, y - 13, x + 8, y + 13], fill=c)
        d.ellipse([x + 13, y - 4, x + 27, y + 17], fill=c)

def sign(d, x, y, lines, w=302):
    d.rectangle([x, y, x + w, y + 60], fill=(122, 84, 46), outline=(70, 46, 24), width=4)
    for i, t in enumerate(lines):
        d.text((x + w//2, y + 9 + i * 26), t, font=F(20), fill=(255, 244, 214), anchor="ma")

def near_miss(d, text, pill_text=None):
    d.rectangle([0, 516, 1024, 566], fill=(255, 255, 255))
    d.text((18, 541), text, font=F(25), fill=RED, anchor="lm")
    if pill_text: pill(d, 922, 541, pill_text, 17)

def scale_strip(d, text="48 NIGHT TRAINS x 8 NIGHTS = 384 LEVELS · 1,152 MEDALS · BOT 384/384 UNSEEN"):
    d.rectangle([0, 566, 1024, 640], fill=TEAL)
    d.text((512, 592), text, font=F(21), fill=AMBER, anchor="mm")
    d.text((512, 622), "WASD move · Shift tiptoe · E porthole · T toss -$15 · V vent -$10 · M almanac",
           font=F(15), fill=(200, 225, 215), anchor="mm")

def base(bg=CREAM):
    im = Image.new("RGB", (1024, 640), bg)
    d = ImageDraw.Draw(im, "RGBA")
    for x in range(0, 1024, 64): d.line([(x, 58), (x, 516)], fill=(226, 214, 188), width=2)
    for y in range(118, 516, 64): d.line([(0, y), (1024, y)], fill=(226, 214, 188), width=2)
    return im, d

def shot1():
    im, d = base(); banner(d, "Steam washes your soot prints — Odile hunts the ghost.")
    windows(d); berths(d)
    cone(d, 812, 216, math.pi + 0.55, 470, 0.44, 96)          # Odile hero cone
    cone(d, 700, 372, math.pi - 0.2, 300, 0.38, 60)           # Sable
    cone(d, 338, 196, 0.7, 240, 0.36, 55)                     # Milo
    # steam cloud hiding player
    for cx, cy, r in [(600, 448, 62), (660, 430, 74), (716, 452, 58), (656, 468, 66)]:
        d.ellipse([cx - r, cy - r//2, cx + r, cy + r//2], fill=(190, 220, 225, 165))
    prints(d, [(210, 452), (262, 438), (316, 452), (372, 436), (428, 450), (484, 434), (536, 420)], washed_from=5)
    pill(d, 392, 410, "steam masks footsteps", 18)
    pill(d, 372, 442, "vent sweep 2.6 s", 18)
    # mailbag post box
    d.rounded_rectangle([76, 348, 158, 452], 14, fill=RED, outline=INK, width=3)
    d.text((117, 388), "POST", font=F(24), fill=(255, 255, 255), anchor="mm")
    pill(d, 150, 330, "NIGHT MAIL · 12", 17)
    # ghost + memory route
    for i in range(9):
        x, y = 700 - i * 17, 330 + i * 7
        d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=RED)
    ghost(d, 520, 396, 1.05)
    pill(d, 504, 298, "ODILE thinks: HERE ?", 20, fill=(255, 255, 255))
    pill(d, 628, 286, "ODILE remembers · route changed", 18)
    pill(d, 616, 252, "E wipe porthole · steam 3.4 s", 18)
    # conductors
    person(d, 812, 268, (165, 42, 42), 1.45)
    pill(d, 812, 128, "ODILE 76% · hunts prints", 21, fill=(255, 240, 200))
    person(d, 368, 238, (184, 134, 11), 0.95)
    pill(d, 368, 140, "MILO 34% · turns 1.4 s", 18)
    person(d, 286, 404, (36, 86, 166), 0.95)
    pill(d, 306, 336, "BRUNO 12% · nods 0.8 s", 17)
    d.text((322, 352), "Z z", font=F(26), fill=INK)
    person(d, 700, 414, (20, 83, 45), 1.0)
    pill(d, 748, 330, "SABLE 48% · hears running", 17)
    # player in steam
    person(d, 632, 462, (36, 86, 166), 1.0, hat=AMBER)
    pill(d, 648, 504, "YOU · hidden in steam", 16, fill=(220, 240, 245))
    # exit gangway
    d.rectangle([888, 300, 1006, 452], fill=(29, 122, 58), outline=INK, width=4)
    d.text((947, 340), "EXIT", font=F(36), fill=(255, 255, 255), anchor="mm")
    d.text((947, 382), "gangway", font=F(19), fill=(255, 255, 255), anchor="mm")
    d.text((947, 420), "->", font=F(34), fill=AMBER, anchor="mm")
    sign(d, 16, 456, ["1 BANK 6 · seen 0%", "$180 safe"], w=282)
    sign(d, 726, 456, ["2 CARRY 12 · seen 18%", "$360 · caught = lose all"], w=282)
    pill(d, 398, 488, "3 WAIT vent 2.6 s · toll -$20", 18, fill=(255, 240, 200))
    header(d); near_miss(d, "NEAR MISS — steam saved you · WARY cools 76% -> 18% in 6 s", "vent 2.6 s")
    scale_strip(d)
    return im

def shot2():
    im, d = base((238, 226, 205))
    banner(d, "Cross in the steam. Her cone dies on the curtain.", size=26)
    windows(d)
    for x in (28, 272, 516):
        d.rectangle([x, 250, x + 216, 316], fill=(255, 250, 238), outline=INK, width=3)
        d.rectangle([x, 250, x + 216, 272], fill=RED)
        d.text((x + 108, 292), "DINING TABLE", font=F(18), fill=INK, anchor="mm")
    cone(d, 830, 230, math.pi + 0.4, 500, 0.44, 96)
    for cx, cy, r in [(380, 430, 80), (470, 412, 92), (560, 436, 78)]:
        d.ellipse([cx - r, cy - r//2, cx + r, cy + r//2], fill=(190, 220, 225, 170))
    prints(d, [(180, 470), (240, 452), (300, 468), (360, 450), (420, 466)], washed_from=3)
    # tossed suitcase mid-air + dragged ghost
    d.line([(640, 380), (250, 350)], fill=RED, width=3)
    d.rectangle([222, 322, 282, 366], fill=(138, 90, 51), outline=INK, width=3)
    d.text((252, 344), "$", font=F(24), fill=(255, 255, 255), anchor="mm")
    ghost(d, 252, 428, 0.95)
    pill(d, 252, 300, "T toss suitcase -$15 · ghost dragged wrong", 19, fill=(255, 240, 200))
    pill(d, 470, 352, "V open vent -$10 · steam floods lane", 19, fill=(220, 240, 245))
    person(d, 830, 282, (165, 42, 42), 1.4)
    pill(d, 830, 140, "ODILE 64% · hunts the noise", 20, fill=(255, 240, 200))
    person(d, 150, 250, (184, 134, 11), 0.95)
    pill(d, 150, 152, "MILO 34% · turns 1.4 s", 18)
    person(d, 470, 470, (36, 86, 166), 1.0, hat=AMBER)
    pill(d, 470, 500, "YOU · tiptoeing, wake 9%", 18, fill=(220, 240, 245))
    d.rectangle([888, 320, 1006, 452], fill=(29, 122, 58), outline=INK, width=4)
    d.text((947, 362), "EXIT", font=F(34), fill=(255, 255, 255), anchor="mm")
    d.text((947, 404), "gangway ->", font=F(18), fill=(255, 255, 255), anchor="mm")
    sign(d, 16, 456, ["1 BANK 6 · seen 0%", "$180 safe"])
    sign(d, 706, 456, ["2 CARRY 12 · seen 18%", "$360 · caught = lose all"])
    header(d, "LEVEL 205 OF 384 · Copper Night Mail · Dining Car", "64%", "0:29", "par 0:44"); near_miss(d, "RECOVERY — prints washed pale · WARY cools 64% -> 18% in 6 s", "sway 7 s")
    scale_strip(d)
    return im

def shot3():
    im, d = base(); header(d, "ALMANAC · every train, every night", "18%", "0:00", "par 0:47")
    d.text((512, 96), "THE SLEEPER ALMANAC", font=F(36), fill=INK, anchor="mm")
    stats = [("384", "LEVELS"), ("48", "NIGHT TRAINS"), ("8", "NIGHTS"), ("20", "CAR KINDS"), ("1,152", "MEDALS")]
    for i, (n, label) in enumerate(stats):
        x = 32 + i * 196
        d.rectangle([x, 124, x + 178, 228], fill=(255, 255, 255), outline=(170, 150, 110), width=3)
        d.text((x + 89, 166), n, font=F(46), fill=INK, anchor="mm")
        d.text((x + 89, 206), label, font=F(15), fill=(120, 90, 50), anchor="mm")
    d.text((48, 252), "ROUTE PLANNER — Velvet Sleeper", font=F(21), fill=INK)
    d.rectangle([48, 282, 480, 470], fill=(255, 255, 255), outline=(170, 150, 110), width=3)
    pts = [(80, 430), (170, 380), (250, 410), (330, 330), (440, 310)]
    d.line(pts, fill=RED, width=5)
    for x, y in pts: d.ellipse([x - 10, y - 10, x + 10, y + 10], fill=AMBER, outline=INK, width=2)
    cone(d, 400, 350, math.pi + 0.5, 190, 0.42, 80)
    d.text((80, 448), "MAILBAG", font=F(16), fill=INK)
    d.text((408, 448), "EXIT 12", font=F(16), fill=(29, 122, 58))
    nights = ["1. First Berth · vent 2.6 s", "2. Ticket Punch · sway 6.5 s",
              "3. Swaying Corridor · sway 6.0 s", "4. Steam Vent · vent 2.6 s",
              "5. Sleeping Car · wake 22%", "6. Gangway Bell · hears running",
              "7. Last Porthole · steam 3.4 s", "8. Dawn Arrival · par 0:40"]
    d.text((540, 252), "THE EIGHT NIGHTS, IN ORDER", font=F(21), fill=INK)
    for i, line in enumerate(nights):
        d.text((540, 284 + i * 27), line, font=F(19), fill=INK)
    d.text((48, 486), "CONDUCTORS: ODILE 76% hunts prints · MILO turns 1.4 s · BRUNO nods 0.8 s · SABLE hears running",
           font=F(18), fill=INK)
    near_miss(d, "Patience pays: wait the vent, ride the sway, tiptoe past sleepers.")
    scale_strip(d)
    return im

def shot4():
    im, d = base(); header(d, "LEVEL 164 OF 384 · Velvet Sleeper · posted", "18%", "0:38", "par 0:47")
    windows(d, 76)
    cone(d, 830, 210, math.pi + 0.5, 380, 0.42, 70)
    person(d, 830, 262, (165, 42, 42), 1.25)
    pill(d, 830, 150, "ODILE 18% · never saw you", 19, fill=(255, 240, 200))
    d.rectangle([888, 286, 1006, 420], fill=(29, 122, 58), outline=INK, width=4)
    d.text((947, 330), "EXIT", font=F(34), fill=(255, 255, 255), anchor="mm")
    person(d, 760, 400, (36, 86, 166), 1.05, hat=AMBER)
    pill(d, 700, 446, "posted 12 · GOLD · unseen", 19, fill=(255, 240, 200))
    d.ellipse([70, 210, 230, 370], fill=AMBER, outline=INK, width=5)
    d.text((150, 290), "S", font=F(110), fill=INK, anchor="mm")
    d.text((150, 392), "UNSEEN — GRADE S", font=F(24), fill=INK, anchor="mm")
    d.text((300, 220), "BEST RUNS — Velvet Sleeper", font=F(21), fill=INK)
    runs = ["1. wary 64% · 0:41 · grade S · $360", "2. wary 71% · 0:43 · grade S · $345",
            "3. wary 76% · 0:47 · grade S · $180"]
    for i, line in enumerate(runs): d.text((300, 252 + i * 32), line, font=F(20), fill=INK)
    d.text((300, 366), "CODEX — what the night taught", font=F(21), fill=INK)
    codex = ["Prints are a letter Odile reads.", "Steam washes the page blank.",
             "Sway bends every cone at once.", "Sleepers wake at a run, not a tiptoe."]
    for i, line in enumerate(codex): d.text((300, 398 + i * 29), line, font=F(19), fill=INK)
    near_miss(d, "384/384 BOT UNSEEN · worst wary peak 76% · every level proven")
    scale_strip(d)
    return im

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, fn in [("1-the-sleeper-car-post.jpg", shot1), ("2-steam-crossing.jpg", shot2),
                     ("3-sleeper-almanac.jpg", shot3), ("4-unseen-grade-s.jpg", shot4)]:
        im = fn(); path = os.path.join(OUT, name)
        im.save(path, quality=88)
        print(name, im.size, os.path.getsize(path))
