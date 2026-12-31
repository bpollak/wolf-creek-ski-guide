(() => {
'use strict';
const zone='America/Denver';
const mt=(locale,fields)=>new Intl.DateTimeFormat(locale,{timeZone:zone,...fields});
const iso=mt('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit'});
const display=mt('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const hour=mt('en-US',{hour:'numeric'}),weekday=mt('en-US',{weekday:'short',day:'numeric'});
const clock=mt('en-US',{hour:'numeric',minute:'2-digit'}),long=mt('en-US',{weekday:'long'});
const day=t=>iso.format(t*1000);
const forecastDay=mt('en-US',{weekday:'long',month:'short',day:'numeric',year:'numeric'});
const skiDayLabel=mt('en-US',{weekday:'short',month:'short',day:'numeric'});
const dateTag=(t,format)=>'<time datetime="'+day(t)+'">'+format.format(t*1000)+'</time>';
const forecastIssued=t=>timestamp(t,'updated',display.format(t*1000)+' MT');
// Today's times don't need a date.
const time=t=>(day(t)===day(Date.now()/1000)?clock.format(t*1000):display.format(t*1000))+' MT';
const mountain=mt('en-US',{hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZoneName:'longOffset'});
function timestamp(t,kind,label=time(t)){
 const parts=Object.fromEntries(mountain.formatToParts(t*1000).map(({type,value})=>[type,value]));
 const isoTime=day(t)+'T'+parts.hour+':'+parts.minute+':'+parts.second+parts.timeZoneName.replace('GMT','');
 return '<time data-kind="'+kind+'" datetime="'+isoTime+'">'+label+'</time>';
}
const phrase=s=>{const t=String(s).toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1)};
const text=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stamp=s=>'<p class="stamp">'+s+'</p>';
const pack=(heading,body,cls='')=>'<div class="reading '+cls+'"><strong>'+heading+'</strong><p>'+body+'</p></div>';
const root='https://wolfcreekskiguide.com/';
const go=(url,label,cls='')=>'<a class="'+cls+'" href="'+root+url+'">'+label+'</a>';
const table=(cols,rows)=>'<table><thead><tr>'+cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>i?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
const areaNames=['Nova & Lynx','Raven','Bonanza & Treasure','Alberta'];
const lines=[
 [['Nova',598,792,609,711],['Tumbler',418,844,490,752],['Lynx',533,808,508,787],['Magic Carpet',593,785,589,777]],
 [['Raven',606,830,816,567]],
 [['Treasure Stoke',564,794,622,316],['Bonanza',621,806,787,411],['D. Boyce',580,706,638,318]],
 [['Alberta',208,908,276,349],['Charity Jane Express',50,953,226,691],['Elma',222,908,446,683]]
];
const colors={'Open':'#046b3b','Closed':'#b0132c','On hold':'#b85b00'};
const labels={closure:'Road closed',chains:'Passenger chains',traction:'Passenger traction',commercial:'Commercial chains',incident:'CDOT incident',delay:'Delay',conditions:'Road surface',planned:'Scheduled work or restriction',oversize:'Oversize loads'};
const directions={eastbound:'Eastbound',westbound:'Westbound',both:'Both directions'};
const sides=[['west','Pagosa Springs'],['east','South Fork']];
// A closure CDOT has scheduled. It carries a start time until the road shuts.
const ahead=n=>number(n.starts);
const startsAt=(t,now)=>{
 const c=clock.format(t*1000).replace(':00',''),h=Number(mt('en-GB',{hour:'2-digit',hourCycle:'h23'}).format(t*1000));
 if(c==='12 AM'&&day(t)===day(now+86400))return 'tonight at midnight';
 return (day(t)===day(now)?h>=17?'tonight':'today':day(t)===day(now+86400)?'tomorrow':mt('en-US',{weekday:'long'}).format(t*1000))+' at '+c;
};
const plansTo=(n,now)=>(n.direction==='both'?'US 160':directions[n.direction]+' US 160')+(n.starts>now?' closes '+startsAt(n.starts,now):' was due to close at '+clock.format(n.starts*1000).replace(':00',''));
const serious=n=>['closure','chains','commercial','traction','delay','incident'].includes(n.kind);
const mile=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:1});
const place=n=>directions[n.direction]+', mile '+mile(n.start)+(mile(n.start)===mile(n.end)?'':' to '+mile(n.end));
const number=n=>Number.isInteger(n)&&n>=0;
// Each feed can be missing independently. Never carry road restrictions forward from a different snapshot.
function validate(raw){
 if(!number(raw?.created))return {};
 const clean={created:raw.created},str=v=>typeof v==='string';
 const list=(v,test)=>Array.isArray(v)&&v.every(item=>item!=null&&test(item));
 if(raw.snow&&number(raw.snow.time)&&['mid','summit','fresh','lifts','percent'].every(k=>number(raw.snow[k]))&&raw.snow.lifts<=20&&raw.snow.percent<=100){
  const states=Object.fromEntries(Object.entries(raw.snow.states||{}).filter(([,v])=>str(v)&&Object.hasOwn(colors,v)));
  clean.snow={...raw.snow,states};
 }
 if(list(raw.groom?.runs,r=>Array.isArray(r)&&r.length===3&&r.every(str)))clean.groom=raw.groom;
 if(list(raw.alerts,a=>number(a.end)&&str(a.text)))clean.alerts=raw.alerts;
 const r=raw.road;
 if(number(r?.checked)&&number(r.expires)&&list(r.notices,n=>number(n.updated)&&n.updated<=r.checked&&str(n.kind)&&Object.hasOwn(labels,n.kind)&&str(n.direction)&&Object.hasOwn(directions,n.direction)&&Number.isFinite(n.start)&&Number.isFinite(n.end)&&str(n.text)&&(n.starts===undefined||ahead(n))&&n.sides?.length&&list(n.sides,x=>['east','west'].includes(x))))clean.road=r;
 for(const k of ['base','upper']){
  if(list(raw[k]?.hours,h=>number(h.start)&&number(h.end)&&Number.isFinite(h.temp)&&str(h.wind)&&str(h.sky)))clean[k]=raw[k];
  const g=raw[k+'Grid'];
  if(list(g?.windows,w=>number(w.end)&&Array.isArray(w.snow)&&w.snow.length===3&&w.snow.every(x=>x===null||Number.isFinite(x)))&&list(g.gusts,v=>Array.isArray(v)&&v.length===3&&v.every(number)))clean[k+'Grid']=g;
 }
 return clean;
}
// Never extend a deadline when the browser retries or restores a page.
function midnight(now){
 // A DST transition never occurs at local midnight in Denver.
 const nextDate=new Date(Date.parse(day(now)+'T00:00:00Z')+86400000).toISOString().slice(0,10);
 const offset=mountain.formatToParts(now*1000).find(p=>p.type==='timeZoneName').value.replace('GMT','');
 return Date.parse(nextDate+'T00:00:00'+offset)/1000;
}
function current(report,now=Math.floor(Date.now()/1000)){
 const valid=(t,max)=>number(t)&&t<=now&&now-t<max;
 if(!valid(report?.created,1200))return {};
 const d={...report};
 if(!valid(d.snow?.time,86400)||day(d.snow.time)!==day(now))delete d.snow;
 else if(!valid(d.snow.time,7200))d.snow={...d.snow,states:{}};
 if(d.groom?.day!==day(now))delete d.groom;
 const r=d.road;
 if(!valid(r?.checked,1200)||r.expires<=now||r.expires>r.checked+1200)delete d.road;
 for(const key of ['base','upper','baseGrid','upperGrid'])if(!valid(d[key]?.time,43200))delete d[key];
 if(d.alerts)d.alerts=d.alerts.filter(a=>a.end>now);
 return d;
}
const anchors=['nova-lynx','raven','bonanza-treasure','alberta'].map(name=>'groom-'+name);
// Resolve only complete names. A pick can list several distinct runs.
const trailKey=name=>name.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function trailId(name){
 const key=trailKey(name);
 const aliases=globalThis.wolfTrailAliases||{};
 return Object.hasOwn(aliases,key)?aliases[key]:key;
}
const trailFor=id=>Object.hasOwn(globalThis.wolfTrails||{},id)?globalThis.wolfTrails[id]:null;
const directoryRun=id=>Object.hasOwn(globalThis.wolfRunDirectory||{},id)?globalThis.wolfRunDirectory[id]:null;
function patrolPick(pick){
 if(typeof pick!=='string'||!pick.trim())return '';
 const parts=pick.trim().split(/(\s+and\s+|\s*[,/&;]\s*)/i);
 let missing=false;
 const names=parts.map((name,i)=>{
  if(i%2||!name.trim())return text(name);
  const id=trailId(name);
  if(!trailFor(id)&&!directoryRun(id)){missing=true;return text(name)}
  const pin='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  return go('trail-map?run='+id+'#terrain',pin+text(name)+'<span class="map-hint"> on the terrain map</span>','pick-link');
 }).join('');
 const fallback=missing?' · <a href="https://wolfcreekski.com/area-maps/">Official trail maps</a>':'';
 return pack('Patrol’s pick',names+fallback,'patrol');
}
function runArea(id,runs){
 const match=runs?.find(row=>trailId(row[2])===id);
 const area=match?areaNames.indexOf(match[0]):-1;
 return area>=0?area:directoryRun(id)?.[1]??trailFor(id)?.[2]??-1;
}
// This view is tied to the selected run, never to the newest recommendation.
function trailFocus(id,runs){
 const trail=trailFor(id);
 const directory=directoryRun(id);
 if(!trail&&!directory)return '';
 const name=directory?.[0]||trail[0];
 const full=go('trail-map#terrain','Full map','full-map');
 if(!trail){
  return '<div class="area-only"><div><strong>'+text(name)+'</strong><span>'+text(areaNames[runArea(id,runs)])+
    ' · Area only</span></div>'+full+'</div>';
 }
 const path=trail[1];
 const points=[...path.matchAll(/(\d+),(\d+)/g)];
 const bounds=i=>{
  const coords=points.map(p=>Number(p[i]));
  return [Math.min(...coords),Math.max(...coords)];
 };
 const [left,right]=bounds(1),[top,bottom]=bounds(2);
 const width=Math.min(1000,Math.ceil(Math.max(300,(right-left)*1.5,(bottom-top)*3)));
 const x=Math.max(0,Math.min(1000-width,(left+right-width)/2));
 const y=Math.max(0,Math.min(500-width/2,(top+bottom-width/2)/2));
 const area=runArea(id,runs);
 // Put the locator on the side clear of the highlighted trail.
 const side=points.some(p=>p[1]-x>width*.73&&p[2]-y>width*.35)?' left':'';

 const line='<path d="'+path+'" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
 return '<figure class="run-detail"><figcaption><div><strong>'+text(name)+'</strong>'+
   (area>=0?'<span>'+text(areaNames[area])+' area</span>':'<span>Lift area unknown · Browse grooming separately below</span>')+'</div>'+full+'</figcaption>'+
   '<div class="run-view"><svg role="img" aria-label="Approximate location of '+text(name)+' highlighted on the mountain" viewBox="'+[x,y,width,width/2].join(' ')+'">'+
   '<image href="media/winter-2400.webp" width="1000" height="500"/>'+
   line+' stroke="#122354" stroke-width="10"/>'+line+' stroke="white" stroke-width="7"/>'+line+' stroke="#eb460d" stroke-width="4"/></svg>'+
   '<svg class="locator'+side+'" aria-hidden="true" viewBox="0 0 1000 500"><image href="media/winter-640.webp" width="1000" height="500"/>'+
   '<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+width/2+'" fill="#ff641855" stroke="#fff" stroke-width="16"/></svg></div>'+
   '<p class="stamp">Approximate trail location · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>. Check posted signs for access.</p></figure>';
}

function allGroomers(runs,checked){
 if(!runs)return stamp('Today’s grooming report is unavailable.');
 const menu=areaNames.map((name,i)=>'<a href="#'+anchors[i]+'">'+text(name)+'</a>').join('');
 const sections=areaNames.map((name,i)=>{
  const area=runs.filter(row=>row[0]===name);
  const groups=[...new Set(area.map(row=>row[1]))].map(grade=>{
   const trails=area.filter(row=>row[1]===grade).map(row=>'<span class="trail">'+text(row[2])+'</span>');
   return '<p><strong>'+text(grade)+'</strong> · '+trails.join(', ')+'</p>';
  });
  return '<section id="'+anchors[i]+'" tabindex="-1"><h3>'+text(name)+'</h3>'+(groups.join('')||'<p>No fully groomed runs listed.</p>')+'</section>';
 });
 return '<details class="all-groomers" data-side="grooming" open><summary>All groomed runs ('+runs.length+')</summary>'+
  stamp('Checked '+timestamp(checked,'checked')+' · Expires '+timestamp(Math.min(checked+1200,midnight(checked)),'expires')+'. Follow posted signs for access.')+
  '<nav aria-label="Grooming by lift area">'+menu+'</nav>'+sections.join('')+'</details>';
}
// The Worker and the browser share validation, timestamps and expiry rules.
function renderReport(report,update,{selected=1,grade='All',onStates,onSky,run=null}={}){
 const now=Math.floor(Date.now()/1000);
 const recent=(t,max)=>number(t)&&t<=now&&now-t<max;
 const d=current(report,now),snow=d.snow;
 const expires=d.created+1200;
 const observed=t=>timestamp(t,'observed',display.format(t*1000)+' MT');
 const deadlines=(until=expires)=>'<span class="report-times"> Feed checked '+timestamp(d.created,'checked')+'. Expires '+timestamp(Math.min(until,expires),'expires')+'.</span>';
 const fromSnow=snow?'Resort report, '+observed(snow.time)+deadlines(Math.min(snow.time+86400,midnight(now))):'Today’s report is unavailable · '+go('snow-report','Check snow sources');
 const values=[['24 hours',snow?.fresh,'″','snow-report'],['Midway',snow?.mid,'″','snow-report'],['Summit',snow?.summit,'″','snow-report'],['Lifts listed',snow?.lifts,'','lift-status'],['Terrain',snow?.percent,'%','lift-status']];
 const metrics='<div class="metrics">'+values.map(([label,n,unit,url])=>go(url,'<b>'+(number(n)?n+unit:'—')+'</b><span>'+label+'</span>')).join('')+'</div>'+stamp(fromSnow);
 update('metrics',metrics);
 const freshRuns=d.groom?.day===day(now)?d.groom.runs:null;
 update('focus',trailFocus(run,freshRuns));
 const focusArea=trailFor(run)||directoryRun(run)?runArea(run,freshRuns):-1;
 if(focusArea>=0)selected=focusArea;
 const patrol=snow?.percent?patrolPick(snow.pick):'';
 update('grooming',allGroomers(freshRuns,d.created));
 const notes=snow?.highlights;
 const group=k=>Array.isArray(notes?.[k])?notes[k].filter(x=>typeof x==='string'&&x.length<=340).slice(0,4).map(text).join(' '):'';
 const reportSource='<a href="https://wolfcreekski.com/wcs-snow-report/">Resort snow report</a>';
 const operations=[snow?.hours?'Scheduled lifts · '+text(snow.hours)+' MT':'',freshRuns?freshRuns.length+' fully groomed trails':''].filter(Boolean);
 const details=group('food')?'<details data-side="dining"><summary>Dining report</summary><p>'+group('food')+'</p></details>':'';
 const briefing=[
  operations.length?pack('Mountain operations',operations.join(' · ')):'',
  patrol,
  snow?.surface?pack('Snow surface',text(snow.surface)):'',
  ...[['events','Special events'],['nordic','Nordic trails'],['passes','Passholders']].map(([key,name])=>group(key)?pack(name,group(key)):''),
  details
 ].join('');
 update('bulletin',(briefing||'<p>Check the resort for lift hours, snow and activities.</p>')+
    stamp((snow?'Reported '+timestamp(snow.time,'observed')+'. '+deadlines(Math.min(snow.time+86400,midnight(now))): 'Daily resort notes unavailable. ')+reportSource));

 update('snow',metrics+(snow?.surface?pack('Surface',text(snow.surface)):'')+patrol);
 const states=snow&&recent(snow.time,7200)?snow.states||{}:{};
 const schedule=snow?.hours?'<br>Scheduled '+text(snow.hours)+' MT':'';
 const chairNames=i=>lines[i].map(([name])=>name+(states[name]?' · <b>'+text(states[name])+'</b>':'')).join(', ');
 const legend=stamp(Object.keys(states).length?'Lift updates from '+timestamp(snow.time,'observed')+'.'+deadlines(Math.min(snow.time+7200,midnight(now))):'No individual lift updates in the last two hours.');
 update('lifts',(snow?pack(snow.lifts+' lifts listed, '+snow.percent+'% terrain',fromSnow+schedule):stamp(fromSnow))+legend+areaNames.map((a,i)=>pack(text(a),chairNames(i))).join(''));
 onStates?.(states,focusArea);
 if(grade){
   const runs=freshRuns;
   const filtered=runs?.filter(r=>r[0]===areaNames[selected]&&(grade==='All'||r[1]===grade));
   let list='';
   if(filtered?.length){
     for(const g of ['Green','Blue','Black']){
      const names=filtered.filter(r=>r[1]===g).map(r=>text(r[2]));
      if(names.length)list+=pack(g,names.join(', '));
     }
   }else if(runs)list=stamp('No fully groomed matches in this area. Try another difficulty or lift area.');
   update('runs','<h3>'+text(areaNames[selected])+' groomers today</h3>'+(Object.keys(states).length?stamp(chairNames(selected)):'')+list+(runs?stamp('Checked '+timestamp(d.created,'checked')+'. Follow posted signs for access.'):''));
 }
 const r=d.road;
 const road=r;
 const source=road?'Checked with <a href="https://www.cotrip.org/">COtrip</a>, '+timestamp(road.checked,'checked',display.format(road.checked*1000)+' MT')+' · Expires '+timestamp(Math.min(expires,road.expires),'expires'):'Road updates unavailable. <a href="https://www.cotrip.org/">Check the COtrip map</a>';
 const rows=side=>road?.notices.filter(n=>n.sides.includes(side))||[];
 const glance=side=>{
   const all=rows(side),hazard=all.find(serious),surface=all.find(n=>n.kind==='conditions'),other=all.filter(n=>n!==surface&&!serious(n));
   const more=n=>n?', '+n+' other notice'+(n>1?'s':''):'';
   const soon=all.filter(ahead).sort((a,b)=>a.starts-b.starts)[0];
   if(soon&&hazard?.kind!=='closure')return '<b>'+text(plansTo(soon,now).replace('US 160 ','').replace(/^./,c=>c.toUpperCase()))+'</b>'+text(place(soon))+more(all.length-1);
   if(hazard)return '<b>'+text(labels[hazard.kind])+'</b>'+text(place(hazard))+'<br>Reported '+timestamp(hazard.updated,'updated')+more(all.length-1);
   if(!road)return '<b>Check COtrip</b>No current report here';
   return surface?'<b>'+text(surface.text)+' pavement</b>Reported '+timestamp(surface.updated,'updated')+more(other.length):'<b>No surface report</b>'+(other.length?other.length+' notice'+(other.length>1?'s':''):'');
 };
 update('pass','<div class="pass-line">'+sides.map(([side,name])=>go(road?'road-conditions#'+side:'road-conditions','<strong>US 160 from '+name+'</strong>'+glance(side),rows(side).some(n=>serious(n)||ahead(n))?'urgent':'')).join('')+'</div>'+stamp(source));
 const notice=n=>pack(text(n.kind==='conditions'?'Pavement: '+n.text:ahead(n)?plansTo(n,now):labels[n.kind]||'Notice'),(n.kind==='conditions'?'':text(n.text))+'</p>'+stamp(text(place(n))+'<br>Updated '+timestamp(n.updated,'updated'))+'<p>',serious(n)||ahead(n)?'urgent':'');
 update('roads',stamp(source)+sides.map(([side,name])=>{
   const all=rows(side),planned=all.filter(n=>n.kind==='planned'&&!ahead(n));
   return '<h2 id="'+side+'">'+'From '+name+'</h2>'+(all.length?[...all.filter(ahead),...all.filter(n=>n.kind!=='planned')].map(notice).join(''):stamp('No current notices to show. Check COtrip for access.'))+(planned.length?'<details data-side="'+side+'"><summary>Scheduled work and restrictions ('+planned.length+')</summary>'+planned.map(notice).join('')+'</details>':'');
 }).join(''));
 const alerts=d.alerts?.filter(a=>a.end>now);
 update('alerts',alerts?alerts.map(a=>{
   // Keep the official name. Use our own clock text for the end time.
   const name=a.text.match(/^(.{4,70}?) issued /)?.[1];
   const ends=a.text.match(/ until (\w+ \d+ at [\d:]+ ?[AP]M)/)?.[1];
   return '<a class="notice" href="https://forecast.weather.gov/MapClick.php?lat=37.47&amp;lon=-106.79">'+(name?'<strong>'+text(name)+'</strong>'+(ends?'Until '+timestamp(a.end,'expires',text(ends.replace(' at ',', ').replace(':00','').replace(/([AP]M)/,' $1'))+' MT'):'National Weather Service'):text(a.text))+'</a>'}).join(''):stamp('Weather advisories unavailable · <a href="https://forecast.weather.gov/MapClick.php?lat=37.47&amp;lon=-106.79">Check NWS</a>'));
 const forecasts=[['base','Near base'],['upper','Upper mountain']];
 const valid=x=>recent(x?.time,43200)?x:null;
 const hours=k=>valid(d[k])?.hours.filter(h=>h.end>now&&h.start<now+86400)||[];
 const period=hours('base').find(h=>h.start<=now);
 onSky?.(period?.sky);
 update('sky',go('weather',period?text(period.temp)+'°F · '+text(phrase(period.sky)):'Mountain forecast')+stamp(period?'Forecast near the base, '+timestamp(d.base.time,'updated')+deadlines(d.base.time+43200):'Forecast unavailable'));
 update('outlook','<div class="weather-pair">'+forecasts.map(([key,title])=>{
  const hs=hours(key).filter((_,i)=>i%3===0).slice(0,6);
  const grid=valid(d[key+'Grid']);
  return '<div><h3>'+title+'</h3>'+(hs.length?'<table class="forecast"><thead><tr><th scope="col">Time (MT)</th><th scope="col">Forecast (°F)</th><th scope="col" class="wind">Wind</th></tr></thead><tbody>'+hs.map((h,i)=>{
    const gust=grid?.gusts.find(([a,b])=>a<=h.start&&b>h.start);
    const startsDay=i===0||day(h.start)!==day(hs[i-1].start);
    const [,from,speed]=h.wind.match(/^([NESW]+) (.+)$/)||[,'',h.wind];
    return (startsDay?(i?'</tbody><tbody>':'')+'<tr class="day"><th colspan="3" scope="rowgroup">'+dateTag(h.start,forecastDay)+'</th></tr>':'')+
     '<tr><th scope="row" class="hour">'+timestamp(h.start,'forecast',hour.format(h.start*1000))+'</th><td><div class="cell"><b>'+text(h.temp)+'°</b><span>'+text(phrase(h.sky))+'</span></div></td><td class="wind">'+text(speed)+(from?' '+text(from):'')+(gust?'<br><small>gusts '+text(gust[2])+'</small>':'')+'</td></tr>';
   }).join('')+'</tbody></table>'+stamp('Weather Service forecast, '+forecastIssued(d[key].time)+deadlines(d[key].time+43200)):'Hourly forecast unavailable.')+'</div>';
 }).join('')+'</div>');
 const inches=x=>x==null?'—':x===0?'0″':x<.1?'&lt;0.1″':Number(x).toFixed(1)+'″';
 // Each forecast day ends at 4 PM. Its night starts at 6 PM the evening before.
 const upper=valid(d.upperGrid),name=t=>mt('en-US',{weekday:'long'}).format(t*1000);
 const sum=(a,b)=>a==null||b==null?null:a+b;
 const spans=(upper?.windows||[]).flatMap(w=>[
  {start:w.end-79200,end:w.end-36000,snow:w.snow[0],label:day(w.end-79200)===day(now)?'Tonight':day(w.end)===day(now)?'Overnight':name(w.end-79200)+' night',hours:'6 PM to 6 AM'},
  {start:w.end-36000,end:w.end,snow:sum(w.snow[1],w.snow[2]),label:day(w.end)===day(now)?'Today':day(w.end-79200)===day(now)?'Tomorrow':name(w.end),hours:'6 AM to 4 PM'}
 ]).filter(p=>p.end>now&&p.snow!=null).slice(0,3);
 const coming=spans.some(p=>p.snow>=.1);
 // Out of the ordinary only. Keep the thresholds matched to HeadsUp in the iPhone app.
 const heads=[],add=(level,url,title,detail)=>heads.push({level,url,title,detail});
 const mtHour=Number(mt('en-GB',{hour:'2-digit',hourCycle:'h23'}).format(now*1000));
 const skiDay=mtHour<16?'today':'tomorrow';
 if(road)for(const [kind,title] of [['closure','US 160 is closed'],['chains','Passenger chain law on US 160'],['traction','Traction law on US 160'],['incident','Incident on US 160'],['delay','Delays on US 160']]){
  const found=road.notices.filter(n=>n.kind===kind);
  if(!found.length)continue;
  const at=new Set(found.flatMap(n=>n.sides));
  add(kind==='closure'?1:0,'road-conditions'+(at.size===1?'#'+[...at][0]:''),title,(at.size>1?'Both sides':(at.has('west')?'Pagosa Springs':'South Fork')+' side')+', reported '+time(Math.max(...found.map(n=>n.updated))));
 }
 if(road){
  // Both directions of one closure usually arrive as separate notices.
  const nights=new Map();
  for(const n of road.notices.filter(ahead))nights.set(n.starts,[...nights.get(n.starts)||[],n]);
  for(const [starts,found] of [...nights].sort((a,b)=>a[0]-b[0])){
   const ways=new Set(found.map(n=>n.direction)),at=new Set(found.flatMap(n=>n.sides));
   if(starts<=now&&road.notices.some(n=>n.kind==='closure'))continue;
   add(starts<=now?1:0,'road-conditions'+(at.size===1?'#'+[...at][0]:''),plansTo({starts,direction:ways.size===1?[...ways][0]:'both'},now),(at.size>1?'Both sides':(at.has('west')?'Pagosa Springs':'South Fork')+' side')+', scheduled by CDOT');
  }
 }
 for(const a of alerts||[]){
  const name=a.text.match(/^(.{4,70}?) issued /)?.[1]||a.text;
  // The feed's end is when the bulletin is reissued. The headline says when the weather ends.
  const w=a.text.match(/ until (\w+) (\d+) at (\d+:\d\d) ?([AP]M)/);
  let until=(day(a.end)===day(now)?'':long.format(a.end*1000)+', ')+clock.format(a.end*1000).replace(':00','');
  if(w){
   const year=Number(day(now).slice(0,4)),month=new Date(w[1]+' 1, 2000').getMonth();
   const date=new Date(Date.UTC(year+(month===0&&day(now).slice(5,7)==='12'?1:0),month,Number(w[2]),19));
   if(!isNaN(date))until=(iso.format(date)===day(now)?'':long.format(date)+', ')+w[3].replace(':00','')+' '+w[4];
  }
  add(/Warning$/.test(name)?1:0,'weather',name,'Until '+until+' MT');
 }
 const next=(upper?.windows||[]).find(w=>w.end>now),opens=next&&Math.max(now,next.end-28800);
 if(next){
  // Count only what is still to come. Each part ends 10 hours, 7 hours or 0 hours before 4 PM.
  const fall=[[79200,36000],[36000,25200],[25200,0]].reduce((total,[from,to],i)=>{
   const start=next.end-from,end=next.end-to,left=Math.max(0,end-Math.max(now,start))/(end-start);
   return left?sum(total,next.snow[i]==null?null:next.snow[i]*Math.min(1,left)):total;
  },0);
  if(fall>=6)add(0,'weather','About '+Math.round(fall)+'″ of snow coming','Upper mountain, by '+(skiDay==='today'?'this':'tomorrow')+' afternoon');
  const gust=Math.max(0,...upper.gusts.filter(([a,b])=>a<next.end&&b>opens).map(g=>g[2]));
  if(gust>=45)add(0,'weather','Gusts to '+gust+' mph '+skiDay,'Lifts can go on hold in high wind');
  const chill=Math.min(99,...(valid(d.upper)?.hours||[]).filter(h=>h.start<next.end&&h.end>opens).map(h=>{
   const v=Math.max(0,...(h.wind.match(/\d+/g)||[]).map(Number))**.16;
   return h.temp<=50&&v>1.19?Math.round(35.74+.6215*h.temp-35.75*v+.4275*h.temp*v):h.temp;
  }));
  if(chill<=-10)add(0,'weather','Feels like '+chill+'°F '+skiDay,'Cover skin and plan breaks inside');
 }
 if(snow&&skiDay==='today'){
  if(!snow.lifts||!snow.percent)add(1,'snow-report','No open lifts reported today','Resort report, '+time(snow.time));
  else{
   const held=[...Object.entries(snow.areas||{}),...Object.entries(states)].filter(([,v])=>v==='On hold').map(([k])=>k).sort();
   if(held.length)add(0,'lift-status',held.slice(0,2).join(' and ')+' on hold'+(held.length>2?' +'+(held.length-2):''),'Resort report, '+time(snow.time));
  }
 }
 heads.sort((a,b)=>b.level-a.level);
 update('heads',(heads.length?'<h2>What you should know</h2><div class="heads">'+heads.map(h=>go(h.url,'<strong>'+text(h.title)+'</strong><span>'+text(h.detail)+'</span>',h.level?'stop':'care')).join('')+'</div>':'')+(alerts?'':stamp('Weather alerts are unavailable. <a href="https://forecast.weather.gov/MapClick.php?lat=37.47&amp;lon=-106.79">Check the Weather Service</a>')));
 update('storm',spans.length?'<div class="row-head"><h2>'+(coming?'Snow on the way':'No new snow forecast')+'</h2>'+go('weather','Full forecast')+'</div>'+
   (coming?'<dl class="spans">'+spans.map(p=>'<div><dt>'+p.label+'</dt><dd>'+inches(p.snow)+'</dd><dd class="stamp">'+p.hours+'</dd></div>').join('')+'</dl>':'<p>Through '+name(spans.at(-1).end)+', '+spans.at(-1).hours.split(' to ')[1]+' MT.</p>')+
   stamp('Weather Service estimate for the upper mountain, '+timestamp(upper.time,'updated')+deadlines(upper.time+43200))
   :stamp('Snow forecast unavailable · '+go('weather','Check the weather page')));
 update('powder',forecasts.map(([key,title])=>{
   const grid=valid(d[key+'Grid']),days=grid?.windows.filter(w=>w.end>now).slice(0,3);
   return '<h3>'+title+'</h3>'+(days?.length?table(['Ski day','Night','Early','Daytime'],days.map(w=>[dateTag(w.end,skiDayLabel),...w.snow.map(inches)]))+stamp('Weather Service estimate, '+forecastIssued(grid.time)+deadlines(grid.time+43200)):stamp('Snow forecast unavailable.'));
 }).join(''));
}
if(typeof document==='undefined'){
 globalThis.wolfReport={renderReport,validate,current,day};
 return;
}
const $=id=>document.getElementById(id);
// Preserve the public links from before the app tour had its own page.
if(document.querySelector('.summit')){
 function openTour(){
  if(['#app','#day','#watch','#film','#walkthrough','#transcript','#pass-conditions','#download'].includes(location.hash))
   location.replace('app'+location.search+location.hash);
 }
 openTour();
 window.addEventListener('hashchange',openTour);
}
const menu=document.querySelector('.quick details');
document.addEventListener('click',e=>{if(menu&&!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(menu?.open&&e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}});
// The app is only for iPhone. Offer Android visitors this website instead.
if(/Android/i.test(navigator.userAgent)){
 document.documentElement.classList.add('android');
 const card=$('save'),button=$('save-button'),link=document.querySelector('.quick .app-link');
 const installed=matchMedia('(display-mode: minimal-ui),(display-mode: standalone)').matches;
 if(link){if(installed)link.hidden=true;else{link.href=root+'#save';link.lastChild.textContent='Save guide'}}
 if(card&&!installed){card.hidden=false;if(location.hash==='#save')card.scrollIntoView()}
 let prompt;
 window.addEventListener('beforeinstallprompt',e=>{
  if(!button)return;
  e.preventDefault();prompt=e;button.hidden=false;
  $('save-how').textContent='Snow, roads and cameras in one tap. No app store needed.';
 });
 if(button)button.onclick=async()=>{button.hidden=true;await prompt?.prompt();prompt=null;$('save-how').textContent='You can also open your browser menu and choose Add to Home screen.'};
 window.addEventListener('appinstalled',()=>{if(card)card.hidden=true;if(link)link.hidden=true});
}
const areas=document.querySelectorAll('[data-area]');
let report,selected=1;
let run=$('terrain')?new URLSearchParams(location.search).get('run'):null;
function update(key,html){
 const el=document.querySelector('[data-now="'+key+'"]');
 if(!el||el.currentReport===html)return;
 const opened=[...el.querySelectorAll('details[open]')].map(item=>item.dataset.side);
 el.currentReport=html;
 el.innerHTML=html;
 for(const detail of el.querySelectorAll('details'))detail.open=opened.includes(detail.dataset.side);
}
function draw(states,focusArea){
 if(focusArea>=0)selected=$('zone').selectedIndex=focusArea;
 if(!$('lines'))return;
 const paths=lines.map((group,i)=>group.map(([name,x,y,u,v])=>{
   const path='x1="'+x+'" y1="'+y/2+'" x2="'+u+'" y2="'+v/2+'"';
   return '<g opacity="'+(i===selected?1:.6)+'"><line '+path+' stroke="white" stroke-width="8"/><line '+path+' stroke="'+(colors[states[name]]||'#455268')+'" stroke-width="4"/></g>';
 }).join('')).join('');
 $('lines').innerHTML='<svg aria-hidden="true" viewBox="0 0 1000 500">'+paths+'</svg>';
 areas.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.area===selected)));
}
function render(){
 renderReport(report,update,{run,selected,grade:$('grade')?.value||null,onStates:draw,onSky:sky=>window.WolfSky?.set(sky)});
}
// Keep typed text local. Only selected catalog IDs go into shareable links.
function setupFinder(restoreFilters){
 const finder=$('run-finder'),input=$('run-search'),results=$('run-results'),count=$('run-count');
 if(!finder||!globalThis.wolfTrails||!globalThis.wolfRunDirectory)return;
 const fold=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
 const catalog=[...new Set([...Object.keys(globalThis.wolfTrails),...Object.keys(globalThis.wolfRunDirectory)])].sort().map(id=>{
  const trail=trailFor(id),name=directoryRun(id)?.[0]||trail[0];
  const area=areaNames[runArea(id)];
  const detail=[area,!trail?'Area only':null].filter(Boolean).join(' · ');
  return {id,name,detail,keys:[name,trail?.[0]].filter(Boolean).map(fold)};
 });
 let direct=false;
 function close(){
  results.hidden=true;
  count.textContent='';
 }
 function search(){
  const q=fold(input.value);
  const groups=[[],[],[]];
  for(const row of catalog){
   if(!q&&input.value.trim())break;
   if(row.keys.includes(q))groups[0].push(row);
   else if(row.keys.some(k=>k.startsWith(q)))groups[1].push(row);
   else if(row.keys.some(k=>k.includes(q)))groups[2].push(row);
  }
  const matches=groups.flat();
  direct=!!q&&(groups[0].length===1||matches.length===1);
  results.replaceChildren();
  for(const row of matches){
   const link=document.createElement('a'),detail=document.createElement('small');
   link.href='?run='+row.id+'#terrain';
   link.textContent=row.name;
   detail.textContent=row.detail;
   if(row.detail)link.append(detail);
   results.append(link);
  }
  if(!matches.length)results.textContent='No matching runs. Try part of the name.';
  count.textContent=matches.length?matches.length+' matching '+(matches.length===1?'run':'runs'):results.textContent;
  results.hidden=false;
  results.scrollTop=0;
 }
 input.oninput=input.onfocus=search;
 input.onclick=()=>{if(results.hidden)search()};
 finder.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){
   e.preventDefault();
   input.focus();
   close();
  }else if(e.key==='Enter'&&e.target===input){
   e.preventDefault();
   if(results.hidden)search();
   if(direct)results.firstElementChild.click();
   else results.firstElementChild?.focus();
  }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   if(results.hidden)search();
   if(e.target===input)results.firstElementChild?.focus();
   else if(e.key==='ArrowDown')e.target.nextElementSibling?.focus();
   else (e.target.previousElementSibling||input).focus();
  }
 };
 document.addEventListener('pointerdown',e=>{if(!finder.contains(e.target))close()});
 document.addEventListener('focusin',e=>{if(!finder.contains(e.target))close()});
 function show(){
  restoreFilters();
  run=new URLSearchParams(location.search).get('run');
  input.value='';
  close();
  render();
 }
 $('terrain').addEventListener('click',e=>{
  const link=e.target.closest('#run-results a,[data-now="focus"] a.full-map');
  if(!link||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const url=new URL(link.href);
  const state={...history.state,grooming:{area:selected,grade:$('grade').value}};
  history.replaceState(state,'');
  history.pushState(state,'',location.pathname+url.search+'#terrain');
  show();
  const target=document.querySelector('[data-now="focus"] strong')||finder.querySelector('label');
  target.tabIndex=-1;
  target.focus({preventScroll:true});
  $('terrain').scrollIntoView();
 });
 window.addEventListener('popstate',show);
 finder.hidden=false;
}
if(document.querySelector('[data-now]')){
 if($('zone')){
   const zone=$('zone'),grade=$('grade');
   function restoreFilters(){
    const saved=history.state?.grooming;
    if(saved&&areaNames[saved.area]&&[...grade.options].some(o=>o.value===saved.grade)){
     zone.selectedIndex=saved.area;
     grade.value=saved.grade;
    }
    selected=zone.selectedIndex;
   }
   function choose(){
    selected=zone.selectedIndex;
    history.replaceState({...history.state,grooming:{area:selected,grade:grade.value}},'');
    render();
   }
   zone.selectedIndex=selected;
   restoreFilters();
   setupFinder(restoreFilters);
   zone.onchange=()=>{
    if(run){
     const url=new URL(location.href);
     url.searchParams.delete('run');
     history.replaceState(history.state,'',url);
     run=null;
    }
    choose();
   };
   grade.onchange=choose;
   for(const b of areas)b.onclick=()=>{zone.selectedIndex=+b.dataset.area;zone.onchange()};
   window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{restoreFilters();render()}));
 }
 document.querySelectorAll('[data-now]:not([data-rendered])').forEach(el=>el.innerHTML=stamp('Checking for a current update…'));
 const initial=$('initial-report');
 if(initial){
  try{report=current(validate(JSON.parse(initial.textContent)))}catch{report={}}
  initial.remove();
  const details=document.querySelector('.all-groomers');
  if(details)details.open=false;
 }
 const endpoint='https://conditions.wolfcreekskiguide.com/latest.json';
 const status=document.createElement('p');
 status.className='refresh-note';
 status.hidden=true;
 status.setAttribute('role','status');
 document.querySelector('[data-now]').after(status);
 let pending=false,nextCheck=0,failures=0,timer;
 function sync(){
  report=current(report);
  render();
  const until=report.road&&Math.min(report.created+1200,report.road.expires);
  for(const el of document.querySelectorAll('[data-now=pass],[data-now=roads]')){
   if(until)el.dataset.roadUntil=until;
   else delete el.dataset.roadUntil;
  }
  clearTimeout(timer);
  if(!report.created)return;
  const deadlines=[report.created+1200,until,midnight(Date.now()/1000),report.snow?.time+7200,report.snow?.time+86400,
   ...['base','upper','baseGrid','upperGrid'].map(k=>report[k]?.time+43200),...(report.alerts||[]).map(a=>a.end)];
  const now=Date.now();
  const expiry=Math.min(...deadlines.filter(t=>t*1000>now));
  if(Number.isFinite(expiry))timer=setTimeout(sync,Math.max(0,expiry*1000-Date.now()));
 }
 function reveal(){
  const id=location.hash.slice(1);
  if(anchors.includes(id)&&$(id)){
   $(id).closest('details').open=true;
   $(id).scrollIntoView();
  }else if(['west','east'].includes(id))$(id)?.scrollIntoView();
 }
 // Resolve a missing fragment after data arrives only if the reader hasn't moved.
 const target=location.hash.slice(1);
 let waiting=[...anchors,'west','east'].includes(target)&&!$(target);
 function cancelJump(){waiting=false}
 if(waiting)for(const event of ['scroll','touchstart','wheel','pointerdown','keydown']){
  window.addEventListener(event,cancelJump,{once:true,passive:true});
 }
 window.addEventListener('hashchange',()=>{cancelJump();reveal()});
 async function refresh(){
  if(pending||document.hidden)return;
  pending=true;
  try{
   const res=await fetch(endpoint,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(8000)});
   if(!res.ok)throw Error();
   const fresh=current(validate(await res.json()));
   if(!fresh.created||fresh.created<report?.created||Object.keys(fresh).length<2)throw Error();
   report=fresh;
   failures=0;
   status.hidden=true;
   nextCheck=Date.now()+300000;
  }catch{
   const wait=Math.min(120,10*2**failures++);
   status.textContent='Update delayed. Retrying automatically.';
   status.hidden=false;
   nextCheck=Date.now()+wait*1000;
  }finally{
   pending=false;
   sync();
   if(waiting&&$(target)){cancelJump();reveal()}
  }
 }
 const tick=()=>{
  if(document.hidden)return;
  if(report)sync();
  if(Date.now()>=nextCheck)refresh();
 };
 document.addEventListener('visibilitychange',tick);
 window.addEventListener('pageshow',tick);
 window.addEventListener('online',refresh);
 setInterval(()=>{if(Date.now()>=nextCheck)refresh()},5000);
 setInterval(()=>{if(!document.hidden&&report)sync()},30000);
 if(report){sync();if(!waiting)reveal()}
 refresh();

}
// Keep the full calendar in the HTML for people without JavaScript and search crawlers.
function fare(n) {
 if(!Number.isInteger(n)||n<20261218||n>20270404)return null;
 if(n===20270120)return {name:'Team Up Day',prices:[84]};
 const local=[20270113,20270210,20270228].includes(n)||n>=20270329;
 const peak=[[20261220,20261223],[20261226,20270102],[20270116,20270117],[20270212,20270214],[20270314,20270318]].some(([a,b])=>a<=n&&n<=b);
 return {name:local?'Local Appreciation':peak?'Peak':'Regular',prices:local?[73,36,55,6]:peak?[110,57,80,6]:[96,47,66,6]};
}
// The HTML has just upcoming dates. Restore the season for the date planner.
const upcoming=document.querySelector('.dates.next');
if(upcoming&&globalThis.wolfSeason)upcoming.innerHTML=globalThis.wolfSeason.map(item=>item.html).join('');
const visit=$('visit'),full=$('past'),dates=[...document.querySelectorAll('.dates li')];
let lastDay='',chosen=false;
function showVisit(){
 const v=visit.value, rate=fare(Number(v.replaceAll('-','')));
 const items=dates.filter(x=>x.dataset.start<=v&&x.dataset.end>=v);
 $('visit-info').innerHTML=rate?'<p><strong>$'+rate.prices[0]+' adult day ticket</strong> · '+rate.name+' rate</p>'+
   items.map(x=>{
    const title=x.querySelector('strong'),a=title.querySelector('a'),label=text(title.textContent);
    const event=a?'<a href="'+text(a.href)+'">'+label+'</a>':label;
    return '<p>'+event+' · '+text(x.querySelector('p').textContent)+'</p>';
   }).join('')+
   stamp('Full-day estimate for ages 13–64. Check resort prices and opening dates.'):'<p>Choose a date from Dec 18, 2026 through Apr 4, 2027.</p>';
 const link=document.querySelector('#visit-info + a');
 link.href=root+'tickets'+(rate?'?date='+v:'');
}
function showDates(force=false){
 const now=Date.now()/1000,today=day(now);
 if(lastDay===today&&!force)return;
 lastDay=today;
 if($('mountain-date'))$('mountain-date').textContent=mt('en-US',{weekday:'long',month:'long',day:'numeric'}).format(now*1000)+' · Colorado';
 if(full)full.closest('label').hidden=false;
 document.querySelector('.next')?.classList.add('filtered');
 let count=0;
 for(const x of dates){
   x.hidden=(!full?.checked&&x.dataset.end<today)||(!full&&count>=3);
   if(!x.hidden)count++;
 }
 const empty=document.querySelector('.past-end');
 if(empty)empty.hidden=count!==0;
 if(visit){
  if(!chosen)visit.value=today>=visit.min&&today<=visit.max?today:'';
  showVisit();
 }
}
if(dates.length){
 if(full){
   full.onchange=()=>{
    history.replaceState({...history.state,past:full.checked},'');
    showDates(true);
   };
   window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
    if(typeof history.state?.past==='boolean')full.checked=history.state.past;
    showDates(true);
   }));
   const target=$(location.hash.slice(1));
   if(target?.matches('.dates li')&&target.dataset.end<day(Date.now()/1000))full.checked=true;
 }
 if(visit){
   visit.oninput=()=>{
    chosen=true;
    history.replaceState({...history.state,visit:visit.value},'');
    showVisit();
   };
   window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
    if(typeof history.state?.visit==='string'){chosen=true;visit.value=history.state.visit}
    showDates(true);
   }));
 }
 showDates(true);
 setInterval(()=>showDates(),30000);
 document.addEventListener('visibilitychange',()=>showDates());
}
if($('cams')){
 // Real pictures first. Only the base area is lit after dark.
 const box=$('cams'),main=box.querySelector('.cam-main'),more=box.querySelector('.cam-more'),note=box.querySelector('.stamp');
 const lenses={summit:['wolfcreeksummit','Summit','Summit camera, looking toward Alberta Peak'],base:['wolfcreektreasure','Base','Base camera at the lodge, Nova and Bonanza'],line:['wolfcreektresurlift','Lift line','Treasure Stoke lift line camera']};
 let near=false,shots={},chosen='',taken=0,busy=false;
 const dark=()=>window.WolfSky?.sun(Date.now())<-4;
 function show(){
  const names=(dark()?['base']:['summit','base','line']).filter(k=>shots[k]);
  if(!names.length){
   main.hidden=true;more.replaceChildren();
   note.innerHTML='Cameras aren’t responding. '+go('webcams','Try live video');
   return;
  }
  const lead=names.includes(chosen)?chosen:names[0];
  main.hidden=false;
  main.querySelector('img').src=shots[lead];main.querySelector('img').alt=lenses[lead][2];
  main.querySelector('span').textContent=lenses[lead][1];
  more.replaceChildren(...names.filter(k=>k!==lead).map(k=>{
   const b=document.createElement('button'),img=new Image(),label=document.createElement('span');
   b.type='button';img.src=shots[k];img.alt='';label.textContent=lenses[k][1];
   b.setAttribute('aria-label','Show '+lenses[k][1]+' camera');
   b.append(img,label);b.onclick=()=>{chosen=k;show();main.focus({preventScroll:true})};
   return b;
  }));
  note.textContent='Picture loaded '+time(taken)+'.'+(dark()?' Summit and lift line return at sunrise.':'');
 }
 async function load(){
  if(busy||!near||document.hidden||Date.now()/1000-taken<55)return;
  busy=true;
  const wanted=dark()?['base']:Object.keys(lenses),fresh={},first=!Object.keys(shots).length;
  await Promise.all(wanted.map(async k=>{
   try{
    const r=await fetch('https://player.brownrice.com/snapshot/'+lenses[k][0]+'?t='+Math.floor(Date.now()/60000),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000)});
    const file=await r.blob();
    if(r.ok&&file.type.startsWith('image/')&&file.size>5000){
     fresh[k]=URL.createObjectURL(file);
     // The server behind Base and Lift line can need 12 seconds. Show each picture as it lands.
     if(first){shots={...fresh};taken=Math.floor(Date.now()/1000);show()}
    }
   }catch{}
  }));
  const old=first?[]:Object.values(shots);
  // Never leave an old picture up beside a new time.
  shots=fresh;taken=Math.floor(Date.now()/1000);busy=false;show();
  setTimeout(()=>old.forEach(URL.revokeObjectURL),4000);
 }
 box.hidden=false;
 new IntersectionObserver(e=>{near=e[0].isIntersecting;load()},{rootMargin:'300px'}).observe(box);
 setInterval(load,20000);
 document.addEventListener('visibilitychange',load);
}

if($('fare')){
 const date=$('date');
 const params=new URLSearchParams(location.search);
 const keys=['adults','children','seniors','tots'];
 const counts=[...$('fare').querySelectorAll('[type=number]')];
 const inputs=[date,...counts];
 const copy=$('copy-estimate'),feedback=$('copy-status'),manual=$('estimate-url');
 date.value=params.get('date')||day(Date.now()/1000);
 if(!date.checkValidity())date.value=day(Date.now()/1000);
 counts.forEach((el,i)=>{
  const value=params.get(keys[i]);
  if(value!==null&&/^(?:[0-9]|1[0-9]|20)$/.test(value))el.value=value;
 });
 function estimateURL(){
  const url=new URL(location.href);
  if(date.validity.valid)url.searchParams.set('date',date.value);
  else url.searchParams.delete('date');
  counts.forEach((el,i)=>{
   if(el.validity.valid&&el.value!==el.defaultValue)url.searchParams.set(keys[i],String(el.valueAsNumber));
   else url.searchParams.delete(keys[i]);
  });
  return url;
 }
 function calculate(){
   const url=estimateURL();
   history.replaceState({...history.state,party:inputs.map(el=>el.value)},'',url);
   if(copy){
    copy.disabled=!$('fare').checkValidity();
    feedback.textContent='';
    manual.hidden=true;
   }
   const n=Number(date.value.replaceAll('-',''));
   const out=$('total');
   if(!$('fare').checkValidity()||n<20261218||n>20270404){out.value='Enter a date in the season and whole numbers from 0 to 20.';return}
   if(n===20270120){out.value='Team Up Day · Check benefit pricing with the resort.';return}
   const {name,prices}=fare(n);
   const total=[...$('fare').querySelectorAll('[type=number]')].reduce((sum,el,i)=>sum+prices[i]*el.valueAsNumber,0);
   out.value=name+' · $'+total.toLocaleString('en-US')+' estimate';
 }
 $('fare').oninput=calculate;
 if(copy)copy.onclick=async()=>{
   if(!$('fare').checkValidity())return;
   const url=estimateURL();
   // Never include campaign parameters or unrelated fragments in a shared link.
   const share=new URL(root+'tickets');
   for(const key of ['date',...keys])if(url.searchParams.has(key))share.searchParams.set(key,url.searchParams.get(key));
   try{
    await navigator.clipboard.writeText(share.href);
    feedback.textContent='Link copied with your ski date and group.';
   }catch{
    manual.hidden=false;
    manual.value=share.href;
    manual.select();
    feedback.textContent='Select and copy the link below.';
   }
 };
 window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
  const values=history.state?.party;
  if(Array.isArray(values)&&values.length===inputs.length)inputs.forEach((el,i)=>el.value=values[i]);
  calculate();
 }));
 $('fare').onsubmit=e=>e.preventDefault();
 calculate();
}
if($('screen')){
 const channels=['wolfcreektreasure','wolfcreeksummit','wolfcreektresurlift'];
 const buttons=[...document.querySelectorAll('[data-cam]')];
 let index=0,player,streaming=false,serial=0;
 const status=msg=>$('camtime').textContent=msg;
 const stop=()=>{streaming=false;serial++;player?.destroy();player=null;const v=$('screen').querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load()}};
 function photo(note=''){
   stop();
   const id=serial,img=new Image();
   img.alt=buttons[index].textContent+' camera at Wolf Creek Ski Area';
   img.referrerPolicy='no-referrer';
   status(note+'Loading camera…');
   img.onload=()=>{if(id===serial){$('screen').replaceChildren(img);status(note+'Picture loaded '+time(Date.now()/1000))}};
   img.onerror=()=>{if(id===serial){$('screen').textContent='Camera unavailable';status('Try another camera or check the resort link below.')}};
   img.src='https://player.brownrice.com/snapshot/'+channels[index]+'?t='+Math.floor(Date.now()/30000);
 }
 const native=document.createElement('video').canPlayType('application/vnd.apple.mpegurl');
 $('stream').hidden=!(native||window.Hls?.isSupported());
 $('stream').onclick=()=>{
  stop();streaming=true;
  const id=serial,channel=channels[index],v=document.createElement('video');
  const url='https://streamer'+(index===1?4:5)+'.brownrice.com/'+channel+'/'+channel+'.stream/main_playlist.m3u8';
  v.muted=true;v.playsInline=true;v.controls=true;
  $('screen').replaceChildren(v);
  status('Connecting to the camera…');
  const fail=()=>{if(streaming&&serial===id)photo('Video unavailable. ')};
  v.onerror=fail;
  v.onplaying=()=>{if(serial===id)status('Camera connected · '+time(Date.now()/1000)+' · Check the image clock.')};
  if(native)v.src=url;
  else{player=new Hls({enableWorker:true});player.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)fail()});player.loadSource(url);player.attachMedia(v)}
  v.play().catch(fail);
  setTimeout(()=>{if(serial===id&&v.readyState<2)fail()},40000);
 };
 $('frame').onclick=()=>photo();
 buttons.forEach((b,i)=>b.onclick=()=>{
   index=i;buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
   $('screen').textContent='Loading…';photo();
 });
 buttons[0].click();
 setInterval(()=>{if(!streaming&&!document.hidden)photo()},30000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else photo()});
}
})();
