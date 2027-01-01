(()=>{
 const t=tr, make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e}
 const a=$('athlete'), lib=$('library'), feature=make('div','feature')
 document.body.dataset.layout='venue'
 const ribbon=document.querySelector('.businesses')
 ribbon.querySelector('.company-head').remove()
 ribbon.classList.remove('paused')
 ribbon.setAttribute('aria-label',t('Businesses owned by Jasmel Acosta','Empresas de Jasmel Acosta'))
 const areas=[['Downtown Miami',t('The start near Kaseya Center','La salida junto al Kaseya Center')],['MacArthur Causeway',t('The crossing over Biscayne Bay','El cruce sobre la bahía de Biscayne')],['South Beach',t('The turn toward Ocean Drive','El giro hacia Ocean Drive')]]
 const url=new URL(location.href), initial=url.searchParams.get('scene')
 let pos=['0','1','2'].includes(initial)?Number(initial):Math.floor(Math.random()*areas.length)
 let ultra=true, paused=false, onscreen=true
 const video=make('video','fly')
 video.autoplay=video.defaultMuted=video.muted=video.loop=video.playsInline=true
 video.setAttribute('aria-hidden','true')
 const copy=make('div','fly-copy'),title=make('h1',''),subtitle=make('p','')
 const info=make('small','',t('Miami Half Marathon  /  2026','Medio Maratón de Miami  /  2026'))
 const watch=btn(t('▶  Watch full course','▶  Ver recorrido completo'),()=>{
  if(active.slug!=='miami13')show(courses.find(x=>x.slug==='miami13'))
  video.pause();play()
 })
 watch.className='hot'
 const credits=make('a','fly-credits',t('3D simulation · Approximate route ↗','Simulación 3D · Recorrido aproximado ↗'))
 credits.href='/racepath3d/miami-credits.html?lang='+(es?'es':'en')
 const tabs=make('div','places'),buttons=areas.map(([name],i)=>{
  const b=btn('',()=>{pos=i;load()})
  b.append(make('span','',('0'+(i+1))),document.createTextNode(name))
  tabs.append(b);return b
 })
 const count=make('span','timecode','01 / 03')
 tabs.append(count)
 copy.append(info,title,subtitle,watch,credits)
 feature.append(video,copy,tabs)
 const motion=btn('',()=>{paused=!paused;motionState();sync()})
 function motionState(){
  motion.textContent=paused?t('Resume page motion','Reanudar movimiento'):t('Pause page motion','Pausar movimiento')
  ribbon.classList.toggle('paused',paused)
 }
 motionState()
 document.querySelector('footer').append(motion)
 function sync(){
  video.autoplay=onscreen&&!feature.hidden&&!paused&&!document.hidden&&!$('film').open
  if(video.autoplay&&video.hasAttribute('src'))video.play().catch(()=>{})
  else video.pause()
 }
 function load(){
  const base='/racepath3d/fly'+pos
  title.textContent=areas[pos][0]
  subtitle.textContent=areas[pos][1]
  count.textContent='0'+(pos+1)+' / 03'
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===pos))
  video.poster=base+'.webp'
  video.preload=(paused||feature.hidden)?'none':'auto'
  video.src=base+(ultra?'':'-small')+'.mp4'
  if(initial!==null){const u=new URL(location.href);u.searchParams.set('scene',pos);history.replaceState(null,'',u)}
  sync()
 }
 video.onerror=()=>{if(ultra){ultra=false;load()}}
 document.addEventListener('visibilitychange',sync)
 $('film').addEventListener('close',sync)
 new IntersectionObserver(entries=>{onscreen=entries[0].isIntersecting;sync()}).observe(feature)
 const cards=make('div','pathways')
 for(const [href,kicker,label] of [['#directors',t('For race directors','Para organizadores'),t('Preview your venue','Presenta tu sede')],['#training',t('For athletes','Para deportistas'),t('Train for your race','Prepárate para tu carrera')]]){
  const link=make('a','');link.href=href;link.append(make('small','',kicker),make('b','',label),make('span','','↗'));cards.append(link)
 }
 const extras=make('section','extras')
 extras.id='collections'
 const groups=make('div','series')
 for(const p of lib.querySelectorAll(':scope > p:not(#context)')){
  const link=p.querySelector('a')
  if(!link)continue
  const card=make('a','')
  card.href=link.getAttribute('href')
  const shot=make('img','')
  shot.src='/racepath3d/'+(card.hash==='#sommer'?(courses.find(x=>x.org==='Sommer Sports')?.slug||'higgs5'):'tropical5')+'-tile.webp'
  shot.alt='';shot.loading='lazy'
  card.append(shot,make('b','',card.hash==='#florida6'?t('Narrated 3D courses','Recorridos 3D narrados'):link.textContent),make('span','','↗'))
  link.remove()
  card.append(make('div','',p.textContent.trim()))
  groups.append(card);p.remove()
 }
 extras.append(make('h2','',t('Course collections','Colecciones de recorridos')),groups,$('miami-links'))
 const heading=make('div','library-heading')
 heading.append(lib.querySelector('h2'),lib.querySelector('.tools'))
 lib.querySelector('small').remove()
 lib.prepend(heading)
 lib.append(extras)
 a.prepend(feature,lib)
 feature.after(ribbon)
 $('filters').after(cards)
 const brand=document.querySelector('.brand')
 const back=make('a','return-link',t('← All races','← Todas las carreras'))
 back.href='#library'
 $('hero').before(back)
 const navigate=()=>{
  const hash=location.hash
  const home=['','#home','#library','#florida6','#sommer','#collections'].includes(hash)
  a.classList.toggle('venue-index',home)
  feature.hidden=lib.hidden=!home
  brand.href='#home'
  if(home){
   feature.after(ribbon)
   document.title=t('Race Preview · Florida in 3D','Race Preview · Florida en 3D')
   if(hash==='#collections')extras.scrollIntoView()
   else if(hash==='#library'||hash==='#florida6'||hash==='#sommer')lib.scrollIntoView()
   else window.scrollTo(0,0)
  }else document.querySelector('footer').before(ribbon)
  sync()
 }
 window.addEventListener('hashchange',navigate)
 window.addEventListener('racepreview:course',navigate)
 if(!location.hash)history.replaceState(null,'',location.search+'#home')
 navigate();load()
})()
