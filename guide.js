const captions = `WEBVTT

00:00:00.360 --> 00:00:03.393
Open Wolf Creek Ski Guide to see the weather,

00:00:03.393 --> 00:00:06.560
how much snow fell, and the latest lift report.

00:00:07.318 --> 00:00:09.978
Pick your ski date and add adults and kids.

00:00:09.978 --> 00:00:12.019
You’ll see an estimated total and

00:00:12.019 --> 00:00:15.358
whether a Local Appreciation day could save you money.

00:00:16.110 --> 00:00:18.458
Choose the town you’re driving from.

00:00:18.458 --> 00:00:21.132
Check the road surface on Wolf Creek Pass

00:00:21.132 --> 00:00:23.350
and when Colorado last updated it.

00:00:24.110 --> 00:00:26.164
See where road work is planned.

00:00:26.164 --> 00:00:30.006
Turn on travel alerts for closures and chain requirements.

00:00:30.006 --> 00:00:31.530
Alerts can arrive late,

00:00:31.530 --> 00:00:34.710
so check the state road report before you leave.

00:00:35.485 --> 00:00:37.536
Before you lose cell service,

00:00:37.536 --> 00:00:40.860
save the latest report and maps for ski trails,

00:00:40.860 --> 00:00:44.325
the base area, parking, and cross-country skiing.

00:00:45.110 --> 00:00:48.360
Here’s the new snow in the last twenty-four hours.

00:00:48.360 --> 00:00:52.195
Next to it, you’ll see snow depth at midway and the summit.

00:00:52.195 --> 00:00:53.950
Tap ahead for the forecast.

00:00:54.735 --> 00:00:58.733
Tap the bell and choose how many inches of new snow you want.

00:00:58.733 --> 00:01:00.961
Turn on a reminder for that amount

00:01:00.961 --> 00:01:03.255
or for the first report of the day.

00:01:04.027 --> 00:01:07.549
Compare the base, the summit, and the lift line.

00:01:07.549 --> 00:01:09.898
Tap a picture to open the camera

00:01:09.898 --> 00:01:12.467
and check when the image was taken.

00:01:13.235 --> 00:01:15.212
Pick an area to see its lifts.

00:01:15.212 --> 00:01:19.693
If the resort hasn’t confirmed a lift is running, the app tells you.

00:01:19.693 --> 00:01:22.395
Tap the lift to find it on the trail map.

00:01:23.152 --> 00:01:26.932
Choose green, blue, or black to see groomed runs by lift.

00:01:26.932 --> 00:01:30.712
Check the patrol pick for a suggestion from the mountain.

00:01:31.485 --> 00:01:35.242
Preview a run before you ski it. Here’s Looky Loo.

00:01:35.242 --> 00:01:37.646
Switch from skis to a snowboard,

00:01:37.646 --> 00:01:39.525
then drag to look around.

00:01:40.277 --> 00:01:42.454
When you’re stopped, pick your area,

00:01:42.454 --> 00:01:44.994
the snow surface, and how far you can see.

00:01:44.994 --> 00:01:47.837
Other skiers can read your report for one hour.

00:01:48.610 --> 00:01:52.398
Open the guide for food, rentals, lessons, and events.

00:01:52.398 --> 00:01:53.450
Bringing lunch?

00:01:53.450 --> 00:01:58.010
Base Camp is the picnic lodge by the Raven lift, above first aid.

00:01:58.777 --> 00:02:00.511
Tap Meet Here at Base Camp.

00:02:00.511 --> 00:02:02.437
Choose a time, set a reminder,

00:02:02.437 --> 00:02:05.777
and share the plan with friends before you split up.

00:02:06.527 --> 00:02:08.762
Tap Start Ski Day to count runs

00:02:08.762 --> 00:02:12.656
and estimate how far you ski and how much you descend.

00:02:12.656 --> 00:02:14.314
Check your lock screen,

00:02:14.314 --> 00:02:17.127
time a lift wait, or share your totals.

00:02:17.902 --> 00:02:20.042
Tap Going Home to pause recording.

00:02:20.042 --> 00:02:22.056
Check the parking row you saved,

00:02:22.056 --> 00:02:26.022
then look up the road conditions back to town before you drive.

00:02:26.777 --> 00:02:28.754
That’s Wolf Creek Ski Guide.

00:02:28.754 --> 00:02:30.660
Check the pass, pick a run,

00:02:30.660 --> 00:02:33.697
and keep track of your day on the mountain.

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
    'Choose Nova, Charisma, Tranquility or Looky Loo. Ski or snowboard in first person, then tap Follow rider to see how the turns fit together.',
    'The iPhone preview works offline. It recreates terrain from elevation data. Real obstacles, crossings and snow can differ. Follow signs and patrol instructions.'],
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
  if(name==='FirstDescent'){
    const link=document.createElement('a');
    link.href='first-descent/';
    link.className='ride-link';
    link.textContent='Try First Descent in 3D →';
    copy.append(link);
  }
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

// Never send a visitor to a listing that Apple has not published.
async function showDownload() {
  const slot = document.querySelector('#download');
  if (!slot || location.protocol === 'file:') return;
  const id = 6849562461;
  const response = await fetch('https://itunes.apple.com/lookup?id=' + id + '&country=us', {
    credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) return;
  const {results} = await response.json();
  if (!results?.some(app => app.trackId === id && app.bundleId === 'com.brettpollak.wolfcreekguide' && app.kind === 'software')) return;
  const link = document.createElement('a');
  link.className = 'store';
  link.href = 'https://apps.apple.com/us/app/id' + id;
  link.setAttribute('aria-label', 'Download Wolf Creek Ski Guide on the App Store');
  link.append(...slot.firstElementChild.childNodes);
  link.querySelector('small').textContent = 'Download on the';
  slot.replaceChildren(link);
}
showDownload().catch(() => { /* Keep the static launch notice when Apple is unreachable. */ });
