// (THE BUG HUNT, Dec 21) — a mini DOM + a WAAPI stub: just enough to mount a daily's REAL view (THE PASSWORD's, COAST CLEAR's) in node — no layout, no paint.
class CL { constructor(e){this.e=e;} get a(){return (this.e.className||'').split(/\s+/).filter(Boolean);} contains(c){return this.a.includes(c);} add(...c){const s=new Set(this.a);c.forEach(x=>s.add(x));this.e.className=[...s].join(' ');} remove(...c){this.e.className=this.a.filter(x=>!c.includes(x)).join(' ');} toggle(c,on){const w=on===undefined?!this.contains(c):!!on; w?this.add(c):this.remove(c); return w;} }
export class Node { constructor(){this.childNodes=[];this.parentNode=null;} }
const style=()=>({setProperty(k,v){this[k]=v;},removeProperty(k){delete this[k];}});
export const anims=[];
export class El extends Node {
  constructor(t){super();this.tagName=t;this.className='';this.style=style();this.dataset={};this.attrs={};this.L={};this.classList=new CL(this);this._an=[];this.textContent='';this.hidden=false;this.isConnected=true;this.complete=true;this.offsetWidth=100;this.scrollWidth=10;this.clientWidth=100;}
  get children(){return this.childNodes.filter(n=>n instanceof El);} get firstChild(){return this.childNodes[0]||null;} get lastChild(){return this.childNodes.at(-1)||null;}
  append(...c){for(const x of c){const n=x instanceof Node?x:Object.assign(new Node(),{t:x});n.parentNode=this;this.childNodes.push(n);}}
  replaceChildren(...c){this.childNodes=[];this.append(...c);} remove(){if(this.parentNode){this.parentNode.childNodes=this.parentNode.childNodes.filter(x=>x!==this);this.parentNode=null;}}
  setAttribute(k,v){this.attrs[k]=v;} getAttribute(k){return this.attrs[k]??null;}
  addEventListener(t,f){(this.L[t]||=new Set()).add(f);} removeEventListener(t,f){this.L[t]&&this.L[t].delete(f);}
  fire(t,e={}){for(const f of this.L[t]||[])f({preventDefault(){this.defaultPrevented=true;},detail:1,target:this,...e});}
  all(o=[]){for(const c of this.children){o.push(c);c.all(o);}return o;}
  querySelectorAll(s){const m=s.match(/^\.([\w-]+)/);return this.all().filter(e=>m&&e.classList.contains(m[1]));} querySelector(s){return this.querySelectorAll(s)[0]||null;}
  getContext(){return new Proxy({measureText:()=>({width:5,actualBoundingBoxAscent:70}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:()=>{},set:()=>true});}
  animate(frames,o){ let res,rej,done=false; const el=this; const a={frames,o,state:'running'}; a.finished=new Promise((r,j)=>{res=r;rej=j;});
    const t=setTimeout(()=>{done=true;a.state='finished';res(a);},(o.delay||0)+(o.duration||0));
    a.cancel=()=>{if(a.state==='idle')return;a.state='idle';clearTimeout(t);el._an=el._an.filter(x=>x!==a);if(!done){a.finished.catch(()=>{});rej(new DOMException('cancel','AbortError'));}};
    el._an.push(a); return a; }
  getAnimations(){return this._an.slice();}
  /** what the compositor shows once everything has settled: the TOP animation still in effect (fill forwards) wins */
  opacity(base=0){for(const a of this._an.slice().reverse()){const l=a.frames.at(-1);if('opacity'in l)return l.opacity;}return base;}
  getBoundingClientRect(){return {left:0,top:0,width:100,height:10,right:100,bottom:10};} closest(s){let e=this;while(e){if(e.classList&&e.classList.contains(s.slice(1)))return e;e=e.parentNode;}return null;}
  decode(){return Promise.resolve();} focus(){}
}
const G=globalThis; const doc=new El('doc'); const win=new El('win');
G.Node=Node; G.HTMLElement=El; doc.body=new El('body'); doc.documentElement=new El('html'); doc.head=new El('head'); doc.body.dataset.look='night';
doc.createElement=t=>new El(t); doc.createElementNS=(n,t)=>new El(t); doc.addEventListener=()=>{}; doc.removeEventListener=()=>{}; doc.querySelector=()=>null; doc.querySelectorAll=()=>[]; doc.timeline={currentTime:0}; doc.createTextNode=t=>Object.assign(new Node(),{t}); doc.fonts={load:()=>Promise.resolve([])}; doc.visibilityState='visible';
G.document=doc; G.window=G; G.addEventListener=(t,f)=>win.addEventListener(t,f); G.removeEventListener=(t,f)=>win.removeEventListener(t,f); G.win=win;
G.location=new URL('http://localhost/'); G.localStorage={m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=String(v);},removeItem(k){delete this.m[k];}}; G.sessionStorage=G.localStorage;
G.rm=false; G.matchMedia=()=>({matches:G.rm,addEventListener(){},addListener(){}}); G.getComputedStyle=()=>({paddingTop:'0',paddingBottom:'0',fontSize:'40'});
G.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16); G.cancelAnimationFrame=clearTimeout; G.Image=class extends El{constructor(){super('img');}};
G.ResizeObserver=class{constructor(f){this.f=f;}observe(el){setTimeout(()=>this.f&&this.f([{contentRect:{width:390,height:844},borderBoxSize:[{inlineSize:47,blockSize:47}]}]),5);}disconnect(){this.f=null;}};
G.MutationObserver=class{observe(){}disconnect(){}}; G.devicePixelRatio=3;
G.fetch=()=>Promise.reject(new Error('no net'));
