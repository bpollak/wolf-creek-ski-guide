/* Animated weather for the mountain pictures. Keep the phrase rules matched to
   SkyScene in the iPhone app (ios/Guide/Weather.swift). */
(() => {
'use strict';
function read(phrase){
 let t=' '+String(phrase||'').toLowerCase()+' ';
 const has=(...words)=>words.some(w=>t.includes(w));
 const s={falling:'',intensity:0,cloud:0,wind:.1,blowing:false,fog:false,thunder:false};
 if(has('blowing snow','drifting snow','blizzard')){
  s.blowing=true;s.wind=has('blizzard')?1:has('patchy blowing')?.5:.75;
  // Snow lifted by wind is not snowfall. Look for that in the rest of the phrase.
  t=t.replace(/blowing snow|drifting snow/g,'');
 }else if(has('wind','breez'))s.wind=.45;
 const snow=has('snow','flurr','blizzard');
 const ice=has('sleet','wintry mix','freezing rain','freezing drizzle','ice pellets','hail');
 const rain=has('rain','drizzle','thunder','t-storm')||has('shower')&&!snow;
 s.thunder=has('thunder','t-storm');
 s.fog=has('fog','mist','haze','smoke');
 s.falling=ice||snow&&rain?'mix':snow?'snow':rain?'rain':'';
 if(s.falling){
  s.intensity=has('slight chance')?0:has('heavy','blizzard')?1:has('flurr','drizzle')?.2:has('light')?.35:has('chance')?.3:has('likely')?.55:.65;
  if(!s.intensity)s.falling='';
  s.cloud=s.intensity?.8+.2*s.intensity:.6;
 }else if(has('mostly cloudy','broken','considerable'))s.cloud=.8;
 else if(has('partly','increasing','decreasing','scattered'))s.cloud=.45;
 else if(has('mostly sunny','mostly clear','few clouds','fair'))s.cloud=.2;
 else if(has('cloud','overcast'))s.cloud=1;
 else if(s.fog)s.cloud=.6;
 else if(s.blowing)s.cloud=.35;
 return s;
}
// Sun height at the ski area, in degrees. Accurate to about a degree, enough for day or night.
function sun(ms){
 const r=Math.PI/180,d=ms/86400000-10957.5,g=(357.529+.98560028*d)*r;
 const l=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r;
 const ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),dec=Math.asin(Math.sin(e)*Math.sin(l));
 const hour=(280.46061837+360.98564737*d-106.79)*r-ra,lat=37.47*r;
 return Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hour))/r;
}
// Repeatable random placement. Evenly stepped positions line up into stripes.
let seed=20261221;
const next=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const specks=Array.from({length:1100},()=>({x:next(),y:next(),depth:next(),phase:next()}));
const wrap=(v,n)=>(v%n+n)%n,TAU=Math.PI*2;
function flakes(scene,w,h,t){
 const share=Math.min(2.5,w*h/(390*400));
 return specks.slice(0,Math.round((35+385*scene.intensity**1.4)*share)).map(s=>{
  const near=s.depth**2.6,fall=(16+46*near)*(.75+.5*scene.intensity),drift=scene.wind*(30+120*near);
  const sway=Math.sin(t*(.5+.6*s.phase)+s.phase*TAU)*(3+8*near);
  return {x:wrap(s.x*(w+24)+drift*t+sway,w+24)-12,y:wrap(s.y*(h+16)+fall*t,h+16)-8,r:.7+2*near,o:.5+.45*near};
 });
}
function soft(c,x,y,rx,ry,color,o){
 if(o<=0)return;
 c.save();c.translate(x,y);c.scale(rx/100,ry/100);
 const g=c.createRadialGradient(0,0,0,0,0,100);
 g.addColorStop(0,`rgba(${color},${o})`);g.addColorStop(1,`rgba(${color},0)`);
 c.fillStyle=g;c.fillRect(-100,-100,200,200);c.restore();
}
function behind(c,w,h,t,s,night){
 const cover=Math.min(1,s.cloud+(s.fog?.3:0)),mix=(a,b)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*cover))})`;
 const g=c.createLinearGradient(0,0,0,h*.7);
 g.addColorStop(0,night?mix([5,23,51],[26,36,56]):mix([43,120,184],[102,120,140]));
 g.addColorStop(1,night?mix([46,87,128],[69,84,107]):mix([184,222,245],[189,201,214]));
 c.fillStyle=g;c.fillRect(0,0,w,h);
 if(night)for(const p of specks.slice(0,Math.round(110*Math.max(0,1-cover*1.3)))){
  c.fillStyle=`rgba(255,255,255,${.55+.35*Math.sin(t*(.6+p.depth)+p.phase*TAU)})`;
  c.beginPath();c.arc(p.x*w,p.y*h*.5,.5+.6*p.depth,0,TAU);c.fill();
 }
 if(cover<.7){
  const x=w*.8,y=Math.max(26,h*.13),warm='255,242,204';
  soft(c,x,y,night?44:100,night?44:100,warm,(night?.25:.6)*(1-cover*.6));
  c.fillStyle=`rgba(${warm},${1-cover*.75})`;c.beginPath();
  if(night){c.arc(x,y,14,.35,Math.PI*1.35);c.arc(x+7,y-6,12.5,Math.PI*1.2,.6,true);}
  else c.arc(x,y,16,0,TAU);
  c.fill();
 }
 for(const p of specks.slice(0,Math.round(26*cover))){
  const span=w+420,x=wrap(p.x*span+t*(2+4*p.depth)*(1+2*s.wind),span)-210;
  soft(c,x,h*.45*p.y,(130+130*p.depth)*Math.max(1,w/900),26+22*p.phase,night?'158,176,204':'255,255,255',night?.26:.42);
 }
 if(s.thunder){
  // One slow glow inside the clouds about every eleven seconds. Never a strobe.
  const beat=t%11;
  if(beat<1.2){c.fillStyle=`rgba(255,255,255,${.22*Math.sin(Math.PI*beat/1.2)})`;c.fillRect(0,0,w,h)}
 }
}
function front(c,w,h,t,s){
 if(s.fog)for(const p of specks.slice(0,11)){
  const span=w+400;soft(c,wrap(p.x*span+t*(3+5*p.depth),span)-200,h*(.35+.65*p.y),(130+80*p.depth)*Math.max(1,w/700),h*(.12+.09*p.phase),'255,255,255',.4);
 }
 if(s.blowing)for(const p of specks.slice(0,Math.round(5+9*s.wind))){
  const span=w+260,gust=.6+.4*Math.sin(t*.7+p.phase*TAU);
  soft(c,wrap(p.x*span+t*(34+60*s.wind)*(.6+.6*p.depth),span)-130,h*(.3+.6*p.y),(60+60*p.depth)*Math.max(1,w/700),7+8*p.phase,'255,255,255',.32*gust);
 }
 if(s.falling==='snow'||s.falling==='mix')for(const f of flakes(s,w,h,t)){
  if(f.r>1.9)soft(c,f.x,f.y,f.r*1.9,f.r*1.9,'255,255,255',1);
  else{c.fillStyle=`rgba(255,255,255,${f.o})`;c.beginPath();c.arc(f.x,f.y,f.r,0,TAU);c.fill()}
 }
 if(s.falling==='rain'||s.falling==='mix'){
  const slant=.08+s.wind*.45,share=Math.min(2.5,w*h/(390*400))*(s.falling==='mix'?.5:1);
  c.lineCap='round';
  for(const p of specks.slice(-Math.round((40+150*s.intensity)*share))){
   const speed=330+260*p.depth,len=8+9*p.depth,y=wrap(p.y*(h+40)+speed*t,h+40)-10,x=wrap(p.x*w+speed*slant*t,w+20)-10;
   c.strokeStyle=`rgba(255,255,255,${.22+.28*p.depth})`;c.lineWidth=.8+.5*p.depth;
   c.beginPath();c.moveTo(x,y);c.lineTo(x-len*slant,y-len);c.stroke();
  }
 }
}
const still=matchMedia('(prefers-reduced-motion: reduce)'),mounts=[];
function mount(box,picture){
 const layer=name=>{const el=document.createElement('canvas');el.className=name;el.setAttribute('aria-hidden','true');return el};
 const m={box,back:layer('sky-back'),fore:layer('sky-front'),seen:true};
 picture.before(m.back);picture.after(m.fore);
 const size=()=>{
  m.w=box.clientWidth;m.h=box.clientHeight;
  const ratio=Math.min(2,devicePixelRatio||1);
  for(const el of [m.back,m.fore]){el.width=Math.round(m.w*ratio);el.height=Math.round(m.h*ratio);el.getContext('2d').setTransform(ratio,0,0,ratio,0,0)}
  paint(m);
 };
 mounts.push(m);
 new ResizeObserver(size).observe(box);
 new IntersectionObserver(e=>{m.seen=e[0].isIntersecting;start()}).observe(box);
}
let scene=null,night=false,frame=0,last=0;
function paint(m){
 if(!m.w)return;
 const t=still.matches?40:performance.now()/1000+40;
 for(const el of [m.back,m.fore])el.getContext('2d').clearRect(0,0,m.w,m.h);
 m.box.classList.toggle('has-sky',!!scene);
 m.box.classList.toggle('night',!!scene&&night);
 if(!scene)return;
 behind(m.back.getContext('2d'),m.w,m.h,t,scene,night);
 front(m.fore.getContext('2d'),m.w,m.h,t,scene);
}
function tick(now){
 frame=0;
 if(now-last>=32){last=now;for(const m of mounts)if(m.seen)paint(m)}
 start();
}
function start(){
 if(!frame&&scene&&!still.matches&&!document.hidden&&mounts.some(m=>m.seen))frame=requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange',start);
still.addEventListener('change',()=>{mounts.forEach(paint);start()});
let before;
window.WolfSky={read,sun,flakes,set(phrase,ms=Date.now()){
 const key=phrase?phrase+(sun(ms)<-.8):'';
 if(key===before)return;
 before=key;scene=phrase?read(phrase):null;night=sun(ms)<-.8;
 mounts.forEach(paint);start();
}};
for(const [box,picture] of [['.summit','.horizon'],['.relief','img']]){
 const el=document.querySelector(box);
 if(el)mount(el,el.querySelector(picture));
}
})();
