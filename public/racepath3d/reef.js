// The edited cross-section runs from 27.55 to 41.95 s. Positions are not a dive route.
const panel = document.querySelector('.reef-profile')
const video = document.querySelector('video')
const scrub = panel.querySelector('input')
const sample = panel.querySelector('output')
const point = panel.querySelector('circle')
const line = panel.querySelector('line')
const values = JSON.parse(panel.dataset.section)
const format = new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits:1,maximumFractionDigits:1})
const start = 27.55, duration = 14.4
function display(i){
  const x = 10+i, y = (values[i]-3000)*.022+10
  point.setAttribute('cx',x)
  point.setAttribute('cy',y)
  line.setAttribute('x1',x)
  line.setAttribute('x2',x)
  scrub.value=i
  sample.textContent='≈ −'+format.format(values[i]/1000)+' m'
  scrub.setAttribute('aria-valuetext',format.format(i*Math.hypot(24,23.04)/500)+' m, '+sample.textContent+' NAVD 88')
}
let raf
function sync(){
  cancelAnimationFrame(raf)
  const u = (video.currentTime-start)/duration
  if(u>=0 && u<=1) display(Math.round(500*u))
  if(!video.paused && !video.ended) raf=requestAnimationFrame(sync)
}
video.addEventListener('playing',sync)
video.addEventListener('seeked',()=>{if(video.paused && video.currentTime>=start && video.currentTime<start+duration) display(Math.round(500*(video.currentTime-start)/duration))})
scrub.addEventListener('input',()=>{
  video.pause()
  const i=Number(scrub.value)
  display(i)
  video.currentTime=start+Math.min(duration-.035,duration*i/500)
})
document.querySelectorAll('[data-chapter]').forEach(btn=>btn.addEventListener('click',()=>{
  video.currentTime=Number(btn.dataset.chapter)
  video.play().catch(()=>{})
  if(video.getBoundingClientRect().top<0) video.scrollIntoView({block:'center'})
}))
display(0)
