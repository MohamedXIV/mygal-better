#!/usr/bin/env python3
"""
MYGAL Deterministic Procedural Pixel Art Generator
Generates authentic pixel-grid assets (NO AI images, NO faux-pixel blur, NO purple-dominant world):
- 6 oblique 3/4 rooms (640x360) x 3 lighting states (day, dusk, night) = 18 room PNGs
- 6 non-chibi adult character spritesheets (128x256: 4 cols x 4 dirs, 32x64 per frame)
- 46 multi-expression procedural pixel portraits (128x144) across all 6 character appearances
- Machine-readable manifest.json
"""
import json
import math
import random
from pathlib import Path
from PIL import Image, ImageDraw

BASE_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = BASE_DIR / "assets" / "generated"
ROOMS_DIR = OUT_DIR / "rooms"
SPRITES_DIR = OUT_DIR / "sprites"
PORTRAITS_DIR = OUT_DIR / "portraits"

for d in (ROOMS_DIR, SPRITES_DIR, PORTRAITS_DIR):
    d.mkdir(parents=True, exist_ok=True)


def clamp(v, lo=0, hi=255):
    return max(lo, min(hi, int(v)))


def blend(c1, c2, t):
    return (
        clamp(c1[0] + (c2[0] - c1[0]) * t),
        clamp(c1[1] + (c2[1] - c1[1]) * t),
        clamp(c1[2] + (c2[2] - c1[2]) * t),
    )


def shade(c, factor):
    return (clamp(c[0] * factor), clamp(c[1] * factor), clamp(c[2] * factor))


def px_rect(draw, x, y, w, h, fill, outline=None):
    if w <= 0 or h <= 0:
        return
    draw.rectangle([x, y, x + w - 1, y + h - 1], fill=fill, outline=outline)


def px_box_3d(draw, x, y, w, h, top_h, top_c, front_c, outline=None):
    if outline:
        px_rect(draw, x - 1, y - 1, w + 2, h + 2, outline)
    px_rect(draw, x, y, w, top_h, top_c)
    px_rect(draw, x, y + top_h, w, h - top_h, front_c)
    draw.line([(x, y), (x + w - 1, y)], fill=shade(top_c, 1.12))
    draw.line([(x, y + top_h), (x + w - 1, y + top_h)], fill=shade(front_c, 0.84))


def draw_wood_planks(draw, x0, y0, w, h, base_c, seed=42, plank_h=12):
    rng = random.Random(seed)
    for py in range(y0, y0 + h, plank_h):
        row_c = shade(base_c, rng.uniform(0.95, 1.05))
        ph = min(plank_h, y0 + h - py)
        px_rect(draw, x0, py, w, ph, row_c)
        draw.line([(x0, py), (x0 + w - 1, py)], fill=shade(base_c, 0.78))
        offset = rng.randint(15, 70)
        for bx in range(x0 + offset, x0 + w, 96):
            draw.line([(bx, py), (bx, py + ph - 1)], fill=shade(base_c, 0.80))
        for _ in range(8):
            gx = rng.randint(x0 + 4, x0 + w - 24)
            gy = py + rng.randint(2, max(2, ph - 2))
            glen = rng.randint(8, 22)
            draw.line([(gx, gy), (gx + glen, gy)], fill=shade(row_c, 0.92))


def draw_tile_floor(draw, x0, y0, w, h, c1, c2, tile_s=16):
    for ty in range(y0, y0 + h, tile_s):
        for tx in range(x0, x0 + w, tile_s):
            col = c1 if ((tx // tile_s) + (ty // tile_s)) % 2 == 0 else c2
            tw = min(tile_s, x0 + w - tx)
            th = min(tile_s, y0 + h - ty)
            px_rect(draw, tx, ty, tw, th, col)
            draw.line([(tx, ty), (tx + tw - 1, ty)], fill=shade(col, 0.88))
            draw.line([(tx, ty), (tx, ty + th - 1)], fill=shade(col, 0.88))


def draw_sky_window(draw, x, y, w, h, period, city=True, seed=101):
    rng = random.Random(seed)
    if period == "day":
        sky_top, sky_bot = (106, 175, 228), (196, 228, 246)
        bldg_c = [(134, 154, 176), (118, 138, 162), (148, 164, 180)]
        win_lit = (232, 244, 252)
    elif period == "dusk":
        sky_top, sky_bot = (84, 102, 152), (240, 154, 102)
        bldg_c = [(76, 80, 106), (62, 66, 92), (92, 84, 108)]
        win_lit = (255, 224, 146)
    else:
        sky_top, sky_bot = (24, 38, 72), (48, 70, 112)
        bldg_c = [(32, 42, 68), (26, 35, 58), (40, 52, 80)]
        win_lit = (252, 218, 128)

    for row in range(h):
        c = blend(sky_top, sky_bot, row / max(1, h - 1))
        draw.line([(x, y + row), (x + w - 1, y + row)], fill=c)

    if period == "night":
        for _ in range(18):
            sx = rng.randint(x + 4, x + w - 5)
            sy = rng.randint(y + 4, y + h // 2)
            draw.point((sx, sy), fill=(238, 244, 255))
    elif period == "day":
        for cx, cy, cw in [(x + 28, y + 18, 34), (x + w - 70, y + 14, 42), (x + w // 2, y + 26, 28)]:
            if cx + cw < x + w - 4:
                px_rect(draw, cx, cy, cw, 6, (244, 249, 254))
                px_rect(draw, cx + 6, cy - 4, cw - 12, 4, (250, 252, 255))

    if city:
        bx = x + 2
        while bx < x + w - 8:
            bw = rng.randint(16, 30)
            bh = rng.randint(int(h * 0.25), int(h * 0.58))
            col = rng.choice(bldg_c)
            px_rect(draw, bx, y + h - bh, min(bw, x + w - bx), bh, col)
            for wy in range(y + h - bh + 5, y + h - 4, 7):
                for wx in range(bx + 3, min(bx + bw - 3, x + w - 4), 6):
                    if period != "day" and rng.random() < 0.45:
                        px_rect(draw, wx, wy, 3, 4, win_lit)
                    elif period == "day" and rng.random() < 0.35:
                        px_rect(draw, wx, wy, 3, 4, shade(col, 1.15))
            bx += bw + rng.randint(1, 5)


def draw_potted_plant(draw, x, y, pot_c=(176, 106, 72), leaf_c=(84, 134, 82)):
    px_rect(draw, x - 2, y + 22, 20, 4, (40, 34, 28))
    px_box_3d(draw, x + 2, y + 12, 12, 12, 3, shade(pot_c, 1.15), pot_c, (62, 38, 28))
    px_rect(draw, x + 1, y + 11, 14, 3, shade(pot_c, 1.2))
    for lx, ly, lw, lh, mult in [
        (x + 4, y + 4, 8, 8, 0.85),
        (x - 1, y + 2, 7, 6, 1.0),
        (x + 9, y + 1, 7, 7, 1.05),
        (x + 3, y - 3, 9, 7, 1.15),
        (x + 6, y + 6, 6, 5, 0.92),
    ]:
        px_rect(draw, lx, ly, lw, lh, shade(leaf_c, mult), (42, 68, 42))


def draw_lamp(draw, x, y, period):
    px_rect(draw, x + 4, y + 36, 12, 4, (78, 62, 48))
    px_rect(draw, x + 9, y + 12, 2, 25, (112, 92, 68))
    shade_c = (248, 224, 168) if period != "day" else (238, 228, 204)
    px_rect(draw, x + 2, y, 16, 13, shade_c, (96, 76, 54))
    if period != "day":
        draw.line([(x + 4, y + 12), (x + 15, y + 12)], fill=(255, 240, 186))


def apply_period_tint(img, period, lamp_spots=None):
    if period == "day":
        return img
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            warm = 0.0
            if lamp_spots:
                for lx, ly, rad in lamp_spots:
                    d = math.hypot(x - lx, y - ly)
                    if d < rad:
                        warm = max(warm, (1.0 - d / rad) ** 1.4)
            if period == "dusk":
                r = clamp(r * (0.95 + 0.14 * warm) + 10 * warm)
                g = clamp(g * (0.86 + 0.12 * warm) + 4 * warm)
                b = clamp(b * (0.80 + 0.04 * warm))
            else:
                r = clamp(r * (0.58 + 0.48 * warm) + 18 * warm)
                g = clamp(g * (0.62 + 0.38 * warm) + 12 * warm)
                b = clamp(b * (0.76 + 0.12 * warm))
            px[x, y] = (r, g, b)
    return img


def build_apartment_living(period):
    img = Image.new("RGB", (640, 360), (42, 36, 32))
    d = ImageDraw.Draw(img)
    wall_c = (232, 220, 198)
    px_rect(d, 0, 0, 640, 124, wall_c)
    for wx in range(0, 640, 64):
        d.line([(wx, 0), (wx, 114)], fill=shade(wall_c, 0.95))
    px_rect(d, 0, 114, 640, 10, (148, 116, 84))
    d.line([(0, 114), (640, 114)], fill=(110, 84, 58))
    draw_wood_planks(d, 0, 124, 456, 236, (186, 144, 98), seed=11)
    draw_tile_floor(d, 456, 124, 184, 236, (218, 212, 198), (202, 196, 182), tile_s=18)
    px_rect(d, 454, 124, 4, 236, (124, 94, 64))
    px_rect(d, 178, 16, 204, 84, (98, 74, 52))
    draw_sky_window(d, 184, 22, 192, 72, period, city=True, seed=202)
    px_rect(d, 278, 22, 4, 72, (112, 86, 62))
    px_rect(d, 184, 58, 192, 3, (112, 86, 62))
    px_rect(d, 174, 98, 212, 6, (164, 130, 96), (92, 68, 48))
    px_rect(d, 168, 16, 16, 86, (142, 158, 134), (86, 98, 80))
    px_rect(d, 376, 16, 16, 86, (142, 158, 134), (86, 98, 80))
    px_rect(d, 26, 30, 52, 94, (122, 90, 62), (72, 52, 36))
    px_rect(d, 32, 36, 40, 88, (156, 118, 82))
    px_rect(d, 36, 42, 32, 32, (144, 108, 74), (112, 82, 54))
    px_rect(d, 36, 80, 32, 36, (144, 108, 74), (112, 82, 54))
    px_rect(d, 64, 76, 4, 6, (218, 188, 112))
    px_box_3d(d, 96, 34, 60, 90, 8, (148, 104, 68), (118, 80, 50), (64, 44, 28))
    book_cols = [(186, 84, 72), (88, 132, 164), (208, 168, 82), (96, 146, 98), (174, 122, 88)]
    for shelf_y in (46, 68, 90):
        px_rect(d, 100, shelf_y, 52, 18, (82, 56, 36))
        bx = 102
        for i in range(7):
            bc = book_cols[(i + shelf_y) % len(book_cols)]
            bw = 6 if i % 2 == 0 else 7
            bh = 14 if i % 3 else 12
            px_rect(d, bx, shelf_y + 18 - bh, bw, bh, bc, shade(bc, 0.7))
            bx += bw
    px_rect(d, 402, 34, 38, 48, (88, 66, 48))
    px_rect(d, 405, 37, 32, 42, (238, 232, 216))
    px_rect(d, 411, 45, 20, 14, (112, 164, 188))
    px_rect(d, 411, 59, 20, 8, (212, 148, 94))
    px_rect(d, 413, 70, 16, 3, (94, 82, 72))
    px_box_3d(d, 466, 16, 162, 42, 6, (172, 134, 96), (146, 110, 76), (76, 56, 38))
    for cx in (520, 574):
        d.line([(cx, 22), (cx, 57)], fill=(86, 64, 44))
    px_box_3d(d, 464, 86, 116, 54, 16, (218, 212, 202), (142, 108, 78), (74, 54, 38))
    px_rect(d, 474, 90, 36, 10, (56, 58, 64))
    px_rect(d, 478, 92, 10, 6, (94, 96, 102))
    px_rect(d, 494, 92, 10, 6, (94, 96, 102))
    px_rect(d, 524, 90, 28, 10, (164, 174, 182), (96, 104, 112))
    px_rect(d, 558, 86, 12, 12, (196, 86, 74), (92, 40, 34))
    px_box_3d(d, 584, 40, 48, 100, 10, (236, 238, 240), (218, 222, 226), (108, 114, 122))
    d.line([(584, 82), (631, 82)], fill=(138, 144, 152))
    px_rect(d, 590, 56, 3, 18, (146, 152, 160))
    px_rect(d, 590, 92, 3, 24, (146, 152, 160))
    px_rect(d, 604, 54, 10, 12, (250, 234, 148))
    px_rect(d, 616, 60, 8, 10, (172, 214, 234))
    px_rect(d, 154, 152, 252, 124, (206, 188, 158), (156, 138, 110))
    px_rect(d, 162, 160, 236, 108, (218, 202, 174), (176, 158, 128))
    px_rect(d, 192, 192, 176, 8, (112, 88, 62))
    px_box_3d(d, 194, 136, 172, 58, 18, (166, 132, 104), (144, 110, 84), (74, 54, 40))
    for sx in (206, 254, 302):
        px_rect(d, sx, 156, 46, 24, (178, 144, 114), (108, 82, 62))
    px_box_3d(d, 192, 146, 14, 46, 10, (158, 124, 96), (132, 100, 76), (72, 52, 38))
    px_box_3d(d, 354, 146, 14, 46, 10, (158, 124, 96), (132, 100, 76), (72, 52, 38))
    px_rect(d, 208, 146, 18, 16, (206, 112, 88), (118, 60, 46))
    px_rect(d, 334, 146, 18, 16, (104, 148, 152), (56, 84, 88))
    px_rect(d, 224, 246, 112, 6, (124, 98, 70))
    px_box_3d(d, 226, 212, 108, 34, 20, (168, 124, 82), (126, 88, 56), (68, 46, 28))
    px_rect(d, 248, 218, 8, 8, (238, 232, 222), (112, 98, 86))
    px_rect(d, 304, 220, 8, 8, (214, 134, 104), (112, 66, 50))
    px_rect(d, 276, 222, 12, 5, (54, 58, 66))
    px_box_3d(d, 26, 182, 76, 48, 14, (132, 96, 66), (104, 72, 48), (58, 38, 24))
    px_rect(d, 34, 144, 60, 42, (42, 46, 54), (24, 26, 32))
    screen_c = (94, 146, 184) if period != "day" else (74, 102, 128)
    px_rect(d, 38, 148, 52, 34, screen_c)
    px_rect(d, 44, 154, 18, 10, shade(screen_c, 1.25))
    px_box_3d(d, 504, 204, 80, 44, 22, (186, 142, 96), (144, 104, 68), (74, 52, 34))
    px_box_3d(d, 484, 212, 16, 28, 10, (152, 114, 78), (122, 88, 58), (64, 44, 28))
    px_box_3d(d, 588, 212, 16, 28, 10, (152, 114, 78), (122, 88, 58), (64, 44, 28))
    draw_potted_plant(d, 154, 104)
    draw_potted_plant(d, 424, 106, pot_c=(158, 118, 86), leaf_c=(74, 124, 86))
    draw_lamp(d, 396, 102, period)
    px_rect(d, 276, 336, 88, 22, (164, 126, 88), (94, 68, 44))
    px_rect(d, 284, 342, 72, 10, (186, 148, 106))
    # Replace the old ground-floor bedroom door with an internal staircase.
    px_rect(d, 24, 24, 56, 100, (96, 70, 48))
    for y in range(28, 122, 12):
        px_box_3d(d, 27, y, 50, 12, 4, (186, 146, 104), (134, 100, 68))
    px_rect(d, 398, 24, 48, 100, (120, 88, 60), (70, 52, 36))
    px_rect(d, 402, 29, 40, 91, (168, 132, 96))
    px_rect(d, 434, 78, 4, 6, (230, 198, 126))
    return apply_period_tint(img, period, lamp_spots=[(406, 120, 140), (64, 165, 90), (540, 130, 110)])


def build_apartment_bedroom(period):
    img = Image.new("RGB", (640, 360), (42, 36, 32))
    d = ImageDraw.Draw(img)
    px_rect(d, 0, 0, 640, 124, (224, 218, 204))
    px_rect(d, 0, 114, 640, 10, (140, 112, 84))
    draw_wood_planks(d, 0, 124, 640, 236, (176, 136, 94), seed=22)
    px_rect(d, 260, 18, 120, 76, (94, 72, 52))
    draw_sky_window(d, 266, 24, 108, 64, period, city=True, seed=303)
    px_rect(d, 318, 24, 4, 64, (108, 82, 58))
    px_box_3d(d, 56, 24, 86, 106, 10, (148, 108, 72), (124, 88, 58), (64, 44, 28))
    d.line([(99, 34), (99, 128)], fill=(72, 50, 32))
    px_rect(d, 93, 76, 3, 12, (212, 184, 118))
    px_rect(d, 102, 76, 3, 12, (212, 184, 118))
    px_rect(d, 200, 168, 240, 116, (164, 182, 168), (112, 130, 116))
    px_box_3d(d, 74, 148, 120, 122, 16, (132, 94, 62), (108, 76, 48), (58, 40, 26))
    px_rect(d, 80, 162, 108, 96, (236, 234, 226), (146, 140, 130))
    px_rect(d, 80, 192, 108, 68, (102, 138, 146), (62, 88, 94))
    px_rect(d, 88, 168, 42, 20, (246, 244, 238), (176, 172, 164))
    px_rect(d, 138, 168, 42, 20, (246, 244, 238), (176, 172, 164))
    px_box_3d(d, 438, 134, 132, 54, 20, (168, 126, 84), (134, 96, 62), (68, 48, 30))
    px_rect(d, 474, 98, 56, 38, (46, 50, 58), (26, 28, 34))
    px_rect(d, 478, 102, 48, 30, (112, 168, 198) if period != "day" else (86, 126, 152))
    px_rect(d, 498, 136, 8, 8, (64, 68, 76))
    px_rect(d, 482, 142, 40, 8, (64, 68, 74))
    px_rect(d, 448, 138, 22, 12, (192, 96, 78))
    px_box_3d(d, 488, 194, 34, 34, 12, (82, 92, 104), (62, 70, 82), (36, 40, 48))
    px_box_3d(d, 202, 146, 36, 34, 12, (152, 114, 78), (122, 88, 58), (64, 44, 28))
    px_rect(d, 212, 128, 16, 16, (248, 226, 170), (112, 86, 58))
    draw_potted_plant(d, 584, 104)
    px_rect(d, 540, 336, 76, 22, (164, 126, 88), (94, 68, 44))
    return apply_period_tint(img, period, lamp_spots=[(220, 140, 130), (502, 118, 100)])


def build_front_garden(period):
    img = Image.new("RGB", (640, 360), (104, 142, 106))
    d = ImageDraw.Draw(img)
    px_rect(d, 0, 0, 640, 130, (204, 187, 159))
    for y in range(8, 130, 18):
        d.line([(0, y), (640, y)], fill=(188, 168, 141))
    px_rect(d, 274, 24, 92, 106, (118, 86, 58), (66, 46, 30))
    px_rect(d, 282, 32, 76, 98, (158, 120, 82))
    px_rect(d, 346, 80, 6, 8, (220, 192, 118))
    px_rect(d, 126, 100, 36, 26, (82, 88, 92), (48, 54, 58))
    draw_tile_floor(d, 266, 130, 108, 230, (186, 184, 166), (170, 170, 154), tile_s=18)
    rng = random.Random(32)
    for _ in range(320):
        x, y = rng.randrange(24, 616), rng.randrange(138, 348)
        if x < 260 or x > 380:
            px_rect(d, x, y, 3, 2, (88, 126, 84))
    return apply_period_tint(img, period, lamp_spots=[(320, 150, 120)])


def build_landing(period):
    img = Image.new("RGB", (640, 360), (224, 218, 204))
    d = ImageDraw.Draw(img)
    draw_wood_planks(d, 0, 124, 640, 236, (176, 136, 94), seed=42)
    for x in (125, 320, 515):
        px_rect(d, x-34, 28, 68, 96, (118, 86, 58), (66, 46, 30))
        px_rect(d, x-29, 34, 58, 90, (158, 120, 82))
        px_rect(d, x+20, 80, 4, 6, (220, 192, 118))
    for y in range(322, 360, 7):
        px_box_3d(d, 282, y, 76, 7, 3, (184, 146, 104), (130, 96, 66))
    return apply_period_tint(img, period, lamp_spots=[(320, 110, 160)])


def build_mira_room(period):
    img = Image.new("RGB", (640, 360), (224, 218, 204))
    d = ImageDraw.Draw(img)
    draw_wood_planks(d, 0, 124, 640, 236, (176, 136, 94), seed=43)
    draw_sky_window(d, 260, 24, 120, 68, period, city=True, seed=304)
    px_box_3d(d, 74, 148, 120, 122, 16, (132, 94, 62), (108, 76, 48))
    px_rect(d, 80, 162, 108, 96, (236, 234, 226))
    px_rect(d, 80, 192, 108, 68, (154, 174, 142))
    px_rect(d, 90, 168, 88, 20, (246, 244, 238))
    px_box_3d(d, 438, 134, 132, 54, 12, (168, 126, 84), (134, 96, 62))
    px_rect(d, 450, 140, 26, 16, (88, 120, 150))
    px_rect(d, 282, 330, 76, 24, (164, 126, 88))
    return apply_period_tint(img, period, lamp_spots=[(320, 130, 160)])


def build_bathroom(period, upstairs=False):
    img = Image.new("RGB", (640, 360), (210, 222, 219))
    d = ImageDraw.Draw(img)
    draw_tile_floor(d, 0, 124, 640, 236, (213, 221, 216), (192, 206, 202), tile_s=20)
    px_box_3d(d, 54, 142, 184, 100, 20, (240, 242, 238), (183, 200, 197), (98, 126, 125))
    px_rect(d, 68, 152, 156, 65, (186, 210, 212), (125, 158, 162))
    px_box_3d(d, 450, 134, 114, 64, 18, (238, 241, 239), (171, 193, 190), (98, 126, 125))
    px_rect(d, 478, 138, 56, 20, (180, 207, 209))
    px_rect(d, 470, 34, 76, 62, (165, 196, 203), (110, 146, 150))
    px_rect(d, 282, 330, 76, 24, (130, 154, 148) if upstairs else (118, 146, 158))
    return apply_period_tint(img, period, lamp_spots=[(320, 130, 160)])


def build_apartment_hall(period):
    img = Image.new("RGB", (640, 360), (42, 36, 32))
    d = ImageDraw.Draw(img)
    px_rect(d, 0, 0, 640, 130, (226, 216, 198))
    px_rect(d, 0, 120, 640, 10, (136, 104, 74))
    draw_tile_floor(d, 0, 130, 640, 230, (198, 186, 166), (186, 174, 154), tile_s=24)
    px_rect(d, 274, 26, 92, 104, (118, 86, 58), (66, 46, 30))
    px_rect(d, 282, 34, 76, 96, (158, 120, 82))
    px_rect(d, 346, 80, 6, 8, (220, 192, 118))
    px_rect(d, 100, 44, 88, 12, (124, 88, 56), (68, 46, 28))
    for hx in (116, 140, 164):
        px_rect(d, hx, 54, 4, 8, (186, 164, 118))
    px_rect(d, 108, 60, 22, 42, (92, 124, 116), (52, 74, 68))
    px_box_3d(d, 430, 96, 110, 46, 12, (156, 118, 80), (128, 92, 60), (66, 46, 28))
    px_rect(d, 446, 122, 22, 12, (64, 72, 86))
    px_rect(d, 480, 122, 22, 12, (194, 96, 84))
    px_rect(d, 250, 324, 140, 30, (148, 108, 72), (84, 58, 36))
    px_rect(d, 264, 332, 112, 14, (176, 134, 92))
    return apply_period_tint(img, period, lamp_spots=[(320, 150, 160)])


def build_campus_courtyard(period):
    img = Image.new("RGB", (640, 360), (116, 168, 218))
    d = ImageDraw.Draw(img)
    draw_sky_window(d, 0, 0, 640, 64, period, city=False, seed=404)
    px_rect(d, 40, 44, 560, 92, (174, 112, 92), (108, 66, 54))
    px_rect(d, 34, 38, 572, 10, (214, 206, 190), (132, 124, 110))
    px_rect(d, 40, 126, 560, 10, (206, 198, 184))
    for wx in range(74, 550, 78):
        px_rect(d, wx, 62, 34, 46, (218, 212, 198), (118, 78, 64))
        w_col = (128, 164, 192) if period == "day" else (244, 210, 136)
        px_rect(d, wx + 4, 66, 26, 38, w_col)
        d.line([(wx + 17, 66), (wx + 17, 104)], fill=(198, 190, 178))
    px_rect(d, 286, 68, 68, 68, (214, 206, 192), (124, 116, 104))
    px_rect(d, 296, 78, 48, 58, (96, 74, 54))
    px_rect(d, 0, 136, 640, 224, (118, 158, 96))
    draw_tile_floor(d, 100, 154, 440, 178, (206, 202, 190), (194, 190, 178), tile_s=22)
    draw_tile_floor(d, 270, 136, 100, 224, (210, 206, 194), (198, 194, 182), tile_s=20)
    px_rect(d, 132, 130, 6, 46, (108, 76, 48))
    px_rect(d, 192, 130, 6, 46, (108, 76, 48))
    px_rect(d, 126, 108, 78, 44, (132, 92, 58), (74, 50, 32))
    px_rect(d, 132, 114, 66, 32, (194, 162, 118))
    px_rect(d, 138, 118, 16, 12, (244, 236, 212))
    px_rect(d, 160, 120, 14, 14, (232, 184, 162))
    px_rect(d, 178, 118, 14, 10, (176, 212, 226))
    for bx, by in [(140, 250), (420, 250)]:
        px_box_3d(d, bx, by, 78, 28, 10, (164, 118, 74), (126, 86, 52), (68, 46, 28))
    for tx, ty in [(34, 154), (566, 154), (36, 272), (564, 272)]:
        px_rect(d, tx + 14, ty + 28, 12, 26, (104, 72, 48), (62, 42, 28))
        px_rect(d, tx, ty, 40, 34, (84, 134, 78), (48, 82, 46))
        px_rect(d, tx + 6, ty - 8, 28, 16, (102, 154, 92), (56, 94, 52))
    return apply_period_tint(img, period, lamp_spots=[(320, 130, 130), (165, 130, 90)])


def build_cafe(period):
    img = Image.new("RGB", (640, 360), (48, 36, 28))
    d = ImageDraw.Draw(img)
    px_rect(d, 0, 0, 640, 126, (238, 226, 202))
    px_rect(d, 0, 86, 640, 40, (154, 112, 74))
    d.line([(0, 86), (640, 86)], fill=(104, 72, 46))
    draw_wood_planks(d, 0, 126, 640, 234, (194, 146, 92), seed=55)
    px_rect(d, 224, 18, 144, 58, (118, 82, 52))
    px_rect(d, 230, 24, 132, 46, (44, 52, 48))
    for ly in (32, 42, 52, 60):
        px_rect(d, 242, ly, 46, 3, (234, 226, 206))
        px_rect(d, 316, ly, 28, 3, (234, 198, 124))
    px_rect(d, 36, 18, 152, 76, (118, 82, 52))
    draw_sky_window(d, 42, 24, 140, 64, period, city=True, seed=606)
    px_box_3d(d, 396, 88, 214, 62, 18, (216, 188, 150), (134, 92, 60), (72, 48, 30))
    px_box_3d(d, 412, 66, 44, 32, 8, (198, 126, 82), (164, 98, 60), (88, 52, 32))
    px_rect(d, 490, 72, 82, 28, (206, 232, 236), (112, 134, 142))
    px_rect(d, 502, 84, 14, 10, (214, 158, 92))
    px_rect(d, 524, 84, 14, 10, (198, 118, 84))
    px_rect(d, 546, 84, 14, 10, (232, 204, 142))
    for tx, ty in [(116, 184), (274, 184), (116, 268), (390, 246)]:
        px_box_3d(d, tx, ty, 72, 40, 20, (176, 132, 88), (132, 94, 58), (68, 46, 28))
        px_rect(d, tx + 16, ty + 6, 8, 8, (242, 236, 226), (118, 104, 92))
        px_rect(d, tx + 44, ty + 8, 8, 8, (242, 236, 226), (118, 104, 92))
        px_box_3d(d, tx - 20, ty + 8, 16, 26, 10, (124, 86, 60), (96, 64, 44), (54, 36, 24))
        px_box_3d(d, tx + 76, ty + 8, 16, 26, 10, (124, 86, 60), (96, 64, 44), (54, 36, 24))
    draw_potted_plant(d, 200, 104)
    draw_potted_plant(d, 594, 246)
    return apply_period_tint(img, period, lamp_spots=[(152, 180, 120), (310, 180, 120), (490, 110, 130)])


def build_park(period):
    img = Image.new("RGB", (640, 360), (102, 152, 92))
    d = ImageDraw.Draw(img)
    draw_sky_window(d, 0, 0, 640, 86, period, city=False, seed=707)
    for hx in range(0, 640, 44):
        px_rect(d, hx, 62, 50, 30, (74, 118, 72))
    px_rect(d, 0, 86, 640, 274, (112, 158, 88))
    rng = random.Random(77)
    for _ in range(90):
        px_rect(d, rng.randint(8, 632), rng.randint(96, 350), 4, 3, (96, 142, 76))
    px_rect(d, 446, 98, 174, 72, (92, 148, 176), (138, 128, 102))
    px_rect(d, 464, 116, 48, 4, (144, 194, 214))
    px_rect(d, 524, 142, 36, 4, (144, 194, 214))
    px_rect(d, 0, 196, 640, 74, (206, 192, 164), (168, 154, 128))
    px_rect(d, 260, 148, 112, 212, (206, 192, 164))
    for bx, by in [(126, 164), (424, 286)]:
        px_box_3d(d, bx, by, 84, 30, 10, (164, 116, 72), (124, 84, 50), (66, 44, 26))
    for lx, ly in [(232, 122), (400, 122)]:
        px_rect(d, lx, ly + 14, 4, 52, (62, 68, 74))
        px_rect(d, lx - 4, ly, 12, 14, (252, 232, 168) if period != "day" else (216, 224, 228), (52, 58, 64))
    for tx, ty in [(28, 104), (540, 192), (32, 276)]:
        px_rect(d, tx + 18, ty + 34, 14, 32, (108, 74, 48), (64, 42, 26))
        px_rect(d, tx, ty, 52, 40, (78, 128, 74), (44, 78, 42))
        px_rect(d, tx + 8, ty - 10, 36, 20, (98, 152, 88), (52, 92, 48))
    for fx, fy, fc in [(112, 116, (238, 184, 88)), (180, 304, (226, 116, 102)), (520, 314, (242, 214, 118))]:
        for dx, dy in [(0, 0), (10, 4), (20, -2), (6, 10), (18, 10)]:
            px_rect(d, fx + dx, fy + dy, 4, 4, fc)
    return apply_period_tint(img, period, lamp_spots=[(234, 130, 130), (402, 130, 130)])


CHAR_SPECS = {
    "milo": {"skin": (244, 212, 188), "hair": (132, 94, 62), "hair_hi": (162, 120, 82), "eyes": (106, 178, 116), "top": (92, 118, 98), "top2": (222, 218, 208), "bottom": (64, 82, 112), "shoes": (68, 66, 68), "height_off": 0, "hair_len": "med", "accent": None},
    "roxy": {"skin": (248, 218, 202), "hair": (218, 86, 158), "hair_hi": (146, 78, 186), "roots": (228, 198, 132), "eyes": (176, 186, 196), "top": (56, 52, 62), "top2": (184, 78, 112), "bottom": (44, 42, 50), "shoes": (48, 42, 48), "height_off": 4, "hair_len": "long", "accent": "roxy"},
    "lumi_light": {"skin": (252, 224, 212), "hair": (208, 168, 102), "hair_hi": (232, 198, 136), "eyes": (152, 112, 176), "top": (236, 226, 206), "top2": (214, 198, 176), "bottom": (124, 108, 126), "shoes": (118, 96, 82), "height_off": 7, "hair_len": "long", "accent": "lumi_light"},
    "lumi_fire": {"skin": (212, 194, 232), "hair": (218, 216, 212), "hair_hi": (240, 238, 232), "eyes": (238, 182, 58), "top": (58, 46, 68), "top2": (214, 168, 72), "bottom": (46, 38, 56), "shoes": (62, 50, 68), "height_off": 3, "hair_len": "long", "accent": "lumi_fire"},
    "mira": {"skin": (246, 214, 192), "hair": (166, 74, 46), "hair_hi": (198, 98, 62), "eyes": (106, 178, 116), "top": (68, 148, 148), "top2": (240, 232, 216), "bottom": (72, 98, 134), "shoes": (196, 88, 72), "height_off": 6, "hair_len": "med_long", "accent": "mira"},
    "luca": {"skin": (228, 188, 156), "hair": (176, 146, 94), "hair_hi": (204, 174, 118), "eyes": (78, 146, 214), "top": (64, 92, 128), "top2": (236, 230, 218), "bottom": (152, 134, 108), "shoes": (76, 62, 52), "height_off": 0, "hair_len": "short", "accent": None},
}


def draw_world_sprite_frame(d, ox, oy, spec, direction, frame):
    ho = spec["height_off"]
    bob = 1 if frame in (1, 3) else 0
    step = -2 if frame == 1 else (2 if frame == 3 else 0)
    ol = (34, 28, 28)
    px_rect(d, ox + 8, oy + 58, 16, 4, (0, 0, 0, 75))
    y = oy + 4 + ho + bob
    skin, hair, hair_hi, top, top2, bot, shoes = spec["skin"], spec["hair"], spec["hair_hi"], spec["top"], spec["top2"], spec["bottom"], spec["shoes"]
    leg_y, leg_h = y + 34, 18 - (ho // 3)
    if direction in (0, 3):
        l_off = step if direction == 0 else -step
        r_off = -l_off
        px_rect(d, ox + 11, leg_y + max(0, l_off // 2), 4, leg_h, bot, ol)
        px_rect(d, ox + 17, leg_y + max(0, r_off // 2), 4, leg_h, bot, ol)
        px_rect(d, ox + 10, leg_y + leg_h - 2 + max(0, l_off // 2), 5, 4, shoes, ol)
        px_rect(d, ox + 17, leg_y + leg_h - 2 + max(0, r_off // 2), 5, 4, shoes, ol)
    else:
        px_rect(d, ox + 13 + step // 2, leg_y, 5, leg_h, shade(bot, 0.88), ol)
        px_rect(d, ox + 14 - step // 2, leg_y, 5, leg_h, bot, ol)
        px_rect(d, ox + 12 + step // 2, leg_y + leg_h - 2, 6, 4, shoes, ol)
        px_rect(d, ox + 14 - step // 2, leg_y + leg_h - 2, 6, 4, shoes, ol)
    torso_w = 12 if spec["height_off"] == 0 else 10
    tx = ox + (32 - torso_w) // 2
    px_rect(d, tx, y + 17, torso_w, 18, top, ol)
    if direction == 0:
        px_rect(d, ox + 14, y + 18, 4, 15, top2)
    arm_swing = step
    if direction in (0, 3):
        px_rect(d, tx - 3, y + 18 + arm_swing // 2, 3, 14, shade(top, 0.92), ol)
        px_rect(d, tx + torso_w, y + 18 - arm_swing // 2, 3, 14, shade(top, 0.92), ol)
        px_rect(d, tx - 3, y + 30 + arm_swing // 2, 3, 3, skin)
        px_rect(d, tx + torso_w, y + 30 - arm_swing // 2, 3, 3, skin)
    else:
        px_rect(d, ox + 14 + arm_swing // 2, y + 19, 4, 13, shade(top, 0.95), ol)
        px_rect(d, ox + 14 + arm_swing // 2, y + 31, 4, 3, skin)
    if spec["hair_len"] in ("long", "med_long"):
        hl = 24 if spec["hair_len"] == "long" else 16
        px_rect(d, ox + 9, y + 7, 14, hl, shade(hair, 0.86), ol)
    px_rect(d, ox + 14, y + 14, 4, 4, shade(skin, 0.92))
    px_rect(d, ox + 10, y + 2, 12, 13, skin, ol)
    if direction == 0:
        px_rect(d, ox + 12, y + 8, 2, 3, spec["eyes"])
        px_rect(d, ox + 18, y + 8, 2, 3, spec["eyes"])
        if spec["accent"] == "lumi_light":
            px_rect(d, ox + 11, y + 11, 2, 1, (242, 168, 174))
            px_rect(d, ox + 19, y + 11, 2, 1, (242, 168, 174))
        elif spec["accent"] == "lumi_fire":
            px_rect(d, ox + 9, y + 7, 2, 2, (238, 182, 58))
            px_rect(d, ox + 21, y + 7, 2, 2, (238, 182, 58))
    elif direction == 1:
        px_rect(d, ox + 11, y + 8, 2, 3, spec["eyes"])
    elif direction == 2:
        px_rect(d, ox + 19, y + 8, 2, 3, spec["eyes"])
    px_rect(d, ox + 9, y, 14, 7, hair, ol)
    if spec.get("roots"):
        px_rect(d, ox + 13, y + 1, 6, 3, spec["roots"])
    if direction == 3:
        px_rect(d, ox + 9, y + 2, 14, 13, hair, ol)
        px_rect(d, ox + 11, y + 4, 10, 4, hair_hi)
    else:
        px_rect(d, ox + 11, y + 2, 10, 3, hair_hi)
        if spec["hair_len"] in ("long", "med_long"):
            px_rect(d, ox + 9, y + 6, 3, 12, hair)
            px_rect(d, ox + 20, y + 6, 3, 12, hair)


def build_spritesheet(char_id, spec):
    sheet = Image.new("RGBA", (128, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(sheet)
    for direction in range(4):
        for frame in range(4):
            draw_world_sprite_frame(d, frame * 32, direction * 64, spec, direction, frame)
    out_path = SPRITES_DIR / f"{char_id}.png"
    sheet.save(out_path)
    return str(out_path.relative_to(BASE_DIR))


PORTRAIT_EXPRESSIONS = {
    "milo": ["neutral", "smiling", "tired", "embarrassed", "surprised", "concerned", "protective", "amused"],
    "roxy": ["confident", "teasing", "suspicious", "annoyed", "jealous", "tired", "affectionate", "surprised"],
    "lumi_light": ["neutral", "shy", "curious", "delighted", "nervous", "apologetic", "flicker", "reflective"],
    "lumi_fire": ["composed", "playful", "incisive", "annoyed", "thoughtful", "confident", "gentle"],
    "mira": ["cheerful", "excited", "mischievous", "confused", "pouty", "sincere", "surprised"],
    "luca": ["calm", "amused", "serious", "concerned", "embarrassed", "crush", "supportive", "surprised", "tired"],
}


def build_portrait(char_id, spec, expr):
    img = Image.new("RGBA", (128, 144), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    ol = (32, 24, 28, 255)
    skin = spec["skin"] + (255,)
    skin_sh = shade(spec["skin"], 0.88) + (255,)
    skin_hi = shade(spec["skin"], 1.05) + (255,)
    hair = spec["hair"] + (255,)
    hair_sh = shade(spec["hair"], 0.76) + (255,)
    hair_hi = spec["hair_hi"] + (255,)
    eyes = spec["eyes"] + (255,)
    eyes_dk = shade(spec["eyes"], 0.65) + (255,)
    top = spec["top"] + (255,)
    top_hi = shade(spec["top"], 1.10) + (255,)
    top2 = spec["top2"] + (255,)

    is_flicker = (char_id == "lumi_light" and expr == "flicker")
    if is_flicker:
        eyes = (238, 182, 58, 255)
        eyes_dk = (168, 114, 28, 255)

    if spec["hair_len"] == "long":
        d.rounded_rectangle([22, 14, 106, 142], radius=24, fill=hair_sh, outline=ol, width=2)
        d.rounded_rectangle([26, 18, 102, 138], radius=20, fill=hair)
        px_rect(d, 32, 68, 8, 52, hair_hi)
        px_rect(d, 88, 68, 8, 52, hair_hi)
    elif spec["hair_len"] == "med_long":
        d.rounded_rectangle([26, 14, 102, 118], radius=22, fill=hair_sh, outline=ol, width=2)
        d.rounded_rectangle([30, 18, 98, 112], radius=18, fill=hair)
    else:
        d.rounded_rectangle([30, 12, 98, 72], radius=22, fill=hair_sh, outline=ol, width=2)
        d.rounded_rectangle([34, 16, 94, 66], radius=18, fill=hair)

    sh_w = 92 if spec["height_off"] == 0 else 80
    sx = (128 - sh_w) // 2
    d.rounded_rectangle([sx, 106, sx + sh_w, 148], radius=18, fill=top, outline=ol, width=2)
    d.rounded_rectangle([sx + 6, 112, sx + sh_w - 6, 146], radius=14, fill=top_hi)
    d.polygon([(48, 106), (80, 106), (64, 134)], fill=top2, outline=ol)
    if char_id == "lumi_light":
        d.rounded_rectangle([38, 102, 90, 118], radius=8, fill=top, outline=ol, width=2)
    elif char_id == "roxy":
        px_rect(d, 55, 112, 18, 2, (238, 204, 126, 255))
        px_rect(d, 62, 114, 4, 4, (238, 204, 126, 255))

    px_rect(d, 55, 88, 18, 22, skin, ol)
    px_rect(d, 56, 89, 16, 8, skin_sh)

    if char_id == "lumi_light":
        d.polygon([(38, 58), (28, 62), (38, 68)], fill=skin, outline=ol)
        d.polygon([(90, 58), (100, 62), (90, 68)], fill=skin, outline=ol)
    elif char_id == "lumi_fire":
        d.polygon([(38, 54), (21, 56), (38, 68)], fill=skin, outline=ol)
        d.polygon([(90, 54), (107, 56), (90, 68)], fill=skin, outline=ol)
    else:
        d.ellipse([34, 58, 42, 72], fill=skin, outline=ol, width=2)
        d.ellipse([86, 58, 94, 72], fill=skin, outline=ol, width=2)

    d.rounded_rectangle([38, 28, 90, 88], radius=20, fill=skin, outline=ol, width=2)
    d.polygon([(44, 76), (84, 76), (72, 94), (56, 94)], fill=skin)
    d.line([(43, 80), (56, 94), (72, 94), (85, 80)], fill=ol, width=2)
    px_rect(d, 46, 68, 6, 4, skin_hi)
    px_rect(d, 76, 68, 6, 4, skin_hi)

    if char_id == "lumi_fire":
        px_rect(d, 42, 74, 7, 2, (164, 118, 214, 255))
        px_rect(d, 79, 74, 7, 2, (164, 118, 214, 255))
    if char_id == "mira":
        fc = (202, 140, 112, 255)
        for fx, fy in [(46, 72), (50, 74), (78, 72), (82, 74)]:
            px_rect(d, fx, fy, 2, 2, fc)
    if char_id == "roxy":
        ue = (204, 172, 178, 255)
        px_rect(d, 45, 70, 12, 2, ue)
        px_rect(d, 71, 70, 12, 2, ue)
    if expr in ("embarrassed", "shy", "affectionate", "crush", "delighted", "pouty", "apologetic"):
        blush_c = (244, 146, 152, 175) if char_id != "lumi_fire" else (196, 128, 198, 175)
        d.ellipse([41, 70, 55, 77], fill=blush_c)
        d.ellipse([73, 70, 87, 77], fill=blush_c)

    def draw_eye(ex, ey, style="normal"):
        eh = 11
        if style in ("suspicious", "tired", "annoyed", "incisive", "composed", "playful"):
            eh = 8; ey += 2
        elif style in ("surprised", "excited", "delighted", "curious"):
            eh = 13; ey -= 1
        d.rounded_rectangle([ex, ey, ex + 13, ey + eh], radius=3, fill=(250, 250, 254, 255))
        d.line([(ex - 1, ey + 1), (ex + 3, ey - 1), (ex + 10, ey - 1), (ex + 14, ey + 1)], fill=ol, width=3)
        px_rect(d, ex + 2, ey + 1, 9, max(5, eh - 2), eyes)
        px_rect(d, ex + 2, ey + 1, 9, 3, eyes_dk)
        px_rect(d, ex + 4, ey + 4, 5, max(3, eh - 5), ol)
        px_rect(d, ex + 3, ey + 2, 3, 3, (255, 255, 255, 255))
        if style in ("excited", "delighted", "curious", "affectionate", "flicker"):
            px_rect(d, ex + 8, ey + max(3, eh - 3), 2, 2, (255, 255, 255, 255))

    eye_style = "normal"
    if expr in ("delighted", "surprised", "excited", "curious"):
        eye_style = expr
    elif expr in ("suspicious", "tired", "annoyed", "jealous", "incisive", "composed", "playful", "protective"):
        eye_style = "suspicious"
    elif expr in ("gentle", "affectionate"):
        eye_style = "affectionate"
    elif is_flicker:
        eye_style = "flicker"
    draw_eye(44, 56, eye_style)
    draw_eye(70, 56, eye_style)

    brow_c = hair_sh
    if expr in ("annoyed", "jealous", "protective", "serious", "incisive"):
        d.line([(43, 49), (57, 54)], fill=brow_c, width=3)
        d.line([(85, 49), (71, 54)], fill=brow_c, width=3)
    elif expr in ("concerned", "apologetic", "nervous", "shy", "tired", "reflective"):
        d.line([(43, 54), (57, 50)], fill=brow_c, width=2)
        d.line([(85, 54), (71, 50)], fill=brow_c, width=2)
    elif expr in ("suspicious", "teasing", "playful", "mischievous", "amused", "confident"):
        d.line([(43, 51), (57, 51)], fill=brow_c, width=2)
        d.line([(71, 52), (85, 47)], fill=brow_c, width=2)
    elif expr in ("surprised", "excited", "confused"):
        d.line([(43, 47), (57, 47)], fill=brow_c, width=2)
        d.line([(71, 47), (85, 47)], fill=brow_c, width=2)
    else:
        d.line([(43, 50), (57, 50)], fill=brow_c, width=2)
        d.line([(71, 50), (85, 50)], fill=brow_c, width=2)

    px_rect(d, 63, 69, 2, 4, skin_sh)

    if expr in ("smiling", "cheerful", "delighted", "excited", "affectionate", "gentle", "supportive"):
        d.line([(56, 80), (60, 84), (68, 84), (72, 80)], fill=ol, width=2)
        if expr in ("excited", "delighted", "cheerful"):
            px_rect(d, 59, 81, 10, 4, (218, 114, 118, 255))
    elif expr in ("teasing", "playful", "mischievous", "amused", "confident", "incisive"):
        d.line([(57, 82), (65, 82), (72, 78)], fill=ol, width=2)
    elif expr in ("surprised", "confused"):
        d.ellipse([60, 79, 68, 86], fill=(190, 98, 104, 255), outline=ol, width=2)
    elif expr in ("annoyed", "jealous", "suspicious", "pouty", "concerned", "protective", "serious"):
        d.line([(57, 83), (64, 80), (71, 83)], fill=ol, width=2)
    elif expr in ("nervous", "embarrassed", "apologetic", "crush"):
        d.line([(57, 82), (61, 80), (66, 82), (70, 80)], fill=ol, width=2)
    else:
        d.line([(58, 81), (70, 81)], fill=ol, width=2)

    d.rounded_rectangle([32, 14, 96, 42], radius=16, fill=hair, outline=ol, width=2)
    if spec.get("roots"):
        d.rounded_rectangle([50, 15, 78, 24], radius=4, fill=spec["roots"] + (255,))
        px_rect(d, 35, 22, 12, 18, hair_hi)
        px_rect(d, 81, 22, 12, 18, hair_hi)
    for bx, bw, bh in [(36, 12, 24), (47, 11, 19), (58, 12, 22), (70, 11, 18), (80, 12, 24)]:
        d.polygon([(bx, 28), (bx + bw, 28), (bx + bw // 2, 28 + bh)], fill=hair)
    px_rect(d, 44, 22, 40, 4, hair_hi)
    if spec["hair_len"] in ("long", "med_long"):
        d.polygon([(31, 30), (41, 30), (39, 96), (32, 88)], fill=hair, outline=ol)
        d.polygon([(87, 30), (97, 30), (96, 88), (89, 96)], fill=hair, outline=ol)
    else:
        d.polygon([(33, 30), (41, 30), (39, 60), (34, 54)], fill=hair)
        d.polygon([(87, 30), (95, 30), (94, 54), (89, 60)], fill=hair)

    if is_flicker or char_id == "lumi_fire":
        ac = (238, 182, 58, 255)
        d.line([(50, 18), (40, 6)], fill=ac, width=2)
        d.line([(78, 18), (88, 6)], fill=ac, width=2)
        d.ellipse([37, 3, 43, 9], fill=(255, 236, 142, 255), outline=ol)
        d.ellipse([85, 3, 91, 9], fill=(255, 236, 142, 255), outline=ol)
    if expr in ("embarrassed", "nervous"):
        d.ellipse([83, 42, 88, 50], fill=(148, 208, 244, 255), outline=ol)

    out_path = PORTRAITS_DIR / f"{char_id}_{expr}.png"
    img.save(out_path)
    return str(out_path.relative_to(BASE_DIR))


def main():
    manifest = {"generator": "tools/generate_assets.py", "version": "1.0.0", "projection": "oblique_three_quarter", "rooms": {}, "sprites": {}, "portraits": {}}
    room_builders = {
        "apartment_living": build_apartment_living,
        "apartment_bedroom": build_apartment_bedroom,
        "apartment_hall": build_front_garden,
        "apartment_landing": build_landing,
        "apartment_mira": build_mira_room,
        "apartment_bathroom": build_bathroom,
        "apartment_bathroom_up": lambda period: build_bathroom(period, upstairs=True),
        "campus_courtyard": build_campus_courtyard,
        "cafe": build_cafe,
        "park": build_park,
    }
    for room_id, builder in room_builders.items():
        manifest["rooms"][room_id] = {}
        for period in ("day", "dusk", "night"):
            im = builder(period)
            p = ROOMS_DIR / f"{room_id}_{period}.png"
            im.save(p)
            manifest["rooms"][room_id][period] = str(p.relative_to(BASE_DIR))
    for char_id, spec in CHAR_SPECS.items():
        manifest["sprites"][char_id] = {"path": build_spritesheet(char_id, spec), "frameWidth": 32, "frameHeight": 64, "cols": 4, "rows": 4}
        manifest["portraits"][char_id] = {}
        for expr in PORTRAIT_EXPRESSIONS[char_id]:
            manifest["portraits"][char_id][expr] = build_portrait(char_id, spec, expr)
    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Generated {len(room_builders)*3} rooms, {len(CHAR_SPECS)} spritesheets, {sum(len(v) for v in PORTRAIT_EXPRESSIONS.values())} portraits -> {manifest_path}")


if __name__ == "__main__":
    main()
