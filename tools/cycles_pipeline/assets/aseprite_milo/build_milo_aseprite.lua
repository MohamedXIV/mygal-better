-- MYGAL — Milo Moretti Genuine Hand-Crafted Pixel Art (Aseprite Lua) — Pass 2 (Refined)
-- 32x64 non-chibi adult proportions (188cm tall lean-athletic)
-- 16 frames: 4 directions (down, left, right, up) x 4 frames (idle, stepL, idle2, stepR)
-- Proper layers, hue-shifted palette, selective outlines, seamless hoodie/waist/stride, animation tags

local OUT_DIR = "/working_dir/c_2b5e380d2e6681b7/artifacts/file_generation/ttl=63d/intermediate/aseprite_milo"

local C = {
  -- Outlines (selective hue-shifted)
  ["K"] = Color(31, 25, 26, 255),     -- deep warm charcoal outline
  ["k"] = Color(59, 40, 28, 255),     -- hair dark outline
  ["g"] = Color(34, 46, 35, 255),     -- hoodie dark outline
  -- Skin ramp
  ["S"] = Color(253, 224, 202, 255),  -- skin highlight
  ["s"] = Color(242, 196, 164, 255),  -- skin mid
  ["d"] = Color(214, 155, 123, 255),  -- skin shadow
  ["n"] = Color(181, 120, 93, 255),   -- neck / deep shadow
  -- Hair ramp (soft medium light-brown)
  ["H"] = Color(188, 141, 94, 255),   -- hair highlight
  ["h"] = Color(145, 99, 62, 255),    -- hair mid
  ["b"] = Color(102, 67, 41, 255),    -- hair shadow
  -- Light green eyes
  ["E"] = Color(138, 206, 125, 255),  -- bright light-green iris
  ["e"] = Color(72, 134, 78, 255),    -- upper iris / lash green
  ["w"] = Color(247, 250, 246, 255),  -- sclera / catchlight
  -- Olive-green hoodie ramp
  ["O"] = Color(128, 158, 114, 255),  -- hoodie highlight
  ["o"] = Color(95, 125, 86, 255),    -- hoodie mid
  ["v"] = Color(66, 91, 61, 255),     -- hoodie shadow
  ["z"] = Color(45, 63, 43, 255),     -- hoodie deep fold / hem
  -- White inner T-shirt & drawstrings
  ["W"] = Color(244, 239, 230, 255),  -- tee highlight
  ["t"] = Color(208, 200, 187, 255),  -- tee shadow
  -- Casual denim jeans
  ["J"] = Color(92, 120, 156, 255),   -- denim highlight
  ["j"] = Color(67, 89, 120, 255),    -- denim mid
  ["p"] = Color(46, 63, 87, 255),     -- denim shadow
  -- Sneakers
  ["u"] = Color(74, 72, 76, 255),     -- sneaker upper
  ["r"] = Color(220, 214, 204, 255),  -- rubber sole
  -- Ground shadow
  ["X"] = Color(24, 20, 18, 90),
}

local function drawRows(img, ox, oy, rows)
  for y = 1, #rows do
    local line = rows[y]
    for x = 1, #line do
      local ch = line:sub(x, x)
      local col = C[ch]
      if col then
        local px = ox + x - 1
        local py = oy + y - 1
        if px >= 0 and px < img.width and py >= 0 and py < img.height then
          img:drawPixel(px, py, col)
        end
      end
    end
  end
end

-- Ground shadow right beneath feet (y=55..58)
local SHADOW_ROWS = {
  "..XXXXXXXXXXXX..",
  ".XXXXXXXXXXXXXX.",
  "..XXXXXXXXXXXX..",
}

-- =========================================================================
-- FRONT-FACING (DOWN) — width 18 (ox=7, centered x=7..24)
-- =========================================================================
local HEAD_DOWN = {
  ".....kk..kkk......",
  "...kkHHkkHHHkk....",
  "..kHhhhHHhhhhHk...",
  ".kHhhHHhhhhHHhhk..",
  ".khhbhhHHhhbhhbk..",
  "kbbhbhhbbhhbhbbhk.",
  "kbbhkSSssSSkhbbbk.",
  ".kbKSSssssSSKbbk..",
  ".kKSsewsswesSKbk..",
  "..KSsEwsseEsSKk...",
  "..KSssssssssSK....",
  "...KdssddssSK.....",
  "....KddssddK......",
  ".....KKnnKK.......",
}

-- Seamless hoodie torso (width 18, waist=12px matching jeans cleanly!)
local TORSO_DOWN_IDLE = {
  "....gggKnnKggg....",
  "..ggOOoWWWWoOOgg..",
  ".gOOooWttttWooOOg.",
  ".gOooovWWWWvoooOg.",
  ".gOovvoWWWWovvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgvWWWWvgvoOg.",
  ".gvvggvttttvggvvg.",
  "..gSggOooooOggSg..",
  "..KsdgOovvoOgdsK..",
  "...KKgvvvvvvgKK...",
  ".....gzzzzzzg.....",
}

local TORSO_DOWN_IDLE2 = {
  "....gggKnnKggg....",
  "..ggOOoWWWWoOOgg..",
  ".gOOooWttttWooOOg.",
  ".gOooovWWWWvoooOg.",
  ".gOovvoWWWWovvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgoWWWWogvoOg.",
  ".gOovgvWWWWvgvoOg.",
  ".gvvggvttttvggvvg.",
  "..gvggOooooOggvg..",
  "..KsggOovvoOggsK..",
  "...KKgvvvvvvgKK...",
  ".....gzzzzzzg.....",
}

local TORSO_DOWN_STEPL = {
  "....gggKnnKggg....",
  "..ggOOoWWWWoOOgg..",
  ".gOOooWttttWooOOg.",
  ".gOooovWWWWvoooOg.",
  "gOOovvoWWWWovvoOg.",
  "gOOovgoWWWWogvoOg.",
  "gOOovgoWWWWogvvg..",
  "gOOovgoWWWWogvvg..",
  "gOov.goWWWWogKsg..",
  "gOov.goWWWWog.KK..",
  "gvvg.gvWWWWvg.....",
  "gSg..gvttttvg.....",
  "Ksd..gOooooOg.....",
  ".KK..gOovvoOg.....",
  ".....gvvvvvvg.....",
  ".....gzzzzzzg.....",
}

local TORSO_DOWN_STEPR = {
  "....gggKnnKggg....",
  "..ggOOoWWWWoOOgg..",
  ".gOOooWttttWooOOg.",
  ".gOooovWWWWvoooOg.",
  ".gOovvoWWWWovvoOOg",
  ".gOovgoWWWWogvoOOg",
  "..gvvgoWWWWogvoOOg",
  "..gvvgoWWWWogvoOOg",
  "..gsKgoWWWWog.voOg",
  "..KK.goWWWWog.voOg",
  ".....gvWWWWvg.gvvg",
  ".....gvttttvg..gSg",
  ".....gOooooOg..dsK",
  ".....gOovvoOg..KK.",
  ".....gvvvvvvg.....",
  ".....gzzzzzzg.....",
}

-- Jeans width 10 (ox=11, centered x=11..20 -> aligns perfectly inside 12px hoodie hem!)
local LEGS_DOWN_IDLE = {
  ".KJJjpJJjpK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KppppKpppK.",
  "KKuuuKKuuuKK",
  "KuuuuKKuuuuK",
  "KrrrrKKrrrrK",
  ".KKKK..KKKK.",
}

local LEGS_DOWN_STEPL = {
  ".KJJjpJJjpK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KjjppKJJjK.",
  ".KjjppKJjjK.",
  ".KjjppKJjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KppppKjjjK.",
  "KKuuuKKjjjK.",
  "KuuuuKKjjjK.",
  "KrrrrKKpppK.",
  ".KKKK.KuuuKK",
  "......KuuuuK",
  "......KrrrrK",
  ".......KKKK.",
}

local LEGS_DOWN_STEPR = {
  ".KJJjpJJjpK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KJjjppJjjK.",
  ".KJJjppKjjK.",
  ".KJjjppKjjK.",
  ".KJjjppKjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKjjjK.",
  ".KjjppKpppK.",
  ".KjjppKKuuKK",
  ".KjjppKKuuuK",
  ".KppppKKrrrK",
  "KKuuuK.KKKK.",
  "KuuuuK......",
  "KrrrrK......",
  ".KKKK.......",
}

-- =========================================================================
-- BACK-FACING (UP) — width 18 (ox=7)
-- =========================================================================
local HEAD_UP = {
  ".....kk..kkk......",
  "...kkHHkkHHHkk....",
  "..kHhhhHHhhhhHk...",
  ".kHhhHHhhhhHHhhk..",
  ".khhhhhHHhhhhhhk..",
  "kbbhhhhHHhhhhbbhk.",
  "kbbhhhhhhhhhhbbbk.",
  ".kbbhhhhhhhhhbbk..",
  ".kbbbbhhhhhhbbbk..",
  "..kbbbbbbbbbbbk...",
  "...kbbbbbbbbbk....",
  "....kbbbnbbbk.....",
  ".....kKnnnKk......",
  "......KnnnK.......",
}

local TORSO_UP_IDLE = {
  "....gggKnnKggg....",
  "..ggOOoOOOOoOOgg..",
  ".gOOooOOOOOOooOOg.",
  ".gOooovvvvvvoooOg.",
  ".gOovvvvvvvvvvoOg.",
  ".gOovgoooooogvoOg.",
  ".gOovgoooooogvoOg.",
  ".gOovgoooooogvoOg.",
  ".gOovgoooooogvoOg.",
  ".gOovgoooooogvoOg.",
  ".gOovgvvvvvvgvoOg.",
  ".gvvggvvvvvvggvvg.",
  "..gSggvvvvvvggSg..",
  "..KsdgvvvvvvgdsK..",
  "...KKgvvvvvvgKK...",
  ".....gzzzzzzg.....",
}

local TORSO_UP_STEPL = {
  "....gggKnnKggg....",
  "..ggOOoOOOOoOOgg..",
  ".gOOooOOOOOOooOOg.",
  ".gOooovvvvvvoooOg.",
  "gOOovvvvvvvvvvoOg.",
  "gOOovgoooooogvoOg.",
  "gOOovgoooooogvvg..",
  "gOOovgoooooogvvg..",
  "gOov.goooooogKsg..",
  "gOov.goooooog.KK..",
  "gvvg.gvvvvvvg.....",
  "gSg..gvvvvvvg.....",
  "Ksd..gvvvvvvg.....",
  ".KK..gvvvvvvg.....",
  ".....gvvvvvvg.....",
  ".....gzzzzzzg.....",
}

local TORSO_UP_STEPR = {
  "....gggKnnKggg....",
  "..ggOOoOOOOoOOgg..",
  ".gOOooOOOOOOooOOg.",
  ".gOooovvvvvvoooOg.",
  ".gOovvvvvvvvvvoOOg",
  ".gOovgoooooogvoOOg",
  "..gvvgoooooogvoOOg",
  "..gvvgoooooogvoOOg",
  "..gsKgoooooog.voOg",
  "..KK.goooooog.voOg",
  ".....gvvvvvvg.gvvg",
  ".....gvvvvvvg..gSg",
  ".....gvvvvvvg..dsK",
  ".....gvvvvvvg..KK.",
  ".....gvvvvvvg.....",
  ".....gzzzzzzg.....",
}

-- =========================================================================
-- SIDE-FACING (RIGHT) — width 18 (ox=7, spine strictly centered x=13..20!)
-- =========================================================================
local HEAD_RIGHT = {
  ".....kkkkk........",
  "...kkHHhhHHk......",
  "..kHhhhhhhhHk.....",
  ".kHhhHHhhHHhbk....",
  ".khhhhhhhhbhhbk...",
  ".kbhhhhhhbbhbbk...",
  ".kbhbbhhbbSSSKk...",
  ".kbhbbhbbSsssSK...",
  "..kbbbhhKssweSK...",
  "..kbbbbKKssEeSK...",
  "...kbbbKdssssSK...",
  "....kbbKsdssSK....",
  ".....kKKddssK.....",
  ".......KnnnK......",
}

local TORSO_RIGHT_IDLE = {
  ".....ggKnnKg......",
  "....gOOoWWOOg.....",
  "...gOOooWWoOOg....",
  "...gOoooWWooOg....",
  "...gOovgWWooOg....",
  "...gOovgWWooOg....",
  "...gOovgWWooOg....",
  "...gOovgWWooOg....",
  "...gOovgWWooOg....",
  "...gOovgWWvoOg....",
  "...gOovgttvoOg....",
  "...gvvgOvvvoOg....",
  "....gSgOvvvvg.....",
  "....Ksdgvvvvg.....",
  ".....KKgvvvvg.....",
  "......gzzzzzg.....",
}

local TORSO_RIGHT_STEP1 = {
  ".....ggKnnKg......",
  "....gOOoWWOOg.....",
  "...gOOooWWoOOg....",
  "...gOoooWWooOg....",
  "..gOOovgWWooOg....",
  "..gOOovgWWooOg....",
  ".gOOov.gWWooOg....",
  ".gOov..gWWooOg....",
  ".gvvg..gWWooOg....",
  ".gSg...gWWvoOg....",
  ".Ksd...gttvoOg....",
  "..KK...gvvvoOg....",
  ".......gvvvvg.....",
  ".......gvvvvg.....",
  ".......gvvvvg.....",
  "......gzzzzzg.....",
}

local TORSO_RIGHT_STEP2 = {
  ".....ggKnnKg......",
  "....gOOoWWOOg.....",
  "...gOOooWWoOOg....",
  "...gOoooWWooOg....",
  "...gOovgWWooOOg...",
  "...gOovgWWooOOg...",
  "...gOovgWW.voOOg..",
  "...gOovgWW..voOg..",
  "...gOovgWW..gvvg..",
  "...gOovgWW...gSg..",
  "...gOovgtt...Ksd..",
  "...gvvgvvv....KK..",
  "....gvvvvvg.......",
  ".....gvvvvg.......",
  "......gvvvg.......",
  "......gzzzzzg.....",
}

-- Side legs strictly aligned under spine x=13..20 (ox=7 -> cols 7..13)
local LEGS_RIGHT_IDLE = {
  "......KJJjppK.....",
  "......KJjjppK.....",
  "......KJjjppK.....",
  "......KJjjppK.....",
  "......KJjjppK.....",
  "......KJjjppK.....",
  "......KjjpppK.....",
  "......KjjpppK.....",
  "......KjjpppK.....",
  "......KjjpppK.....",
  "......KjjpppK.....",
  "......KjjpppK.....",
  "......KjjpppK.....",
  "......KjjpppK.....",
  "......KjjpppK.....",
  "......KpppppK.....",
  "......KuuuuuKK....",
  "......KuuuuuuK....",
  "......KrrrrrrK....",
  ".......KKKKKK.....",
}

local LEGS_RIGHT_STEP1 = {
  "......KJJjppK.....",
  "......KJjjppK.....",
  "......KJjjppK.....",
  ".....KJJjppjjK....",
  ".....KJjjppjjK....",
  "....KJJjppKjjjK...",
  "....KJjjppKjjjK...",
  "...KjjppK..KjjK...",
  "...KjjppK..KjjjK..",
  "..KjjppK...KjjjK..",
  "..KjjppK....KjjjK.",
  "..KjjppK....KjjjK.",
  "..KppppK....KjjjK.",
  "..KuuuuKK...KpppK.",
  "..KuuuuuK...KuuuKK",
  "..KrrrrrK...KuuuuK",
  "...KKKKK....KrrrrK",
  ".............KKKK.",
}

local LEGS_RIGHT_STEP2 = {
  "......KJJjppK.....",
  "......KJjjppK.....",
  "......KJjjppK.....",
  ".....KjjppJJjK....",
  ".....KjjppJjjK....",
  "....KjjppKJJjjK...",
  "....KjjppKJjjjK...",
  "...KjjppK..KjjK...",
  "...KjjppK..KjjjK..",
  "...KjjppK..KjjjK..",
  "...KjjppK...KjjjK.",
  "...KppppK...KjjjK.",
  "...KuuuuKK..KpppK.",
  "...KuuuuuK..KuuuKK",
  "...KrrrrrK..KuuuuK",
  "....KKKKK...KrrrrK",
  ".............KKKK.",
}

local function flipRows(rows)
  local out = {}
  for i = 1, #rows do
    out[i] = rows[i]:reverse()
  end
  return out
end

-- Create 32x64 sprite with 16 frames
local spr = Sprite(32, 64, ColorMode.RGB)
for i = 2, 16 do
  spr:newEmptyFrame()
end

-- Set crisp palette on sprite
local pal = Palette(26)
local idx = 0
for _, col in pairs(C) do
  if idx < 26 then
    pal:setColor(idx, col)
    idx = idx + 1
  end
end
spr:setPalette(pal)

-- Create structured layers
local lShadow = spr.layers[1]
lShadow.name = "shadow"
local lLegs = spr:newLayer(); lLegs.name = "legs"
local lTorso = spr:newLayer(); lTorso.name = "torso_hoodie"
local lHead = spr:newLayer(); lHead.name = "head_hair"

local function populateFrame(frameNum, dir, pose)
  local bob = (pose == 2 or pose == 4) and -1 or 0
  local imgS = Image(32, 64, ColorMode.RGB)
  local imgL = Image(32, 64, ColorMode.RGB)
  local imgT = Image(32, 64, ColorMode.RGB)
  local imgH = Image(32, 64, ColorMode.RGB)

  -- Ground shadow right under sneakers!
  drawRows(imgS, 8, 52, SHADOW_ROWS)

  if dir == "down" then
    drawRows(imgH, 7, 7 + bob, HEAD_DOWN)
    local tRows = (pose == 1) and TORSO_DOWN_IDLE or (pose == 2) and TORSO_DOWN_STEPL or (pose == 3) and TORSO_DOWN_IDLE2 or TORSO_DOWN_STEPR
    local lRows = (pose == 1 or pose == 3) and LEGS_DOWN_IDLE or (pose == 2) and LEGS_DOWN_STEPL or LEGS_DOWN_STEPR
    drawRows(imgT, 7, 20 + bob, tRows)
    drawRows(imgL, 10, 34, lRows)
  elseif dir == "up" then
    drawRows(imgH, 7, 7 + bob, HEAD_UP)
    local tRows = (pose == 1 or pose == 3) and TORSO_UP_IDLE or (pose == 2) and TORSO_UP_STEPL or TORSO_UP_STEPR
    local lRows = (pose == 1 or pose == 3) and LEGS_DOWN_IDLE or (pose == 2) and LEGS_DOWN_STEPL or LEGS_DOWN_STEPR
    drawRows(imgT, 7, 20 + bob, tRows)
    drawRows(imgL, 10, 34, lRows)
  elseif dir == "right" then
    drawRows(imgH, 7, 7 + bob, HEAD_RIGHT)
    local tRows = (pose == 1 or pose == 3) and TORSO_RIGHT_IDLE or (pose == 2) and TORSO_RIGHT_STEP1 or TORSO_RIGHT_STEP2
    local lRows = (pose == 1 or pose == 3) and LEGS_RIGHT_IDLE or (pose == 2) and LEGS_RIGHT_STEP1 or LEGS_RIGHT_STEP2
    drawRows(imgT, 7, 20 + bob, tRows)
    drawRows(imgL, 7, 34, lRows)
  elseif dir == "left" then
    drawRows(imgH, 7, 7 + bob, flipRows(HEAD_RIGHT))
    local tRows = (pose == 1 or pose == 3) and flipRows(TORSO_RIGHT_IDLE) or (pose == 2) and flipRows(TORSO_RIGHT_STEP1) or flipRows(TORSO_RIGHT_STEP2)
    local lRows = (pose == 1 or pose == 3) and flipRows(LEGS_RIGHT_IDLE) or (pose == 2) and flipRows(LEGS_RIGHT_STEP1) or flipRows(LEGS_RIGHT_STEP2)
    drawRows(imgT, 7, 20 + bob, tRows)
    drawRows(imgL, 7, 34, lRows)
  end

  spr:newCel(lShadow, frameNum, imgS, Point(0, 0))
  spr:newCel(lLegs, frameNum, imgL, Point(0, 0))
  spr:newCel(lTorso, frameNum, imgT, Point(0, 0))
  spr:newCel(lHead, frameNum, imgH, Point(0, 0))
  spr.frames[frameNum].duration = (pose == 1 or pose == 3) and 0.17 or 0.14
end

local dirs = { "down", "left", "right", "up" }
for d = 1, 4 do
  for p = 1, 4 do
    local f = (d - 1) * 4 + p
    populateFrame(f, dirs[d], p)
  end
  local tag = spr:newTag((d - 1) * 4 + 1, d * 4)
  tag.name = "walk_" .. dirs[d]
  tag.aniDir = AniDir.FORWARD
end

spr:saveAs(OUT_DIR .. "/milo.aseprite")
print("Refined milo.aseprite saved!")
