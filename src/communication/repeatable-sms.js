import { createDigitalContact } from './digital-contact.js';
import { readCharacterActivity } from '../characters/presence.js';
import { readRoxyKnockWillingness, readMiraKnockWillingness, readLucaKnockWillingness } from '../characters/communication-willingness.js';
import { smsScript } from '../narrative/sms-conversation-intents.js';

const profiles = {
  roxy: {
    policy:{replyDelay:5,typingWindow:2,idleGap:150,outreachGap:180},
    willingness:readRoxyKnockWillingness,
    plan: state => state.promises.some(p=>p.id==='roxy_cafe_date'&&p.status==='active'),
  },
  mira: {
    policy:{replyDelay:3,typingWindow:1,idleGap:90,outreachGap:180},
    willingness:readMiraKnockWillingness,
    plan: (state,activity) => activity.activity==='photography'&&state.narrative.completedEvents.includes('a2_2_mira_lumi_friendship'),
  },
  luca: {
    policy:{replyDelay:7,typingWindow:3,idleGap:180,outreachGap:240},
    willingness:readLucaKnockWillingness,
    plan: (state,activity) => activity.activity==='coffee'&&state.clock.minutes>=16*60&&
      state.narrative.completedEvents.includes('a1_1_ordinary_day'),
  },
};

const contacts = Object.fromEntries(Object.entries(profiles).map(([actor,profile])=>{
  const script=smsScript(actor);
  const prefix='sms.'+actor+'.outreach.';
  return [actor,createDigitalContact({
    ...script,actor,channel:'sms',policy:profile.policy,willingness:profile.willingness,relationshipReady:()=>true,
    outreachMotive(state,{prior,invitedLater,wantsCompany}) {
      const activity=readCharacterActivity(state,actor);
      const last=prior?.history.at(-1)?.contentId;
      if (activity.location===state.world.room || prior?.initialOwner===actor ||
          ['decline','rest'].some(reason=>last==='sms.'+actor+'.'+reason)) return null;
      // A standing invitation or a contextual plan can anchor one opener.
      // Require another player-led exchange before nudging again.
      if (invitedLater && !prior.closure) return prefix+'later';
      if (!prior && profile.plan(state,activity)) return prefix+'plan';
      if (wantsCompany && prior?.initialOwner==='milo' && !prior.closure) return prefix+'company';
      return null;
    },
  })];
}));

export const getRepeatableSms = actor => Object.hasOwn(contacts,actor) ? contacts[actor] : null;
export const advanceSmsTiming = (state,minutes,held) => Object.values(contacts).map(c=>c.advanceTiming(state,minutes,held)).some(Boolean);
export const deliverRepeatableSms = state => Object.values(contacts).reduce((n,c)=>n+c.deliver(state),0);
export const expireRepeatableSms = state => Object.values(contacts).map(c=>c.expireSession(state)).some(Boolean);
export const initiateRepeatableSms = state => Object.values(contacts).reduce((n,c)=>n+c.initiate(state),0);
