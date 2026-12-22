/* Phone navigation. Without this script, More goes to the list of pages at the end. */
(() => {
'use strict';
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
 leaving=setTimeout(()=>sheet.close(),matchMedia('(prefers-reduced-motion: reduce)').matches?0:300);
}
opener.addEventListener('click',e=>{e.preventDefault();open()});
opener.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();open()}});
sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
sheet.addEventListener('close',()=>{
 sheet.classList.remove('leaving');opener.setAttribute('aria-expanded','false');
 document.documentElement.classList.remove('sheet-open');opener.focus({preventScroll:true});
});
// The dialog itself is only hit outside its content, which is the dimmed page.
sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('[data-close]'))close();else if(e.target.closest('a'))close()});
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
