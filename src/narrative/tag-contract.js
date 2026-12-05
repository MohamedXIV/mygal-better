import { createInitialState } from '../simulation/state.js';
import { ILLUSTRATIONS } from './illustration-catalog.js';
import { STORY_SEQUENCE } from './story-sequence.js';

const schema = createInitialState();
const completionIds = new Set([...STORY_SEQUENCE.map(b => b.id), 'a4_3_resolution']);
const endingIds = new Set(['roxy_romance','lumi_romance','chosen_family','consensual_triad','fire_luca','fire_roxy','fire_mira','fire_milo']);
const relations = {
  mira: ['unknown','new_girlfriend','just_guest','alien_friend'],
  roxy: ['unknown','overseas_cousin','suspicious_lie','known_alien'],
  luca: ['unknown','trusted_guest','known_alien'],
};
const values = {
  speaker: new Set(['narrator','milo','roxy','lumi_light','lumi_fire','mira','luca']),
  music: new Set(['home','lumi_light','mira','park','cafe','lumi_fire','roxy','quiet_night']),
  sfx: new Set(['phone','door','lumi_flicker']),
};
const bool = v => v === 'true' || v === 'false';
const integer = v => /^[+-]?\d+$/.test(v || '') && Number.isSafeInteger(Number(v));
const own = (o,k) => !!o && Object.hasOwn(o,k);

export function validateEffect(raw) {
  const [cmd,a,b,c,...extra] = raw.split(':');
  const length = raw.split(':').length;
  let valid = false;
  if (cmd === 'rel') valid = length === 4 && own(schema.relationships,a) && own(schema.relationships[a],b) && typeof schema.relationships[a][b] === 'number' && integer(c);
  else if (cmd === 'fact') valid = length === 3 && own(schema.facts,a) && typeof schema.facts[a] === 'boolean' && bool(b);
  else if (cmd === 'set_belief') valid = length === 4 && own(schema.beliefs,a) && own(schema.beliefs[a],b) && (b === 'lumi_relation' ? relations[a].includes(c) : typeof schema.beliefs[a][b] === 'boolean' && bool(c));
  else if (cmd === 'lumi_stability') valid = length === 2 && integer(a);
  else if (cmd === 'set_pov') valid = length === 2 && ['milo','mira'].includes(a);
  else if (cmd === 'lumi_state') valid = length === 2 && ['light','flicker','fire'].includes(a);
  else if (cmd === 'set_act') valid = length === 2 && ['1','2','3','4'].includes(a);
  else if (cmd === 'complete') valid = length === 2 && completionIds.has(a);
  else if (cmd === 'promise') valid = length === 2 && a === 'roxy_cafe_date';
  else if (cmd === 'advance_time') valid = length === 1;
  else if (cmd === 'unlock_ending') valid = length === 2 && endingIds.has(a);
  if (!valid || extra.length) throw new Error('Invalid narrative effect: ' + raw);
  return raw;
}

export function parseNarrativeTag(raw) {
  const colon = raw.indexOf(':');
  const key = raw.slice(0,colon).trim(), value = raw.slice(colon+1).trim();
  if (colon < 1 || !value) throw new Error('Invalid narrative tag: ' + raw);
  if (key === 'effect') validateEffect(value);
  else if (key === 'illustration') {
    if (!own(ILLUSTRATIONS, value)) throw new Error('Invalid narrative tag: ' + raw);
  }
  else if (key === 'expr') {
    // Speaker-specific asset membership remains checked by validate_content.py.
    if (!/^[a-z][a-z_]*$/.test(value)) throw new Error('Invalid expression tag: ' + raw);
  } else if (!own(values,key) || !values[key].has(value)) throw new Error('Invalid narrative tag: ' + raw);
  return { key, value };
}

export function validateAuthoredTags(source, illustrations = null) {
  const effectsByKnot = {};
  let knot = null, effectCount = 0, lineInKnot = 0;
  const cues = new Set();
  const lines = source.split('\n');
  for (const [i,line] of lines.entries()) {
    if (line.trim().startsWith('//')) continue;
    const header = line.match(/^===\s*(\w+)\s*===/);
    if (header) { knot = header[1]; effectsByKnot[knot] = []; effectCount = 0; lineInKnot = 0; }
    if (line.trim()) lineInKnot++;
    let hasCue = false;
    for (const match of line.matchAll(/#\s*([^#]+)/g)) {
      try {
        const tag = parseNarrativeTag(match[1].trim());
        if (tag.key === 'effect') {
          if (!knot) throw new Error('Effect outside knot');
          effectsByKnot[knot].push(tag.value);
          effectCount++;
        }
        if (tag.key === 'illustration') {
          const dialogue = lines[i+1]?.trim();
          if (ILLUSTRATIONS[tag.value].knot !== knot || cues.has(tag.value) || hasCue ||
              !line.trim().startsWith('#') || !dialogue || /^(?:#|->|===|\*|\+|[{}]|\/\/)/.test(dialogue)) {
            throw new Error('Misplaced or duplicate illustration: ' + tag.value);
          }
          hasCue = true;
          cues.add(tag.value);
          illustrations?.push({ id: tag.value, knot, effectCount, lineInKnot });
        }
      } catch (err) { throw new Error('Line ' + (i+1) + ': ' + err.message); }
    }
  }
  return effectsByKnot;
}
