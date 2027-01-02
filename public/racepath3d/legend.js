// Same key for the interactive library, watch pages and director brief.
// A film's visual conventions belong to its edit, not just to its sport.
const CourseKey = (() => {
  const sports = [
    ['road','Road running & walking','Carrera y caminata en asfalto','M4 21 9 3m6 0 5 18M12 5v3m0 4v3m0 4v2',
      'Which turn separates the distances? Mark the turnaround and count every lap before the finish.',
      '¿Dónde se separan las distancias? Marca el retorno e indica cuántas vueltas hay antes de la meta.'],
    ['trail','Trail running & hiking','Carrera de montaña y senderismo','M2 20 9 5l4 8 3-6 6 13ZM6 12l3-1 2 2',
      'Name the fork and the trail marker to follow. Identify the source and units for elevation gain.',
      'Identifica la bifurcación y la señal del sendero. Indica la fuente y la unidad del desnivel positivo.'],
    ['bike','Cycling, time trials & MTB','Ciclismo, contrarreloj y MTB','M10 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm12 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM6 16l4-8h5l3 8M13 5h2v3M7 8h3l2 6',
      'Check the start ramp or line, road surface changes, turnaround and lap split. For a time trial, confirm the timing lines.',
      'Verifica la rampa o línea de salida, los cambios de superficie, el retorno y el desvío de vuelta. En contrarreloj, confirma las líneas de cronometraje.'],
    ['swim','Open-water swimming','Natación en aguas abiertas','M2 15q2 2 5 0t5 0 5 0 5 0M2 20q2 2 5 0t5 0 5 0 5 0M5 12l6-9 3 9ZM11 3V1',
      'Locate the start and exit from shore. Confirm buoy order, which side to pass on and whether each loop includes a beach exit.',
      'Ubica la salida y la llegada desde la orilla. Confirma el orden de las boyas, por qué lado pasarlas y si se sale a la playa en cada vuelta.'],
    ['multi','Triathlon & duathlon','Triatlón y duatlón','M3 6h17l-3-3m3 3-3 3M21 12H4l3-3m-3 3 3 3M3 18h17l-3-3m3 3-3 3',
      'Trace each leg separately. Check transition entrances and exits, mount and dismount lines, and the lap count for each distance.',
      'Revisa cada segmento por separado. Verifica accesos a transición, líneas de montaje y desmontaje y vueltas por distancia.'],
    ['paddle','Kayak, SUP & rowing','Kayak, surf de remo y remo','M3 3l5 1 2 4-2 2-4-2ZM9 9l6 6m6 6-5-1-2-4 2-2 4 2ZM2 17q2 2 5 0t4 0',
      'Identify the launch and landing, turn marks, lanes and any sections carried on foot. Check the direction of each loop.',
      'Identifica el embarque y el desembarque, las boyas de giro, los carriles y los porteos a pie. Verifica el sentido de cada vuelta.'],
    ['dive','Scuba, freediving & snorkeling','Buceo, apnea y esnórquel','M3 11Q3 8 6 8h12q3 0 3 3v5q0 3-4 3l-5-4-5 4q-4 0-4-3ZM7 12h1m11-8h2M14 3h1',
      'Name the reef or wreck and credit the operator or site authority. Label the date and source of any depth data. Use a site overview only, never for navigation or dive planning.',
      'Identifica el arrecife o naufragio y cita al operador o a la autoridad local. Indica fecha y fuente de las profundidades. Vista general únicamente. Nunca la uses para navegar ni planificar inmersiones.'],
    ['obstacle','Obstacle & adventure races','Carreras de obstáculos y aventura','M4 21V6h16v15M4 10h16M8 6v4m8-4v4M2 21h5m10 0h5',
      'Check the obstacle sequence, checkpoint numbers and any alternate paths for each division. Keep undisclosed checkpoints off the map.',
      'Verifica el orden de los obstáculos, los controles y los caminos alternativos por categoría. Omite los controles que aún no se han publicado.'],
    ['snow','Skiing & snow sports','Esquí y deportes de nieve','M3 3l14 17q3 3 5-1M9 3l12 14M2 20 15 5M3 14l5 4',
      'Confirm gate order, course boundaries and finish area with the event team. Label the edition and leave live trail conditions to the venue.',
      'Confirma el orden de las puertas, los límites y la llegada con la organización. Indica la edición y consulta las condiciones actuales con la estación.'],
    ['other','Other outdoor sports','Otros deportes al aire libre','M5 22V3m0 1q4-3 8 0t7 0v10q-4 3-8 0t-7 0',
      'Send a dated map, the start and finish, any mandatory stops and the names used locally. Flag every section still under review.',
      'Envía un mapa fechado, la salida y la meta, las paradas obligatorias y los nombres locales. Señala los tramos pendientes de revisión.']
  ]
  const svg = body => '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
  const icon = path => svg('<path d="'+path+'"/>')
  const colors = {mint:'#58ebd4',white:'#fff',gold:'#ffd34d',coral:'#ff805e',sky:'#7bddff'}
  const dot = c => svg('<circle cx="12" cy="12" r="6" stroke="#07171e" fill="'+colors[c]+'"/>')
  const line = c => svg('<path d="M3 18 10 8l5 5 6-8" stroke-width="3.4" stroke="'+colors[c]+'"/>')
  const item = (symbol,label) => '<li><span>'+symbol+'</span>'+label+'</li>'
  const lang = es => (a,b) => es ? b : a
  const sport = x => x.segment==='Swim'?'swim':x.segment==='Bike'?'bike':x.sport==='Running'?(x.stats[1]==='Trail'?'trail':'road'):['Triathlon','Duathlon'].includes(x.sport)?'multi':'other'
  const url = es => '/racepath3d/'+(es?'es':'en')+'/legend.html'
  function render(x,es){
    const t=lang(es), group=sport(x), items=[]
    let caution=''
    if(x.landmarks || x.air || x.sport==='Running'){
      items.push(item(dot(x.landmarks?'coral':x.air?'white':'mint'),t('Simulated position','Posición simulada')),
        item(line('mint'),t('Covered','Tramo recorrido')),item(line(x.air&&!x.landmarks?'gold':'white'),t('Ahead','Por recorrer')))
      if(group==='swim') items.push(item(svg('<path d="M4 19 12 4l8 15Z" fill="#ff7645" stroke="#ff7645"/>'),t('Approximate buoy','Boya aproximada')))
      if(x.elevation) items.push(item(icon('M2 19h20M3 15l5-8 5 7 4-5 4 6'),t('Estimated elevation','Elevación estimada')))
    } else if(x.slug.startsWith('go-') || ['ftsprint','ftintl'].includes(x.slug)){
      const fort=x.slug.startsWith('ft')
      if(x.sport!=='Duathlon') items.push(item(line(fort?'sky':'mint'),t('Swim','Natación')))
      items.push(item(line('gold'),t('Bike','Ciclismo')),item(line(fort?'mint':'coral'),t('Run','Carrera a pie')))
      caution=x.slug==='go-duathlon'?t('The opening mile has no mapped route. The run line shows the final leg.','La primera milla no está trazada. La línea de carrera muestra el tramo final.'):
        ['go-olympic','ftintl'].includes(x.slug)?t('The film shows one loop. Complete two bike laps and two run laps for this distance.','El video muestra una vuelta. Esta distancia incluye dos vueltas en bici y dos a pie.'):''
    } else if(['quarter','half','lasolas','sprint','intermediate','trimiami'].includes(x.slug)){
      items.push(item(dot('white'),t('Simulated position','Posición simulada')),item(line('mint'),t('Course line','Trazado')))
      if(x.slug!=='trimiami') items.push(item('D+',t('Estimated ascent','Desnivel positivo estimado')))
    } else return ''
    if(x.slug==='girlzswim') caution=t('The 2027 listing says 440 yd. The shape comes from the 2026 diagram. Check the buoy order and passing sides at the briefing.','La ficha de 2027 indica 440 yardas. El trazado usa el esquema de 2026. Confirma el orden de las boyas y por qué lado pasarlas en la charla previa.')
    if(x.slug==='nonaswim') caution=t('Swim leg from the 2026 edition. Buoy placement may change.','Tramo de natación de la edición de 2026. Las boyas pueden cambiar de posición.')
    if(x.slug==='clermontbike') caution=t('Bike leg based on the organizer’s 2024 map. Check the latest turn into transition.','Tramo ciclista basado en el mapa de 2024. Confirma el giro hacia la transición.')
    return `<aside class="ck-film"><div><strong>${t('In this film','En este video')}</strong><a href="${url(es)}#${group}">${t('Sport guide','Guía por deporte')} ↗</a></div><ul>${items.join('')}</ul>${caution?'<p>'+caution+'</p>':''}</aside>`
  }
  function guide(es){
    const t=lang(es)
    const example=[
      item(dot('white'),t('Simulated position','Posición simulada')),
      item(line('mint'),t('Covered','Tramo recorrido')),
      item(line('gold'),t('Ahead','Por recorrer')),
      item(svg('<path d="M4 19 12 4l8 15Z" fill="#ff7645" stroke="#ff7645"/>'),t('Approximate buoy','Boya aproximada'))
    ].join('')
    return `<div class="ck-guide">
      <small>Race Preview / ${t('Field guide','Guía de campo')}</small>
      <h1>${t('How to read a course film','Cómo leer un recorrido en video')}</h1>
      <p>${t('Start with the key beside your film. On a swim, a line can show how far you’ve gone. In a triathlon, the color can tell you which leg you’re watching.','Mira primero la leyenda de tu video. En natación, la línea puede indicar cuánto has avanzado. En un triatlón, el color puede identificar el segmento.')}</p>
      <section class="ck-demo"><div>
      <small>${t('Open water · Example','Aguas abiertas · Ejemplo')}</small>
      <h2>Girlz on Fire</h2>
      <p>${t('Follow the white dot. The 2027 listing gives 440 yards. The film uses the 2026 diagram, so confirm the buoy positions at the briefing.','Sigue el punto blanco. La ficha de 2027 indica 440 yardas. El video usa el esquema de 2026. Confirma la ubicación de las boyas en la charla previa.')}</p>
      <a href="/racepath3d?lang=${es?'es':'en'}#girlzswim">${t('See the swim','Ver la natación')} →</a></div>
      <div><svg viewBox="0 0 360 135" aria-hidden="true" fill="none" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
      <path stroke="#214453" stroke-width="1" d="M0 35H360M0 75H360M0 115H360M60 0V135M120 0V135M180 0V135M240 0V135M300 0V135"/>
      <path stroke="#58ebd4" d="M283 103 258 17 191 30"/><path stroke="#ffd34d" d="M191 30 124 43 174 122"/>
      <path fill="#ff7645" d="M114 51l10-19 10 19ZM248 25l10-19 10 19Z"/><circle fill="white" stroke="#091f28" cx="191" cy="30" r="10"/>
      <path stroke="#58ebd4" stroke-width="3" d="m263 68 7-11 11 6"/><path stroke="#ffd34d" stroke-width="3" d="m137 83 14 3 3-13"/>
      <circle cx="283" cy="103" r="6" fill="#58ebd4"/><rect x="167" y="115" width="14" height="14" fill="#ffd34d"/></svg>
      <ul>${example}</ul><span>${t('Illustration only · No scale or bearings','Solo ilustración · Sin escala ni rumbos')}</span></div></section>
      <h2>${t('What the map can tell you','Qué indica el mapa')}</h2>
      <div class="ck-status">${[
        [icon('M4 12l5 5L20 6'),t('Published','Publicado'),t('A dated organizer map or listing supports this detail. Check the year and distance.','Un mapa o una ficha de la organización respalda este dato. Revisa el año y la distancia.')],
        [icon('M3 9q4-4 9 0t9 0M3 15q4-4 9 0t9 0'),t('Estimated','Estimado'),t('Lines, positions and elevation can be modeled. Temperatures from past years are historical.','Las líneas, posiciones y elevaciones pueden ser aproximadas. Las temperaturas de años anteriores son históricas.')],
        [icon('M7 8a5 5 0 1 1 7 5q-2 1-2 3m0 4v.2'),t('To confirm','Por confirmar'),t('A missing segment or conflicting source needs a fresh check with the organizer.','Si falta un tramo o las fuentes difieren, consulta a la organización.')]
      ].map(([symbol,label,copy])=>`<div>${symbol}<strong>${label}</strong><p>${copy}</p></div>`).join('')}</div>
      <h2>${t('Checks by sport','Qué verificar por deporte')}</h2>
      <p>${t('Use these prompts to review a film or send us a route. The library covers a selection of these sports.','Usa estas preguntas para revisar un video o enviarnos un recorrido. La biblioteca incluye una selección de estos deportes.')}</p>
      <div class="ck-sports">${sports.map(([id,en,sp,d,a,b])=>`<section id="${id}">${icon(d)}<div><h3>${t(en,sp)}</h3><p>${t(a,b)}</p></div></section>`).join('')}</div>
      <a class="action" href="/racepath3d?lang=${es?'es':'en'}#directors">${t('Request a private review','Solicitar una revisión privada')} →</a>
    </div>`
  }
  function brief(form,es){
    const t=lang(es), notes=form.elements.notes
    const box=document.createElement('div')
    box.className='ck-brief'
    box.innerHTML=`<label>${t('Sport (optional)','Deporte (opcional)')}<select aria-describedby="sportPrompt"><option value="">${t('Choose a sport for map tips','Elige un deporte para ver sugerencias')}</option>${sports.map(([id,en,sp])=>'<option value="'+id+'">'+t(en,sp)+'</option>').join('')}</select></label><p aria-live="polite" id="sportPrompt"></p><a href="${url(es)}" target="_blank" rel="noopener">${t('All sport checks','Ver todos los deportes')} ↗</a>`
    notes.closest('label').before(box)
    const picker=box.querySelector('select'), hint=box.querySelector('p')
    const refresh=()=>{
      const row=sports.find(v=>v[0]===picker.value)
      hint.textContent=row?t(row[4],row[5]):t('Include the map year and flag anything still unconfirmed.','Incluye el año del mapa y señala lo que sigue por confirmar.')
      const prefix=row?t(row[1],row[2])+' — ':''
      notes.maxLength=1000-prefix.length
      notes.setCustomValidity(notes.value.length>notes.maxLength?t('Shorten the notes to fit the sport name.','Acorta las notas para incluir el deporte.'):'')
      box.querySelector('a').href=url(es)+(row?'#'+row[0]:'')
    }
    picker.addEventListener('change',refresh)
    notes.addEventListener('input',()=>{if(notes.validity.customError)refresh()})
    form.addEventListener('reset',()=>queueMicrotask(refresh))
    form.addEventListener('formdata',e=>{
      if(picker.value) e.formData.set('notes',picker.selectedOptions[0].textContent+' — '+notes.value)
    })
    refresh()
  }
  return {render,guide,brief}
})()
