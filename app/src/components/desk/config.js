// The desk's settings and texts: change these.
import { SITE } from '../../lib/site';
import { link, tr } from '../../lib/i18n';
import { isOn, NOTHING, PLANS as plans, pickLink, quote, TAGS as tags, eur, toggleTag } from '../../lib/plans';

/** the site's own address, in the page's language: its pages open inside the desk's browser */
export const HOME = location.origin + link('/');
// this file runs only in the browser, so the texts below get their language here
export const PLANS = plans.map(p => ({...p, n: tr(p.n), t: tr(p.t), f: p.f.map(f => tr(f))}));
export const TAGS = tags.map(g => ({title: tr(g.title), tags: g.tags.map(t => ({...t, name: tr(t.name)}))}));
export const CFG={
 mail:SITE.email,
 formKey:import.meta.env.PUBLIC_WEB3FORMS_KEY, // the contact form's Web3Forms key: what is said on the phone is emailed the same way, as text
 song:{name:'Garota de Ipanema',id:'v5DZ5clg-bg'}, // plays from YouTube: Stan Getz and João Gilberto, 1964
 youtube:'',             // your channel address
 videos:[],              // video ids, for example ['dQw4w9WgXcQ']
};
/** The drives in the box, a shelf at a time; the arrow on the box brings the next one. The freelance work is the same as on the first page (components/portfolio/CaseCard.tsx),
 * the hackathon builds as on the About page and the featured projects as on the first page. A drive opens `page`, a page of this site, or its site from sites/; with a `text` it is not ready, and says that. */
const BLUE={color:0x2b5aa0,css:'#2b5aa0'},ORANGE={color:0xc4461f,css:'#c4461f'},GREEN={color:0x1f7a57,css:'#1f7a57'};
export const SHELVES=[
 {name:tr('Freelancing showcase'),disks:[
  {id:'garage',name:'Valkeakosken Autohuolto',short:'Autohuolto',kind:tr('GARAGE'),town:tr('Valkeakoski'),...BLUE},
  {id:'wedding',name:'J&L Häät',short:'J&L Häät',kind:tr('WEDDING'),town:tr('In progress'),...ORANGE,text:tr('A website for a wedding, in progress. Guests find what they need in one place, instead of asking.')},
  {id:'money',name:'S-Money Coach',short:'S-Money',kind:tr('AI CHAT'),town:tr('Hackathon'),...GREEN,page:'projects?project=s-money-coach'}]},
 {name:tr('Hackathon builds'),disks:[
  {id:'h-money',name:'S-Money Coach',short:'S-Money',kind:tr('S-PANKKI'),town:tr('Junction 2026'),...GREEN,page:'projects?project=s-money-coach'},
  {id:'h-twinora',name:'Twinora Lab',short:'Twinora',kind:tr('VALMET'),town:tr('Since AI 2026'),...BLUE,page:'projects?project=twinora-lab'},
  {id:'h-groundwork',name:'groundwork',short:'groundwork',kind:tr('TERMINAL'),town:tr('In progress'),...ORANGE,page:'projects?project=groundwork'}]},
 {name:tr('Featured projects'),disks:[
  {id:'p-twinora',name:'Twinora Lab',short:'Twinora',kind:tr('3D AND AI'),town:tr('Python, React'),...BLUE,page:'projects?project=twinora-lab'},
  {id:'p-mursu',name:'Mursu Sushi',short:'Mursu Sushi',kind:tr('ORDERING'),town:tr('React, MySQL'),...ORANGE,page:'projects?project=mursu-sushi'},
  {id:'p-intrinsic',name:'intrinsic-ui',short:'intrinsic-ui',kind:tr('LIBRARY'),town:tr('React'),...GREEN,page:'projects?project=personal-ui-sdk'}]},
];
export const DISKS=SHELVES.flatMap(s=>s.disks);
export const APPS=[['Twinora Lab','https://twinora-lab.onrender.com/facilities/valmet/areas','#2b7de0','M10 30l14-8 14 8-14 8zM10 30V18l14-8 14 8v12M24 38V26M10 18l14 8 14-8'],['intrinsic-ui','https://luarakelly.github.io/intrinsic-ui/','#5b4fe0','M9 11h12v9H9zM25 11h14v9H25zM9 24h20v13H9zM33 24h6v13h-6z'],['Mursu Sushi','https://mursu-sushi-restaurant.vercel.app/','#1d1f23','M9 27c0-8 6-13 15-13s15 5 15 13zM9 31h30v5H9zM17 15l4 11M26 14l4 12'],['groundwork','https://github.com/luarakelly/groundwork','#8a4fd3','M9 12h30v24H9zM14 19l5 4-5 4M22 28h9']];
export { eur, isOn, NOTHING, pickLink, quote, toggleTag };
