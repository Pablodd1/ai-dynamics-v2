// Only courses with a measured, frame-indexed profile expose seeking.
let profileStore
function showElevation(course) {
 const box=$('route-height')
 box.hidden=true
 if(!course.elevation)return
 profileStore??=fetch('/racepath3d/miami-elevation.json').then(r=>{
  if(!r.ok)throw new Error('Profile unavailable')
  return r.json()
 })
 profileStore.then(data=>{
  if(active!==course||!data[course.slug])return
  const {z,length,metersAtFrame}=data[course.slug]
  const range=$('height-seek'),readout=$('height-value'),jump=$('height-jump')
  const canvas=$('height-chart')
  $('height-title').textContent=tr('Estimated elevation','Elevación estimada')
  $('height-instructions').textContent=tr('Drag the marker to choose where to start. LiDAR survey year · '+(course.survey||2021)+'.','Mueve el punto para elegir dónde empezar. Alturas estimadas con LiDAR de '+(course.survey||2021)+'.')
  const at=i=>i===z.length-1?length:20*i
  let frame=0
  function refresh(){
   const pct=Number(range.value)/100,d=pct*length
   let lo=0,hi=metersAtFrame.length-1
   while(lo<hi){const m=(lo+hi)>>1;if(metersAtFrame[m]<d)lo=m+1;else hi=m}
   frame=lo
   const a=Math.max(0,Math.min(z.length-2,Math.floor(d/20)))
   const height=z[a]+(z[a+1]-z[a])*(d-at(a))/(at(a+1)-at(a))
   const seconds=Math.floor(frame/24),stamp=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
   readout.textContent=Math.round(100*pct)+'%  ·  '+Math.round(height*3.28084)+' ft / '+height.toFixed(1).replace('.',es?',':'.')+' m'
   range.setAttribute('aria-valuetext',readout.textContent)
   jump.textContent=tr('▶ Watch from ','▶ Ver desde ')+stamp
   const width=Math.max(1,canvas.clientWidth),h=84
   canvas.width=width*2;canvas.height=h*2
   const ctx=canvas.getContext('2d');ctx.scale(2,2)
   const x=d=>10+(width-20)*d/length,y=m=>76-2.85*m
   ctx.beginPath();ctx.moveTo(10,77)
   z.forEach((v,i)=>ctx.lineTo(x(at(i)),y(v)))
   ctx.lineTo(width-10,77);ctx.closePath()
   ctx.fillStyle='#d2c5f0';ctx.fill()
   ctx.save();ctx.clip();ctx.fillStyle='#7652ad';ctx.fillRect(0,0,x(d),84);ctx.restore()
   ctx.strokeStyle='#372757';ctx.lineWidth=1.5;ctx.stroke()
   ctx.beginPath();ctx.moveTo(x(d),4);ctx.lineTo(x(d),80);ctx.stroke()
   ctx.beginPath();ctx.arc(x(d),y(height),6,0,2*Math.PI);ctx.fillStyle='#ff6439';ctx.fill()
   ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
  }
  range.value='0';range.oninput=refresh;jump.onclick=()=>play(frame/24)
  box.hidden=false;refresh()
  if(!box.observed&&window.ResizeObserver){
   box.observed=new ResizeObserver(()=>{if(!box.hidden)range.oninput()})
   box.observed.observe(box)
  }
 }).catch(()=>{if(active===course)box.hidden=true})
}

const $=id=>document.getElementById(id),vid=$('film').querySelector('video'),base='https://www.aidynamic.pro/racepath3d',label=x=>x.event+' · '+T(x.race)
let active=courses.find(x=>x.slug===new URLSearchParams(location.search).get('course'))||courses.find(x=>x.slug==='higgs5'),filter='All',selected,cache={}
const get=k=>{try{return JSON.parse(localStorage.getItem('jmm:'+k))||[]}catch{return cache[k]||[]}}
function put(k,v){cache[k]=v;try{localStorage.setItem('jmm:'+k,JSON.stringify(v))}catch{$('status').textContent=T('Storage unavailable. Changes last for this visit only.')}}
function dateText(x){
 if(!es)return x.date
 if(x.year)return T(x.date)
 const [month,day]=x.date.split(' ')
 return day+' de '+({Jan:'enero',Feb:'febrero',Mar:'marzo',Apr:'abril',May:'mayo',Jun:'junio',Jul:'julio',Aug:'agosto',Sep:'septiembre',Oct:'octubre',Nov:'noviembre',Dec:'diciembre'}[month]||month)
}
function courseNote(x){
 if(x.air||x.landmarks)return es?x.noteES:x.note
 return es?esNotes[x.slug]+(x.year?' Mapa de 2026. Consulta la guía actualizada.':''):x.note
}
function btn(name,fn){let b=document.createElement('button');b.textContent=T(name);b.onclick=fn;return b}
function play(t=0){if(!$('film').open)$('film').showModal();vid.currentTime=t;vid.play().catch(()=>{})}
function toggleFilmKey(open){
 if(!$('playerKey'))return
 if(open)vid.pause()
 $('playerKey').hidden=!open
 $('showKey').setAttribute('aria-expanded',String(open))
}
if($('showKey')){
 $('showKey').textContent=tr('Legend','Leyenda')
 $('showKey').onclick=()=>toggleFilmKey($('playerKey').hidden)
 vid.addEventListener('play',()=>toggleFilmKey(false))
}
$('film').onclose=()=>{vid.pause();toggleFilmKey(false)}
$('watch').onclick=$('play').onclick=()=>play()
$('train').onclick=()=>location.hash='training'
$('print').onclick=()=>{let d=$('prep'),was=d.open;d.open=true;window.print();d.open=was}
async function copy(txt,id){try{await navigator.clipboard.writeText(txt);$(id).textContent=T('Copied. Nothing was sent.')}catch{prompt(T('Copy this text'),txt)}}
$('share').onclick=()=>copy($('guideLink').href,'status')
$('save').onclick=()=>{let set=new Set(get('saved'));if(set.has(active.slug))set.delete(active.slug);else set.add(active.slug);put('saved',[...set]);render()}
const match=x=>filter==='All'||filter===x.sport||filter==='Saved'&&get('saved').includes(x.slug)||filter==='3D'&&!!(x.air||x.landmarks)||(['Run','Swim','Bike'].includes(filter)&&x.segment?x.segment===filter:filter==='Swim'&&x.sport==='Triathlon'||filter==='Bike'&&x.sport!=='Running'||filter==='Run')
function render(){
 $('save').textContent=get('saved').includes(active.slug)?T('★ Saved'):T('☆ Save')
 let q=$('search').value.trim().toLowerCase().split(/\s+/)
 let list=courses.filter(x=>match(x)&&(!$('org').value||x.org===$('org').value)&&q.every(k=>[label(x),x.race,x.org,x.city,x.landmarks?T(x.race):'',T(x.sport),x.sport,dateText(x),...x.stats].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(k.normalize('NFD').replace(/[\u0300-\u036f]/g,''))))
 $('count').textContent=list.length+tr(' of ',' de ')+courses.length
 $('filters').replaceChildren(...['All','3D','Swim','Bike','Run','Running','Triathlon','Duathlon','Saved'].map(f=>{let b=btn(f==='Running'?'Running only':f,()=>{filter=f;render()});b.setAttribute('aria-pressed',f===filter);return b}))
 const leg=['Swim','Bike','Run'].includes(filter)
 $('context').textContent=es?(leg?'Abre el tramo de '+T(filter).toLowerCase()+'. Incluye pruebas combinadas.':'Elige una carrera para ver la guía, el video y los planes.') :leg?'Opens at the '+filter.toLowerCase()+' section. Multisport races are included.':'Choose a race to see its course notes, film and training options.'
 $('grid').replaceChildren(...list.map(x=>{let b=btn('',()=>{history.pushState(null,'','#'+x.slug);route();if(leg)play(x.chapters[filter]??0)})
 b.className='card';b.setAttribute('aria-current',x===active);b.innerHTML='<img alt="" loading="lazy" src="/racepath3d/'+x.slug+'-tile.webp"><div><small>'+dateText(x)+' · '+T(x.sport)+' · '+x.duration+'s</small><h3>'+label(x)+'</h3>'+x.city+'</div>';return b}))
 if(!list.length)$('grid').append(T('No matches. '),btn('Show all races',()=>{filter='All';$('search').value=$('org').value='';render()}))
}
$('search').oninput=$('org').onchange=render
const cue={
 responders:'Find the second lap and finish near Riverfront Park.',mlk5:'Recognize the finish on your first pass.',mlk10:'Identify the split for the second pass through Riviera Beach.',
 'go-sprint':'Connect the lagoon exit to the ride on A1A.','go-olympic':'Plan the second bike lap and second run lap separately.','go-duathlon':'Rehearse the first run into transition. The first mile is absent from this film.',
 keyhalf:'Account for Bear Cut Bridge and changes in surface.',quarter:'Remember the first water station turnaround.',half:'Locate the second water station and the south turn.',lasolas:'Track four bike laps and the longer run turnaround.',
 sprint:'Picture the bridge in both directions.',intermediate:'Count two bike laps and two park loops.',trimiami:'Separate six bridge crossings from three bike laps.',
 ftsprint:'Locate the bike return to transition from East Beach.',ftintl:'Review both second-lap decisions at North Beach.'}
function checklist(x){
 let key='checks:'+x.slug,items=['Confirm start time, parking and packet pickup with the organizer.',(es?(x.noteES||esNotes[x.slug]).split('. ')[0]+'.':cue[x.slug]||x.note.split('. ')[0]+'.')]
 if(x.sport==='Triathlon')items.push('Locate swim entry and exit. Pack goggles and check cap instructions.')
 if(x.sport!=='Running')items.push('Check your bike, helmet, rack and transition exits.')
 items.push('Pack run shoes and bib. Confirm the final turn and finish chute.')
 const done=new Set(get(key)),update=()=> $('progress').textContent=done.size+' / '+items.length
 $('checks').replaceChildren(...items.map((item,i)=>{let l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=done.has(i);c.onchange=()=>{c.checked?done.add(i):done.delete(i);put(key,[...done]);update()};l.append(c,T(item));return l}));update()
}
const packages=[['Existing course update','$29.80','$59.60','An unchanged route, new date and approved branding on an existing film. One proof.'],['Single course','$69.80','$139.60','One vertical film, a hosted course page, a QR code, email copy and one revision. Includes a seven-day report for a social release.'],['Race weekend','$149.80','$299.60','Up to three distances at one venue, each with its own briefing. One sponsor credit and one consolidated revision.'],['Event series','From $599.80','From $1,199.60','An annual production calendar with a shared design and review process. We quote the number of events and updates before booking.']]
function options(id,data){$(id).replaceChildren(...data.map(([name,price,third,fourth])=>{let a=document.createElement('article');const previous=''
 a.innerHTML='<h3>'+T(name)+'</h3>'+previous+'<b>'+T(price)+'</b><p>'+T(fourth||third)+'</p>';a.append(btn(id==='plans'?'Ask Jasmel':'Request a quote',()=>openOffer(name,price,id==='plans')));return a}))}
options('packages',packages)
$('showRates').onclick=e=>{e.preventDefault();$('rates').tabIndex=-1;$('rates').focus();$('rates').scrollIntoView()}
$('flyover').onclick=()=>openOffer('3D course flyover','Custom quote',false)
$('footage').onclick=()=>openOffer('Race footage edit','Custom quote',false)
$('race').add(new Option(T('My event'),''))
$('correct').onclick=()=>openOffer('Course correction','Free',false)
function openOffer(name,price,athlete,general=false){
 selected={name,price,athlete,general};
 $('race').closest('label').hidden=general
 $('offer').textContent=T(name)+' · '+T(price)
 $('level').hidden=!athlete||general;$('route').hidden=athlete;$('race').disabled=athlete;$('race').options[0].disabled=athlete||name==='Course correction';$('race').value=$('race').options[0].disabled?active.slug:'';$('url').value='';$('confirm').textContent=''
 $('terms').textContent=athlete?T('Prices in USD. A coach must confirm timing, plan availability and fit. Copy and paste your inquiry into Instagram. No payment is taken here.'):T('Copy and paste your inquiry into Instagram. Confirm scope and usage rights before agreeing to a fee. Include only public links.')
 draft();$('request').showModal()
}
courses.forEach(x=>$('race').add(new Option(label(x),x.slug)))
function draft(){let x=courses.find(c=>c.slug===$('race').value),a=selected.athlete
 const service=selected.price==='Quote on request'
 const subject=T(selected.name)+(service?'':' ('+T(selected.price)+')')
 if(selected.general){
  $('message').value=tr('Hi Jasmel, I’m interested in '+subject+'. Could you explain how it works, availability and pricing?', 'Hola, Jasmel. Me interesa '+subject+'. ¿Me explicas cómo funciona, la disponibilidad y el precio?')
  $('confirm').textContent=''
  return
 }
 if(!x){
  const material=selected.name==='Race footage edit'?tr('I can supply cleared footage. How should I send it?','Tengo material autorizado. ¿Cómo puedo enviarlo?'):tr('Which course details do you need?','¿Qué datos del recorrido necesitan?')
  $('message').value=tr('Hi Jasmel, could you quote '+subject+' for my event? ','Hola, Jasmel. ¿Me puedes cotizar '+subject+' para mi evento? ')+material+($('url').value?'\n'+$('url').value:'')+'\n'+localized(base)+'#directors'
  $('confirm').textContent=''
  return
 }
 const request=service?'How much does it cost, and what should I bring to the session?':a?'My experience level is “'+$('experience').value+'.” When could we start, and what’s included?':'Could you confirm the scope and delivery date?'+($('url').value?'\nMap: '+$('url').value:'')
 $('message').value='Hi Jasmel,\n\nI’m interested in '+subject+' for '+label(x)+(x.year?' (based on the '+x.date+'). ':' on '+x.date+', 2027. ')+request+'\n'+localized(base)+'#'+x.slug
 if(es){
  const detail=service?'¿Cuánto cuesta y qué debo llevar?':a?'Mi nivel es «'+$('experience').value+'». ¿Cuándo podemos empezar y qué incluye?':'¿Podrías confirmar el alcance y la fecha de entrega?'+($('url').value?'\nMapa: '+$('url').value:'')
  $('message').value='Hola, Jasmel. Me interesa '+subject+' para '+label(x)+' ('+dateText(x)+(x.year?'':' de 2027')+'). '+detail+'\n'+localized(base)+'#'+x.slug
 }
 $('confirm').textContent=''
}
$('url').oninput=$('race').onchange=$('experience').onchange=draft
$('copy').onclick=()=>copy($('message').value,'confirm')

// Virginia Key observations at 07:00 EDT on May 16. Each value is in Celsius.
const observations=[[2022, 25.0, 28.0], [2023, 25.0, 27.7], [2024, 28.5, 29.6], [2025, 26.6, 28.8], [2026, 26.1, 29.0]]
function showAir(x,d){
 const source=d.querySelector(':scope > a')
 $('stereoGuide').hidden=$('official').hidden=!x.air
 if(!x.air){
  source.href='https://www.ndbc.noaa.gov/station_history.php?station=vakf1'
  source.textContent='NOAA · Virginia Key 8723214 ↗'
  return
 }
 $('official').href=x.official
 $('spoken').textContent=es?x.noteES:x.script.join(' ')
 $('stereo').onclick=()=>play(23)
 d.hidden=false
 const {readings,place,station}=x.air
 const values=readings.map(r=>r[1])
 const a=Math.min(...values),b=Math.max(...values)
 const f=n=>Math.round(n),c=n=>f((n-32)/1.8)
 d.querySelector('summary').textContent=tr('Past morning air','Temperatura del aire')+' · '+f(a)+'–'+f(b)+'°F / '+c(a)+'–'+c(b)+'°C'
 d.querySelector('p').textContent=place+' ('+station+') · '+tr('Airport readings on the same calendar date in local time. Tap a reading for the station data.','Datos del aeropuerto para la misma fecha de cada año, en hora local. Toca la temperatura para ver los datos.')
 d.querySelector('thead').innerHTML='<tr><th>'+tr('Date','Fecha')+'</th><th>'+tr('Time','Hora')+'</th><th>'+tr('Air','Aire')+'</th></tr>'
 d.querySelector('tbody').replaceChildren()
 for(const [dt,v,href] of readings){
  const row=d.querySelector('tbody').insertRow(),link=document.createElement('a')
  row.insertCell().textContent=dt.slice(0,10);row.insertCell().textContent=dt.slice(-5)
  link.textContent=v+'°F / '+((v-32)/1.8).toFixed(1)+'°C';link.href=href;link.target='_blank';link.rel='noopener';row.insertCell().append(link)
 }
 d.querySelector('.fine').textContent=tr('Air only. The lake and venue can differ. Check local conditions on race morning.','Solo temperatura del aire. El agua y la zona de la carrera pueden tener otras temperaturas. Consulta las condiciones el día de la prueba.')
 source.href='https://mesonet.agron.iastate.edu/request/download.phtml?network=FL_ASOS'
 source.textContent='Iowa Environmental Mesonet ↗'
}
function weather(x){
 const d=$('historyWeather')
 d.hidden=x.event!=='Tri-Miami'
 showAir(x,d)
 if(x.air)return
 if(d.hidden)return
 const mean=k=>observations.reduce((sum,r)=>sum+r[k],0)/observations.length
 function temp(c,places=0){
  const fmt=n=>n.toLocaleString(es?'es-US':'en-US',{maximumFractionDigits:places,minimumFractionDigits:places})
  return fmt(c*1.8+32)+'°F / '+fmt(c)+'°C'
 }
 d.querySelector('summary').textContent=tr('May 16 · 7 AM averages','16 de mayo · Promedios a las 7 a. m.')+' · '+tr('Air ','Aire ')+temp(mean(1))+' · '+tr('Water ','Agua ')+temp(mean(2))
 d.querySelector('p').textContent=tr('Nearby Virginia Key, May 16 at 7 AM Miami time, 2022–2026. Select a temperature to see NOAA’s measurements.','Virginia Key, cerca del recorrido, cada 16 de mayo a las 7 a. m. de Miami, de 2022 a 2026. Toca una temperatura para consultar los datos de NOAA.')
 d.querySelector('thead').innerHTML='<tr><th>'+tr('Year','Año')+'</th><th>'+tr('Air','Aire')+'</th><th>'+tr('Water','Agua')+'</th></tr>'
 d.querySelector('tbody').replaceChildren()
 for(const [year,air,water] of observations){
  const row=d.querySelector('tbody').insertRow()
  row.insertCell().textContent=year
  for(const [type,value] of [['air',air],['water',water]]){
   const link=document.createElement('a')
   link.href='https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?station=8723214&product='+type+'_temperature&begin_date='+year+'0516%2006:30&end_date='+year+'0516%2007:30&time_zone=lst_ldt&units=metric&format=json&application=RacePreview'
   link.textContent=temp(value,1)
   link.target='_blank';link.rel='noopener'
   row.insertCell().append(link)
  }
 }
 d.querySelector('.fine').textContent=tr('These are historical station readings. Conditions in the Crandon Park swim channel can differ. Check the race briefing for current conditions.','Son datos históricos de la estación. Las condiciones del canal de natación en Crandon Park pueden variar. Confirma los datos actuales en la charla técnica.')
}

const guideNav=document.querySelectorAll('.guide-links a')
if(es){
 guideNav[0].textContent='Videos por distancia'
 guideNav[1].textContent='Aguas abiertas y buceo ↗'
 if(guideNav[2])guideNav[2].textContent="Leyenda del recorrido ↗"
 if(guideNav[3])guideNav[3].textContent="Buceo en 3D ↗"
 guideNav.forEach(a=>a.href=a.href.replace('/en/','/es/'))
}
function show(x){
 const slug=(x.event+' '+x.race+' '+(x.year||2027)).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
 $('guideLink').href='/racepath3d/'+(es?'es':'en')+'/'+slug+'.html'
 $('guideLink').textContent=tr('Film page ↗','Página del video ↗')
 weather(x)
 if(typeof CourseKey!=='undefined' && $('filmLegend')){
  const key=CourseKey.render(x,es)
  $('filmLegend').innerHTML=key
  if($('playerKey')){
   toggleFilmKey(false)
   $('showKey').hidden=!key
   $('playerKey').innerHTML=key
  }
 }
 active=x;showElevation(x);$('meta').textContent=T(x.sport)+' / '+x.org+' / '+(x.year||2027)
 $('title').innerHTML=x.event+'<span>'+T(x.race)+'</span>';$('venue').textContent=dateText(x)+(x.year?' · ':tr(', 2027 · ',' de 2027 · '))+x.city
 let keys=x.air?['Distance','Format','Event start']:x.sport==='Running'?['Distance','Format',x.slug==='keyhalf'?'Surface':x.landmarks?'Finish':x.year?'Venue':'Start']:x.sport==='Triathlon'?['Swim','Bike','Run']:['Run 1','Bike','Run 2']
 $('stats').innerHTML=x.stats.map((v,i)=>'<div><small>'+T(keys[i])+'</small><b>'+T(v).replace(' miles',' mi')+'</b></div>').join('')
 $('note').textContent=courseNote(x);$('cover').src=base+'/'+x.slug+'-tile.webp';$('cover').alt=tr('Aerial route illustration for ','Vista aérea de ')+label(x);$('map').href=x.source;$('map').textContent=x.slug==='tropical5'?tr('2027 road advisory ↗','Aviso vial 2027 ↗'):tr('Organizer map ↗','Mapa oficial ↗')
 $('printout').textContent=tr('Organizer map · ','Mapa oficial · ')+x.source+tr(' — Course film · ',' — Video · ')+localized(base)+'#'+x.slug
 $('watch').textContent=tr('▶ Watch ','▶ Ver ')+x.duration+'s';$('channels').innerHTML=(x.ig?'<a target=_blank rel=noopener href="'+x.ig+'">Instagram ↗</a>':'')+(x.yt?'<a target=_blank rel=noopener href="'+x.yt+'">YouTube ↗</a>':'')
 const featured=x.slug==='trimiami'
 $('example').hidden=!featured
 const box=$('landmarks')
 box.hidden=!x.landmarks
 box.replaceChildren()
 if(x.landmarks){
  const info=document.createElement('small')
  info.textContent=x.weatherLabel?tr('Historical weather · ','Dato histórico · ')+x.weatherLabel[es?1:0]+' · '+(x.obsTime||'5:55 AM'):x.slug==='tropical5'?tr('Historical weather · MIA airport · 64°F on Jan 30, 2026 at 7:53 AM','Dato histórico · Aeropuerto MIA · 18 °C el 30 de enero de 2026 a las 7:53 a. m.'):tr('MIA airport · 74°F at 5:53 AM on race morning','Aeropuerto MIA · 23 °C a las 5:53 a. m. el día de la carrera')
  box.append(info)
  const sources=document.createElement('a')
  sources.href=x.slug==='viking5'?'/racepath3d/viking5-credits.html?lang='+(es?'es#es':'en'):x.slug==='piccolo10'?'/racepath3d/piccolo10-credits.html?lang='+(es?'es#es':'en'):x.slug==='piccolo5'?'/racepath3d/piccolo5-credits.html?lang='+(es?'es':'en'):x.obsTime?'/racepath3d/coast-credits.html?lang='+(es?'es':'en'):(x.survey?'/racepath3d/spring-credits.html?lang=':'/racepath3d/miami-credits.html?lang=')+(es?'es':'en')
  sources.textContent=tr('Route sources & photo credits ↗','Fuentes y créditos de las fotos ↗')
  box.append(sources)
  $('official').href=x.official
  $('official').hidden=false
  for(const [name,key] of [['Facebook','fb'],['TikTok','tt']]){
   if(!x[key])continue
   const l=document.createElement('a');l.textContent=name+' ↗';l.target='_blank';l.rel='noopener';l.href=x[key];$('channels').append(l)
  }
 }
 $('cover').src='/racepath3d/'+x.slug+(x.landmarks?'.jpg':'-tile.webp')
 $('photo').classList.toggle('portrait-course',!!x.landmarks)
 $('filmNote').textContent=x.landmarks?x.year+tr(' · Estimated elevation from '+(x.survey||2021)+' LiDAR · GPX unverified · EN / ES',' · Elevación estimada con LiDAR de '+(x.survey||2021)+' · Sin GPX verificado · EN / ES'):x.air?tr('English narration · Red/cyan 3D at 0:23. Red lens on the left.','Narración en inglés · 3D desde 0:23. Rojo a la izquierda y cian a la derecha.'):featured?tr('Tri-Miami · Example based on the Olympic course','Tri-Miami · Ejemplo del recorrido olímpico'):es?'Video original en inglés · '+courseNote(x):''
 vid.pause();vid.replaceChildren()
 if(x.landmarks){
  for(const lang of ['en','es']){
   const cc=document.createElement('track')
   cc.kind='subtitles';cc.srclang=lang;cc.label=lang==='es'?'Español':'English'
   cc.default=es&&lang==='es';cc.src='/racepath3d/'+x.slug+'.'+lang+'.vtt';vid.append(cc)
  }
 }
 vid.src='/racepath3d/'+(featured?'olympic-'+document.documentElement.lang:x.slug)+'.mp4';vid.setAttribute('aria-label',label(x));vid.load()
 for(let id of ['chapters','jump'])$(id).replaceChildren(...Object.entries(x.chapters).map(([name,t])=>{let b=btn(name,()=>play(t));if(id==='chapters')b.innerHTML+='<span>'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'</span>';return b}))
 $('status').textContent='';$('target').textContent=label(x);$('focus').textContent=(es?(x.noteES||esNotes[x.slug]).split('. ')[0]+'.':cue[x.slug]||x.note.split('. ')[0]+'.')+tr(' Choose your level of support. Ask me about availability.',' Elige tu nivel de apoyo y consulta la disponibilidad.')
 let multi=x.sport!=='Running',short=x.slug==='responders'||x.slug.startsWith('mlk')
 let tiers=[['Race week review','$29','A coach-led group walkthrough with a printable equipment checklist and time for course questions.']]
 if(!short)tiers.push(['Self-guided plan',multi?'$100 one time':'$49 one time',(multi?'Eight weeks of '+(x.sport==='Triathlon'?'swim, bike and run':'run and bike'):'Six weeks of running')+' sessions with a calendar and a course-specific final week.'])
 tiers.push(['Virtual coaching','$200/month','Any race distance. A personal calendar, weekly feedback, sleep and recovery review, fueling, hydration, supplement guidance, meditation and visualization.'],['Gold Premium','$500/month','Everything in virtual coaching, plus AI-assisted progress monitoring and coach-reviewed race predictions. Pilot inquiries only.'])
 if(es&&!short)tiers[1][2]=(multi?'Ocho semanas de '+(x.sport==='Triathlon'?'natación, ciclismo y carrera':'carrera y ciclismo'):'Seis semanas de carrera a pie')+' con calendario y una última semana adaptada al recorrido.'
 if(short&&es)$('focus').textContent+=' No queda tiempo para un bloque completo. Podemos empezar con la semana de la carrera y seguir hasta tu próxima meta.'
 if(short&&!es)$('focus').textContent+=' A full new block won’t fit before this race. Monthly coaching can start with race week and continue toward your next goal.'
 options('plans',tiers);checklist(x);render();if(window.renderBrief)renderBrief(x)
}
function route(){
 let id=location.hash.slice(1),x=courses.find(v=>v.slug===id)
 const coaching=['training','sample','technique'].includes(id)
 $('training').hidden=!coaching
 $('directors').hidden=id!=='directors';$('athlete').hidden=coaching||id==='directors'
 if(x||!vid.getAttribute('src'))show(x||active)
 if(x)window.dispatchEvent(new Event('racepreview:course'))
 if(id==='sample')$('sample').open=true
 if(id==='florida6'){filter='3D';$('org').value='';$('search').value='';render();$('library').scrollIntoView();return}
 if(id==='sommer'){filter='Running';$('org').value='Sommer Sports';$('search').value='';render();$('library').scrollIntoView();return}
 if(['library','sample','technique'].includes(id))$(id).scrollIntoView();else window.scrollTo(0,0)
}
window.addEventListener('hashchange',route);route()

