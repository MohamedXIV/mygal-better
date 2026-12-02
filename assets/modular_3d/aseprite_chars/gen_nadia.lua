-- Real Aseprite CLI Lua script: builds a 6-frame 36x72 world spritesheet (Idle, Blink, Walk1..4) for Nadia
local W, H = 36, 72
local spr = Sprite(W, H, ColorMode.RGB)
spr.filename = "aseprite_chars/nadia_world.aseprite"
local lay = spr.layers[1]
lay.name = "Nadia"

local function C(r, g, b, a) return Color{ r=r, g=g, b=b, a=a or 255 } end
local OUT = C(36, 26, 22)
local SKIN = C(238, 194, 158)
local SKIN_S = C(210, 162, 128)
local BLUSH = C(236, 148, 138, 190)
local HAIR = C(78, 48, 34)
local HAIR_H = C(112, 74, 52)
local SHIRT = C(246, 238, 220)
local SHIRT_S = C(218, 206, 184)
local APRON = C(90, 136, 98)
local APRON_S = C(68, 108, 76)
local TAG = C(250, 240, 204)
local PANTS = C(58, 66, 82)
local PANTS_S = C(42, 48, 62)
local SHOE = C(48, 36, 32)
local WHITE = C(255, 255, 255)

local function rect(img, x0, y0, x1, y1, col)
  for y = y0, y1 do
    for x = x0, x1 do
      if x >= 0 and x < img.width and y >= 0 and y < img.height then
        img:drawPixel(x, y, col)
      end
    end
  end
end

local function box(img, x0, y0, x1, y1, fill, border)
  rect(img, x0, y0, x1, y1, fill)
  if border then
    for x = x0, x1 do img:drawPixel(x, y0, border); img:drawPixel(x, y1, border) end
    for y = y0, y1 do img:drawPixel(x0, y, border); img:drawPixel(x1, y, border) end
  end
end

-- 6 frames: 1=idle, 2=blink, 3=walk_L, 4=walk_mid, 5=walk_R, 6=walk_mid2
local frames = {
  { bob=0, blink=false, legL=0, legR=0, armL=0, armR=0 },
  { bob=1, blink=true,  legL=0, legR=0, armL=0, armR=0 },
  { bob=-1, blink=false, legL=-2, legR=2, armL=2, armR=-2 },
  { bob=0, blink=false, legL=0, legR=0, armL=0, armR=0 },
  { bob=-1, blink=false, legL=2, legR=-2, armL=-2, armR=2 },
  { bob=0, blink=false, legL=0, legR=0, armL=0, armR=0 },
}

for fi, f in ipairs(frames) do
  local fr = (fi == 1) and spr.frames[1] or spr:newEmptyFrame()
  fr.duration = (fi <= 2) and 0.45 or 0.16
  local cel = spr:newCel(lay, fr)
  local img = cel.image
  local b = f.bob

  -- Legs & Shoes (3D-scaled ~68px tall figure!)
  box(img, 11, 50 + f.legL, 16, 64 + f.legL, PANTS, OUT)
  box(img, 19, 50 + f.legR, 24, 64 + f.legR, PANTS, OUT)
  rect(img, 12, 51 + f.legL, 13, 63 + f.legL, PANTS_S)
  box(img, 10, 64 + f.legL, 16, 69 + f.legL, SHOE, OUT)
  box(img, 19, 64 + f.legR, 25, 69 + f.legR, SHOE, OUT)

  -- Torso & Sleeves
  box(img, 9, 30 + b, 26, 51 + b, SHIRT, OUT)
  rect(img, 10, 47 + b, 25, 50 + b, SHIRT_S)
  -- Arms
  box(img, 6, 32 + b + f.armL, 9, 46 + b + f.armL, SHIRT, OUT)
  box(img, 26, 32 + b + f.armR, 29, 46 + b + f.armR, SHIRT, OUT)
  box(img, 6, 46 + b + f.armL, 9, 49 + b + f.armL, SKIN, OUT)
  box(img, 26, 46 + b + f.armR, 29, 49 + b + f.armR, SKIN, OUT)

  -- Sage Barista Apron + straps + pocket + name tag
  box(img, 11, 34 + b, 24, 53 + b, APRON, OUT)
  rect(img, 12, 30 + b, 13, 34 + b, APRON)
  rect(img, 22, 30 + b, 23, 34 + b, APRON)
  rect(img, 13, 43 + b, 22, 49 + b, APRON_S)
  rect(img, 19, 36 + b, 22, 38 + b, TAG)

  -- Neck
  rect(img, 16, 27 + b, 19, 30 + b, SKIN_S)

  -- Head (rounded pixel proportions)
  box(img, 10, 11 + b, 25, 27 + b, SKIN, OUT)
  rect(img, 11, 25 + b, 24, 26 + b, SKIN_S)
  img:drawPixel(12, 22 + b, BLUSH); img:drawPixel(23, 22 + b, BLUSH)

  -- Eyes & Warm Smile
  if f.blink then
    rect(img, 13, 20 + b, 15, 20 + b, OUT)
    rect(img, 20, 20 + b, 22, 20 + b, OUT)
  else
    rect(img, 13, 18 + b, 15, 20 + b, OUT)
    rect(img, 20, 18 + b, 22, 20 + b, OUT)
    img:drawPixel(14, 18 + b, WHITE)
    img:drawPixel(21, 18 + b, WHITE)
  end
  rect(img, 16, 23 + b, 19, 23 + b, C(158, 82, 72))

  -- Cozy High Bun + Soft Bangs + Highlights
  box(img, 13, 3 + b, 22, 10 + b, HAIR, OUT)
  rect(img, 15, 5 + b, 20, 6 + b, HAIR_H)
  box(img, 9, 9 + b, 26, 15 + b, HAIR, OUT)
  rect(img, 12, 11 + b, 23, 12 + b, HAIR_H)
  box(img, 9, 14 + b, 11, 23 + b, HAIR, OUT)
  box(img, 24, 14 + b, 26, 23 + b, HAIR, OUT)
end

spr:saveAs("aseprite_chars/nadia_world.aseprite")
app.command.ExportSpriteSheet{
  ui=false,
  type=SpriteSheetType.HORIZONTAL,
  textureFilename="aseprite_chars/nadia_world_sheet.png",
  dataFilename="aseprite_chars/nadia_world_sheet.json",
  listTags=true
}
