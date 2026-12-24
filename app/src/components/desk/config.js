// The desk's settings and texts: change these.
import { SITE } from '../../lib/site';

/** the site's own address: its pages open inside the desk's browser */
export const HOME = location.origin + '/';
export const CFG={
 mail:SITE.email,
 formKey:import.meta.env.PUBLIC_WEB3FORMS_KEY, // the contact form's Web3Forms key: what is said on the phone is emailed the same way, as text
 song:{name:'Garota de Ipanema',id:'v5DZ5clg-bg'}, // plays from YouTube: Stan Getz and João Gilberto, 1964
 ready:['garage'],       // finished projects. The other cards say 'Coming soon' until their page is in sites/
 tour:['garage'],        // projects the quick tour may show. Add 'pannuhuone' and 'outlethouse' when they are ready
 youtube:'',             // your channel address
 videos:[],              // video ids, for example ['dQw4w9WgXcQ']
 per:'year'              // how often the care fee is paid: 'year' or 'month'
};
export const PLANS=[{n:'Online Presence',t:'Get your business online.',p:1299,c:199,f:['Custom-designed website','Mobile-friendly layout','Contact form','Deployment and domain']},
{n:'Business Tools',t:'Make your website work for your business.',p:3499,c:399,f:['All of Online Presence','Interactive features','Third-party integrations','Custom forms, workflows']},
{n:'Custom Software',t:'Something built around how you work.',p:6899,c:699,f:['Tailored application','Database and backend','API integrations','Quote for your needs']}];
export const DISKS=[{id:'pannuhuone',name:'Pannuhuone',short:'Pannuhuone',kind:'FOOD',town:'Valkeakoski',color:0xc4461f,css:'#c4461f'},{id:'garage',name:'Valkeakosken Autohuolto',short:'Autohuolto',kind:'GARAGE',town:'Valkeakoski',color:0x2b5aa0,css:'#2b5aa0'},{id:'outlethouse',name:'Outlet House',short:'Outlet House',kind:'CLOTHING',town:'Seinäjoki',color:0xa81c30,css:'#a81c30'}];
export const APPS=[['Twinora Lab','https://twinora-lab.onrender.com/facilities/valmet/areas','#2b7de0','M10 30l14-8 14 8-14 8zM10 30V18l14-8 14 8v12M24 38V26M10 18l14 8 14-8'],['intrinsic-ui','https://luarakelly.github.io/intrinsic-ui/','#5b4fe0','M9 11h12v9H9zM25 11h14v9H25zM9 24h20v13H9zM33 24h6v13h-6z'],['Mursu Sushi','https://mursu-sushi-restaurant.vercel.app/','#1d1f23','M9 27c0-8 6-13 15-13s15 5 15 13zM9 31h30v5H9zM17 15l4 11M26 14l4 12'],['groundwork','https://github.com/luarakelly/groundwork','#8a4fd3','M9 12h30v24H9zM14 19l5 4-5 4M22 28h9']];
export const eur=n=>'€'+n.toLocaleString('en-US');PLANS.forEach(p=>{p.price=eur(p.p);p.careYear=eur(p.c)+' / '+CFG.per;p.care='+ '+eur(p.c)+' a '+CFG.per+' for updates, backups and small changes'});
