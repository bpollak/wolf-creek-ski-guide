const captions = `WEBVTT

00:00:00.620 --> 00:00:03.900
You know that first turn at Wolf Creek?

00:00:04.050 --> 00:00:06.930
For a second, it's just you and the snow.

00:00:07.210 --> 00:00:09.130
But you came up here together.

00:00:09.420 --> 00:00:12.940
Ben wants a green. Jo wants a blue.

00:00:13.050 --> 00:00:16.810
In Wolf Creek Ski Guide, they find both off Raven.

00:00:16.990 --> 00:00:20.750
Turnpike for Ben. Charisma for Jo.

00:00:21.030 --> 00:00:24.550
Same chair. Two very different rides.

00:00:24.900 --> 00:00:27.940
Jo previews Charisma on a snowboard.

00:00:28.540 --> 00:00:31.820
They set a time to meet back at Base Camp.

00:00:32.250 --> 00:00:34.570
And then it's right back out there.

00:00:35.180 --> 00:00:38.700
Wolf Creek Ski Guide. For iPhone and Apple Watch.
`;
const film = document.querySelector('video');
film.muted = true;
const track = film.querySelector('track');
function addCaptions(element, text) {
  element.src = location.protocol === 'file:' ? URL.createObjectURL(new Blob([text], {type:'text/vtt'})) : element.dataset.src;
}
addCaptions(track,captions);
const walkthrough = document.querySelector('#walkthrough');
const tour = walkthrough.querySelector('video');
tour.muted = true;
addCaptions(tour.querySelector('track'), "WEBVTT\n\n00:00:00.360 --> 00:00:03.393\nOpen Wolf Creek Ski Guide to see the weather,\n\n00:00:03.393 --> 00:00:06.560\nhow much snow fell, and the latest lift report.\n\n00:00:07.318 --> 00:00:09.978\nPick your ski date and add adults and kids.\n\n00:00:09.978 --> 00:00:12.019\nYou\u2019ll see an estimated total and\n\n00:00:12.019 --> 00:00:15.358\nwhether a Local Appreciation day could save you money.\n\n00:00:16.110 --> 00:00:18.458\nChoose the town you\u2019re driving from.\n\n00:00:18.458 --> 00:00:21.132\nCheck the road surface on Wolf Creek Pass\n\n00:00:21.132 --> 00:00:23.350\nand when Colorado last updated it.\n\n00:00:24.110 --> 00:00:26.164\nSee where road work is planned.\n\n00:00:26.164 --> 00:00:30.006\nTurn on travel alerts for closures and chain requirements.\n\n00:00:30.006 --> 00:00:31.530\nAlerts can arrive late,\n\n00:00:31.530 --> 00:00:34.710\nso check the state road report before you leave.\n\n00:00:35.485 --> 00:00:37.536\nBefore you lose cell service,\n\n00:00:37.536 --> 00:00:40.860\nsave the latest report and maps for ski trails,\n\n00:00:40.860 --> 00:00:44.325\nthe base area, parking, and cross-country skiing.\n\n00:00:45.110 --> 00:00:48.360\nHere\u2019s the new snow in the last twenty-four hours.\n\n00:00:48.360 --> 00:00:52.195\nNext to it, you\u2019ll see snow depth at midway and the summit.\n\n00:00:52.195 --> 00:00:53.950\nTap ahead for the forecast.\n\n00:00:54.735 --> 00:00:58.733\nTap the bell and choose how many inches of new snow you want.\n\n00:00:58.733 --> 00:01:00.961\nTurn on a reminder for that amount\n\n00:01:00.961 --> 00:01:03.255\nor for the first report of the day.\n\n00:01:04.027 --> 00:01:07.549\nCompare the base, the summit, and the lift line.\n\n00:01:07.549 --> 00:01:09.898\nTap a picture to open the camera\n\n00:01:09.898 --> 00:01:12.467\nand check when the image was taken.\n\n00:01:13.235 --> 00:01:15.212\nPick an area to see its lifts.\n\n00:01:15.212 --> 00:01:19.693\nIf the resort hasn\u2019t confirmed a lift is running, the app tells you.\n\n00:01:19.693 --> 00:01:22.395\nTap the lift to find it on the trail map.\n\n00:01:23.152 --> 00:01:26.932\nChoose green, blue, or black to see groomed runs by lift.\n\n00:01:26.932 --> 00:01:30.712\nCheck the patrol pick for a suggestion from the mountain.\n\n00:01:31.485 --> 00:01:35.242\nPreview a run before you ski it. Here\u2019s Looky Loo.\n\n00:01:35.242 --> 00:01:37.646\nSwitch from skis to a snowboard,\n\n00:01:37.646 --> 00:01:39.525\nthen drag to look around.\n\n00:01:40.277 --> 00:01:42.454\nWhen you\u2019re stopped, pick your area,\n\n00:01:42.454 --> 00:01:44.994\nthe snow surface, and how far you can see.\n\n00:01:44.994 --> 00:01:47.837\nOther skiers can read your report for one hour.\n\n00:01:48.610 --> 00:01:52.398\nOpen the guide for food, rentals, lessons, and events.\n\n00:01:52.398 --> 00:01:53.450\nBringing lunch?\n\n00:01:53.450 --> 00:01:58.010\nBase Camp is the picnic lodge by the Raven lift, above first aid.\n\n00:01:58.777 --> 00:02:00.511\nTap Meet Here at Base Camp.\n\n00:02:00.511 --> 00:02:02.437\nChoose a time, set a reminder,\n\n00:02:02.437 --> 00:02:05.777\nand share the plan with friends before you split up.\n\n00:02:06.527 --> 00:02:08.762\nTap Start Ski Day to count runs\n\n00:02:08.762 --> 00:02:12.656\nand estimate how far you ski and how much you descend.\n\n00:02:12.656 --> 00:02:14.314\nCheck your lock screen,\n\n00:02:14.314 --> 00:02:17.127\ntime a lift wait, or share your totals.\n\n00:02:17.902 --> 00:02:20.042\nTap Going Home to pause recording.\n\n00:02:20.042 --> 00:02:22.056\nCheck the parking row you saved,\n\n00:02:22.056 --> 00:02:26.022\nthen look up the road conditions back to town before you drive.\n\n00:02:26.777 --> 00:02:28.754\nThat\u2019s Wolf Creek Ski Guide.\n\n00:02:28.754 --> 00:02:30.660\nCheck the pass, pick a run,\n\n00:02:30.660 --> 00:02:33.697\nand keep track of your day on the mountain.\n");
film.addEventListener('play',()=>tour.pause());
tour.addEventListener('play',()=>film.pause());
walkthrough.addEventListener('toggle',()=>{if(!walkthrough.open)tour.pause()});
const copy = document.querySelector('#copy');
const shot = document.querySelector('#shot');
const stops = document.querySelectorAll('.stops button');
const stages = {
  Drive: [shot.alt, ...Array.from(copy.children,p=>p.textContent)],
  Powder: ['Powder Window with overnight, pre-opening and ski-day estimates',
    'Compare the base and upper mountain over three ski days. Powder Window splits the National Weather Service forecast into overnight, before lifts and ski hours.',
    'Check gusts, wind chill, clouds, forecast ice and advisories. The snow amounts are estimates. Check the resort report for measured snow.'],
  Favorites: ['My Mountain with favorite runs and skied history',
    'Choose your difficulty in Next run. Look for favorites or try a trail you haven’t skied. Suggestions weigh grooming, lift reports, wind and visibility when there’s enough current information.',
    'Save lifts and trails in My Mountain and turn on favorite alerts. Check signs and patrol before skiing.'],
  Runs: ['Grooming report by lift area and difficulty',
    'Explore the terrain map by lift area. Check the summit camera, share a snow observation or see what other skiers have reported in the last hour.',
    'If your group splits up, save a meetup with a local reminder. The field guide has food stops, rentals, lessons and Nordic trails.'],
  FirstDescent: ['First Descent simulation on Looky Loo',
    'Choose Nova, Charisma, Tranquility or Looky Loo. Follow a skier or snowboarder through the turns, or switch to first person.',
    'The iPhone preview works offline. It recreates terrain from elevation data. Real obstacles, crossings and snow can differ. Follow signs and patrol instructions.'],
  Return: ['Find my car screen with a saved parking pin',
    'Log runs, vertical and distance on your iPhone. Share a day’s totals or keep the numbers to yourself. Choosing Going home pauses tracking for the drive.',
    'Save a parking pin when you arrive. Get distance and direction offline, then plan your return to town. Recheck COtrip before you go.']
};
stops.forEach(button=>button.addEventListener('click',()=>{
  stops.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const name=button.dataset.shot;
  const [alt,...paras]=stages[name];
  shot.alt=alt;
  shot.src='media/'+(name==='Return' ? 'CarFix' : name)+'.png';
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

// Expand the correct panel for direct links from the original homepage.
function revealPanel() {
  if (!['#walkthrough', '#transcript', '#pass-conditions'].includes(location.hash)) return;
  const panel = document.getElementById(location.hash.slice(1)).closest('details');
  panel.open = true;
  panel.scrollIntoView();
}
window.addEventListener('hashchange', revealPanel);
revealPanel();
