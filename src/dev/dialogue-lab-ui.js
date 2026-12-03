import { Story } from 'inkjs';
import { createInkAdapter } from '../narrative/ink-adapter.js';
import { inspectDialogue, runDialogueSlice } from './dialogue-lab.js';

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
  }catch(e){status.textContent='Replay failed: '+e.message;}
}
form.addEventListener('submit',event=>{event.preventDefault();render();});
form.addEventListener('change',render);
render();
