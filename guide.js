const captions = `WEBVTT

00:00:00.360 --> 00:00:04.827
At Wolf Creek, the first decision of the day comes miles before the

00:00:04.827 --> 00:00:08.560
first chair. Which side of the pass are you coming from?

00:00:09.318 --> 00:00:11.796
Pick a date and price the whole group.

00:00:11.796 --> 00:00:15.838
Even visitors can look for savings on Local Appreciation days.

00:00:16.610 --> 00:00:21.025
From Pagosa Springs or South Fork, check the road surface and the

00:00:21.025 --> 00:00:23.130
time Colorado last reported it.

00:00:23.902 --> 00:00:26.539
Choose either approach for road alerts.

00:00:26.539 --> 00:00:30.732
See scheduled work separately. Alerts can be delayed, so check

00:00:30.732 --> 00:00:33.302
Colorado’s road report before driving.

00:00:34.068 --> 00:00:38.268
Save maps and the latest report for the gaps in cell service.

00:00:38.268 --> 00:00:41.228
Mark your lot and row before you walk away.

00:00:41.985 --> 00:00:46.452
Check snowfall over the last day and depths at midway and the summit.

00:00:46.452 --> 00:00:49.625
Look ahead, or see what changed in your briefing.

00:00:50.402 --> 00:00:54.241
Set a snow goal or ask for the first report of the day.

00:00:54.241 --> 00:00:57.802
Choose which updates deserve a place on your phone.

00:00:58.568 --> 00:01:02.079
Compare the base, the summit and the lift line.

00:01:02.079 --> 00:01:05.888
Tap a camera for a silent live view when available.

00:01:06.652 --> 00:01:10.603
Tap a lift area. Spot chairs, conveyors and the surface tow.

00:01:10.603 --> 00:01:14.292
Check for holds, then locate your lift on the trail map.

00:01:15.068 --> 00:01:19.771
Pick your comfort level. See which runs were groomed, lift by lift,

00:01:19.771 --> 00:01:22.228
and look for the day’s patrol pick.

00:01:22.985 --> 00:01:25.165
Preview the ride down Looky Loo.

00:01:25.165 --> 00:01:29.185
Switch between skis and a snowboard, right on the same run.

00:01:29.943 --> 00:01:33.870
Share the surface and visibility in your part of the mountain.

00:01:33.870 --> 00:01:37.797
Guest observations last one hour and stay separate from resort

00:01:37.797 --> 00:01:38.303
reports.

00:01:39.068 --> 00:01:42.862
Find coffee, a picnic spot, rentals and lessons.

00:01:42.862 --> 00:01:48.157
Explore Nordic trails, mountain activities and local events between

00:01:48.157 --> 00:01:48.868
ski days.

00:01:49.652 --> 00:01:54.087
Splitting up? Pick a landmark, set a lunch reminder and share the

00:01:54.087 --> 00:01:57.772
meeting plan. It stays on your phone without a signal.

00:01:58.527 --> 00:02:02.957
Start your ski log. Check progress on the Lock Screen, time your own

00:02:02.957 --> 00:02:07.127
lift waits, and share a day’s totals without sharing your route.

00:02:07.902 --> 00:02:10.262
Choose Going Home to pause recording.

00:02:10.262 --> 00:02:14.535
Find your parking note and check the road again, while you’re still

00:02:14.535 --> 00:02:14.982
parked.

00:02:15.735 --> 00:02:20.157
From the first road check to the last turn, one guide keeps the whole

00:02:20.157 --> 00:02:21.695
Wolf Creek day together.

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
  FirstDescent: ['First Descent simulation on Looky Loo',
    'Preview Nova, Charisma, Tranquility or Looky Loo. Pause, look around and switch between skier and snowboarder at the same spot.',
    'The 3D preview works offline. It recreates terrain from elevation data. Real obstacles, crossings and snow can differ. Follow signs and patrol instructions.'],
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

document.querySelectorAll('[data-seek]').forEach(button=>button.addEventListener('click',()=>{
  film.currentTime=Number(button.dataset.seek)
  film.play().catch(()=>film.focus())
}))
film.addEventListener('timeupdate',()=>{
  const items=[...document.querySelectorAll('[data-seek]')]
  const current=items.filter(b=>+b.dataset.seek <= film.currentTime+.1).pop()
  items.forEach(b=>b.setAttribute('aria-current',b===current?'true':'false'))
})
