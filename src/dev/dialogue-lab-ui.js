import { Story } from 'inkjs';
import { createInkAdapter } from '../narrative/ink-adapter.js';
import { inspectDialogue, runDialogueSlice } from './dialogue-lab.js';
import { runRelationshipSlice } from './relationship-lab.js';

const ink=()=>createInkAdapter({Story,payload:__MYGAL_LAB_INK__});
const node=(tag,text,parent,attrs={})=>{
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  parent.append(el);return el;
};
const bilingual=(parent, lines)=>{
  node('p',lines.en,parent,{lang:'en',dir:'ltr'});
  node('p',lines.ar,parent,{lang:'ar',dir:'rtl'});
};
const props=form=>Object.fromEntries(new FormData(form));
const form=document.querySelector('form'), output=document.querySelector('#output'), status=document.querySelector('#status');

function renderRelationship(config) {
  const replay=runRelationshipSlice({outcome:config.relationshipOutcome,facet:config.relationshipFacet,observer:config.observer});
  const panel=node('section',null,output,{id:'relationship-preview'});
  node('h2','N3 · Relationship replay',panel);
  node('p','Developer-only policy trace from a sampled story-gap fixture. This is not a playthrough or the selected character’s knowledge.',panel);
  node('p','Roxy: '+replay.phase+' · Lumi: '+replay.reversePhase+' · '+replay.status+' · optional contact '+(replay.held?'held':'not held'),panel);
  const trace=node('ol',null,panel,{id:'relationship-trace'});
  for(const entry of replay.trace){
    const time=[Math.floor(entry.minute/60),entry.minute%60].map(n=>String(n).padStart(2,'0')).join(':');
    const item=node('li','Day '+entry.day+' · '+time+' · '+entry.label,trace);
    node('p','Policy candidate: '+entry.policy+' · '+(entry.delivered?'Committed '+entry.topic:'No exchange')+' · '+entry.phase,item);
    if(entry.receipt)node('p','Receipt '+entry.receipt.eventId+' · '+entry.receipt.from+' → '+entry.receipt.to+' · comfort '+(entry.receipt.before??'unknown')+' → '+entry.receipt.after,item);
    for(const t of entry.turns){node('h3',t.actor+' → '+t.addressee+' · '+t.contentId,item);bilingual(item,t);}
  }
  node('h3',replay.observer+' · scoped outgoing relationships',panel);
  const edges=node('ul',null,panel,{id:'relationship-edges'});
  for(const e of replay.relationships)node('li',e.from+' → '+e.to+' · '+e.dimension+': '+e.value,edges);
  if(!edges.childElementCount)node('li','No known outgoing edges in this replay.',edges);
  node('h3',replay.observer+' · scoped events',panel);
  const events=node('ul',null,panel,{id:'relationship-events'});
  for(const e of replay.events)node('li',e.id+' · '+e.kind,events);
  if(!events.childElementCount)node('li','No witnessed events in this replay.',events);
}

function render() {
  const config=props(form);
  output.replaceChildren();
  try{
    const probe=inspectDialogue({...config,social:Number(config.social)});
    const sample=runDialogueSlice({...config,ink,ending:Number(config.ending),dusk:Number(config.dusk),bystander:config.bystander==='yes'});
    status.textContent='Replay complete · seed '+(config.seed.trim()||'window-light');
    node('h2','Candidate inspector',output);
    if(probe.selected){node('h3',probe.selected.id,output);bilingual(output,probe.selected.lines);}
    else node('p','No eligible reply for this audience and knowledge.',output);
    const table=node('table',null,output,{id:'candidates'});
    const head=node('tr',null,node('thead',null,table));
    for(const label of ['Candidate','Eligibility / reasons','Score','Chance'])node('th',label,head,{scope:'col'});
    const body=node('tbody',null,table);
    for(const c of probe.trace){
      const row=node('tr',null,body);
      for(const value of [c.id,c.reasons?.join(', ')??Object.entries(c.components).map(([k,v])=>k+': '+v.toFixed(2)).join(' · '),
        c.score?.toFixed(2)??'—',c.chance===undefined?'—':Math.round(c.chance*100)+'%'])node('td',value,row);
    }
    node('h2','Replay timeline',output);
    const timeline=node('ol',null,output,{id:'timeline'});
    for(const event of sample.timeline){
      const t=[Math.floor(event.minute/60),event.minute%60].map(n=>String(n).padStart(2,'0')).join(':');
      node('li',t+' · '+event.detail,timeline,{'data-event':event.id});
    }
    const memory=sample.memories[config.observer];
    node('h2',config.observer+'’s scoped memory',output);
    const beliefs=node('ul',null,output,{id:'observer-memory'});
    for(const b of memory?.beliefs??[])node('li',b.key+' · '+b.mode+' · '+b.source,beliefs);
    if(!beliefs.childElementCount)node('li','No scoped beliefs in this sample.',beliefs);
    const log=node('details',null,output);
    node('summary','Bilingual conversation transcript',log);
    for(const t of sample.turns){
      node('h3',t.channel+' · '+t.actor+(t.addressee?' → '+t.addressee:''),log);
      bilingual(log,t);
    }
    node('h2','Dusk scene',output);
    const story=node('div',null,output,{id:'ink-preview'});
    if(sample.ink){
      const cols=node('div',null,story,{class:'columns'});
      for(const [lang,v] of Object.entries(sample.ink)){
        const pane=node('section',null,cols,{lang,dir:lang==='ar'?'rtl':'ltr'});
        node('h3',lang==='ar'?'العربية':'English',pane);
        for(const line of v.lines)node('p',line,pane);
        const choices=node('ul',null,pane);
        for(const c of v.choices)node('li',c,choices);
      }
      node('p','Comfort change: +'+sample.comfortChange,story);
    } else node('p','Blocked: '+sample.checks.flatMap(c=>c.reasons).join(', '),story);
    renderRelationship(config);
  }catch(e){status.textContent='Replay failed: '+e.message;}
}
form.addEventListener('submit',event=>{event.preventDefault();render();});
form.addEventListener('change',render);
render();
