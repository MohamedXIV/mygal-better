import { parseNarrativeTag } from './tag-contract.js';

// An optional envelope field; state and consumed narrative cursor are stored
// in the same LocalStorage write. Rendering a saved line must not apply tags.
export function makeSceneCheckpoint(adapter, presenter) {
  const ink = adapter.snapshot();
  if (!ink) throw new Error('No active Ink session');
  return { version: 1, ink, presenter: {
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
  adapter.restore(saved.ink, p.choices.length ? p.choices : undefined);
  return { speaker:p.speaker, expression:p.expression, text:p.text, choices:p.choices.map(c => ({...c})) };
}
