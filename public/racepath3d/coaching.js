const samples=[
 ['Cruise intervals','4 × 5 min strong','90 seconds of jogging between repeats.',[1,1,4,4,4,2,4,4,4,2,4,4,4,2,4,4,4,1]],
 ['Steady finish','35 min easy + 10 min at race effort','Settle into the pace you want to recognize on race day.',[2,2,2,2,2,2,2,4,4]],
 ['Threshold run','20 min at threshold','The effort stays steady through the middle block.',[1,1,4,4,4,4,4,4,4,4,4,1,1]],
 ['VO₂ max intervals','4 × 3 min hard','3 minutes of jogging between repeats.',[1,5,5,2,2,5,5,2,2,5,5,2,2,5,5,1]],
 ['Long run','75 min easy','An opportunity to rehearse your race-day fueling routine.',[2,2,2,2,2,2,2,2,2,2,2,2]],
 ['Bridge repeats','4 × 60 sec uphill','Easy jog back down. The graphic shows elevation.',[1,4,1,4,1,4,1,4,1]]
]
for(const [i,[title,dose,detail,values]] of samples.entries()){
 const block=document.createElement('article')
 let path=values.map((v,j)=>{let x=(j*300/(values.length-1)).toFixed(1),y=62-v*10;return j?(i===5?'L'+x+' '+y:'H'+x+'V'+y):'M0 '+y}).join(' ')
 block.innerHTML='<small>0'+(i+1)+' / '+T(i===5?'Profile':'Effort')+'</small><h3>'+T(title)+'</h3><svg viewBox="0 0 300 70" aria-hidden="true"><path d="'+path+' V67 H0 Z" fill="#ebe5fe"/><path d="'+path+'" fill="none" stroke="#654798" stroke-linejoin="round" stroke-width="3"/><circle cx="296" cy="'+(62-values.at(-1)*10)+'" r="4" fill="#ef6139"/></svg><strong>'+T(dose)+'</strong><p>'+T(detail)+'</p>'
 $('sessions').append(block)
}
for(let [name,note] of [['Bike fitting','Tell me which bike you race on and where you feel uncomfortable. We’ll review your position, contact points and how the setup feels at race effort.'],['Running form analysis','Bring a short running clip. We’ll look at how your stride changes from one side to the other and choose one cue to try on your next run.']]){
 let el=document.createElement('article');el.innerHTML='<h3>'+T(name)+'</h3><p>'+T(note)+'</p>';const tip=document.createElement('p')
 tip.className='fine'
 tip.textContent=name==='Bike fitting'
  ?tr('Phone setup · Ask someone to film from the side while you pedal on a stationary trainer. Keep the wheels and your whole body in view.', 'Con tu celular · Pide que te graben de lado mientras pedaleas en un rodillo fijo. Incluye las ruedas y todo el cuerpo.')
  :tr('Phone setup · Have someone film a few strides from the side and from behind, with your feet in the frame.', 'Con tu celular · Pide que te graben unas zancadas de lado y desde atrás. Asegúrate de que se vean los pies.')
 el.append(tip)
 el.append(btn(tr('Ask about ','Consultar sobre ')+T(name).toLowerCase(),()=>openOffer(name,'Quote on request',true)));$('movement').append(el)
}

