const captions = `WEBVTT

00:00:00.120 --> 00:00:03.690
A day at Wolf Creek starts on Highway 160.

00:00:03.690 --> 00:00:08.920
Check the pass, then open Colorado’s road report before you leave.

00:00:09.120 --> 00:00:12.200
Up on the mountain, compare the snow report

00:00:12.200 --> 00:00:15.320
with the forecast for your next few hours.

00:00:15.520 --> 00:00:17.920
Pick your comfort level.

00:00:17.920 --> 00:00:20.920
See which runs were groomed, lift by lift.

00:00:21.120 --> 00:00:25.284
Splitting up? Pick a landmark for lunch.

00:00:25.284 --> 00:00:29.320
Your meeting spot stays on your phone, even without a signal.

00:00:29.520 --> 00:00:32.760
Track your runs. When you choose Going Home,

00:00:32.760 --> 00:00:37.320
tracking pauses, and your parking note is right where you need it.
`;
const film = document.querySelector('video');
film.muted = true;
const track = film.querySelector('track');
track.src = URL.createObjectURL(new Blob([captions], { type: 'text/vtt' }));
document.querySelector('#transcript').textContent = captions.split('\n').filter(s=>s && !s.includes('-->') && s!=='WEBVTT').join(' ');
const copy = document.querySelector('#copy');
const shot = document.querySelector('#shot');
const stops = document.querySelectorAll('.stops button');
const stages = {
  Drive: [shot.alt, ...Array.from(copy.children,p=>p.textContent)],
  Runs: ['Grooming report by lift area and difficulty',
    'Pick a difficulty and see the groomed list by lift area. Check the summit camera and the next few hours of weather before heading back up.',
    'If your group splits up, save a meetup with a local reminder. The field guide has food stops, rentals, lessons and Nordic trails.'],
  Return: ['Saved parking row and return trip to South Fork',
    'Log runs, vertical and distance on your iPhone. Share a day’s totals or keep the numbers to yourself. Choosing Going home pauses tracking for the drive.',
    'Check your saved row, reverse the route to your side of the pass and open COtrip again before heading out.']
};
stops.forEach(button=>button.addEventListener('click',()=>{
  stops.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const name=button.dataset.shot;
  const [alt,...paras]=stages[name];
  shot.alt=alt;
  shot.src='media/'+name+'.png';
  copy.replaceChildren(...paras.map(text=>{const p=document.createElement('p');p.textContent=text;return p;}));
}));
