import {readFileSync as read,writeFileSync as write,existsSync as exists,mkdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {resolve} from 'node:path'
const out=resolve('dist/racepath3d'),get=f=>read(out+'/'+f,'utf8')
const host='https://www.aidynamic.pro',base='/racepath3d',root=host+base
const json=f=>JSON.parse(read('scripts/'+f+'.json','utf8'))
const dates=json('race-film-dates'),water=json('race-water')
const courses=JSON.parse(get('courses.js').replace(/^const courses\s*=\s*/,'').trim().replace(/;$/,''))
// Reuse the public language dictionary, without executing the browser UI.
const {spanish,esNotes}=runInNewContext(get('lang.js').split('const langParam')[0]+'\n;({spanish,esNotes})',{}, {timeout:1000})
const CourseKey=runInNewContext(get('legend.js')+'\n;CourseKey',{}, {timeout:1000})
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const path=(lang,key)=>base+'/'+lang+'/'+key+'.html'
const title=x=>x.event+' '+x.race+' '+(x.year||2027)
const slug=x=>title(x).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
const names=new Set(courses.map(slug))
if(names.size!==courses.length)throw Error('Duplicate watch path')
const pages=new Set([root]),videos=[]
const data=v=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...v}).replaceAll('<','\\u003c')+'</script>'
const author={'@type':'Person',name:'Jasmel Acosta',url:'https://www.instagram.com/jasmelacosta/'}
for(const lang of ['en','es']){
 const es=lang==='es',t=(en,sp)=>es?sp:en
 const url=k=>path(lang,k),hub=base+'?lang='+lang
 const name=x=>x.event+(es?' · ':' ')+(es?spanish[x.race]||x.race:x.race)+' '+(x.year||2027)
 const date=v=>new Date(v+'T12:00:00Z').toLocaleDateString(es?'es-US':'en-US',{dateStyle:'long',timeZone:'UTC'})
 const films=t('Course films','Recorridos'),sea=t('Open water & diving','Aguas abiertas y buceo')
 mkdirSync(out+'/'+lang,{recursive:true})
 function page(k,h,desc,img,body,schema){
 const canonical=host+url(k)
 const html=`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${esc(h)} | Race Preview</title><meta name="description" content="${esc(desc)}">
 <link rel="canonical" href="${canonical}">${['en','es'].map(l=>`<link rel="alternate" hreflang="${l}" href="${host+path(l,k)}">`).join('')}
 <meta name="robots" content="max-image-preview:large,max-video-preview:-1"><meta property="og:title" content="${esc(h)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${root+'/'+img}"><meta property="og:type" content="${schema['@type']==='VideoObject'?'video.other':'website'}"><meta name="twitter:card" content="summary_large_image">
 <link rel="icon" href="${base}/racepreview.png"><link rel="stylesheet" href="${base}/guides.css"><link rel="stylesheet" href="${base}/legend.css">${data(schema)}
 <script defer src="${base}/guide-events.js"></script></head><body data-guide="${k}">
 <header><nav><a class="logo" href="${hub}#home"><img width="34" height="34" alt="" src="${base}/racepreview.png">Race Preview</a><a href="${url('films')}">${films}</a><a href="${url('water')}">${sea}</a><a class="switch" lang="${t('es','en')}" href="${path(t('es','en'),k)}">${t('Español','English')}</a></nav></header>
 <main>${body}</main><footer><b>Race Preview · Jasmel Acosta</b><a href="${hub}#directors">${t('Race directors','Organizadores')}</a><a href="${hub}#training">${t('Coaching','Entrenamiento')}</a><a href="${base}/privacy.html?lang=${lang}">${t('Privacy & corrections','Privacidad y correcciones')}</a></footer></body></html>`
 if(!html.includes('<link rel="canonical" href="'+canonical+'"')||html.includes('undefined')||pages.has(canonical)) throw Error('Invalid guide '+canonical)
 write(out+'/'+lang+'/'+k+'.html',html)
 pages.add(canonical)
 }
 const card=x=>`<a class="card" href="${url(slug(x))}"><img loading="lazy" width="180" height="168" src="${base}/${x.slug}-tile.webp" alt=""><span><b>${esc(name(x))}</b>${esc(x.city)}</span></a>`
 const grid=list=>'<div class="grid">'+list.map(card).join('')+'</div>'
 const legend=t('Course legend by sport','Leyenda del recorrido por deporte')
 const description=t('Read the dots, route colors and elevation in a Race Preview film. Check landmarks, turns, buoys and lap counts by sport.', 'Interpreta los puntos, colores y elevaciones de un video de Race Preview. Verifica referencias, giros, boyas y vueltas por deporte.')
 page('legend',legend,description,'basin.jpg',CourseKey.guide(es),{'@type':'WebPage',name:legend,description,author,inLanguage:lang})
 const directory=t('Florida race videos by course and distance','Videos de carreras en Florida por recorrido y distancia')
 page('films',directory,t('Watch independent 3D course previews with local landmarks, turnarounds and race sources.','Explora recorridos en 3D con puntos de referencia, giros y fuentes de cada carrera.'),courses[0].slug+'-tile.webp',
 `<small>Florida · ${courses.length} ${t('films','videos')}</small><h1>${directory}</h1><p>${t('Choose the year and distance you plan to race. Past editions show the course used for that preview.','Elige el año y la distancia de tu carrera. Las ediciones anteriores muestran el recorrido de esa edición.')}</p><a href="${hub}#library">${t('Filter by sport or organizer','Filtrar por deporte u organizador')} →</a><p><a href="${url('legend')}">${legend} →</a></p>${grid(courses)}`,
 {'@type':'ItemList',name:directory,itemListElement:courses.map((x,i)=>({'@type':'ListItem',position:i+1,url:host+url(slug(x)),name:name(x)}))})
 for(const x of courses){
 const k=slug(x),asset=x.slug==='trimiami'?'olympic-'+lang:x.slug
 const note=es?x.noteES||esNotes[x.slug]:x.note
 if(!note||![asset+'.mp4',x.slug+'-tile.webp'].every(a=>exists(out+'/'+a)))throw Error('Incomplete film '+k)
 const [stamp,seconds]=dates[asset]||[null,x.duration]
 const poster=exists(out+'/'+x.slug+'.jpg')?x.slug+'.jpg':x.slug+'-tile.webp',film=root+'/'+asset+'.mp4'
 const h=name(x)+t(' · 3D course preview',' · Recorrido en 3D')
 const video={'@type':'VideoObject',name:h,description:note,contentUrl:film,thumbnailUrl:root+'/'+poster,duration:'PT'+seconds+'S',author,mainEntityOfPage:host+url(k)}
 if(stamp)video.uploadDate=stamp
 const tracks=['en','es'].filter(l=>exists(out+'/'+x.slug+'.'+l+'.vtt'))
 const detail=tracks.length?`<details><summary>${t('Read the narration','Leer la narración')}</summary><p>${esc(get(x.slug+'.'+lang+'.vtt').split('\n').filter(s=>s.trim()&&!s.includes('-->')&&!s.includes('WEBVTT')&&!/^\d+$/.test(s.trim())).join(' '))}</p></details>`:''
 const related=courses.filter(y=>y.slug!==x.slug&&(y.event===x.event||y.org===x.org)).sort((a,b)=>Number(b.event===x.event)-Number(a.event===x.event)).slice(0,3)
 const info=t('Independent simulation by Jasmel Acosta. Routes are approximate. Follow the organizer’s current guide and signs. Some films use AI narration.','Simulación independiente de Jasmel Acosta. Sigue la guía vigente y la señalización. Las rutas son aproximadas. Algunos videos usan voz de IA.')
 const more=x.elevation?t('The interactive view shows estimated elevation along the route.','La vista interactiva muestra la elevación estimada a lo largo del recorrido.'):''
 page(k,h,note,poster,`<article class="watch"><video controls playsinline preload="none" aria-label="${esc(h)}" poster="${base+'/'+poster}" src="${base}/${asset}.mp4">${tracks.map(l=>`<track kind="subtitles" srclang="${l}" label="${l==='en'?'English':'Español'}" src="${base}/${x.slug}.${l}.vtt" ${lang===l?'default':''}>`).join('')}</video>
 <section><small>${esc(x.city)}</small><h1>${esc(name(x))}</h1><p class="by">${esc(x.org)} · ${seconds} s · 3D</p><p>${esc(note)}</p><p>${more}</p>
 <a class="action" href="${hub}#${x.slug}">${t('Explore the course','Explorar el recorrido')} →</a> <a class="source" href="${esc(x.source)}">${t('Course source','Fuente del recorrido')} ↗</a>${CourseKey.render(x,es)}${detail}
 <p class="fine">${info}</p></section></article><h2>${t('More courses','Más recorridos')}</h2>${grid(related)}`,stamp?video:{'@type':'WebPage',name:h,description:note,author})
 if(stamp)videos.push(`<url><loc>${host+url(k)}</loc><video:video><video:thumbnail_loc>${video.thumbnailUrl}</video:thumbnail_loc><video:title>${esc(h.slice(0,100))}</video:title><video:description>${esc(note)}</video:description><video:content_loc>${film}</video:content_loc><video:publication_date>${stamp}</video:publication_date></video:video></url>`)
 }
 const groups={races:t('Open-water races','Travesías en aguas abiertas'),clubs:t('Weekly group swims','Entrenamientos semanales'),dives:t('Scuba & snorkeling','Buceo y esnórquel')}
 const intro=t('Find a Florida swim race, join a local group or plan a visit to a shipwreck or reef.','Encuentra una travesía en Florida, un grupo local o un sitio para explorar naufragios y arrecifes.')
 page('water',sea+' · Florida',intro,'basin.jpg',`<div class="water"><small>${t('South Florida','Sur de Florida')} / 2027</small><h1>${sea}</h1><p>${intro}</p><span>Miami Marine Stadium · USDA NAIP 2025</span></div>
 <div class="jump"><a href="${url('legend')}#swim">${legend} ↗</a>${Object.entries(groups).map(([g,v])=>`<a href="#${g}">${v} ↓</a>`).join('')}</div>
 <p class="fine">${t('Sources checked January 2, 2027. Confirm dates, access and conditions with the organizer or operator. This guide is for trip planning only. Never use it for navigation or dive planning.','Fuentes consultadas el 2 de enero de 2027. Confirma las fechas, el acceso y las condiciones con el organizador u operador. Esta guía de visitas no sirve para navegar ni para planificar inmersiones.')}</p>
 ${Object.entries(groups).map(([g,v])=>`<section id="${g}"><h2>${v}</h2>${water.filter(a=>a.group===g).map(a=>`<article class="entry"><div><small>${a.date?date(a.date):esc(a.place)}</small><h3>${esc(a.name)}</h3>${a.date?esc(a.place):''}</div><p>${esc(a[lang])}</p><a class="source" href="${a.url}">${t('Visit site','Ver sitio')} ↗</a></article>`).join('')}</section>`).join('')}
 <h2>${t('Watch a swim preview','Explora un tramo de natación')}</h2>${grid(courses.filter(x=>['girlzswim','nonaswim'].includes(x.slug)))}
 <a class="action" href="${hub}#directors">${t('Ask about a venue preview','Consultar sobre una vista de la sede')} →</a>`,
 {'@type':'CollectionPage',name:sea,description:intro,author,citation:water.map(a=>a.url),inLanguage:lang})
}
const append=(file,s)=>write('dist/'+file,read('public/'+file,'utf8').trimEnd()+'\n'+s+'\n')
const videoMap=root+'/videos.xml'
write(out+'/videos.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n'+videos.join('\n')+'\n</urlset>')
const original=read('public/sitemap.xml','utf8')
if(!original.includes('</urlset>'))throw Error('Missing sitemap root')
write('dist/sitemap.xml',original.replace('</urlset>',[...pages].map(loc=>'<url><loc>'+loc+'</loc></url>').join('\n')+'\n</urlset>'))
append('robots.txt','Sitemap: '+videoMap)
append('llms.txt','\n## Race Preview · Independent course films by Jasmel Acosta\n'+['en','es'].map(l=>'- [Florida course films ('+l+')]('+host+path(l,'films')+')\n- [Open water and diving ('+l+')]('+host+path(l,'water')+')').join('\n'))
console.log(pages.size,'Race Preview pages including home,',videos.length,'video entries')
