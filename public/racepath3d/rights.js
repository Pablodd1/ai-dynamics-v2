(()=>{
const url='/racepath3d/privacy.html?lang='+(es?'es':'en')
function note(selector,where,en,spanish){
const el=document.querySelector(selector)
if(!el)return
const box=document.createElement('p')
box.style.cssText='line-height:1.55;font-size:1rem;max-width:68ch;overflow-wrap:anywhere;margin:16px 0'
box.textContent=tr(en,spanish)+' '
const link=document.createElement('a')
link.href=url
link.target='_blank'
link.rel='noopener'
link.textContent=tr('Privacy & corrections ↗','Privacidad y correcciones ↗')
box.append(link)
el.insertAdjacentElement(where,box)
}
note('#feedbackForm h2','afterend','For adults. Copying makes a draft. If you send it on Instagram, we see your account. Leave out health details, bib numbers and other people’s names. We’ll ask before quoting you.','Solo para adultos. Al copiar creas un borrador. Si lo envías por Instagram, veremos tu cuenta. Omite datos de salud, dorsales y nombres de terceros. Te pediremos permiso antes de citarte.')
note('#directorBrief #attach','beforebegin','Adults only. Sending emails your contact and event details, notes, link and selected coordinates and elevations for private review. Remove personal routes and confidential links. Publication needs separate approval.','Solo para adultos. Al enviar se comparten por correo tus datos de contacto, evento, notas, enlace, coordenadas y elevaciones para revisión privada. Elimina tramos personales y enlaces confidenciales. Publicar requiere otra autorización.')
note('#request #terms','afterend','Send no medical records or private training links. Copying a draft does not send it.','No incluyas historiales médicos ni enlaces privados. Copiar el borrador no lo envía.')
note('#filmNote','afterend','Independent simulation with approximate routes. Some films use AI narration. Check the latest official guide. Historical temperatures are not forecasts.','Simulación independiente con rutas aproximadas. Algunos videos usan voz de IA. Consulta la guía oficial vigente. Las temperaturas históricas no son pronósticos.')
note('footer','afterbegin','Race Preview is an independent project by Jasmel Acosta. Event names identify the races. Jasmel owns the businesses linked below. Report a route change or request removal.','Race Preview es un proyecto independiente de Jasmel Acosta. Los nombres identifican las carreras. Jasmel es dueño de las empresas enlazadas abajo. Comunica cambios en la ruta o solicita el retiro de contenido.')
})()
