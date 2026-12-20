'use strict';
(() => {
const D=document, $=(id)=>D.getElementById(id), viewport=$('poster').closest('.world'),
poster=$('poster'), motion=$('motion'), signoff=$('signoff'), lead=$('lead'), laptop=$('display'), outro=$('outro'), step=$('step'), foot=$('contact'), dialog=$('sheet');
const desktop=matchMedia('(min-width: 760px) and (min-aspect-ratio:6/5)'), landscape=matchMedia('(min-width: 640px) and (min-aspect-ratio:23/20)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
const db=window.STUDIO_DATA; if(!db)return;
const C=(x,a,b)=>Math.max(a,Math.min(b,x)), S=(a,b,x)=>{let t=C((x-a)/(b-a),0,1);return t*t*(3-2*t)};
let mode='', wantFrame=0, pics=new Map(), fetches=new Set(), warmed=new Set(), queued=false, progress=0, forced=null, shown=null, returnTo=0;
const stop={entry:0,work:.70,sign:1}, hd=()=>viewport.clientHeight,w=()=>viewport.clientWidth;
const resource=(f)=>window.STUDIO_EMBEDDED?.[f]||f;
const list=(part)=>db[mode][part];
function size(){
 const m=landscape.matches?'wide':'phone';
 D.documentElement.dataset.snap=String(!desktop.matches);
 if(m===mode)return;
 mode=m;shown=null;pics=new Map();fetches=new Set();warmed=new Set();
 poster.src=resource(mode+'-poster.jpg');motion.dataset.active='false';
}
const frames=()=>db[mode].frames;
const key=(i,hi=false)=>(hi?'h':'l')+i;
const asset=(i,hi=false)=>mode+'/'+(hi?'':'l')+String(i).padStart(3,'0')+'.jpg';
let idleSharp=0, intent=0, activeFrames=0, currentPhase=0;
const pending=new Map();
function pump(){
 const max=2;
 while(activeFrames<max&&pending.size){
  const q=[...pending.values()].sort((a,b)=>a.priority-b.priority||Math.abs(a.i-wantFrame)-Math.abs(b.i-wantFrame))[0];
  pending.delete(q.source);
  if(q.mode!==mode||fetches.has(q.source)||Math.abs(q.i-wantFrame)>5)continue;
  fetches.add(q.source);activeFrames++;
  const im=new Image(),local=pics,fetched=fetches;
  im.fetchPriority=q.priority===0?'high':'low'; im.decoding='async';
  im.onload=()=>{
   activeFrames--;local.set(key(q.i,q.hi),im);
   if(local===pics&&local.size>24){
    const frame=k=>Number(k.slice(1));
    const far=[...local.keys()].filter(k=>frame(k)!==shown?.i&&frame(k)!==wantFrame).sort((a,b)=>Math.abs(frame(b)-wantFrame)-Math.abs(frame(a)-wantFrame));
    for(const k of far.slice(0,local.size-24)){local.delete(k);fetched.delete(q.mode+'/'+(k[0]==='h'?'':'l')+String(frame(k)).padStart(3,'0')+'.jpg')}
   }
   schedule();pump();
  };
  im.onerror=()=>{activeFrames--;fetched.delete(q.source);pump()};
  im.src=resource(q.source);
 }
}
function get(i,priority=0,hi=false){
 if(i<=0||i>=frames().length)return;
 const source=asset(i,hi);if(fetches.has(source))return;
 if(!pending.has(source)||pending.get(source).priority>priority)pending.set(source,{source,mode,i,priority,hi});
 pump();
}
function warm(around,direction){
 if(reduced.matches)return;
 for(let d=1;d<=2;d++)get(around+d*direction,2);
}
function delaySharp(i){
 clearTimeout(idleSharp);
 if(i<=0)return;
 const modeAtStart=mode;
 idleSharp=setTimeout(()=>{if(mode===modeAtStart&&wantFrame===i)get(i,1,true)},200);
}
function nearest(t){
 const f=frames();let lo=0,hi=f.length-1;
 while(hi-lo>1){const m=(lo+hi)>>1;if(f[m].t<=t)lo=m;else hi=m}
 return t-f[lo].t<=f[hi].t-t?lo:hi;
}
function measure(ratio,zoom,ox,oy){
 const iw=Math.max(w(),hd()/ratio)*zoom,ih=iw*ratio,dx=(iw-w())*ox,dy=(ih-hd())*oy;
 return {iw,ih,dx,dy,point:a=>[a[0]*iw-dx,a[1]*ih-dy]};
}
function style(el,g){el.style.left=(-g.dx).toFixed(2)+'px';el.style.top=(-g.dy).toFixed(2)+'px';el.style.width=g.iw.toFixed(2)+'px';el.style.height=g.ih.toFixed(2)+'px'}
function box(pts){return {x0:Math.min(...pts.map(p=>p[0])),x1:Math.max(...pts.map(p=>p[0])),y0:Math.min(...pts.map(p=>p[1])),y1:Math.max(...pts.map(p=>p[1]))}}
function fit(ratio,zoom,region,type){
 const g=measure(ratio,zoom,.5,.44), pad=18, distX=g.iw-w(), distY=g.ih-hd();
 if(region){
  const b=box(region.map(q=>[q[0]*g.iw,q[1]*g.ih]));
  const fitOffset=(first,last,span,d,max,ideal)=>{
   if(d<1)return 0;
   const low=Math.max(0,last+pad-span),high=Math.min(d,first-pad);
   return C(low<=high?C(ideal,low,high):ideal,0,d)/d;
  };
  const x=fitOffset(b.x0,b.x1,w(),distX,distX,(b.x0+b.x1-w())/2);
  const y=fitOffset(b.y0,b.y1,hd(),distY,distY,(b.y0+b.y1)/2-(type==='screen'?.505:.33)*hd());
  return measure(ratio,zoom,x,y);
 }
 return g;
}
function opacity(el,n,on=n>.58){el.style.opacity=n;el.dataset.on=String(on);el.inert=!on}
function activeScreen(pts,n,on){
 opacity(laptop,n,on);
 const [a,b,c,d]=pts, dx1=b[0]-c[0],dx2=d[0]-c[0],dx3=a[0]-b[0]+c[0]-d[0],
 dy1=b[1]-c[1],dy2=d[1]-c[1],dy3=a[1]-b[1]+c[1]-d[1],det=dx1*dy2-dx2*dy1;
 if(Math.abs(det)<1e-5)return;
 const g=(dx3*dy2-dx2*dy3)/det,h=(dx1*dy3-dx3*dy1)/det,U=480,V=317;
 const A=(b[0]-a[0]+g*b[0])/U,B=(b[1]-a[1]+g*b[1])/U,Cc=(d[0]-a[0]+h*d[0])/V,Dd=(d[1]-a[1]+h*d[1])/V;
 laptop.style.transform='matrix3d('+[A,B,0,g/U,Cc,Dd,0,h/V,0,0,1,0,a[0],a[1],0,1].join(',')+')';
}
function paint(){
 size();queued=false;
 const H=hd(),W=w(),small=!desktop.matches,still=reduced.matches, prev=progress;
 progress=still?(forced??0):C(scrollY/Math.max(1,D.documentElement.scrollHeight-H),0,1);
 const desired=nearest(progress),records=frames(),ratio=db[mode].ratio,first=desired===0;wantFrame=desired;
 if(first){motion.dataset.active='false';shown=null;currentPhase=0;}
 else {
  get(desired,0,still);
  const phaseChanged=currentPhase!==desired;
  if(phaseChanged){
   currentPhase=desired;
   if(!still){const sense=progress>=prev?1:-1;warm(desired,sense);delaySharp(desired)}
  }
  let chosen=desired;
  if(!pics.has(key(chosen))&&!pics.has(key(chosen,true))){
   chosen=shown?.i??0;
   if(!still)for(let d=1;d<=4;d++){
    const alt=[desired-d,desired+d].find(i=>pics.has(key(i))||pics.has(key(i,true)));
    if(alt!==undefined&&(!shown||(alt-shown.i)*Math.sign(desired-shown.i)>=0)){chosen=alt;break}
   }
  }
  const hi=pics.get(key(chosen,true)),image=hi||pics.get(key(chosen));
  if(chosen>0&&image&&(shown?.i!==chosen||shown?.source!==image.src)){
   shown={i:chosen,source:image.src};motion.src=image.src;motion.dataset.active='true';
  }

 }
 const i=shown?.i??0,visible=records[i],u=visible.t;
 // Keep the same architectural anchor at the doorway, then blend back to
 // the original framing before the interactive laptop enters.
 const intro=1-S(.035,.30,u);
 const zoom=1+(mode==='phone'?(.17+.07*S(.68,1.15,W/H))*intro:0);
 const base=measure(ratio,zoom,.5,.49);
 let g=base;
 if(intro>0&&visible.sign){
  const [left,right,top,bottom]=visible.sign;
  const dx=Math.max(0,base.iw-W),dy=Math.max(0,base.ih-H);
  const x=dx?C((left+right)*base.iw/2-W*.53,0,dx)/dx:.5;
  const y=dy?C((top+bottom)*base.ih/2-H*(mode==='phone'?.35+.035*S(.65,1.15,W/H):.40),0,dy)/dy:.49;
  g=measure(ratio,zoom,.5+(x-.5)*intro,.49+(y-.49)*intro);
 }
 style(i===0?poster:motion,g);
 const endMix=still?(progress>=.96?1:0):S(.93,.985,u);
 viewport.style.setProperty('--shade',String(.82-.55*S(.29,.52,u)+endMix*.58));
 const margin=small?18:Math.max(24,W*.065),hx=small?margin:Math.max(margin,W*.115);
 const ly=Math.max(75,Math.min(H-lead.offsetHeight-54,H*(small?.55:.54)));
 lead.style.left='0';lead.style.top='0';
 lead.style.transform='translate('+hx+'px,'+ly.toFixed(1)+'px)';
 opacity(lead,1-S(.167,.198,progress));
 let screenB=null;
 if(u>=.40&&u<=.90&&visible.q.every(a=>a[2]>0)){
  const pts=visible.q.map(g.point),b=box(pts),available=b.x1-b.x0,wake=S(.10,.90,visible.wake)*(1-S(.765,.89,u));
  const touch=available>=W*.55&&b.x0>=0&&b.x1<=W&&b.y0>=0&&b.y1<=H&&wake>.80;
  activeScreen(pts,wake,touch);screenB=b;
 }else opacity(laptop,0,false);
 const oby=Math.max(65,Math.min(H-outro.offsetHeight-68,H*.60));
 outro.style.transform='translate('+margin+'px,'+oby.toFixed(1)+'px)';
 opacity(outro,endMix);opacity(foot,endMix,endMix>.8);
 step.dataset.go=progress<.55?'work':progress<.90?'sign':'entry';
 step.href='#'+step.dataset.go;step.innerHTML=progress<.55?'<span aria-hidden="true">↓</span> Enter the studio':progress<.90?'<span aria-hidden="true">↓</span> Sign off':'<span aria-hidden="true">↑</span> Back to the doorway';
 D.body.dataset.mode=mode;D.body.dataset.progress=progress.toFixed(4);D.body.dataset.part='continuous';D.body.dataset.frame=String(i);D.body.dataset.screen=screenB?JSON.stringify(screenB):'';
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
let jumpTimer;
function go(key){
 if(!(key in stop))return;
 let target=stop[key];
 if(key==='work'&&w()/hd()>2.03){
  const g=measure(db[mode].ratio,1,.5,.49);
  const fit=[...frames()].reverse().find(f=>{
   if(f.t>.66||f.t<.50)return false;
   const d=box(f.q.map(g.point));
   return d.x0>=6&&d.y0>=6&&d.x1<=w()-6&&d.y1<=hd()-6&&d.x1-d.x0>=w()*.55
  });if(fit)target=fit.t;
 }
 if(reduced.matches){forced=target;schedule()}
 else if(!desktop.matches){
  const rail=D.querySelector('.rail'), index={entry:0,work:1,sign:2}[key];
  clearTimeout(jumpTimer);D.documentElement.classList.add('studio-jump');
  void D.documentElement.offsetHeight;
  // Drop the previously snapped element before explicit navigation, so the
  // browser cannot re-snap to the old stop when native snapping is restored.
  rail.replaceChildren(...Array.from({length:3},()=>D.createElement('i')));
  function jump(){scrollTo({top:rail.children[index].offsetTop,behavior:'instant'});schedule()}
  jump();
  jumpTimer=setTimeout(()=>{
   jump();
   D.documentElement.classList.remove('studio-jump');schedule();
  },240);
 }else{scrollTo({top:target*Math.max(1,D.documentElement.scrollHeight-hd()),behavior:'instant'});schedule()}
}
D.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a){e.preventDefault();go(a.dataset.go)}});
const records={
 quote:['Let’s talk about your logo.','Tell me what you have in mind for your logo.',null],
 baseline:['Baseline Studio','On white, the Baseline Studio letterforms draw on, stretch, and settle.','baseline-white.mp4',1,'baseline-white.jpg'],
 first:['First Light','Light catches the Baseline Studio wordmark in this signature sign-off.','first-light.mp4',720/406,'first-light.jpg'],
 signoff:['Sign Off Like You Mean It','A Baseline Studio reel showing how one animated logo can sign off an email and close a video.','sign-off-reel.mp4',9/16,'sign-off-reel.jpg'],
 nole:['Nolè Protein','The Nolè Protein wordmark forms letter by letter, each stroke finishing with a springy rebound.','nole-locked.mp4',1,'nole-project.jpg']
};
function alignGlass(){
 if(!dialog.open||dialog.dataset.kind!=='project'||reduced.matches)return;
 const g=$('glassRoom'), source=motion.dataset.active==='true'?motion:poster;
 if(!source.src||!source.naturalWidth)return;
 const r=source.getBoundingClientRect(), band=g.parentElement.getBoundingClientRect();
 g.src=source.src;
 Object.assign(g.style,{left:(r.left-band.left)+'px',top:(r.top-band.top)+'px',width:r.width+'px',height:r.height+'px'});
}
window.addEventListener('resize',()=>requestAnimationFrame(alignGlass));
const projectOrder=['baseline','nole','first','signoff'];
const slot=$('sheetAsset'),controls=$('galleryControls'),play=$('toggleClip');
const seek=$('clipProgress'),time=$('clipTime'),scrub=$('scrubRow');
let currentProject=0, clip=null, opener=null, projectReturn=null;
const clock=(value)=>Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0');
function updateSeek(){
 if(!clip||!Number.isFinite(clip.duration)||clip.duration<=0)return;
 seek.disabled=false;seek.max=String(clip.duration);seek.value=String(clip.currentTime);
 time.textContent=clock(clip.currentTime)+' / '+clock(clip.duration);
 seek.setAttribute('aria-valuetext',Math.floor(clip.currentTime)+' seconds of '+Math.ceil(clip.duration)+' seconds');
}
seek.addEventListener('input',()=>{
 if(!clip||seek.disabled)return;
 clip.currentTime=Math.min(Number(seek.value),Math.max(clip.duration-.01,0));
 updateSeek();
});
seek.addEventListener('keydown',e=>{
 if(!clip||seek.disabled)return;
 const step={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:5,PageDown:-5}[e.key];
 if(step==null&&e.key!=='Home'&&e.key!=='End')return;
 e.preventDefault();
 seek.value=String(e.key==='Home'?0:e.key==='End'?clip.duration:Number(seek.value)+step);
 seek.dispatchEvent(new Event('input'));
});

function clearClip(){
 const old=clip;clip=null;
 if(old){old.pause();old.removeAttribute('src');old.load()}
 slot.replaceChildren();
 seek.disabled=true;seek.value='0';seek.max='0';seek.removeAttribute('aria-valuetext');time.textContent='0:00 / 0:00';scrub.hidden=true;
}
function setProject(i){
 currentProject=(i+projectOrder.length)%projectOrder.length;
 const [name,desc,file,aspect,thumbnail]=records[projectOrder[currentProject]];
 clearClip();
 $('sheetTitle').textContent=name;
 $('sheetCopy').textContent=desc;
 $('galleryPosition').textContent=(currentProject+1)+' / '+projectOrder.length;
 $('galleryPosition').setAttribute('aria-label','Project '+(currentProject+1)+' of '+projectOrder.length+': '+name);
 if(!file){play.hidden=true;return}
 play.hidden=false;scrub.hidden=false;
 const el=D.createElement('video');
 clip=el;
 el.muted=true;el.defaultMuted=true;el.playsInline=true;el.loop=true;
 el.autoplay=!reduced.matches;el.preload=reduced.matches?'metadata':'auto';
 el.style.setProperty('--clip-aspect',String(aspect));
 el.style.setProperty('--clip-size','min(100%, '+(54*aspect).toFixed(2)+'svh, '+Math.round(680*aspect)+'px)');
 el.setAttribute('aria-label',name+' logo animation');
 el.poster=resource(thumbnail);el.src=resource(file);
 const label=()=>{if(clip===el)play.textContent=el.paused?'Play':'Pause'};
 el.addEventListener('play',label);el.addEventListener('pause',label);
 for(const name of ['durationchange','timeupdate','seeked'])el.addEventListener(name,()=>{if(clip===el)updateSeek()});
 slot.append(el); label();
 if(!reduced.matches)el.play().catch(label);
}
$('prevProject').addEventListener('click',()=>setProject(currentProject-1));
$('nextProject').addEventListener('click',()=>setProject(currentProject+1));
play.addEventListener('click',()=>{
 if(!clip)return;
 if(clip.paused)clip.play().catch(()=>{});else clip.pause();
});
function showQuote(fromProject=false){
 projectReturn=fromProject?{index:currentProject,paused:clip?.paused??true,scroll:dialog.scrollTop}:null;
 if(fromProject){clip?.pause();scrub.hidden=true}else clearClip();
 dialog.dataset.kind='quote';controls.hidden=true;
 $('closeIcon').setAttribute('aria-label','Close quote');
 $('sheetTitle').textContent=records.quote[0];$('sheetCopy').textContent=records.quote[1];
 $('quoteActions').hidden=false;$('backToProject').hidden=!projectReturn;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;$('quoteEmail').focus({preventScroll:true});
}
function showProject(i, restore=null){
 dialog.dataset.kind='project';controls.hidden=false;
 $('closeIcon').setAttribute('aria-label','Close project');
 $('quoteActions').hidden=true;$('backToProject').hidden=true;
 if(restore){
  const [name,desc]=records[projectOrder[i]];
  $('sheetTitle').textContent=name;$('sheetCopy').textContent=desc;
  scrub.hidden=!clip;updateSeek();
  if(clip&&!restore.paused&&!reduced.matches)clip.play().catch(()=>{});
 }else setProject(i);
 if(!dialog.open)dialog.showModal();
 alignGlass();
}
function goBackToProject(){
 if(!projectReturn)return;
 const restore=projectReturn;projectReturn=null;
 showProject(restore.index,restore);
 dialog.scrollTop=restore.scroll;$('projectQuote').focus({preventScroll:true});
}
$('projectQuote').addEventListener('click',()=>showQuote(true));
$('backToProject').addEventListener('click',goBackToProject);
D.querySelectorAll('[data-sheet]').forEach(b=>b.addEventListener('click',()=>{
 const key=b.dataset.sheet;
 returnTo=scrollY;opener=b;
 if(key==='quote')showQuote();
 else showProject(projectOrder.indexOf(key));
}));
function closeProject(){
 if(projectReturn){goBackToProject();return}
 const restore=returnTo;
 dialog.close();
 opener?.focus({preventScroll:true});
 if(!reduced.matches&&scrollY!==restore)scrollTo(0,restore);
 schedule();
}
$('closeIcon').addEventListener('click',closeProject);
dialog.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeProject()}
});
dialog.addEventListener('cancel',e=>{e.preventDefault();if(dialog.open)closeProject()});
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeProject()});
dialog.addEventListener('close',()=>{if(dialog.open)return;$('glassRoom').removeAttribute('src');clearClip();controls.hidden=true;$('quoteActions').hidden=true;$('backToProject').hidden=true;schedule()});
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',()=>{const prev=mode;size();if(prev!==mode)currentPhase=0;schedule()});
reduced.addEventListener('change',()=>{forced=null;go('entry')});
size();
const workHashes=new Set(['#selected-work','#work','#host-os']);
function followStudioHash(){
 if(workHashes.has(location.hash))go('work');
 else if(location.hash==='#entry'||location.hash==='#hp-hero-title'||location.hash==='#hp-services-title'||location.hash==='')go('entry');
 else if(location.hash==='#sign')go('sign');
}
followStudioHash();
window.addEventListener('hashchange',followStudioHash);
})();

(() => {
  const guide=document.getElementById('studioGuide'), quote=document.getElementById('sheet');
  let trigger=null, fromQuote=false, guideY=0, custom=null;
  const header=guide.querySelector('.guide-head'), close=document.getElementById('closeGuide');
  const servicesHash='#hp-services-title';
  let legacyOpen=false;
  const updateInset=()=>guide.style.setProperty('--guide-inset',(header.offsetHeight+12)+'px');
  new ResizeObserver(updateInset).observe(header);
  function keepVisible(el){
    if(!guide.open||!el.closest('.guide-body'))return;
    const r=el.getBoundingClientRect(), top=header.getBoundingClientRect().bottom+12;
    const bottom=guide.getBoundingClientRect().bottom-12;
    if(r.top<top)guide.scrollTop+=r.top-top;
    else if(r.bottom>bottom)guide.scrollTop+=r.bottom-bottom;
  }
  function jump(name){
    const target=document.getElementById('guide-'+name);
    if(!target)return;
    guide.scrollTop+=target.getBoundingClientRect().top-header.getBoundingClientRect().bottom-12;
    const heading=target.querySelector('h3');
    heading.focus({preventScroll:true});
    keepVisible(heading);
  }
  function openGuide(el,isLegacy=false){
    if(guide.open)return;
    trigger=el;fromQuote=false;legacyOpen=isLegacy;guide.showModal();updateInset();
    guide.scrollTop=0;
    if(el?.dataset.guide&&el.dataset.guide!=='pricing')jump(el.dataset.guide);
    else close.focus({preventScroll:true});
  }
  function followServicesHash(){
    if(location.hash===servicesHash)openGuide(document.querySelector('.rate-link'),true);
    else if(legacyOpen&&guide.open)guide.close();
  }
  guide.addEventListener('focusin',e=>keepVisible(e.target));
  document.querySelectorAll('[data-guide]').forEach(el=>el.addEventListener('click',()=>openGuide(el)));
  guide.querySelectorAll('[data-guide-jump]').forEach(el=>el.addEventListener('click',()=>jump(el.dataset.guideJump)));
  window.addEventListener('hashchange',followServicesHash);
  followServicesHash();
  document.getElementById('closeGuide').addEventListener('click',()=>guide.close());
  guide.addEventListener('close',()=>{
    if(fromQuote||guide.open)return;
    if(legacyOpen&&location.hash===servicesHash)
      history.replaceState(history.state,'',location.pathname+location.search);
    legacyOpen=false;
    trigger?.focus({preventScroll:true});
  });
  guide.querySelectorAll('[data-sheet="quote"]').forEach(button=>{
    button.addEventListener('click',()=>{custom=button;guideY=guide.scrollTop;fromQuote=true;guide.close();},{capture:true});
  });
  quote.addEventListener('close',()=>{if(!fromQuote)return;fromQuote=false;guide.showModal();guide.scrollTop=guideY;custom.focus({preventScroll:true});});
})();
