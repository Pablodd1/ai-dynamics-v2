(()=>{
 const layout=new URLSearchParams(location.search).get('layout')
 if(!['cinema','roadbook','atlas'].includes(layout))return
 document.body.dataset.layout=layout
 const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e}
 const hero=$('hero'),intro=hero.querySelector('.intro'),photo=$('photo'),chapters=$('chapters'),library=$('library')
 const tag=make('div','asphalt-label',tr('Course film','Video del recorrido'))
 const guide=make('div','guide')
 const nav=make('div','chapter-list')
 const jump=make('h2','',tr('Jump to a point','Ir a un punto'))
 const details=make('div','route-details')
 nav.append(jump,chapters)
 if(layout==='cinema'){
  const stage=make('div','stage')
  details.append($('stats'),$('note'),$('landmarks'),$('example'))
  stage.append(photo,intro)
  hero.append(stage,nav,details)
 }else if(layout==='roadbook'){
  const rail=make('div','race-index')
  rail.append(tag,$('stats'),nav)
  guide.append($('note'),$('landmarks'),$('example'))
  intro.append(guide)
  hero.replaceChildren(rail,photo,intro)
 }else{
  const mast=make('div','atlas-mast')
  mast.append(library.querySelector('small'),library.querySelector('h2'),library.querySelector('.tools'))
  const more=make('details','collections')
  more.append(make('summary','',tr('Browse collections','Explorar colecciones')),$('miami-links'),...library.querySelectorAll(':scope > p:not(#context)'))
  library.prepend(mast)
  $('context').after(more)
  $('athlete').prepend(library)
  const back=make('a','atlas-back',tr('← All courses','← Todos los recorridos'))
  back.href='#library';intro.prepend(back)
  photo.append(chapters)
  library.style.scrollMarginTop='220px'
  const update=()=>{
   const browse=['','#library','#home','#florida6','#sommer'].includes(location.hash)
   document.body.classList.toggle('browsing',browse)
   library.hidden=!browse
   if(browse&&location.hash!=='#sommer'&&location.hash!=='#florida6')window.scrollTo(0,0)
   document.querySelector('.brand').href='#library'
  }
  window.addEventListener('hashchange',update)
  window.addEventListener('racepreview:course',update)
  update()
 }
 const compare=make('aside','compare-layouts')
 compare.append(make('strong','',tr('Compare layouts','Comparar diseños')))
 for(const [key,name] of [['cinema',tr('1 · Cinema','1 · Cine')],['roadbook',tr('2 · Roadbook','2 · Guía de ruta')],['atlas',tr('3 · Atlas','3 · Atlas')]]){
  const a=make('a','',name)
  a.dataset.key=key
  if(key===layout)a.setAttribute('aria-current','page')
  compare.append(a)
 }
 document.querySelector('footer').before(compare)
 const refresh=()=>{
  for(const link of compare.querySelectorAll('a')){
   const url=new URL(location.href)
   url.searchParams.set('layout',link.dataset.key)
   url.searchParams.set('course',active.slug)
   url.hash=link.dataset.key==='atlas'?'library':active.slug
   link.href=url.href
  }
  const n=Object.keys(active.chapters).length
  chapters.style.setProperty('--steps',n)
  Array.from(chapters.children).forEach((button,i)=>button.dataset.num=String(i+1).padStart(2,'0'))
 }
 refresh()
 window.addEventListener('racepreview:course',refresh)
 const rates=$('rates'),packages=$('packages')
 if(layout==='roadbook')document.querySelector('.director-actions').after(rates,packages)
 if(layout==='atlas')document.querySelector('#directors > small').after(document.querySelector('.local-demo'))
})()
