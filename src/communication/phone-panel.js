import { readChannelAvailability } from '../characters/presence.js';
import { readContextualSmsStatus } from './contextual-sms.js';
import { getRepeatableSms } from './repeatable-sms.js';

const statusText = {
  available:['Available','متاح'], away:['Away','بعيد'], busy:['Busy','مشغول'], offline:['Offline','غير متصل'],
};
const escape = value => String(value??'').replace(/[&<>"']/g, char=>({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
})[char]);
const phaseText = {
  waiting:['Waiting until they can check their phone…','في انتظار فرصة يشوف فيها الرسالة…'],
  queued:['Message sent. Reply pending…','الرسالة اتبعتت. الرد قيد الانتظار…'],
  composing:['Writing a reply…','بيكتب رد…'],
  paused:['Conversation paused','المحادثة متوقفة مؤقتًا'],
  ready:['Reply pending…','الرد قيد الانتظار…'],
  deferred:['Waiting for a chance to reply…','في انتظار فرصة للرد…'],
};

export function readPhoneReplyStatus(state, actor) {
  const current=getRepeatableSms(actor).readReplyStatus(state);
  return current.phase==='idle' ? readContextualSmsStatus(state,actor)??current : current;
}

export function renderPhoneThread(state, actor, names, lang) {
  const contact=getRepeatableSms(actor);
  const ar=lang==='ar';
  const status=readChannelAvailability(state,actor,'sms');
  const phase=readPhoneReplyStatus(state,actor);
  const replyLabel=phase.phase==='composing'&&ar&&actor!=='luca' ? 'بتكتب رد…' : phaseText[phase.phase]?.[ar?1:0];
  const presenceLabel=statusText[status]?.[ar?1:0]??'';
  const pause=contact.readPause(state);
  const closure=contact.readClosure(state);
  const messageHtml=state.phone.threads[actor].map(m=>{
    const lead=m.from==='milo'?'<b>'+names.milo+':</b> ':'';
    const bubbles=String(m[lang]??'').split('\n').map((line,i)=>`<div class="msg-bubble">${i===0?lead:''}${escape(line)}</div>`).join('');
    const options=m.replies&&!state.phone.replied[m.id] ? m.replies.map(rp=>
      `<button class="sm-btn primary" style="text-align:start;" data-phc="${actor}" data-phm="${escape(m.id)}" data-phr="${escape(rp.id)}">↩ ${escape(rp[lang])}</button>`).join('') : '';
    return bubbles+(options?`<div style="display:flex;flex-direction:column;gap:5px;margin:7px 0;">${options}</div>`:'');
  }).join('');
  const action=(id,label)=>`<button class="sm-btn" data-sms-contact="${actor}" data-sms-action="${id}">${label}</button>`;
  const choices=contact.options(state).map(choice=>`<button class="sm-btn primary" style="text-align:start;" data-sms-contact="${actor}" data-sms-choice="${choice.id}">↩ ${choice[lang]}</button>`).join('');
  const controls=[
    pause ? action(pause.paused?'resume':'pause',pause.paused?(ar?'كمّل الكلام':'Resume'):(ar?'وقّف مؤقتًا':'Pause')) : '',
    closure.canDefer ? action('defer',ar?'سيب الكلام لوقت تاني':'Set aside') : '',
    phase.waitMinutes ? action('wait',ar?`انتظر ${phase.waitMinutes} د`:`Wait ${phase.waitMinutes} min`) : '',
  ].join('');
  return `<div class="msg-group"><div class="msg-sender" data-sms-presence="${actor}">${names[actor]} · ${presenceLabel}</div>
    ${messageHtml}
    ${replyLabel?`<div role="status" data-sms-phase="${actor}" data-phase="${phase.phase}">${replyLabel}</div>`:''}
    ${closure.reason?`<div role="status">${ar?'المحادثة السابقة انتهت.':'Previous conversation ended.'}</div>`:''}
    <div style="display:flex;flex-direction:column;gap:5px;">${choices}</div>
    <div>${controls}</div></div>`;
}
