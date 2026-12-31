/* Phone navigation. Without this script, More goes to the list of pages at the end. */
(() => {
'use strict';
const dock=document.querySelector('.dock');
// Give immediate feedback without cancelling native taps, scrolling or long presses.
function press(box,pick){
 let el=null,x=0,y=0;
 const clear=()=>{el?.classList.remove('pressed');el=null};
 box.addEventListener('touchstart',e=>{
  clear();
  if(e.touches.length!==1)return;
  el=e.target.closest(pick);if(!el)return;
  ({clientX:x,clientY:y}=e.touches[0]);
  el.classList.add('pressed');
 },{passive:true});
 box.addEventListener('touchmove',e=>{
  if(el&&(e.touches.length!==1||Math.hypot(e.touches[0].clientX-x,e.touches[0].clientY-y)>12))clear();
 },{passive:true});
 box.addEventListener('touchcancel',clear);
 box.addEventListener('touchend',clear,{passive:true});
}
const here=a=>a.pathname===location.pathname&&a.origin===location.origin;
const warmed=new Set();
function warm(a){
 // Dynamic reports use no-store. Warming them would waste a feed request.
 if(!a.href||here(a)||warmed.has(a.pathname)||['/','/lift-status','/road-conditions'].includes(a.pathname))return;
 warmed.add(a.pathname);fetch(a.pathname).catch(()=>warmed.delete(a.pathname));
}
// The pages people switch between are small. Have them ready before the tap.
if(dock&&!navigator.connection?.saveData)addEventListener('load',()=>setTimeout(()=>dock.querySelectorAll('a:not([data-more])').forEach(warm),900));
let pendingTimer;
function resetPending(){
 clearTimeout(pendingTimer);
 dock?.querySelector('.pending')?.classList.remove('pending');
}
addEventListener('pageshow',resetPending);
const top=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
dock?.addEventListener('click',e=>{
 const a=e.target.closest('a:not([data-more])');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
 resetPending();
 if(here(a)){e.preventDefault();top();return}
 a.classList.add('pending');
 pendingTimer=setTimeout(resetPending,4000);
});
if(dock)press(dock,'a');
const sheet=document.getElementById('more-sheet'),opener=document.querySelector('.dock [data-more]');
if(!sheet||!opener||!sheet.showModal)return;
opener.setAttribute('role','button');
opener.setAttribute('aria-haspopup','dialog');
opener.setAttribute('aria-expanded','false');
let leaving=0;
function open(){
 clearTimeout(leaving);sheet.classList.remove('leaving');sheet.style.transform='';
 sheet.showModal();
 opener.setAttribute('aria-expanded','true');
 document.documentElement.classList.add('sheet-open');
}
function close(){
 if(!sheet.open||sheet.classList.contains('leaving'))return;
 sheet.classList.add('leaving');sheet.style.transform='';
 leaving=setTimeout(()=>sheet.close(),matchMedia('(prefers-reduced-motion: reduce)').matches?0:220);
}
opener.addEventListener('click',e=>{e.preventDefault();open()});
opener.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();open()}});
sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
sheet.addEventListener('close',()=>{
 sheet.classList.remove('leaving');opener.setAttribute('aria-expanded','false');
 document.documentElement.classList.remove('sheet-open');opener.focus({preventScroll:true});
});
// The dialog itself is only hit outside its content, which is the dimmed page.
sheet.addEventListener('click',e=>{const a=e.target.closest('a');if(e.target===sheet||e.target.closest('[data-close]')||a&&here(a))close()});
press(sheet,'a,[data-close]');
// Coming back to this page should not find the sheet still up.
addEventListener('pagehide',()=>{if(sheet.open)sheet.close()});
// Drag down to dismiss, unless the list itself is scrolled.
let from=null,moved=0;
const body=sheet.querySelector('.sheet-body');
sheet.addEventListener('touchstart',e=>{from=e.touches.length===1&&body.scrollTop<=0?e.touches[0].clientY:null;moved=0},{passive:true});
sheet.addEventListener('touchmove',e=>{
 if(from==null)return;
 moved=Math.max(0,e.touches[0].clientY-from);
 if(moved>6){sheet.style.transition='none';sheet.style.transform='translateY('+moved+'px)'}
},{passive:true});
const drop=()=>{if(from==null)return;from=null;sheet.style.transition='';if(moved>90)close();else sheet.style.transform=''};
sheet.addEventListener('touchend',drop);sheet.addEventListener('touchcancel',drop);
matchMedia('(min-width:741px)').addEventListener('change',e=>{if(e.matches&&sheet.open)sheet.close()});
})();
