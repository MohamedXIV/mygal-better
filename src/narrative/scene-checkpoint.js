import { ILLUSTRATIONS } from './illustration-catalog.js';
import { parseNarrativeTag } from './tag-contract.js';

// An optional envelope field; state and consumed narrative cursor are stored
// in the same LocalStorage write. Rendering a saved line must not apply tags.
export function makeSceneCheckpoint(adapter, presenter) {
  const ink = adapter.snapshot();
  if (!ink) throw new Error('No active Ink session');
  const illustration = presenter.illustrationCheckpoint;
  return { version: 1, ink, ...(illustration ? { illustration } : {}), presenter: {
    speaker: presenter.currentSpeaker, expression: presenter.currentExpr,
    text: presenter.fullText,
    choices: presenter.pendingChoices.map(({index,text}) => ({index,text})),
  }};
}

export function restoreSceneCheckpoint(adapter, saved) {
  const p = saved?.presenter;
  if (saved?.version !== 1 || !p || typeof p.text !== 'string' ||
      typeof p.speaker !== 'string' || typeof p.expression !== 'string' ||
      !Array.isArray(p.choices) || !p.choices.every((c,i) => c?.index === i && typeof c.text === 'string')) {
    throw new Error('Invalid narrative checkpoint');
  }
  parseNarrativeTag('speaker:' + p.speaker);
  parseNarrativeTag('expr:' + p.expression);
  const cue = saved.illustration;
  if (cue !== undefined && (!cue || !Array.isArray(cue.seen) || !cue.seen.length ||
      cue.seen.some(id => typeof id !== 'string' || ILLUSTRATIONS[id]?.scene !== saved.ink?.knotId) ||
      new Set(cue.seen).size !== cue.seen.length ||
      (cue.active !== null && (!cue.seen.includes(cue.active) || p.choices.length)))) {
    throw new Error('Invalid illustration checkpoint');
  }
  adapter.restore(saved.ink, p.choices.length ? p.choices : undefined);
  return { knotId:saved.ink.knotId, ...(cue ? { illustration: { seen: [...cue.seen], active: cue.active } } : {}),
    speaker:p.speaker, expression:p.expression, text:p.text, choices:p.choices.map(c => ({...c})) };
}
