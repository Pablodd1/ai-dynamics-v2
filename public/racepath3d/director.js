(()=>{
const t=tr,q=id=>document.getElementById(id),base=document.querySelector('#directors .halfprice'),booth=document.querySelector('#directors .view3d')
booth.insertAdjacentHTML('afterend',`<details><summary>${t('Can I use a Meta Quest gaming headset?','¿Puedo usar un visor de realidad virtual Meta Quest?')}</summary><p>${t('The Miami demo uses inexpensive red/cyan glasses on a regular TV. For a headset experience, tell us which Meta Quest (formerly Oculus) you have. We’ll check the model and playback setup before quoting a separate VR pilot. Please wait for confirmation before buying hardware.','La demo de Miami usa gafas rojas y cian con una pantalla normal. Para una experiencia inmersiva, dinos qué modelo de Meta Quest (antes Oculus) tienes. Revisaremos el equipo y el reproductor antes de cotizar una prueba de realidad virtual por separado. Espera nuestra confirmación antes de comprar.')}</p><a href="https://www.meta.com/quest/compare/" target="_blank" rel="noopener">${t('Compare Quest headsets at Meta','Comparar visores en Meta')} ↗</a></details>`)
base.insertAdjacentHTML('afterend',`<style>
#courseLab{margin:24px 0;padding:clamp(14px,3vw,34px);background:white;border:1px solid var(--edge);border-radius:22px}
#courseLab h2{margin:8px 0 12px}#courseLab .duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:center}#courseLab label{display:block;font-weight:600;margin:9px 0}
#courseLab :is(input:not([type=checkbox]),select,textarea){width:100%;display:block;margin:4px 0;min-width:0;font-weight:400}#courseLab input[type=range]{accent-color:#6340a1;padding:0;cursor:pointer}
#courseLab svg{width:100%;display:block;border-radius:14px}#courseLab output{display:block;font-size:clamp(18px,2.1vw,26px);font-weight:bold;letter-spacing:-.03em;margin:8px 0}
#courseLab summary{cursor:pointer;font-weight:700}#courseLab [role=status]{color:#753713;overflow-wrap:anywhere}#courseLab .line{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between}
@media(max-width:740px){#courseLab .duo{grid-template-columns:1fr;gap:6px}#courseLab button{font-size:14px}}
</style><article id="courseLab"><small>${t('INTERACTIVE COURSE MAP','MAPA INTERACTIVO')}</small><h2>${t('Where does the climb start?','¿Dónde empieza la subida?')}</h2>
<div class="duo"><div><svg id="trail" viewBox="0 0 420 280" role="img" aria-label="${t('Course outline, north up','Recorrido con el norte arriba')}" style="background:#272039"></svg></div>
<div><label>${t('Explore a GPX track','Explora una ruta GPX')}<select id="exampleTrack">${['Half Marathon','10K','5K'].map((v,i)=>'<option value="'+i+'" '+(i===1?'selected':'')+'>Silver Springs · '+(i?v:t(v,'Medio maratón'))+'</option>').join('')}</select></label>
<output id="reading"></output><svg id="hill" viewBox="0 0 400 105" style="background:#faf8ff"></svg>
<label>${t('Drag to follow the route','Desliza para seguir la ruta')}<input type="range" min="0" value="0" id="station"></label>
<div class="line"><button id="drive"></button><button id="convert"></button></div></div></div>
<p class="fine" id="provenance"></p>
<label>${t('Preview your own GPX','Ver tu propio GPX')}<input type="file" id="localTrack" accept=".gpx"></label>
<p class="fine">${t('One continuous track, up to 3 MB and 30,000 points. Preview stays on this device. Only submit a race route you’re authorized to share.','Un solo tramo continuo de hasta 3 MB y 30.000 puntos. La vista previa se queda en tu dispositivo. Envía solo rutas que tengas permiso de compartir.')}</p>
<p role="status" id="fileReport"></p>
<details id="briefBox"><summary>${t('Send a course for private review','Enviar un recorrido para revisión privada')} ↓</summary>
<form id="directorBrief"><div class="duo">${[['name','Your name','Tu nombre'],['email','Email','Correo electrónico','email'],['event','Event name','Nombre del evento'],['date','Race date','Fecha','date'],['venue','Venue and local start time','Lugar y hora local'],['distance','Distance and laps','Distancia y vueltas']].map(([k,a,b,type])=>'<label>'+t(a,b)+'<input required maxlength="180" name="'+k+'" type="'+(type||'text')+'"></label>').join('')}</div>
<label>${t('Interested in','Me interesa')}<select name="mode"><option>${t('3D course film','Video 3D')}</option><option>${t('TV and red/cyan glasses','TV con gafas rojas y cian')}</option><option>Meta Quest / VR</option><option>${t('Race footage edit','Edición de grabaciones')}</option></select></label>
<label>${t('Map link if no GPX is selected','Enlace del mapa si no has elegido un GPX')}<input name="link" type="url" pattern="https://.+" placeholder="https://" maxlength="1000"></label>
<label>${t('Start, finish, tricky turns, equipment and deadline','Salida, meta, giros difíciles, equipo y fecha de entrega')}<textarea required rows="3" name="notes" maxlength="1000"></textarea></label><input hidden name="companySite" tabindex="-1" autocomplete="off">
<p id="attach"></p><label><input type="checkbox" name="consent" required> ${t('I have permission to email these details and the selected route coordinates and elevations to Jasmel for a private review. Publication requires separate approval.','Tengo permiso para enviar por correo a Jasmel estos datos y las coordenadas y elevaciones seleccionadas para revisión privada. Publicar requiere otra autorización.')}</label>
<button class="hot" id="submitCourse">${t('Send for review','Enviar para revisión')}</button><p role="status" id="receipt"></p></form></details></article>`)
let examples=[],pts=[],d=[],pos=0,timer,metric=es,custom=null,started=Date.now(),busy=false
const sel=q('exampleTrack'),file=q('localTrack'),slider=q('station'),form=q('directorBrief'),fmt=n=>n.toLocaleString(es?'es-ES':'en-US',{maximumFractionDigits:2}),dist=x=>fmt(x/(metric?1000:1609.344))+(metric?' km':' mi')
function pause(){clearInterval(timer);timer=null;q('drive').textContent=t('▶ Play route','▶ Ver ruta')}
function draw(){
 if(!pts.length)return
 const [x,y,h]=pts[pos]
 q('cursorMap').setAttribute('cx',x);q('cursorMap').setAttribute('cy',y)
 q('cursorEle').setAttribute('x',5+390*d[pos]/d.at(-1))
 q('reading').textContent=dist(d[pos])+' / '+dist(d.at(-1))+' · '+(h==null?t('No elevation','Sin elevación'):Math.round(h*(metric?1:3.28084))+(metric?' m':' ft'))
 slider.value=pos;q('convert').textContent=metric?'mi / ft':'km / m'
}
function load(track){
 pause();pos=0;d=[0]
 const rad=Math.PI/180,cos=Math.cos(track[0][0]*rad),xx=[],yy=[],zz=[]
 track.forEach(([a,b,z],i)=>{xx.push(b*cos);yy.push(-a);zz.push(z);if(i){const [u,v]=track[i-1];d.push(d[i-1]+12742000*Math.asin(Math.min(1,Math.hypot(Math.sin((a-u)*rad/2),Math.sqrt(Math.cos(a*rad)*Math.cos(u*rad))*Math.sin((b-v)*rad/2)))))}})
 if(!Number.isFinite(d.at(-1))||d.at(-1)<1)throw Error()
 const l=Math.min(...xx),w=Math.max(...xx)-l,top=Math.min(...yy),height=Math.max(...yy)-top,s=Math.min(356/w,213/height)
 pts=track.map((p,i)=>[210+s*(xx[i]-l-w/2),143+s*(yy[i]-top-height/2),p[2]])
 const line=pts.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' ')
 q('trail').innerHTML='<text x="18" y="30" fill="white">↑ N</text><polyline points="'+line+'" stroke="#c4b2ff" stroke-width="4" stroke-linejoin="round" fill="none"/><circle cx="'+pts[0][0]+'" cy="'+pts[0][1]+'" r="6" fill="#fff"/><circle id="cursorMap" r="8" fill="#ff693d" stroke="white" stroke-width="2"/>'
 const min=Math.min(...zz),max=Math.max(...zz),ok=zz.every(Number.isFinite)
 const chart=ok?'<path d="M5 101 L'+zz.map((z,i)=>(5+390*d[i]/d.at(-1)).toFixed(2)+' '+(94-78*(z-min)/Math.max(max-min,1)).toFixed(2)).join(' L')+' L395 101" fill="#e6e1fa" stroke="#6242a4" stroke-width="2"/>':'<text x="14" y="56">'+t('Incomplete elevation data','Datos de elevación incompletos')+'</text>'
 q('hill').innerHTML=chart+'<rect id="cursorEle" width="3" height="105" fill="#ff693d"/>'
 slider.max=pts.length-1
 q('provenance').textContent=(sel.value==='own'?t('Your GPX','Tu GPX'):'Sommer Sports · Silver Springs 2026 · Plotaroute GPX')+t(' — Approximate track distance and recorded elevations. Playback follows the file. No live GPS tracking.',' — Distancia aproximada y elevaciones del archivo. Reproducción sin seguimiento GPS en vivo.')
 draw()
}
slider.oninput=()=>{pause();pos=+slider.value;draw()}
q('convert').onclick=()=>{metric=!metric;draw()}
q('drive').onclick=()=>{
 if(timer)return pause()
 if(!pts.length)return
 if(pos===pts.length-1)pos=0
 const start=performance.now(),offset=d[pos]
 q('drive').textContent=t('Pause','Pausa')
 timer=setInterval(()=>{const to=offset+(performance.now()-start)*d.at(-1)/40000
 while(pos<pts.length-1&&d[pos+1]<=to)pos++
 draw();if(pos===pts.length-1)pause()},50)
}
function attach(){
 const own=sel.value==='own'&&custom
 form.elements.link.required=!own
 q('attach').textContent=own?t('Attached GPX · ','GPX adjunto · ')+file.files[0].name:t('No file attached. Sample routes are never submitted.','Sin adjunto. Las rutas de ejemplo nunca se envían.')
 form.elements.consent.checked=false
}
sel.onchange=()=>{attach();if(sel.value==='own')load(custom);else if(examples.length)load(examples[sel.value])}
attach()
fetch('/racepath3d/silver.json').then(r=>r.json()).then(a=>{examples=a;if(!custom)sel.onchange()}).catch(()=>q('fileReport').textContent=t('Samples unavailable. Try a GPX file.','Ejemplos no disponibles. Prueba con un GPX.'))
file.onchange=async()=>{
 const f=file.files[0];if(!f)return
 q('fileReport').textContent='';q('submitCourse').disabled=true;file.disabled=true
 try{
 if(!/\.gpx$/i.test(f.name)||f.size>3000000)throw Error()
 const raw=await f.text()
 if(/<!DOCTYPE|<!ENTITY/i.test(raw))throw Error()
 const xml=new DOMParser().parseFromString(raw,'application/xml'),tags=(tag,node=xml)=>Array.from(node.getElementsByTagNameNS('*',tag))
 if(xml.documentElement.localName!=='gpx'||tags('trkseg').length+tags('rte').length!==1)throw Error()
 const arr=tags(tags('trkseg').length?'trkpt':'rtept').map(p=>{
 const a=p.getAttribute('lat'),b=p.getAttribute('lon'),e=tags('ele',p)[0]?.textContent?.trim()
 if(!a?.trim()||!b?.trim()||!(Math.abs(+a)<=90&&Math.abs(+b)<=180)||e&&!(Math.abs(+e)<=12000))throw Error()
 return [+a,+b,e?+e:null]})
 if(arr.length<2||arr.length>30000)throw Error()
 if(!sel.querySelector('[value=own]'))sel.add(new Option(t('My course','Mi recorrido'),'own'))
 sel.value='own';load(arr);custom=arr;attach()
 q('briefBox').open=true;q('fileReport').textContent=f.name+' · '+dist(d.at(-1))
 }catch{file.value='';custom=null;sel.querySelector('[value=own]')?.remove();sel.value='1';sel.onchange();q('fileReport').textContent=t('Choose a valid single-segment GPX or send a map link below.','Elige un GPX válido de un solo tramo o envía el enlace del mapa.')}
 finally{file.disabled=false;q('submitCourse').disabled=busy}
}
if(typeof CourseKey!=='undefined') CourseKey.brief(form,es)
form.onsubmit=async e=>{
 e.preventDefault();if(busy)return
 const data=Object.fromEntries(new FormData(form));data.started=started;data.track=sel.value==='own'?custom:[]
 busy=true;q('submitCourse').disabled=true;q('receipt').textContent=t('Sending…','Enviando…')
 try{
 const r=await fetch('/api/race-course',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.ok||!(await r.json()).accepted)throw Error()
 form.reset();file.value='';custom=null;sel.querySelector('[value=own]')?.remove();sel.value='1';sel.onchange()
 q('receipt').textContent=t('Accepted for private review. Thank you!','Recibido para revisión privada. ¡Gracias!')
 }catch{q('receipt').textContent=t('Submission unconfirmed. Please try again later or DM @racepreview with a map link.','Envío sin confirmar. Inténtalo más tarde o envía un enlace por mensaje privado a @racepreview.')}
 finally{busy=false;q('submitCourse').disabled=false}
}
})()
