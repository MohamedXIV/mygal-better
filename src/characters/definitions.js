const PX_PER_CM_640 = 0.4872; // Exact 3D Dollhouse camera projection at y=2.3m (188cm -> 91.6px, 155cm -> 75.5px)
const CHARACTER_DEFS = {
  milo:       { id: 'milo',       name: 'Milo Moretti', tier: 'player',    heightCm: 188, widthScale: 1.00, basePx: 64, worldKey: 'spr_milo',            portraitKey: 'milo' },
  luca:       { id: 'luca',       name: 'Luca Adler',   tier: 'main',      heightCm: 187, widthScale: 1.06, basePx: 64, worldKey: 'spr_luca',            portraitKey: 'luca' },
  marco:      { id: 'marco',      name: 'Marco',        tier: 'secondary', heightCm: 181, widthScale: 1.02, basePx: 72, worldKey: 'mod_prop_clerk_marco', portraitKey: 'portrait_clerk_marco' },
  sam:        { id: 'sam',        name: 'Sam',          tier: 'secondary', heightCm: 179, widthScale: 0.96, basePx: 72, worldKey: 'mod_prop_clerk_sam',   portraitKey: 'portrait_clerk_sam' },
  roxy:       { id: 'roxy',       name: 'Roxy',         tier: 'main',      heightCm: 171, widthScale: 0.98, basePx: 64, worldKey: 'spr_roxy',            portraitKey: 'roxy' },
  nadia:      { id: 'nadia',      name: 'Nadia',        tier: 'secondary', heightCm: 168, widthScale: 0.98, basePx: 72, worldKey: 'mod_prop_clerk_nadia', portraitKey: 'portrait_clerk_nadia' },
  lumi_fire:  { id: 'lumi_fire',  name: 'Lumi (Fire)',  tier: 'main',      heightCm: 168, widthScale: 1.04, basePx: 64, worldKey: 'spr_lumi_fire',       portraitKey: 'lumi_fire' },
  mira:       { id: 'mira',       name: 'Mira Moretti', tier: 'main',      heightCm: 164, widthScale: 0.94, basePx: 64, worldKey: 'spr_mira',            portraitKey: 'mira' },
  hana:       { id: 'hana',       name: 'Hana',         tier: 'secondary', heightCm: 161, widthScale: 0.95, basePx: 72, worldKey: 'mod_prop_clerk_hana',  portraitKey: 'portrait_clerk_hana' },
  lumi_light: { id: 'lumi_light', name: 'Lumi',         tier: 'main',      heightCm: 155, widthScale: 1.03, basePx: 64, worldKey: 'spr_lumi_light',      portraitKey: 'lumi_light' },
};

export function getCharacterDefinition(state, id) {
  if (id === 'lumi') return state.lumi.state === 'fire' ? CHARACTER_DEFS.lumi_fire : CHARACTER_DEFS.lumi_light;
  return CHARACTER_DEFS[id] || CHARACTER_DEFS.milo;
}
export function getCharacterScale(state, id) {
  const def = getCharacterDefinition(state, id);
  const targetPx = def.heightCm * PX_PER_CM_640;
  const sy = targetPx / (def.basePx || 64);
  const sx = sy * (def.widthScale || 1.0);
  return { sx, sy, heightPx: targetPx };
}
