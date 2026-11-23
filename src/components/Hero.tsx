import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ExternalLink, PhoneCall, Play, ShieldCheck, Volume2 } from 'lucide-react'
import { AnalyticsEvents } from '../lib/analytics'

interface StageCopy {
  stageLabel: string
  headlineTop: string
  headlineAccent: string
  subtitle: string
}

const STAGES: [StageCopy, StageCopy, StageCopy] = [
  {
    stageLabel: 'EMBEDDED AI DEVELOPERS & CONSULTANTS · WE COME TO YOU',
    headlineTop: 'We Analyze & Build.',
    headlineAccent: 'Until You Are Gold.',
    subtitle:
      'Aggressive hands-on AI developers and consultants: we come directly to you, analyze & understand your operation and target population, build custom apps, save you money, and train your staff—and we never leave until you and your team master every tool.',
  },
  {
    stageLabel: 'STAGE 02 · CUSTOM APPS, VOICE AI & TARGET POPULATION REACH',
    headlineTop: 'Custom Apps & AI.',
    headlineAccent: 'Built For Your Crowd.',
    subtitle:
      'Full-stack software, bilingual 0.34s voice receptionists, private RAG, and computer vision engineered around making you faster, leaner, and far more effective to the patients, clients, and customers you serve.',
  },
  {
    stageLabel: 'STAGE 03 · SHOULDER-TO-SHOULDER TRAINING & ZERO-RISK GUARANTEE',
    headlineTop: 'Staff Trained 1-on-1.',
    headlineAccent: 'Then You Are Gold.',
    subtitle:
      'Most agencies drop software logins and vanish. We stay side-by-side until you and every staff member know how to do it and run it cold—backed by our $2,500+/mo documented savings guarantee or you pay $0.',
  },
]

interface HeroServiceOption {
  id: string
  num: string
  shortTitle: string
  price: string
  detail: string
  ctaLabel: string
  ctaHref: string
}

const SERVICE_OPTIONS: HeroServiceOption[] = [
  {
    id: 'audit_99',
    num: '01',
    shortTitle: 'On-Site / Workflow Audit + 48h App Prototype',
    price: '$99',
    detail:
      'We come to you (or meet live), dissect bottlenecks, map how to reach your target population better, and ship a working custom AI prototype in 48h. Save $2,500+/mo or pay $0.',
    ctaLabel: 'Lock $99 Audit + 48h Prototype',
    ctaHref: '/offer?offer=audit_99',
  },
  {
    id: 'training_497',
    num: '02',
    shortTitle: 'Hands-On Staff Training Until Everyone Knows It',
    price: '$497',
    detail:
      'On-site in South Florida or live interactive bootcamp (up to 15 staff): role-by-role SOPs so 1 employee produces the output of 5—we do not leave until your team runs it cold.',
    ctaLabel: 'Book $497 Staff AI Bootcamp',
    ctaHref: '/offer?offer=training_497',
  },
  {
    id: 'turnkey_997',
    num: '03',
    shortTitle: 'Custom App & 24/7 Bilingual AI Implementation',
    price: '$997',
    detail:
      'Custom-built app, workflow automation, or 24/7 EN/ES voice & WhatsApp AI wired into your CRM/EHR ($997 turnkey or $297/mo managed)—launched in 7–14 days with full staff mastery.',
    ctaLabel: 'Deploy $997 Turnkey App & AI',
    ctaHref: '/offer?offer=turnkey_997',
  },
  {
    id: 'enterprise_4900',
    num: '04',
    shortTitle: 'Full Company AI Takeover & Custom App Suite',
    price: '$4,900+',
    detail:
      'End-to-end embedded engineering: multi-department custom apps, vision/RAG pipelines, target-market conversion optimization & complete workforce certification until you are Gold.',
    ctaLabel: 'Commission Enterprise Build',
    ctaHref: '/offer?offer=enterprise_4900',
  },
]

const LIVE_PROOF_LINKS = [
  { name: 'Medical Billing MB', url: 'https://medicalbillingmb.com' },
  { name: 'PocketScribe AI', url: 'https://aiscribers.com' },
  { name: 'Hotel Rate Intel', url: 'https://hotelrateintel.com' },
]

const STAGE_PILLS = [
  { label: '01 Analyze', morph: 0 },
  { label: '02 Build App', morph: 0.5 },
  { label: '03 Train & Gold', morph: 0.95 },
]

const VERT_SHADER = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

// Real-Time 3D SDF Raymarched 24K Liquid-Metal Sculpture (Concept 07: Chronos Liquid SDF — 20% Reduced Scale on Right)
const FRAG_SHADER_07 = `
precision highp float;
uniform vec2 uResolution;
uniform vec2 uCenter;
uniform float uTime;
uniform float uScroll;
uniform float uVelocity;
uniform vec2 uMouse;

mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float mapScene(vec3 p) {
  float yaw = uTime * 0.35 + uScroll * 4.2 + uMouse.x * 0.65;
  float pitch = sin(uTime * 0.28) * 0.18 + uScroll * 1.1 + uMouse.y * 0.45;
  vec3 q = p;
  q.xz *= rot(yaw);
  q.yz *= rot(pitch);

  float rippleAmt = mix(0.045, 0.012, smoothstep(0.6, 1.0, uScroll));
  float wave = sin(q.x * 4.5 + uTime * 1.8) * sin(q.y * 4.5 - uTime * 1.4) * sin(q.z * 4.5 + uTime);

  float sCore = length(q) - 0.66 + wave * rippleAmt;
  vec3 d1Pos = q - vec3(sin(uTime * 1.1) * 0.78, cos(uTime * 0.9) * 0.42, cos(uTime * 1.1) * 0.78);
  vec3 d2Pos = q - vec3(-cos(uTime * 0.85) * 0.72, sin(uTime * 1.2) * 0.48, sin(uTime * 0.85) * 0.72);
  float droplets = min(length(d1Pos) - 0.21, length(d2Pos) - 0.17);
  float stage1 = smin(sCore, droplets, 0.38);

  vec3 t1p = q;
  t1p.xy *= rot(0.55 + uScroll * 2.0);
  vec3 t2p = q;
  t2p.yz *= rot(-0.75 + uScroll * 1.6);
  float torusA = sdTorus(t1p, vec2(0.76, 0.16));
  float torusB = sdTorus(t2p, vec2(0.58, 0.13));
  float innerOrb = length(q) - 0.28;
  float stage2 = smin(smin(torusA, torusB, 0.22), innerOrb, 0.28);

  vec3 mp = q;
  mp.xz *= rot(0.4);
  float monolith = sdBox(mp, vec3(0.46, 0.78, 0.46)) - 0.06;
  float haloRing = sdTorus(vec3(mp.x, mp.y * 0.9, mp.z), vec2(0.88, 0.055));
  float stage3 = smin(monolith, haloRing, 0.14);

  float m12 = mix(stage1, stage2, smoothstep(0.05, 0.52, uScroll));
  return mix(m12, stage3, smoothstep(0.52, 0.96, uScroll));
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.002, 0.0);
  return normalize(vec3(
    mapScene(p + e.xyy) - mapScene(p - e.xyy),
    mapScene(p + e.yxy) - mapScene(p - e.yxy),
    mapScene(p + e.yyx) - mapScene(p - e.yyx)
  ));
}

void main() {
  float minDim = min(uResolution.x, uResolution.y);
  vec2 centerPx = uCenter * uResolution.xy;
  // 1.25x UV multiplier = exact 20% visual size reduction (0.8x) on the 3D sculpture
  vec2 uv = ((gl_FragCoord.xy - centerPx) / minDim) * 1.25;

  float camZ = mix(3.75, 3.05, sin(clamp(uScroll, 0.0, 1.0) * 3.14159) * 0.7) - clamp(uVelocity * 0.35, 0.0, 0.25);
  vec3 ro = vec3(uMouse.x * 0.12, uMouse.y * 0.08, camZ);
  vec3 rd = normalize(vec3(uv, -1.55));

  float dist = 0.0;
  bool hit = false;
  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * dist;
    float d = mapScene(p);
    if (d < 0.0018) {
      hit = true;
      break;
    }
    if (dist > 6.5) break;
    dist += d * 0.88;
  }

  float backGlow = exp(-length(uv) * 2.1) * (0.28 + 0.12 * sin(uTime));
  vec3 col = vec3(0.015, 0.015, 0.026) + vec3(0.83, 0.68, 0.22) * backGlow * 0.45;

  if (hit) {
    vec3 p = ro + rd * dist;
    vec3 n = calcNormal(p);
    vec3 v = -rd;
    vec3 r = reflect(-v, n);

    vec3 l1 = normalize(vec3(1.6, 2.2, 1.8));
    vec3 l2 = normalize(vec3(-2.0, -0.6, 1.2));
    float diff1 = max(dot(n, l1), 0.0);
    float diff2 = max(dot(n, l2), 0.0);
    float spec1 = pow(max(dot(r, l1), 0.0), 42.0);
    float spec2 = pow(max(dot(r, l2), 0.0), 22.0);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.2);
    float envBand = smoothstep(-0.2, 0.6, r.y) * 0.65 + pow(max(0.0, sin(r.x * 6.0 + r.y * 3.0)), 6.0) * 0.35;

    vec3 obsidianMetal = vec3(0.04, 0.04, 0.06);
    vec3 champagneGold = vec3(0.96, 0.87, 0.62);
    vec3 richGold = vec3(0.82, 0.65, 0.20);

    float obsidianBlend = smoothstep(0.55, 0.95, uScroll) * 0.65;
    vec3 baseTint = mix(richGold, obsidianMetal, obsidianBlend);

    col = baseTint * (0.18 + 0.72 * diff1) + richGold * diff2 * 0.35;
    col += champagneGold * envBand * (0.55 - obsidianBlend * 0.2);
    col += vec3(1.0, 0.96, 0.86) * (spec1 * 1.25 + spec2 * 0.45);
    col += champagneGold * fresnel * (1.05 + obsidianBlend * 0.5);
  }

  float horizon = exp(-abs(uv.y + 0.48) * 14.0) * 0.14;
  col += vec3(0.83, 0.68, 0.22) * horizon;

  gl_FragColor = vec4(col, 1.0);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export default function Hero() {
  const [stageIdx, setStageIdx] = useState<0 | 1 | 2>(0)
  const [selectedOptionIdx, setSelectedOptionIdx] = useState(0)
  const [voiceLang, setVoiceLang] = useState<'en' | 'es'>('en')
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)

  const sectionRef = useRef<HTMLElement | null>(null)
  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const mouseRef = useRef({ x: 0.5, y: 0.5 })
  const smoothMorphRef = useRef(0)
  const targetMorphRef = useRef(0)
  const velocityRef = useRef(0)
  const isHeroVisibleRef = useRef(true)
  const webglSupportedRef = useRef(true)

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }
    setIsPlayingAudio(false)
  }

  const playDemoForLang = (lang: 'en' | 'es') => {
    stopAudio()
    const audio = new Audio(lang === 'es' ? '/audio/sofia_call_answer_es.mp3' : '/audio/sofia_call_answer_en.mp3')
    audioRef.current = audio
    audio.onplay = () => setIsPlayingAudio(true)
    audio.onended = () => setIsPlayingAudio(false)
    audio.onerror = () => setIsPlayingAudio(false)
    audio.play().catch(() => setIsPlayingAudio(false))
    AnalyticsEvents.playVoiceDemo(`hero_sofia_${lang}`)
  }

  const toggleVoiceDemo = () => {
    if (isPlayingAudio) {
      stopAudio()
      return
    }
    playDemoForLang(voiceLang)
  }

  const switchVoiceLang = (lang: 'en' | 'es') => {
    setVoiceLang(lang)
    if (isPlayingAudio) {
      playDemoForLang(lang)
    }
  }

  const handleSelectStage = (idx: 0 | 1 | 2) => {
    setStageIdx(idx)
    targetMorphRef.current = STAGE_PILLS[idx].morph
  }

  // Natural scroll reactivity + visibility pause
  useEffect(() => {
    const updateScrollMorph = () => {
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      isHeroVisibleRef.current = rect.bottom > -80 && rect.top < window.innerHeight + 80
      const scrolledRatio = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height * 0.65, 1)))
      // Blend natural scroll with selected stage morph
      targetMorphRef.current = Math.max(STAGE_PILLS[stageIdx].morph, scrolledRatio)
    }

    updateScrollMorph()
    window.addEventListener('scroll', updateScrollMorph, { passive: true })
    window.addEventListener('resize', updateScrollMorph)
    return () => {
      window.removeEventListener('scroll', updateScrollMorph)
      window.removeEventListener('resize', updateScrollMorph)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [stageIdx])

  // Layer 1: GPU WebGL 3D Chronos Liquid SDF (Right Side on Desktop, 20% Smaller)
  useEffect(() => {
    const glCanvas = webglCanvasRef.current
    if (!glCanvas) return

    const gl = (glCanvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    }) || glCanvas.getContext('experimental-webgl')) as WebGLRenderingContext | null

    if (!gl) {
      webglSupportedRef.current = false
      return
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER_07)
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs)
      if (fs) gl.deleteShader(fs)
      webglSupportedRef.current = false
      return
    }

    const program = gl.createProgram()
    if (!program) {
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      webglSupportedRef.current = false
      return
    }

    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      webglSupportedRef.current = false
      return
    }

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

    const aPos = gl.getAttribLocation(program, 'aPos')
    const uRes = gl.getUniformLocation(program, 'uResolution')
    const uCenter = gl.getUniformLocation(program, 'uCenter')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uScroll = gl.getUniformLocation(program, 'uScroll')
    const uVelocity = gl.getUniformLocation(program, 'uVelocity')
    const uMouse = gl.getUniformLocation(program, 'uMouse')

    const handleResize = () => {
      const el = sectionRef.current
      const w = el ? el.clientWidth : window.innerWidth
      const h = el ? el.clientHeight : window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      glCanvas.width = Math.floor(w * dpr)
      glCanvas.height = Math.floor(h * dpr)
      gl.viewport(0, 0, glCanvas.width, glCanvas.height)
    }

    handleResize()
    window.addEventListener('resize', handleResize)

    let animId = 0
    const startTime = performance.now()

    const drawGl = () => {
      if (isHeroVisibleRef.current) {
        const elapsed = (performance.now() - startTime) * 0.001
        const isDesktop = window.innerWidth >= 1024
        gl.useProgram(program)
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.enableVertexAttribArray(aPos)
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

        gl.uniform2f(uRes, glCanvas.width, glCanvas.height)
        gl.uniform2f(uCenter, isDesktop ? 0.74 : 0.5, 0.5)
        gl.uniform1f(uTime, elapsed)
        gl.uniform1f(uScroll, smoothMorphRef.current)
        gl.uniform1f(uVelocity, velocityRef.current)
        gl.uniform2f(uMouse, (mouseRef.current.x - 0.5) * 2, -(mouseRef.current.y - 0.5) * 2)

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
      animId = requestAnimationFrame(drawGl)
    }

    drawGl()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  // Layer 2: Matching 20%-Scaled Gyroscopic Orbital Rings & Telemetry HUD on Right Side
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let t = 0

    const handleResize = () => {
      const el = sectionRef.current
      const w = el ? el.clientWidth : window.innerWidth
      const h = el ? el.clientHeight : window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: e.clientX / Math.max(window.innerWidth, 1),
        y: e.clientY / Math.max(window.innerHeight, 1),
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)

    const drawGyroRing = (
      cx: number,
      cy: number,
      r: number,
      tiltX: number,
      tiltY: number,
      rotZ: number,
      alpha: number,
      dashed: boolean
    ) => {
      ctx.save()
      ctx.beginPath()
      const segs = 96
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2
        const x0 = Math.cos(a) * r
        const y0 = Math.sin(a) * r
        const z0 = 0

        const x1 = x0 * Math.cos(rotZ) - y0 * Math.sin(rotZ)
        const y1 = x0 * Math.sin(rotZ) + y0 * Math.cos(rotZ)
        const y2 = y1 * Math.cos(tiltX) - z0 * Math.sin(tiltX)
        const z2 = z0 * Math.cos(tiltX) + y1 * Math.sin(tiltX)
        const x3 = x1 * Math.cos(tiltY) - z2 * Math.sin(tiltY)
        const z3 = z2 * Math.cos(tiltY) + x1 * Math.sin(tiltY)

        const persp = 900 / (900 - z3)
        const px = cx + x3 * persp
        const py = cy + y2 * persp
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      if (dashed) ctx.setLineDash([4, 9])
      ctx.strokeStyle = `rgba(212, 175, 55, ${alpha})`
      ctx.lineWidth = 1.15
      ctx.stroke()
      ctx.restore()
    }

    const labels = ['0.34s VOICE ENGINE', 'YOLOv8 SPATIAL VISION', 'CUSTOM APPS & RAG']

    const render = () => {
      if (isHeroVisibleRef.current) {
        t += 0.012

        const prevSmooth = smoothMorphRef.current
        smoothMorphRef.current += (targetMorphRef.current - smoothMorphRef.current) * 0.09
        const rawVel = Math.abs(smoothMorphRef.current - prevSmooth) * 24
        velocityRef.current = velocityRef.current * 0.88 + rawVel * 0.12

        const sp = smoothMorphRef.current
        const el = sectionRef.current
        const w = el ? el.clientWidth : window.innerWidth
        const h = el ? el.clientHeight : window.innerHeight
        const isDesktop = w >= 1024
        const centerFactorX = isDesktop ? 0.74 : 0.5
        const mx = (mouseRef.current.x - 0.5) * 2
        const my = (mouseRef.current.y - 0.5) * 2

        if (!webglSupportedRef.current) {
          const fallback = ctx.createRadialGradient(
            w * centerFactorX,
            h * 0.5,
            20,
            w * centerFactorX,
            h * 0.5,
            Math.max(w, h) * 0.45
          )
          fallback.addColorStop(0, 'rgba(212, 175, 55, 0.22)')
          fallback.addColorStop(0.45, 'rgba(130, 95, 28, 0.08)')
          fallback.addColorStop(1, '#040407')
          ctx.fillStyle = fallback
          ctx.fillRect(0, 0, w, h)
        } else {
          ctx.clearRect(0, 0, w, h)
        }

        const minDim = Math.min(w, h)
        const cx = w * centerFactorX + mx * 16
        const cy = h * 0.5 + my * 12
        // 0.8x scaled orbital radius matching the 20%-reduced Chronos Liquid SDF
        const orbitR = minDim * (isDesktop ? 0.268 - Math.sin(sp * Math.PI) * 0.024 : 0.285 - Math.sin(sp * Math.PI) * 0.03)

        drawGyroRing(cx, cy, orbitR, 1.05 + sp * 0.9, t * 0.25 + mx * 0.3, sp * 2.0, 0.24, true)
        drawGyroRing(cx, cy, orbitR * 1.16, -0.65 + sp * 0.5, -t * 0.2 + my * 0.2, -sp * 1.5, 0.14, false)

        const showLabels = w >= 480
        ctx.font = w < 768
          ? '600 10px ui-monospace, SFMono-Regular, Menlo, monospace'
          : '600 11px ui-monospace, SFMono-Regular, Menlo, monospace'

        for (let i = 0; i < labels.length; i++) {
          const ang = t * 0.38 + sp * 3.14 + (i * Math.PI * 2) / 3
          const ox = Math.cos(ang) * orbitR * 1.08
          const oz = Math.sin(ang) * orbitR * 1.08
          const oy = Math.sin(ang * 2.0 + t * 0.5) * minDim * 0.088

          const persp = 900 / (900 - oz)
          const px = cx + ox * persp
          const py = cy + oy * persp
          const depthAlpha = Math.max(0.18, Math.min(0.88, (oz / orbitR + 1.2) * 0.42))

          ctx.beginPath()
          ctx.arc(px, py, 2.4 * persp, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(247, 231, 206, ${depthAlpha})`
          ctx.fill()

          if (showLabels) {
            ctx.fillStyle = `rgba(247, 231, 206, ${depthAlpha * 0.9})`
            ctx.fillText(labels[i], px + 9, py + 4)
          }
        }
      }

      animId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  const currentStage = STAGES[stageIdx]
  const activeOption = SERVICE_OPTIONS[selectedOptionIdx]

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full min-h-screen bg-[#040407] text-white border-b border-white/10 overflow-hidden flex flex-col justify-between select-none"
    >
      {/* Layer 1: Right-Side 20%-Reduced GPU WebGL Chronos Liquid SDF */}
      <canvas
        ref={webglCanvasRef}
        className="absolute inset-0 w-full h-full z-0 pointer-events-none"
      />

      {/* Layer 2: Matching Gyroscopic Rings & Orbital HUD */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full z-[1] pointer-events-none"
      />

      {/* Left-Heavy Directional Obsidian Scrim so Left Service Title & Options Stay Ultra-Crisp */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[2] pointer-events-none bg-gradient-to-b from-[#040407]/88 via-[#040407]/75 to-[#040407]/92 lg:bg-gradient-to-r lg:from-[#040407]/95 lg:via-[#040407]/72 lg:to-transparent"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full pt-24 pb-10 lg:pt-28 lg:pb-12 flex-1 flex items-center">
        <div className="grid lg:grid-cols-12 gap-8 items-center w-full">
          {/* LEFT COLUMN: Service Title + 4 Engagement Options + Embedded "Until Gold" Promise */}
          <div className="lg:col-span-7 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#d4af37]/35 bg-black/65 backdrop-blur-md mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37] animate-pulse" />
              <span className="text-[10px] sm:text-xs font-mono tracking-[0.18em] uppercase text-[#f7e7ce]">
                {currentStage.stageLabel}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl xl:text-[60px] font-light tracking-[-0.03em] leading-[1.05] text-white mb-4 drop-shadow-[0_12px_40px_rgba(0,0,0,0.9)]">
              <span className="block font-sans font-semibold text-white">
                {currentStage.headlineTop}
              </span>
              <span className="block font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#f7e7ce] via-[#d4af37] to-[#fff6e5] pb-1">
                {currentStage.headlineAccent}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-white/80 font-normal leading-relaxed mb-5 max-w-2xl">
              {currentStage.subtitle}
            </p>

            {/* What Are The Options? Interactive 4-Option Service Selector */}
            <div className="mb-5">
              <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#d4af37] mb-2">
                Service Options · We Come To You, Build Your App &amp; Train Staff Until Gold
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 max-w-2xl">
                {SERVICE_OPTIONS.map((opt, idx) => {
                  const selected = idx === selectedOptionIdx
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedOptionIdx(idx)}
                      className={`text-left px-3 py-2 rounded-xl border transition-all backdrop-blur-md cursor-pointer ${
                        selected
                          ? 'border-[#d4af37] bg-[#d4af37]/15 shadow-[0_0_24px_rgba(212,175,55,0.2)]'
                          : 'border-white/15 bg-black/60 hover:border-[#d4af37]/45 hover:bg-black/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-[10px] font-mono font-bold text-[#d4af37]">
                          OPTION {opt.num}
                        </span>
                        <span className="text-xs font-mono font-bold text-white tabular-nums">
                          {opt.price}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-white leading-snug">
                        {opt.shortTitle}
                      </div>
                    </button>
                  )
                })}
              </div>

              <p className="mt-2 text-xs text-[#f7e7ce]/90 bg-black/60 border border-white/10 rounded-lg px-3 py-2 leading-relaxed max-w-2xl">
                <strong className="text-[#d4af37]">Option {activeOption.num}:</strong> {activeOption.detail}
              </p>
            </div>

            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 mb-4">
              <Link
                to={activeOption.ctaHref}
                onClick={() => AnalyticsEvents.clickBooking(activeOption.ctaLabel, 'hero_primary')}
                className="px-5 py-3 rounded-full bg-gradient-to-r from-[#f7e7ce] via-[#d4af37] to-[#e6c675] text-[#050507] font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_0_36px_rgba(212,175,55,0.28)] hover:brightness-110 transition-all whitespace-nowrap"
              >
                <span>{activeOption.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>

              <Link
                to="/booking?service=free_ai_consultation"
                onClick={() => AnalyticsEvents.clickBooking('Free 15-Min Triage Call', 'hero_secondary')}
                className="px-4 py-2.5 rounded-full border border-white/20 bg-black/60 hover:border-[#d4af37]/50 hover:bg-[#d4af37]/10 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
              >
                <span>Or Free 15-Min Triage Call</span>
              </Link>

              {/* Bilingual Sofía Voice Demo Control */}
              <div className="inline-flex items-center justify-between sm:justify-start rounded-full border border-white/20 bg-black/65 backdrop-blur-xl p-1">
                <button
                  type="button"
                  onClick={toggleVoiceDemo}
                  className="px-3.5 py-1.5 rounded-full hover:bg-white/[0.08] text-white text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap"
                >
                  {isPlayingAudio ? (
                    <Volume2 className="w-3.5 h-3.5 text-[#d4af37] animate-pulse" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-[#d4af37] fill-current" />
                  )}
                  <span>{isPlayingAudio ? 'Playing Sofía' : 'Hear Voice AI'}</span>
                </button>
                <div className="flex items-center gap-0.5 pr-1 pl-1 border-l border-white/15">
                  {(['en', 'es'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => switchVoiceLang(lang)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase transition-all ${
                        voiceLang === lang
                          ? 'bg-[#d4af37] text-[#050507] font-bold'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <Link
                to="/connect"
                className="px-4 py-2.5 rounded-full border border-[#d4af37]/35 bg-black/55 hover:bg-[#d4af37]/15 text-[#f7e7ce] text-xs font-mono uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 backdrop-blur-md transition-all whitespace-nowrap"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>10-Sec Connect</span>
              </Link>
            </div>

            {/* Live Verifiable Proof Strip */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/70">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#f7e7ce]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
                LIVE DEPLOYMENTS:
              </span>
              {LIVE_PROOF_LINKS.map((p) => (
                <a
                  key={p.name}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-white/75 hover:text-[#d4af37] underline underline-offset-4 transition-colors"
                >
                  <span>{p.name}</span>
                  <ExternalLink className="w-3 h-3 text-[#d4af37]" />
                </a>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Open Stage for 20%-Scaled Real-Time 3D Chronos Liquid SDF + Stage Switcher */}
          <div className="hidden lg:flex lg:col-span-5 flex-col items-end justify-end h-full min-h-[420px]">
            <div className="p-3 rounded-2xl border border-[#d4af37]/30 bg-[#06060b]/80 backdrop-blur-xl shadow-2xl text-right pointer-events-auto">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#d4af37] mb-2">
                CHRONOS LIQUID SDF · REAL-TIME 3D STAGE
              </div>
              <div className="flex items-center gap-1">
                {STAGE_PILLS.map((st, idx) => {
                  const active = stageIdx === idx
                  return (
                    <button
                      key={st.label}
                      type="button"
                      onClick={() => handleSelectStage(idx as 0 | 1 | 2)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-all cursor-pointer ${
                        active
                          ? 'bg-[#d4af37] text-[#050507] font-bold'
                          : 'text-white/65 hover:text-white bg-white/5'
                      }`}
                    >
                      {st.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
