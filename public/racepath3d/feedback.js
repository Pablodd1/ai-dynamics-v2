const outcomes=['More likely to enter','Still deciding','Less likely to enter','I registered after watching','I was already registered']
const topics=['Seeing the venue','Swim start or exit','Bike course','Run course','Transitions','Parking or access','Other']
function renderBrief(x){
 const form=$('feedbackForm')
 form.reset()
 $('feedbackTitle').textContent=label(x)
 $('decision').replaceChildren(...[new Option(T('Choose one'),''),...outcomes.map(t=>new Option(T(t),T(t)))])
 $('topic').replaceChildren(...[new Option(T('Choose a topic (optional)'),''),...topics.filter((t,i)=>i!==1||x.sport==='Triathlon').filter((t,i)=>x.sport!=='Running'||!['Bike course','Transitions'].includes(t)).map(t=>new Option(T(t),T(t)))])

 $('feedbackStatus').textContent=''
}
$('feedbackForm').onsubmit=e=>{
 e.preventDefault()
 copy([T('Athlete Voices')+' · '+label(active),$('decision').value,tr('First race? ','¿Primera carrera? ')+$('firstRace').value,$('topic').value,$('idea').value.trim()].filter(Boolean).join('\n'),'feedbackStatus')
}
function openFeedback(){
 const id=location.hash.slice(1)
 const x=id==='voices'?active:id.startsWith('feedback-')&&courses.find(v=>v.slug===id.slice(9))
 if(!x)return
 if(x!==active)show(x)
 $('feedbackBox').open=true
 $('feedbackBox').scrollIntoView()
}
window.addEventListener('hashchange',openFeedback)
renderBrief(active);openFeedback()
