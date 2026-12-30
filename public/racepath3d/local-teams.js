// Only add a race when the organizer names its own accounts or its providers.
// Each slug belongs to a specific edition. Do not carry suppliers into later years.
(()=>{
 const t=tr
 const integrity=['higgs5','keyhalf','sprint','intermediate','trimiami','lasolas','half','quarter']
 const game=['treasure13','singer10','treasure26','singer13','mlk5','mlk10','go-sprint','go-duathlon','go-olympic']
 const local=document.createElement('aside')
 local.className='local-credit'
 $('channels').parentElement.after(local)
 function showCredits(){
  const slug=active.slug
  local.replaceChildren()
  local.hidden=true
  const add=(name,href)=>{
   const link=document.createElement('a')
   link.target='_blank';link.rel='noopener';link.href=href
   link.textContent=name+' ↗'
   local.append(link)
  }
  if(integrity.includes(slug)){
   add('Integrity Multisport','https://www.instagram.com/integritymultisportinc/')
   add(t('Timing & scoring','Cronometraje y resultados'),'https://integritymultisport.com/timing-scoring/')
  }else if(game.includes(slug)){
   add('Game On! Race Events','https://www.instagram.com/gameonraceevents/')
  }else if(['miami13','miami26','tropical5'].includes(slug)){
   add('Life Time Miami Marathon','https://www.instagram.com/themiamimarathon/')
   add(slug==='tropical5'?t('Weekend results & photos','Resultados y fotos del fin de semana'):t('Timing · Raceplace Events','Cronometraje · Raceplace Events'),'https://www.themiamimarathon.com/results/')
   if(slug!=='tropical5')add(t('Race photos · MarathonFoto','Fotos de la carrera · MarathonFoto'),'https://www.instagram.com/marathonfoto/')
  }else return
  const h=document.createElement('strong')
  h.textContent=t('Race contacts','Contactos del evento')
  local.prepend(h)
  const note=document.createElement('span')
  note.textContent=t('Independent preview by Jasmel Acosta. These links identify the event team. No endorsement is implied.','Vista previa independiente de Jasmel Acosta. Estos enlaces identifican al equipo de la carrera y no implican su respaldo.')
  local.append(note)
  const brief=document.createElement('a')
  brief.href='#directors'
  brief.textContent=t('Work on this race? Review a sample or request a correction →','¿Trabajas en este evento? Mira un ejemplo o solicita una corrección →')
  local.append(brief);local.hidden=false
 }
 showCredits()
 window.addEventListener('racepreview:course',showCredits)
 const demo=document.createElement('article')
 demo.className='local-demo'
 demo.innerHTML=`<video playsinline controls preload="none" poster="/racepath3d/tropical5-tile.webp" aria-label="${t('Tropical 5K course example','Ejemplo del recorrido Tropical 5K')}" src="/racepath3d/tropical5.mp4">
  <track kind="subtitles" srclang="en" label="English" src="/racepath3d/tropical5.en.vtt">
  <track kind="subtitles" srclang="es" label="Español" src="/racepath3d/tropical5.es.vtt" ${es?'default':''}>
 </video><div><small>${t('MIAMI  /  29-SECOND SAMPLE','MIAMI  /  EJEMPLO DE 29 SEGUNDOS')}</small>
 <h2>${t('Watch the turn onto Alton Road.','Mira el giro hacia Alton Road.')}</h2>
 <p>${t('At 0:19 the route leaves the causeway. A runner sees the turn, the marina and how much ground is left.','En el segundo 19 la ruta sale de la calzada. El corredor ve el giro, la marina y cuánto le falta para llegar.')}</p>
 <p>${t('Directing a race? Send a map and the turn people ask about. Timing a race? Mark the mats and lap splits. Shooting the finish? Share a gallery link or a photo you have permission to use and tell me how to credit it.','¿Organizas la carrera? Envíame el mapa y el giro que genera dudas. Si te encargas del cronometraje, marca los tapetes y las vueltas. Si haces fotos, envíame la galería o una foto con permiso de uso e indica cómo dar el crédito.')}</p>
 <div class="row"><button class="hot" id="requestBrief">${t('Send a map for private review','Enviar mapa para revisión privada')}</button>
 <a href="https://ig.me/m/racepreview" target="_blank" rel="noopener">${t('Send a correction or photo credit','Enviar corrección o crédito')} ↗</a></div>
 <p class="fine">${t('Independent example. Route and elevation are approximate. New client films go to your team for approval before publication.','Ejemplo independiente. Ruta y elevación aproximadas. Tu equipo revisa y aprueba los videos encargados antes de su publicación.')}</p>
 <a href="#tropical5">${t('See route sources and elevation','Ver fuentes y elevación')} →</a></div>`
 document.querySelector('#directors .halfprice').before(demo)
 $('requestBrief').onclick=()=>{
  $('briefBox').open=true
  $('directorBrief').elements.namedItem('name').focus({preventScroll:true})
  $('briefBox').scrollIntoView({block:'start'})
 }
 window.addEventListener('hashchange',()=>demo.querySelector('video').pause())
})()
