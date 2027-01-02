if (['www.aidynamic.pro','aidynamic.pro'].includes(location.hostname)) {
  window.va ||= function(...args){(window.vaq ||= []).push(args)}
  const client=document.createElement('script')
  client.src='/_vercel/insights/script.js'
  document.head.append(client)
  const record=name=>window.va('event',{name,data:{guide:document.body.dataset.guide,lang:document.documentElement.lang}})
  document.querySelector('video')?.addEventListener('playing',()=>record('Film played'),{once:true})
  document.addEventListener('click',e=>{
    if(e.target.closest('.source'))record('Guide source opened')
    if(e.target.closest('a[href$="#directors"]'))record('Director section opened')
  })
}
