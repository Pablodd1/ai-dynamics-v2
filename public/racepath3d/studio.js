// The three sections share one course selection and the existing inquiry dialog.
(()=>{
 const t=tr, el=(tag,cls,copy)=>{const node=document.createElement(tag);node.className=cls;if(copy)node.textContent=copy;return node}
 const q=new URLSearchParams(location.search)
 const theme=['tide','track','journal'].includes(q.get('theme'))?q.get('theme'):'tide'
 document.body.dataset.theme=theme
 const [routes,owners,coach]=document.querySelectorAll('header nav a')
 routes.textContent=t('Find a race','Carreras')
 owners.textContent=t('Race directors','Organizadores')
 coach.textContent=t('Coaching','Entrenamiento')
 $('train').textContent=t('Training plans','Planes')
 const actions=el('div','row director-actions')
 actions.append(btn(t('Watch a sample','Ver un ejemplo'),()=>document.querySelector('.local-demo').scrollIntoView()),btn(t('Preview my course','Vista previa de mi recorrido'),()=>$('courseLab').scrollIntoView()))
 actions.firstChild.className='hot'
 document.querySelector('#directors > p').after(actions)
 const home=document.querySelector('.brand')
 const sync=()=>{
  const focus=!$('training').hidden?coach:!$('directors').hidden?owners:routes
  for(const a of [routes,owners,coach]){if(a===focus)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
  home.href='#'+active.slug
  document.title='Race Preview · '+(focus===routes?label(active):focus.textContent)
  if(focus===coach) refreshPlan()
  if(focus!==routes)document.querySelectorAll('#athlete video').forEach(v=>v.pause())
  if(focus!==owners)document.querySelectorAll('#directors video').forEach(v=>v.pause())
 }
 const intro=el('div','coach-head')
 intro.append(el('small','',t('JAS MIAMI METHOD  /  JASMEL ACOSTA','JAS MIAMI METHOD  /  JASMEL ACOSTA')),
 el('h1','',t('What are you training for?','¿Para qué entrenas?')),
 el('p','',t('Race close to home or travel out of state. Choose your sport and tell us your goal. All levels and distances are welcome, even if your race isn’t in our library.','Compite cerca de casa o en otro estado. Elige tu deporte y cuéntanos tu meta. Todos los niveles y distancias, aunque tu evento no esté en la biblioteca.')))
 const sports=el('div','sports'),input=el('input','')
 input.maxLength=130
 input.placeholder=t('Race, city, distance or date','Evento, ciudad, distancia o fecha')
 const goal=el('label','goal',t('Your event or goal (optional)','Tu evento o meta (opcional)'))
 goal.append(input)
 const select=el('select','');select.id='coachRace'
 select.add(new Option(t('My own event or goal','Mi propio evento o meta'),''))
 for(const x of courses)select.add(new Option(label(x),x.slug))
 const chooser=el('label','race-picker',t('Or choose a race from our library','O elige una carrera de la biblioteca'))
 chooser.append(select)
 let sport=''
 const picks=['HYROX',t('Triathlon','Triatlón'),t('Swimming','Natación'),t('Cycling','Ciclismo'),t('Running','Carrera a pie'),t('Other','Otro')]
 for(const name of picks){
  const b=btn(name,()=>{sport=sport===name?'':name;select.value='';refreshPlan()})
  b.setAttribute('aria-pressed','false')
  sports.append(b)
 }
 const heading=$('target').parentElement
 const original=heading.firstChild.textContent
 function refreshPlan(){
  if(select.value&&select.value!==active.slug)select.value=''
  Array.from(sports.children).forEach((b,i)=>b.setAttribute('aria-pressed',picks[i]===sport))
  if(select.value)return
  heading.firstChild.textContent=sport?t('Coaching for ','Entrenamiento para '):t('Coaching options','Opciones de entrenamiento')
  $('target').textContent=sport
  $('focus').textContent=t('Choose monthly coaching for any distance. Ask about a one-time plan for your event.','Elige entrenamiento mensual para cualquier distancia. Consulta por un plan de pago único para tu evento.')
  options('plans',[
   ['Virtual coaching','$200/month','Any race distance. A personal calendar, weekly feedback, sleep and recovery review, fueling, hydration, supplement guidance, meditation and visualization.'],
   ['Gold Premium','$500/month','Everything in virtual coaching, plus AI-assisted progress monitoring and coach-reviewed race predictions. Pilot inquiries only.']])
 }
 function coursePlan(){
  sport='';input.value=''
  heading.firstChild.textContent=original
  show(courses.find(x=>x.slug===select.value))
  refreshPlan()
 }
 select.onchange=()=>{if(select.value)coursePlan();else refreshPlan()}
 input.oninput=()=>{if(select.value){select.value='';refreshPlan()}}
 $('train').onclick=()=>{select.value=active.slug;coursePlan();location.hash='training'}
 const ask=btn(t('Discuss my goal','Hablar de mi objetivo'),()=>openOffer(t('Coaching for my sport','Entrenamiento para mi deporte'),'Quote on request',true,!select.value))
 ask.className='hot'
 intro.append(sports,goal,ask)
 $('training').firstElementChild.replaceWith(intro)
 intro.after(chooser)
 if(location.hash!=='#sample')$('sample').open=false
 window.coachingGoal=()=>select.value?null:[sport,input.value.trim()].filter(Boolean).join(' · ')
 window.addEventListener('hashchange',sync)
 window.addEventListener('racepreview:course',()=>{select.value='';sync()})
 sync()
 const science=el('div','science')
 science.append(el('h2','',t('What changes with training?','¿Qué cambia al entrenar?')),
 el('p','',t('Endurance training can increase the mitochondria that supply energy in muscle and the capillaries that deliver oxygen. We use peer-reviewed human studies to choose sessions, then compare your pace or power at a similar effort over time. Your response guides the next week.','El entrenamiento de resistencia puede aumentar las mitocondrias que producen energía en el músculo y los capilares que llevan oxígeno. Usamos estudios en humanos revisados por pares para elegir las sesiones. Comparamos tu ritmo o potencia a un esfuerzo similar y ajustamos la próxima semana según tu respuesta.')))
 const grid=el('div','options')
 for(const [heading,copy] of [
 [t('Nutrition and fueling','Nutrición y energía'),t('We look at everyday meals, then rehearse what to eat before, during and after training. For race day, we map fuel and hydration to aid stations, conditions and what your stomach tolerates.','Revisamos tus comidas y practicamos qué comer antes, durante y después de entrenar. Para competir, adaptamos la hidratación y la alimentación a los puestos de abastecimiento, el clima y tu tolerancia digestiva.')],
 [t('Sleep hygiene and recovery','Higiene del sueño y recuperación'),t('We review sleep timing, evening habits and fatigue alongside your training load. If a hard session follows several short nights, we discuss moving it or reducing the effort.','Revisamos horarios de sueño, hábitos nocturnos y fatiga junto con la carga. Si llevas varias noches durmiendo poco, valoramos cambiar de día la sesión exigente o bajar la intensidad.')],
 [t('Supplements and ergogenic aids','Suplementos y ayudas ergogénicas'),t('We check whether studies in athletes like you support a performance benefit. We discuss side effects, contamination and anti-doping risks before considering any product. Medical questions go to your clinician.','Revisamos si los estudios en deportistas como tú respaldan una mejora del rendimiento. Antes de valorar un producto, hablamos de efectos adversos, contaminación y riesgos de dopaje. Las consultas médicas corresponden a tu profesional de salud.')]]){
 const item=el('article','');item.append(el('h3','',heading),el('p','',copy));grid.append(item)}
 science.append(grid)
 $('plans').after(science)
 const test=el('article','home-test')
 test.append(el('small','',t('OPTIONAL ASSESSMENT','EVALUACIÓN OPCIONAL')),el('h2','',t('At-home VO₂ max estimate','Estimación del VO₂ máx. en casa')),
 el('p','',t('Ask about a remote fitness check using a suitable walking or running field test near home. We review the setup, your results and how to repeat it under similar conditions. This estimates aerobic fitness. Direct VO₂ max measurement requires respiratory gas analysis.','Consulta por una evaluación a distancia con una prueba de caminata o carrera cerca de casa. Revisamos la preparación, los resultados y cómo repetirla en condiciones similares. Es una estimación de la capacidad aeróbica. La medición directa requiere analizar los gases respiratorios.')),
 el('p','fine',t('Ask about suitability, availability and price before testing. No maximal effort is requested on this page.','Consulta la idoneidad, la disponibilidad y el precio antes de realizar la prueba. Aquí no se pide un esfuerzo máximo.')),
 btn(t('Ask about home testing','Consultar por la prueba en casa'),()=>openOffer(t('At-home VO₂ max estimate','Estimación del VO₂ máx. en casa'),'Quote on request',true,true)))
 science.after(test)
 $('formNote').textContent=t('RunnerForm Pro helps us review your stride on video. Your coach explains what stands out and gives you one cue to try on your next run.','Con RunnerForm Pro revisamos tu zancada en video. Tu entrenador te explica lo que observa y te propone un ajuste para probar en la próxima carrera.')
 for(const [id,title] of [['39390310',t('Muscle adaptations to training','Adaptaciones musculares al entrenamiento')],['34442050',t('Validity of adult field tests','Validez de las pruebas de campo en adultos')],['29589768',t('IOC consensus on supplements','Consenso del COI sobre suplementos')]]){
 const li=el('li',''),a=el('a','',title);a.href='https://pubmed.ncbi.nlm.nih.gov/'+id+'/';li.append(a);$('training').querySelector('details ul').append(li)}
 const ribbon=el('section','businesses'),bar=el('div','company-head'),rail=el('div','rail'),belt=el('div','belt'),group=el('div','companies')
 const toggle=btn('',()=>{ribbon.classList.toggle('paused');update()})
 function update(){toggle.textContent=ribbon.classList.contains('paused')?t('Play','Reproducir'):t('Pause','Pausar')}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)ribbon.classList.add('paused')
 update();bar.append(el('h2','',t('More from Jasmel Acosta','Más de Jasmel Acosta')),toggle)
 const icons=['','M4 20V4h16v16M2 20h20M8 8h2m4 0h2M8 12h2m4 0h2M10 20v-4h4v4','M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z','M2 13h5l3-9 4 16 3-7h5','M12 3l3 6 6 1-4.5 4.5 1 6-5.5-3-5.5 3 1-6L3 10l6-1Z']
 const services=[t('AI and automation','IA y automatización'),t('Hotel rate insights','Tarifas hoteleras'),t('Medical billing','Facturación médica'),t('Performance coaching','Entrenamiento deportivo'),t('Kids’ content','Contenido infantil')]
 const links=[...$('companyLinks').querySelectorAll('a')]
 links.forEach((a,i)=>{
 const name=a.textContent
 a.replaceChildren()
 const icon=el('span','mark')
 icon.innerHTML=i?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>':'<img alt="" src="/ai-dynamic-tile-logo.svg">'
 const info=el('span','',name);info.append(el('span','service',services[i]));a.append(icon,info)
 group.append(a)})
 $('companyLinks').remove()
 belt.append(group)
 for(let i=0;i<2;i++){const copy=group.cloneNode(true);copy.setAttribute('aria-hidden','true');copy.querySelectorAll('a').forEach(a=>{a.tabIndex=-1;a.addEventListener('mousedown',e=>e.preventDefault())});belt.append(copy)}
 rail.append(belt);ribbon.append(bar,rail);document.querySelector('footer').append(ribbon)
})()
