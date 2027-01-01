(()=>{
 const t=tr,box=$('rates'),brief=$('directorBrief'),mode=brief.elements.namedItem('mode')
 const money=n=>'$'+(n/100).toFixed(2)
 const types=[
  [t('Course video','Video del recorrido'),499,699,t('A vertical route preview for your event page and social channels.','Un video vertical para la página y las redes de tu evento.')],
  [t('Expo presentation','Presentación para la expo'),599,699,t('A widescreen loop for TVs at packet pickup or your expo booth.','Un video horizontal en bucle para pantallas en la expo o la entrega de dorsales.')],
  [t('Update','Actualización'),299,299,t('One round of changes after delivery. Only count distances that change.','Una ronda de cambios tras la entrega. Cuenta solo las distancias modificadas.')]]
 const custom=t('First-person 3D race film','Video 3D en primera persona')
 const distances=['5K','10K',t('Half marathon','Medio maratón'),t('Marathon','Maratón')]
 document.querySelector('.halfprice').remove()
 document.querySelector('.director-actions').after(box)
 box.innerHTML=`<div class="price-sheet">
 <div class="price-heading"><h2>${t('One event, priced by distance','Un evento, precio por distancia')}</h2><small>USD · ${t('Pilot rates','Tarifas piloto')}</small></div>
 <p>${t('Choose one format for your event. Each distance gets its own file.','Elige un formato para tu evento. Cada distancia recibe su propio archivo.')}</p>
 <div class="rate-grid" id="rateChoices">${types.map(([name,a,b,desc],i)=>`<button type="button" aria-pressed="${i===0}"><span>${name}</span><strong>${money(a)}</strong><em>${i===2?t('Per changed distance','Por distancia modificada'):money(b)+t(' with sponsors',' con patrocinadores')}</em><span class="rate-description">${desc}</span></button>`).join('')}</div>
 <fieldset><legend>${t('Which distances?','¿Qué distancias?')}</legend>
 ${distances.map((d,i)=>`<label><input type="checkbox" value="${d}" ${i?'':'checked'}>${d}</label>`).join('')}
 <label>${t('Other distances','Otras distancias')} <input type="number" min="0" step="1" value="0" id="moreDistances"></label></fieldset>
 <label class="sponsor-choice"><input type="checkbox" id="sponsorSlate"><span id="sponsorCost"></span></label>
 <div class="rate-total"><div><small id="calculation"></small><output aria-live="polite" id="cost"></output></div><button class="hot" id="askRate">${t('Request these videos','Solicitar estos videos')} →</button></div>
 <p class="fine">${t('Standard production uses your confirmed map or GPX. Send one ready-to-use graphic for all sponsors. Social posting, custom editing, equipment and on-site work are separate.','Usamos tu mapa o GPX confirmado. Envía una imagen lista con todos los patrocinadores. La publicación en redes, la edición personalizada, el equipo y el trabajo presencial se cotizan aparte.')}</p>
 <p class="fine">${t(`A 5K and 10K cost ${money(types[0][1]*2)} for two course videos. If only the 10K changes later, the update is ${money(types[2][1])}. We correct our own mistakes free of charge.`,`Los videos de 5K y 10K cuestan ${money(types[0][1]*2)} en total. Si después cambia solo el 10K, la actualización cuesta ${money(types[2][1])}. Corregimos nuestros errores sin costo.`)}</p></div>
 <article class="pov"><small>${t('Custom quote','Cotización personalizada')}</small><h2>${custom}</h2>
 <p>${t('Show athletes the start, turns and finish from a racer’s point of view. We combine a 3D course model with footage from your actual race. Send a sample you have permission to use, the route and your display or headset model. We’ll confirm what can be shown in stereo and quote the project before work begins.','Muestra la salida, los giros y la meta desde la perspectiva de quien compite. Combinamos un modelo 3D del recorrido con grabaciones reales de tu carrera. Comparte una muestra autorizada, la ruta y el modelo de pantalla o visor. Confirmaremos qué se puede mostrar en estéreo y el precio antes de empezar.')}</p>
 <button class="hot" id="askPOV">${t('Contact Jasmel','Contactar a Jasmel')} →</button></article>`
 $('reviewProcess').querySelector('p').textContent=t(`We send a private proof. Check the route, date and sponsor artwork before approval. A later change costs ${money(types[2][1])} per affected distance per round. A new distance or edition is a new order. Public posting requires separate approval.`,`Enviamos una muestra privada. Revisa el recorrido, la fecha y los patrocinadores antes de aprobar. Cada ronda posterior cuesta ${money(types[2][1])} por distancia modificada. Otra distancia o edición es un pedido nuevo. Publicar requiere autorización aparte.`)
 const choices=[...box.querySelectorAll('.rate-grid button')],extra=$('moreDistances'),sponsor=$('sponsorSlate')
 let kind=0,previous=''
 const quoteOption=new Option('','')
 mode.append(quoteOption)
 quoteOption.hidden=true
 function selection(){
  const names=[...box.querySelectorAll('fieldset input:checked')].map(x=>x.value)
  const other=extra.valueAsNumber||0,count=names.length+other
  const branded=kind!==2&&sponsor.checked
  const unit=types[kind][branded?2:1], total=count*unit
  const valid=extra.validity.valid&&Number.isSafeInteger(total)&&count>0
  const detail=types[kind][0]+(branded?t(' with sponsors',' con patrocinadores'):'')
  return {valid,detail,calc:count+' × '+money(unit),total:money(total),list:[...names,...(other?[other+t(' other',' más')]:[])].join(', ')}
 }
 function refresh(){
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',i===kind))
  sponsor.parentElement.hidden=kind===2
  const surcharge=money(types[kind][2]-types[kind][1])
  $('sponsorCost').textContent=t('Include one approved sponsor panel (+'+surcharge+' per distance)','Incluir una pantalla de patrocinadores aprobada (+'+surcharge+' por distancia)')
  const s=selection()
  $('calculation').textContent=s.valid?s.detail+' · '+s.calc:t('Choose at least one distance','Elige al menos una distancia')
  $('cost').textContent=s.valid?s.total:'—'
  $('askRate').disabled=!s.valid
  $('askRate').textContent=(kind===2?t('Request an update','Solicitar actualización'):t('Request a private review','Solicitar revisión privada'))+' →'
 }
 choices.forEach((b,i)=>b.onclick=()=>{kind=i;refresh()})
 box.oninput=refresh
 function request(pov){
  const s=selection()
  if(!pov&&!s.valid)return
  const field=brief.elements.namedItem('distance')
  const label=pov?custom+' · '+t('Custom quote','Cotización personalizada'):s.detail+' · '+s.calc+' = '+s.total+' USD · '+s.list
  quoteOption.textContent=quoteOption.value=label
  quoteOption.hidden=false;mode.value=label
  if(!field.value||field.value===previous)field.value=previous=pov?'':s.list

  $('briefBox').open=true
  $('briefBox').scrollIntoView({block:'start'})
  brief.elements.namedItem('name').focus({preventScroll:true})
 }
 $('askRate').onclick=()=>request(false)
 $('askPOV').onclick=()=>request(true)
 refresh()
})()
