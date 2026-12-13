-- MYGAL Ground Floor v2 — Aseprite Pixel-Art Texture Pack Generator
-- Creates editable .aseprite + .png pixel-art textures with soft pixel-beveled rounded shading,
-- cute-cozy palette, crisp highlights, and tactile detail for our 3D-to-Pixel Phaser engine!

local OUT_DIR = app.fs.joinPath(app.fs.filePath(debug.getinfo(1, "S").source:sub(2)), "..", "..", "assets", "aseprite_textures")

local function C(r, g, b, a)
  return Color{ r=r, g=g, b=b, a=a or 255 }
end

local function newTex(w, h)
  local spr = Sprite(w, h, ColorMode.RGB)
  local img = spr.cels[1].image
  return spr, img
end

local function saveTex(spr, name)
  spr:saveAs(OUT_DIR .. "/" .. name .. ".aseprite")
  spr:saveCopyAs(OUT_DIR .. "/" .. name .. ".png")
  spr:close()
end

local function fillRect(img, x0, y0, x1, y1, col)
  local w, h = img.width, img.height
  x0 = math.max(0, math.floor(x0)); y0 = math.max(0, math.floor(y0))
  x1 = math.min(w - 1, math.floor(x1)); y1 = math.min(h - 1, math.floor(y1))
  for y = y0, y1 do
    for x = x0, x1 do
      img:drawPixel(x, y, col)
    end
  end
end

local function putPx(img, x, y, col)
  if x >= 0 and x < img.width and y >= 0 and y < img.height then
    img:drawPixel(x, y, col)
  end
end

-- Rounded beveled pixel-art panel (soft rounded corners + top/left highlight + bottom/right shade!)
local function drawBevelPanel(img, x0, y0, x1, y1, baseCol, hiCol, shCol, borderCol)
  fillRect(img, x0 + 1, y0 + 1, x1 - 1, y1 - 1, baseCol)
  -- Border (skip 4 outer corners for rounded pixel look!)
  for x = x0 + 1, x1 - 1 do
    putPx(img, x, y0, borderCol)
    putPx(img, x, y1, borderCol)
  end
  for y = y0 + 1, y1 - 1 do
    putPx(img, x0, y, borderCol)
    putPx(img, x1, y, borderCol)
  end
  -- Inner top/left highlight
  for x = x0 + 2, x1 - 2 do putPx(img, x, y0 + 1, hiCol) end
  for y = y0 + 2, y1 - 2 do putPx(img, x0 + 1, y, hiCol) end
  -- Inner bottom/right shade
  for x = x0 + 2, x1 - 2 do putPx(img, x, y1 - 1, shCol) end
  for y = y0 + 2, y1 - 2 do putPx(img, x1 - 1, y, shCol) end
end

-- =========================================================================
-- 1. RETRO ROUNDED MINT-PEARL FRIDGE (48x96)
-- =========================================================================
do
  local spr, img = newTex(48, 96)
  local body   = C(214, 234, 228)
  local hi     = C(238, 249, 246)
  local spec   = C(248, 254, 252)
  local sh     = C(176, 202, 196)
  local seam   = C(124, 148, 144)
  local chrome = C(210, 220, 228)
  local chHi   = C(242, 248, 252)
  local chSh   = C(126, 140, 152)

  fillRect(img, 0, 0, 47, 95, sh)
  -- Upper Freezer Door (rounded pixel bevel!)
  drawBevelPanel(img, 2, 2, 45, 34, body, hi, sh, seam)
  -- Glossy rounded highlight streak on upper door
  fillRect(img, 5, 5, 6, 30, spec)
  fillRect(img, 7, 6, 7, 29, hi)

  -- Lower Fridge Door (rounded pixel bevel!)
  drawBevelPanel(img, 2, 37, 45, 92, body, hi, sh, seam)
  fillRect(img, 5, 40, 6, 88, spec)
  fillRect(img, 7, 41, 7, 87, hi)

  -- Rounded Retro Chrome Handles (with drop shadow!)
  -- Freezer handle (left-lower)
  fillRect(img, 9, 21, 13, 31, sh) -- shadow
  drawBevelPanel(img, 7, 19, 11, 30, chrome, chHi, chSh, chSh)
  -- Fridge handle (left-upper)
  fillRect(img, 9, 43, 13, 59, sh)
  drawBevelPanel(img, 7, 41, 11, 58, chrome, chHi, chSh, chSh)

  -- Cute Cozy Magnets & Pinned Note!
  -- Yellow star/sun magnet
  drawBevelPanel(img, 22, 11, 29, 18, C(248, 206, 78), C(255, 232, 136), C(208, 156, 46), C(168, 118, 36))
  -- Cute sky-blue magnet + pinned cream grocery note
  drawBevelPanel(img, 32, 14, 41, 27, C(252, 244, 218), C(255, 252, 240), C(218, 204, 174), C(164, 148, 120))
  fillRect(img, 34, 19, 39, 19, C(168, 156, 142))
  fillRect(img, 34, 22, 38, 22, C(168, 156, 142))
  fillRect(img, 35, 13, 38, 15, C(104, 178, 222)) -- magnet pin
  -- Coral heart magnet on lower door
  drawBevelPanel(img, 26, 48, 33, 55, C(232, 102, 86), C(248, 142, 126), C(184, 68, 56), C(148, 52, 44))
  -- Mint leaf magnet
  drawBevelPanel(img, 18, 60, 24, 66, C(124, 184, 132), C(164, 216, 168), C(86, 138, 94), C(66, 110, 74))

  saveTex(spr, "tex_fridge_front")
end

-- =========================================================================
-- 2. COZY ROUNDED RETRO STOVE FRONT (48x54)
-- =========================================================================
do
  local spr, img = newTex(48, 54)
  local body   = C(244, 238, 226)
  local hi     = C(254, 250, 242)
  local sh     = C(210, 202, 188)
  local border = C(146, 138, 126)

  fillRect(img, 0, 0, 47, 53, body)
  -- Top beveled knob panel
  drawBevelPanel(img, 1, 1, 46, 11, C(234, 228, 216), hi, sh, border)
  -- 4 rounded knobs with highlight dot
  for _, kx in ipairs({8, 18, 29, 39}) do
    fillRect(img, kx - 2, 4, kx + 2, 8, C(68, 74, 84))
    fillRect(img, kx - 1, 3, kx + 1, 9, C(56, 62, 72))
    putPx(img, kx - 1, 4, C(152, 162, 176)) -- specular dot
    putPx(img, kx, 5, C(232, 236, 242))
  end
  -- Tiny warm indicator LED
  fillRect(img, 23, 5, 24, 6, C(248, 132, 68))

  -- Rounded Oven Door Panel
  drawBevelPanel(img, 3, 13, 44, 43, body, hi, sh, border)
  -- Chrome Handle with soft shadow below
  fillRect(img, 8, 18, 39, 19, sh)
  drawBevelPanel(img, 8, 15, 39, 18, C(208, 216, 224), C(244, 248, 252), C(132, 142, 154), C(104, 114, 126))
  -- Rounded Oven Glass Window with diagonal shine & rack lines!
  drawBevelPanel(img, 8, 21, 39, 39, C(46, 52, 64), C(66, 74, 88), C(32, 36, 46), C(30, 34, 42))
  -- Oven rack lines inside glass
  fillRect(img, 11, 29, 36, 29, C(78, 86, 100))
  fillRect(img, 11, 34, 36, 34, C(70, 78, 92))
  -- Subtle diagonal glass reflection
  for i = 0, 7 do
    putPx(img, 12 + i, 24 + i, C(96, 108, 126))
    putPx(img, 14 + i, 23 + i, C(82, 92, 110))
  end

  -- Lower Warm Storage Drawer
  drawBevelPanel(img, 4, 45, 43, 51, C(234, 228, 216), hi, sh, border)
  fillRect(img, 18, 47, 29, 48, C(168, 160, 148))

  saveTex(spr, "tex_stove_front")
end

-- =========================================================================
-- 3. DETAILED STOVE COOKTOP WITH 4 CAST-IRON GRATES (48x48)
-- =========================================================================
do
  local spr, img = newTex(48, 48)
  fillRect(img, 0, 0, 47, 47, C(242, 238, 228))
  -- Recessed dark enamel well (rounded corners!)
  drawBevelPanel(img, 3, 3, 44, 44, C(48, 54, 64), C(34, 38, 46), C(78, 86, 98), C(142, 138, 130))
  for _, b in ipairs({{14, 14}, {33, 14}, {14, 33}, {33, 33}}) do
    local bx, by = b[1], b[2]
    -- Outer burner ring
    for dy = -6, 6 do
      for dx = -6, 6 do
        local d = dx*dx + dy*dy
        if d <= 36 and d >= 18 then
          putPx(img, bx + dx, by + dy, C(82, 88, 100))
        elseif d < 18 and d >= 6 then
          putPx(img, bx + dx, by + dy, C(36, 40, 48))
        elseif d < 6 then
          putPx(img, bx + dx, by + dy, C(118, 126, 140))
        end
      end
    end
    -- Cross grate prongs
    fillRect(img, bx - 7, by, bx + 7, by, C(96, 104, 116))
    fillRect(img, bx, by - 7, bx, by + 7, C(96, 104, 116))
    putPx(img, bx - 1, by - 1, C(156, 166, 180))
  end
  saveTex(spr, "tex_stove_top")
end

-- =========================================================================
-- 4. BEVELED SHAKER CREAM CABINETS (64x40)
-- =========================================================================
do
  local spr, img = newTex(64, 40)
  local body   = C(242, 236, 222)
  local hi     = C(254, 250, 240)
  local sh     = C(208, 200, 184)
  local inset  = C(232, 225, 210)
  local border = C(156, 146, 130)
  local brass  = C(222, 184, 92)
  local brHi   = C(248, 222, 142)
  local brSh   = C(158, 122, 52)

  fillRect(img, 0, 0, 63, 39, body)
  fillRect(img, 0, 0, 63, 1, hi)
  fillRect(img, 0, 38, 63, 39, sh)

  -- Two rounded shaker doors side-by-side
  for _, d in ipairs({{2, 30, 26}, {33, 61, 36}}) do
    local x0, x1, kx = d[1], d[2], d[3]
    drawBevelPanel(img, x0, 2, x1, 36, body, hi, sh, border)
    drawBevelPanel(img, x0 + 4, 6, x1 - 4, 32, inset, sh, hi, C(196, 188, 172))
    -- Brass pull handle
    fillRect(img, kx, 22, kx + 2, 29, brSh)
    fillRect(img, kx, 22, kx + 1, 28, brass)
    putPx(img, kx, 23, brHi)
  end
  saveTex(spr, "tex_cabinet_cream")
end

-- =========================================================================
-- 5. PLUSH ROUNDED 3-CUSHION SAGE-OLIVE SOFA FABRIC (96x36)
-- =========================================================================
do
  local spr, img = newTex(96, 36)
  local base   = C(132, 162, 124)
  local hi     = C(162, 190, 152)
  local topHi  = C(178, 204, 166)
  local sh     = C(98, 126, 92)
  local crease = C(74, 98, 70)

  fillRect(img, 0, 0, 95, 35, crease)
  -- 3 plump individually rounded cushions with soft fabric dither & tuft dimples!
  for ci = 0, 2 do
    local x0 = ci * 32 + 1
    local x1 = x0 + 29
    drawBevelPanel(img, x0, 1, x1, 34, base, hi, sh, crease)
    -- Soft rounded dome highlight across upper third of each cushion
    fillRect(img, x0 + 3, 3, x1 - 3, 8, hi)
    fillRect(img, x0 + 5, 4, x1 - 5, 6, topHi)
    -- Clean smooth cushion shading (zero noisy dots!)
    fillRect(img, x0 + 3, 28, x1 - 3, 32, sh)
  end
  saveTex(spr, "tex_sofa_sage")
end

-- =========================================================================
-- 6. COZY CABLE-KNIT TERRACOTTA THROW BLANKET (32x32)
-- =========================================================================
do
  local spr, img = newTex(32, 32)
  local base = C(212, 114, 74)
  local hi   = C(236, 146, 102)
  local sh   = C(172, 82, 50)
  local dk   = C(138, 62, 38)

  fillRect(img, 0, 0, 31, 31, base)
  for x = 0, 31 do
    local gx = x % 6
    if gx == 0 then
      fillRect(img, x, 0, x, 26, sh)
    elseif gx == 2 then
      fillRect(img, x, 0, x, 26, hi)
    end
  end
  -- Soft cream-terracotta woven border & fringe along bottom edge
  fillRect(img, 0, 27, 31, 28, C(238, 212, 182))
  for x = 0, 31 do
    putPx(img, x, 29, dk)
    putPx(img, x, 30, (x % 2 == 0) and C(238, 212, 182) or sh)
    putPx(img, x, 31, (x % 2 == 0) and C(222, 188, 156) or dk)
  end
  saveTex(spr, "tex_knitted_blanket")
end

-- =========================================================================
-- 7. BEVELED SLATE-NAVY TV MEDIA CONSOLE (64x36)
-- =========================================================================
do
  local spr, img = newTex(64, 36)
  local body   = C(66, 84, 108)
  local hi     = C(92, 114, 142)
  local sh     = C(46, 60, 80)
  local border = C(34, 44, 60)
  local inset  = C(56, 72, 94)
  local brass  = C(232, 196, 104)

  fillRect(img, 0, 0, 63, 35, body)
  fillRect(img, 0, 0, 63, 1, hi)
  fillRect(img, 0, 34, 63, 35, sh)
  for _, d in ipairs({{3, 30, 25}, {33, 60, 37}}) do
    local x0, x1, kx = d[1], d[2], d[3]
    drawBevelPanel(img, x0, 3, x1, 32, body, hi, sh, border)
    drawBevelPanel(img, x0 + 4, 7, x1 - 4, 28, inset, sh, hi, border)
    -- Shiny brass knob
    fillRect(img, kx, 16, kx + 2, 19, brass)
    putPx(img, kx, 16, C(254, 238, 174))
  end
  saveTex(spr, "tex_cabinet_navy")
end

-- =========================================================================
-- 8. COZY HAND-PIXELLED BOHO WOVEN DIAMOND RUG (128x96)
-- =========================================================================
do
  local spr, img = newTex(128, 96)
  local sage     = C(124, 152, 122)
  local sageHi   = C(144, 172, 142)
  local terra    = C(196, 102, 76)
  local cream    = C(242, 234, 214)
  local creamSh  = C(228, 218, 196)
  local mustard  = C(224, 174, 76)
  local motif    = C(168, 134, 98)

  -- Outer sage woven border
  fillRect(img, 0, 0, 127, 95, sage)
  fillRect(img, 2, 2, 125, 93, sageHi)
  fillRect(img, 4, 4, 123, 91, sage)
  -- Warm cream inner frame + terracotta accent stripe
  fillRect(img, 8, 7, 119, 88, cream)
  fillRect(img, 10, 9, 117, 86, terra)
  fillRect(img, 13, 12, 114, 83, cream)

  -- Clean soft cream center field (no noisy scanlines!)
  fillRect(img, 14, 13, 113, 82, cream)

  -- Geometric boho diamond motifs across cream field!
  for row = 0, 3 do
    for col = 0, 4 do
      local cx = 24 + col * 20 + ((row % 2 == 1) and 10 or 0)
      local cy = 22 + row * 17
      if cx >= 20 and cx <= 108 and cy >= 18 and cy <= 78 then
        for d = -5, 5 do
          local ad = math.abs(d)
          putPx(img, cx + d, cy - (5 - ad), motif)
          putPx(img, cx + d, cy + (5 - ad), motif)
        end
        local centerCol = ((row + col) % 2 == 0) and terra or mustard
        fillRect(img, cx - 1, cy - 1, cx + 1, cy + 1, centerCol)
        putPx(img, cx, cy, cream)
      end
    end
  end
  saveTex(spr, "tex_rug_boho")
end

-- =========================================================================
-- 9. WARM OAK DINING TABLE TOP WITH WOVEN TEAL RUNNER (64x48)
-- =========================================================================
do
  local spr, img = newTex(64, 48)
  local oak   = C(208, 162, 112)
  local oakHi = C(226, 182, 132)
  local oakSh = C(172, 128, 82)
  local seam  = C(152, 110, 68)

  drawBevelPanel(img, 0, 0, 63, 47, oak, oakHi, oakSh, seam)
  for y = 8, 40, 8 do
    fillRect(img, 2, y, 61, y, oakSh)
    fillRect(img, 2, y + 1, 61, y + 1, oakHi)
  end
  -- Woven sage-teal table runner down the center with stitched gold trim!
  fillRect(img, 22, 1, 41, 46, C(96, 144, 142))
  fillRect(img, 24, 1, 24, 46, C(232, 196, 112))
  fillRect(img, 39, 1, 39, 46, C(232, 196, 112))
  fillRect(img, 26, 1, 37, 46, C(104, 152, 150))
  saveTex(spr, "tex_dining_top")
end

-- =========================================================================
-- 10. COZY PIXEL-ART BOOKSHELF WITH COLORFUL BOOKS (64x88)
-- =========================================================================
do
  local spr, img = newTex(64, 88)
  local wood   = C(204, 160, 110)
  local woodHi = C(226, 184, 132)
  local woodSh = C(156, 114, 72)
  local back   = C(112, 78, 48)
  local border = C(98, 66, 38)

  drawBevelPanel(img, 0, 0, 63, 87, wood, woodHi, woodSh, border)
  local palette = {
    {C(208, 82, 72),  C(236, 122, 108)},
    {C(78, 134, 174), C(116, 172, 210)},
    {C(226, 182, 78), C(248, 214, 118)},
    {C(94, 158, 102), C(132, 196, 138)},
    {C(222, 132, 82), C(246, 166, 118)},
    {C(156, 108, 168),C(192, 148, 204)},
  }
  local shelves = {20, 41, 62, 83}
  for si, sy in ipairs(shelves) do
    fillRect(img, 4, sy - 16, 59, sy - 1, back)
    -- Shelf plank with highlight
    fillRect(img, 3, sy, 60, sy + 2, wood)
    fillRect(img, 4, sy, 59, sy, woodHi)
    fillRect(img, 4, sy + 2, 59, sy + 2, woodSh)
    -- Colorful books with spine highlights & gold bands!
    local bx = 6
    local bi = 1
    while bx < 54 do
      local bw = 4 + ((bi + si) % 3)
      local bh = 11 + ((bi * 2 + si) % 5)
      if bx + bw > 58 then break end
      local pc = palette[((bi + si * 2) % #palette) + 1]
      fillRect(img, bx, sy - bh, bx + bw - 1, sy - 1, pc[1])
      fillRect(img, bx, sy - bh, bx, sy - 1, pc[2]) -- spine highlight
      if bh >= 13 then
        fillRect(img, bx, sy - bh + 2, bx + bw - 1, sy - bh + 2, C(244, 224, 152)) -- gold band
      end
      bx = bx + bw + 1
      bi = bi + 1
    end
  end
  saveTex(spr, "tex_bookshelf")
end

print("ASEPRITE TEXTURE PACK GENERATED OK!")
