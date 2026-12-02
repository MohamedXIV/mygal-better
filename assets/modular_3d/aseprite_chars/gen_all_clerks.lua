-- MYGAL Unified Aseprite CLI Generator for Secondary Cast (Nadia, Marco, Hana, Sam)
-- Sleeker natural head-to-body ratio, varied chin shapes (tapered / round / square),
-- distinct skin tones, eye colors, hair colors, builds, 6-frame Idle/Blink/Walk sheets + 64x64 portraits!

local function C(r, g, b, a) return Color{ r=r, g=g, b=b, a=a or 255 } end
local function shade(c, d)
  return C(math.max(0, math.min(255, c.red + d)), math.max(0, math.min(255, c.green + d)), math.max(0, math.min(255, c.blue + d)), c.alpha)
end

local OUT = C(34, 24, 20)
local WHITE = C(255, 255, 255)
local TAG = C(250, 240, 204)

local function rect(img, x0, y0, x1, y1, col)
  for y = y0, y1 do
    for x = x0, x1 do
      if x >= 0 and x < img.width and y >= 0 and y < img.height then img:drawPixel(x, y, col) end
    end
  end
end

local function box(img, x0, y0, x1, y1, fill, border)
  rect(img, x0, y0, x1, y1, fill)
  if border then
    for x = x0, x1 do if x >= 0 and x < img.width then img:drawPixel(x, y0, border); img:drawPixel(x, y1, border) end end
    for y = y0, y1 do if y >= 0 and y < img.height then img:drawPixel(x0, y, border); img:drawPixel(x1, y, border) end end
  end
end

-- Draw sleeker head with varied chin shapes: "tapered" (V-chin), "round", or "square"
local function draw_head(img, cx, topY, spec, blink)
  local skin = spec.skin
  local skin_s = shade(skin, -26)
  local blush = C(234, 140, 132, 165)
  local chin = spec.chin or "tapered"
  local hw = (chin == "square") and 6 or 5 -- half-width: sleek 11px or 13px (NOT boxy 16px!)

  -- Upper skull & cheeks (rows topY..topY+9)
  rect(img, cx - hw + 1, topY, cx + hw - 1, topY + 9, skin)
  rect(img, cx - hw, topY + 2, cx + hw, topY + 8, skin)
  -- Side outlines
  for y = topY + 2, topY + 8 do
    img:drawPixel(cx - hw - 1, y, OUT)
    img:drawPixel(cx + hw + 1, y, OUT)
  end

  -- Jaw & Chin shape!
  if chin == "tapered" then
    rect(img, cx - hw + 1, topY + 9, cx + hw - 1, topY + 10, skin)
    rect(img, cx - hw + 2, topY + 11, cx + hw - 2, topY + 11, skin)
    rect(img, cx - 1, topY + 12, cx + 1, topY + 12, skin_s)
    -- Tapered V-chin outline
    img:drawPixel(cx - hw, topY + 9, OUT); img:drawPixel(cx + hw, topY + 9, OUT)
    img:drawPixel(cx - hw + 1, topY + 10, OUT); img:drawPixel(cx + hw - 1, topY + 10, OUT)
    img:drawPixel(cx - hw + 2, topY + 11, OUT); img:drawPixel(cx + hw - 2, topY + 11, OUT)
    rect(img, cx - 1, topY + 13, cx + 1, topY + 13, OUT)
  elseif chin == "round" then
    rect(img, cx - hw + 1, topY + 9, cx + hw - 1, topY + 11, skin)
    rect(img, cx - hw + 2, topY + 11, cx + hw - 2, topY + 12, skin_s)
    img:drawPixel(cx - hw, topY + 9, OUT); img:drawPixel(cx + hw, topY + 9, OUT)
    img:drawPixel(cx - hw + 1, topY + 11, OUT); img:drawPixel(cx + hw - 1, topY + 11, OUT)
    rect(img, cx - hw + 2, topY + 13, cx + hw - 2, topY + 13, OUT)
  else -- square sturdy jaw
    rect(img, cx - hw, topY + 9, cx + hw, topY + 11, skin)
    rect(img, cx - hw + 1, topY + 11, cx + hw - 1, topY + 12, skin_s)
    img:drawPixel(cx - hw - 1, topY + 9, OUT); img:drawPixel(cx + hw + 1, topY + 9, OUT)
    img:drawPixel(cx - hw, topY + 11, OUT); img:drawPixel(cx + hw, topY + 11, OUT)
    rect(img, cx - hw + 1, topY + 13, cx + hw - 1, topY + 13, OUT)
  end

  -- Soft cheeks
  img:drawPixel(cx - hw + 1, topY + 8, blush)
  img:drawPixel(cx + hw - 1, topY + 8, blush)

  -- Distinct colored eyes!
  local ey = topY + 6
  if blink then
    rect(img, cx - 3, ey + 1, cx - 2, ey + 1, OUT)
    rect(img, cx + 2, ey + 1, cx + 3, ey + 1, OUT)
  elseif spec.sleepy then
    rect(img, cx - 3, ey, cx - 2, ey, OUT)
    rect(img, cx + 2, ey, cx + 3, ey, OUT)
    img:drawPixel(cx - 3, ey + 1, spec.eye); img:drawPixel(cx - 2, ey + 1, OUT)
    img:drawPixel(cx + 2, ey + 1, spec.eye); img:drawPixel(cx + 3, ey + 1, OUT)
  else
    img:drawPixel(cx - 3, ey, OUT); img:drawPixel(cx - 2, ey, WHITE)
    img:drawPixel(cx - 3, ey + 1, spec.eye); img:drawPixel(cx - 2, ey + 1, spec.eye)
    img:drawPixel(cx + 2, ey, OUT); img:drawPixel(cx + 3, ey, WHITE)
    img:drawPixel(cx + 2, ey + 1, spec.eye); img:drawPixel(cx + 3, ey + 1, spec.eye)
  end

  -- Mouth
  rect(img, cx - 1, topY + 10, cx + 1, topY + 10, shade(skin, -72))

  -- Hair & Headwear
  local hair = spec.hair
  local hair_h = shade(hair, 32)
  if spec.hair_style == "bun" then
    box(img, cx - 3, topY - 6, cx + 3, topY - 1, hair, OUT)
    rect(img, cx - 2, topY - 4, cx + 2, topY - 4, hair_h)
    box(img, cx - hw - 1, topY - 1, cx + hw + 1, topY + 3, hair, OUT)
    rect(img, cx - hw + 1, topY + 1, cx + hw - 1, topY + 1, hair_h)
    rect(img, cx - hw - 1, topY + 3, cx - hw, topY + 9, hair)
    rect(img, cx + hw, topY + 3, cx + hw + 1, topY + 9, hair)
  elseif spec.hair_style == "visor" then
    box(img, cx - hw - 1, topY - 1, cx + hw + 1, topY + 3, hair, OUT)
    box(img, cx - hw - 1, topY - 4, cx + hw + 1, topY + 1, C(204, 48, 48), OUT)
    rect(img, cx - hw + 1, topY - 2, cx + hw - 1, topY - 2, C(248, 238, 212))
    rect(img, cx - hw - 2, topY + 1, cx + hw + 2, topY + 2, C(168, 34, 36))
  elseif spec.hair_style == "bob" then
    box(img, cx - hw - 1, topY - 2, cx + hw + 1, topY + 3, hair, OUT)
    rect(img, cx - hw + 1, topY, cx + hw - 1, topY, hair_h)
    box(img, cx - hw - 2, topY + 2, cx - hw, topY + 12, hair, OUT)
    box(img, cx + hw, topY + 2, cx + hw + 2, topY + 12, hair, OUT)
    rect(img, cx + 2, topY + 2, cx + 4, topY + 3, C(246, 198, 66)) -- gold hairpin
  elseif spec.hair_style == "messy" then
    box(img, cx - hw - 1, topY - 2, cx + hw + 1, topY + 4, hair, OUT)
    rect(img, cx - hw + 1, topY, cx + hw - 1, topY, hair_h)
    img:drawPixel(cx - 3, topY - 3, hair); img:drawPixel(cx, topY - 3, hair); img:drawPixel(cx + 3, topY - 3, hair)
    rect(img, cx - hw - 1, topY + 3, cx - hw, topY + 7, hair)
    rect(img, cx + hw, topY + 3, cx + hw + 1, topY + 7, hair)
  end
end

local function build_clerk(spec)
  local W, H = 36, 72
  local spr = Sprite(W, H, ColorMode.RGB)
  local lay = spr.layers[1]
  lay.name = spec.id
  local cx = 18
  local sw = spec.shoulder_hw or 8 -- half shoulder width (broader for Marco, leaner for Sam/Hana!)

  local frames = {
    { bob=0,  blink=false, legL=0,  legR=0,  armL=0,  armR=0  },
    { bob=1,  blink=true,  legL=0,  legR=0,  armL=0,  armR=0  },
    { bob=-1, blink=false, legL=-2, legR=2,  armL=2,  armR=-2 },
    { bob=0,  blink=false, legL=0,  legR=0,  armL=0,  armR=0  },
    { bob=-1, blink=false, legL=2,  legR=-2, armL=-2, armR=2  },
    { bob=0,  blink=false, legL=0,  legR=0,  armL=0,  armR=0  },
  }

  for fi, f in ipairs(frames) do
    local fr = (fi == 1) and spr.frames[1] or spr:newEmptyFrame()
    fr.duration = (fi <= 2) and 0.45 or 0.16
    local cel = spr:newCel(lay, fr)
    local img = cel.image
    local b = f.bob

    -- Legs & Shoes
    local lw = (sw >= 9) and 3 or 2
    box(img, cx - lw - 2, 48 + f.legL, cx - 1, 64 + f.legL, spec.pants, OUT)
    box(img, cx + 1, 48 + f.legR, cx + lw + 2, 64 + f.legR, spec.pants, OUT)
    box(img, cx - lw - 2, 64 + f.legL, cx - 1, 69 + f.legL, C(46, 36, 32), OUT)
    box(img, cx + 1, 64 + f.legR, cx + lw + 2, 69 + f.legR, C(46, 36, 32), OUT)

    -- Torso (properly proportioned relative to sleek head!)
    box(img, cx - sw, 28 + b, cx + sw, 49 + b, spec.shirt, OUT)
    rect(img, cx - sw + 1, 45 + b, cx + sw - 1, 48 + b, shade(spec.shirt, -22))

    -- Arms
    box(img, cx - sw - 3, 30 + b + f.armL, cx - sw, 45 + b + f.armL, spec.shirt, OUT)
    box(img, cx + sw, 30 + b + f.armR, cx + sw + 3, 45 + b + f.armR, spec.shirt, OUT)
    box(img, cx - sw - 3, 45 + b + f.armL, cx - sw, 48 + b + f.armL, spec.skin, OUT)
    box(img, cx + sw, 45 + b + f.armR, cx + sw + 3, 48 + b + f.armR, spec.skin, OUT)

    -- Apron or Store Vest
    local ap_s = shade(spec.apron, -24)
    if spec.vest then
      rect(img, cx - sw + 1, 29 + b, cx - 2, 48 + b, spec.apron)
      rect(img, cx + 2, 29 + b, cx + sw - 1, 48 + b, spec.apron)
      rect(img, cx - sw + 1, 47 + b, cx + sw - 1, 48 + b, ap_s)
      rect(img, cx + 3, 33 + b, cx + 6, 35 + b, TAG)
    else
      box(img, cx - sw + 2, 33 + b, cx + sw - 2, 52 + b, spec.apron, OUT)
      rect(img, cx - sw + 3, 29 + b, cx - sw + 4, 33 + b, spec.apron)
      rect(img, cx + sw - 4, 29 + b, cx + sw - 3, 33 + b, spec.apron)
      rect(img, cx - sw + 4, 42 + b, cx + sw - 4, 48 + b, ap_s)
      rect(img, cx + 2, 35 + b, cx + 5, 37 + b, TAG)
    end

    -- Natural Neck + Sleek Head with Varied Chin Shape!
    rect(img, cx - 2, 25 + b, cx + 2, 28 + b, shade(spec.skin, -24))
    draw_head(img, cx, 12 + b, spec, f.blink)
  end

  local base = "props/" .. spec.id
  spr:saveAs("aseprite_chars/" .. spec.id .. ".aseprite")
  app.command.ExportSpriteSheet{
    ui=false,
    type=SpriteSheetType.HORIZONTAL,
    textureFilename=base .. "_sheet.png",
    dataFilename="aseprite_chars/" .. spec.id .. "_sheet.json"
  }
end

local clerks = {
  { id="clerk_nadia", chin="tapered", shoulder_hw=8,  skin=C(228,184,148), eye=C(72,126,84),  hair=C(74,44,30),   shirt=C(246,238,220), apron=C(88,136,96),  pants=C(58,66,82),  hair_style="bun" },
  { id="clerk_marco", chin="square",  shoulder_hw=10, skin=C(214,162,124), eye=C(124,78,42),  hair=C(62,38,26),   shirt=C(248,246,240), apron=C(196,48,50),  pants=C(52,58,74),  hair_style="visor" },
  { id="clerk_hana",  chin="round",   shoulder_hw=7,  skin=C(246,208,182), eye=C(58,128,176), hair=C(156,96,52),  shirt=C(248,246,240), apron=C(106,162,118),pants=C(68,82,106), hair_style="bob", vest=true },
  { id="clerk_sam",   chin="tapered", shoulder_hw=8,  skin=C(176,126,94),  eye=C(46,38,44),   hair=C(38,38,44),   shirt=C(60,76,104),   apron=C(92,144,102), pants=C(46,50,62),  hair_style="messy", vest=true, sleepy=true },
}

for _, sp in ipairs(clerks) do build_clerk(sp) end
