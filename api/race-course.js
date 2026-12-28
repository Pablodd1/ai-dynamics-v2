import {detectBotSubmission} from './_botShield.js'
const recent=new Map()
export default async function handler(req,res){
 const fail=code=>res.status(code).json({accepted:false})
 if(req.method!=='POST')return fail(405)
 if(!['https://www.aidynamic.pro','https://aidynamic.pro'].includes(req.headers.origin)||!req.headers['content-type']?.startsWith('application/json'))return fail(403)
 const {name,email,event,date,venue,distance,notes,mode,link,track,consent,companySite,started}=req.body||{}
 if(![name,email,event,date,venue,distance,notes,mode,link,companySite].every(x=>typeof x==='string'&&x.length<=1000)||![name,email,event,date,venue,distance,notes,mode].every(x=>x.trim())||!consent||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||!Number.isFinite(started)||detectBotSubmission({name,email,message:notes,honeypot:companySite,submittedAtMs:started}))return fail(400)
 if(link){try{if(new URL(link).protocol!=='https:')return fail(400)}catch{return fail(400)}}
 if(!Array.isArray(track)||track.length>30000||(!link&&track.length<2))return fail(422)
 const valid=(v,max)=>Number.isFinite(v)&&Math.abs(v)<=max
 if(!track.every(p=>Array.isArray(p)&&p.length===3&&valid(p[0],90)&&valid(p[1],180)&&(p[2]===null||valid(p[2],12000))))return fail(422)
 const ip=req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown'
 for(const [key,time] of recent)if(Date.now()-time>60000)recent.delete(key)
 if(recent.has(ip))return fail(429)
 if(!process.env.RESEND_API_KEY)return fail(503)
 recent.set(ip,Date.now())
 const points=track.map(([a,b,c])=>'<trkpt lat="'+a.toFixed(7)+'" lon="'+b.toFixed(7)+'">'+(c===null?'':'<ele>'+c.toFixed(2)+'</ele>')+'</trkpt>').join('')
 const gpx='<?xml version="1.0"?><gpx xmlns="http://www.topografix.com/GPX/1/1" version="1.1" creator="RacePath3D"><trk><trkseg>'+points+'</trkseg></trk></gpx>'
 try{
 const reply=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({
 from:'RacePath3D <'+(process.env.RESEND_FROM_EMAIL||'jasmel@aidynamic.pro')+'>',to:['jasmelacosta@gmail.com'],reply_to:email,subject:'Private RacePath3D course review',
 text:[name,email,event,date,venue,distance,mode,link,notes,'Private review only. No publication permission.'].join('\n'),
 ...(track.length?{attachments:[{filename:'course.gpx',content:Buffer.from(gpx).toString('base64')}]}:{})
 })})
 if(!reply.ok||!(await reply.json()).id)return fail(502)
 return res.status(200).json({accepted:true})
 }catch{return fail(502)}
}
