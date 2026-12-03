const workFollowup = {
  speakers: ['roxy'], channels: ['sms'], audience: ['milo'],
  continuity: {topic:'afternoon', after:'ri1_b'}, weight:1, cooldown:2, preferVoice:'playful',
};
const apartmentFollowup = {...workFollowup, continuity:{topic:'afternoon',after:'ri1_a'}};

// Bilingual complete turns; these only respond to something Milo just told her.
export const ROXY_SMS_INTENTS = [
  {...apartmentFollowup, id:'roxy.home.tease', act:'tease', lines:{
    en:'Aww, keep that energy for when I land 😘',
    ar:'يا لطيف، احتفظ بهذا الحماس لعودتي 😘',
  }},
  {...workFollowup, id:'roxy.work.tease', act:'tease', lines:{
    en:'Responsible Milo is surprisingly attractive. Don’t skip dinner!',
    ar:'ميلو المسؤول جذاب بشكل مفاجئ. لا تنسَ العشاء!',
  }},
  {...workFollowup, id:'roxy.work.company', act:'invite', preferGoal:'seek-company', lines:{
    en:'Look at you being responsible. Got five minutes to text me before you get back to it?',
    ar:'يا سلام على ميلو المسؤول. عندك خمس دقايق نرغي فيها قبل ما ترجع للشغل؟',
  }},
];
