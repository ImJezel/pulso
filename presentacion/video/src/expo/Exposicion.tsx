/* ============================================================================
   Pulso — Exposición en video (~16 minutos)
   ----------------------------------------------------------------------------
   1. El anuncio animado (Video.tsx), 84 s.
   2. 25 secciones: diapositivas animadas, arquitectura, estructura, código real
      resaltado línea por línea, la demo grabada de la app, pruebas y cierre.
   Cada sección dura lo que tarda en leerse su narración (narracion.ts) y, en la
   demo, al menos lo que dura su grabación. Con subtítulos, el video sirve de
   teleprompter para grabar la voz en off; sin ellos, es el video final.
   ========================================================================== */

import type { ReactNode } from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from 'remotion'
import { Video, Telefono, Laptop, Escena, Palabras, Etiqueta, Sfx, SonidosClip, Corazon, C, TITULO, TEXTO, clamp, DURACION_CLIP } from '../Video'
import { DURACION_TOTAL as DURACION_ANUNCIO } from '../guion'
import { SECCIONES, duracionSegundos, frases } from './narracion'
import type { Seccion } from './narracion'
import CODIGO from './codigo.json'
import PRUEBAS from './pruebas.json'

const FPS = 30

/** Frames de cada sección: la narración, o la grabación si es más larga. */
export const DURACIONES = SECCIONES.map((s) => {
  const voz = duracionSegundos(s) * FPS
  if (s.visual.tipo === 'demo') return Math.max(voz, DURACION_CLIP[s.visual.clip] + 30)
  return voz
})
export const INICIOS = DURACIONES.reduce<number[]>((acc, d, i) => [...acc, (acc[i - 1] ?? DURACION_ANUNCIO) + (i ? DURACIONES[i - 1] : 0)], [])
export const DURACION_EXPO = DURACION_ANUNCIO + DURACIONES.reduce((a, b) => a + b, 0)

/** Índice de la frase que se está diciendo en este cuadro. */
function useFrase(s: Seccion) {
  const f = useCurrentFrame() / FPS
  const fr = frases(s)
  let i = 0
  fr.forEach((x, k) => { if (f >= x.desde) i = k })
  return { i, fr }
}

const BLOQUES = ['Introducción', 'Tecnologías', 'Código', 'Demostración', 'Pruebas', 'Cierre']

/* --- marco común: bloque actual, barra de progreso ------------------------ */
function Marco({ s, idx, oscuro }: { s: Seccion; idx: number; oscuro?: boolean }) {
  const f = useCurrentFrame()
  const total = DURACION_EXPO - DURACION_ANUNCIO
  const hecho = INICIOS[idx] - DURACION_ANUNCIO + f
  const bloque = BLOQUES.indexOf(s.bloque)
  return (
    <>
      <div style={{ position: 'absolute', top: 40, right: 60, display: 'flex', gap: 10 }}>
        {BLOQUES.map((b, i) => (
          <div key={b} style={{ padding: '8px 18px', borderRadius: 999, fontSize: 20, fontWeight: 700, letterSpacing: 1, background: i === bloque ? (oscuro ? C.ambarClaro : C.tinta) : 'transparent', color: i === bloque ? (oscuro ? C.tinta : C.lino) : oscuro ? 'rgba(246,243,236,0.45)' : 'rgba(20,49,43,0.40)', border: i === bloque ? 'none' : `2px solid ${oscuro ? 'rgba(246,243,236,0.18)' : 'rgba(20,49,43,0.14)'}` }}>{b}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', top: 44, left: 60, display: 'flex', alignItems: 'center', gap: 12, color: oscuro ? C.lino : C.tinta, fontFamily: TITULO, fontWeight: 700, fontSize: 30 }}>
        <Corazon tam={34} color={oscuro ? C.ambarClaro : C.salviaFuerte} /> Pulso
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 8, width: `${(hecho / total) * 100}%`, background: C.ambar }} />
    </>
  )
}

/* --- diapositiva animada ----------------------------------------------- */
function Diapo({ s }: { s: Seccion }) {
  const f = useCurrentFrame()
  const v = s.visual as Extract<Seccion['visual'], { tipo: 'diapo' }>
  const { fr } = useFrase(s)
  const n = v.puntos.length
  // Cada punto aparece repartido a lo largo de la narración.
  const total = fr[fr.length - 1].hasta * FPS
  const aparece = (i: number) => Math.round(36 + (i / n) * (total - 60))
  return (
    <AbsoluteFill style={{ padding: '170px 150px 120px', flexDirection: 'row', gap: 90 }}>
      {v.puntos.map((_, i) => <Sfx key={i} src="pop.wav" en={aparece(i)} vol={0.25} />)}
      <div style={{ width: 680 }}>
        <Etiqueta retraso={6} claro={v.oscuro}>{v.kicker}</Etiqueta>
        <Palabras texto={v.titulo} retraso={10} tam={92} color={v.oscuro ? C.lino : C.tinta} />
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22, justifyContent: 'center' }}>
        {v.puntos.map((p, i) => {
          const t = aparece(i)
          const sp = spring({ frame: f - t, fps: FPS, config: { damping: 13, stiffness: 150 } })
          const activo = f >= t && (i === n - 1 || f < aparece(i + 1))
          return (
            <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '24px 34px', borderRadius: 26, background: v.oscuro ? (activo ? 'rgba(233,181,119,0.16)' : 'rgba(255,255,255,0.06)') : activo ? C.papel : 'rgba(255,255,255,0.55)', boxShadow: activo ? '0 22px 50px rgba(11,31,26,0.16)' : 'none', transform: `translateX(${(1 - sp) * 160}px) scale(${activo ? 1.02 : 1})`, opacity: sp, borderLeft: `8px solid ${activo ? C.ambar : v.oscuro ? C.salvia : C.salviaSuave}` }}>
              <div style={{ width: 58, height: 58, borderRadius: 18, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULO, fontWeight: 700, fontSize: 32, background: activo ? C.ambar : v.oscuro ? C.salvia : C.salviaSuave, color: activo || v.oscuro ? '#fff' : C.salviaFuerte }}>{i + 1}</div>
              <div style={{ fontSize: 38, fontWeight: 600, color: v.oscuro ? C.lino : C.tinta, lineHeight: 1.25 }}>{p}</div>
            </div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}

/* --- portada ------------------------------------------------------------ */
function Portada({ s }: { s: Seccion }) {
  const f = useCurrentFrame()
  const { fr } = useFrase(s)
  const agenda = ['El problema y los objetivos', 'Tecnologías y arquitectura', 'El código por dentro', 'Pulso funcionando', 'Pruebas y conclusiones']
  const inicioAgenda = fr[Math.min(3, fr.length - 1)].desde * FPS
  return (
    <AbsoluteFill style={{ padding: '150px 150px', flexDirection: 'row', alignItems: 'center', gap: 120 }}>
      {agenda.map((_, i) => <Sfx key={i} src="pop.wav" en={inicioAgenda + i * 12} vol={0.25} />)}
      <div style={{ flex: 1 }}>
        <Etiqueta retraso={4}>Programación III · Exposición final</Etiqueta>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Corazon tam={130} color={C.salviaFuerte} />
          <Palabras texto="Pulso" retraso={8} tam={190} />
        </div>
        <div style={{ fontSize: 44, color: C.bruma, marginTop: 10, opacity: interpolate(f, [30, 50], [0, 1], clamp) }}>Tu libreta de salud, siempre contigo.</div>
        <div style={{ fontSize: 36, fontWeight: 700, color: C.tinta, marginTop: 60, opacity: interpolate(f, [50, 70], [0, 1], clamp) }}>Jezel Pujols · Rebeca Mary Astacio Bryan</div>
        <div style={{ fontSize: 30, color: C.bruma, marginTop: 10, opacity: interpolate(f, [60, 80], [0, 1], clamp) }}>ITLA · Facilitadora: Eduandy Isabel Cruz Abreu</div>
      </div>
      <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {agenda.map((a, i) => {
          const sp = spring({ frame: f - inicioAgenda - i * 12, fps: FPS, config: { damping: 13 } })
          return (
            <div key={a} style={{ display: 'flex', gap: 22, alignItems: 'center', background: C.papel, borderRadius: 22, padding: '22px 28px', boxShadow: '0 18px 40px rgba(11,31,26,0.12)', transform: `translateY(${(1 - sp) * 60}px)`, opacity: sp }}>
              <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 40, color: C.ambar, width: 44 }}>{i + 1}</div>
              <div style={{ fontSize: 34, fontWeight: 600, color: C.tinta }}>{a}</div>
            </div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}

/* --- arquitectura en capas ----------------------------------------------- */
function Capas({ s }: { s: Seccion }) {
  const f = useCurrentFrame()
  const { i } = useFrase(s)
  const capas = [
    { t: 'Pantallas', d: 'React 19 · Hoy, Registrar, Medicamentos, Historial, Citas, Informe, Ajustes', c: C.salvia },
    { t: 'Estado y sesión', d: 'Estado global con useReducer · Deshacer · Supabase Auth', c: C.salvia },
    { t: 'Lógica (funciones puras)', d: 'rangos · adherencia · fechas · validaciones — probadas sin red', c: C.salvia },
    { t: 'Datos', d: 'Copia local por usuario · sincronización que envía solo lo que cambió', c: C.salvia },
    { t: 'Supabase', d: 'PostgreSQL · 9 tablas con Row Level Security · Auth', c: C.ambar },
  ]
  const activa = Math.min(Math.max(i - 1, 0), 4)
  return (
    <AbsoluteFill style={{ padding: '160px 150px 100px', flexDirection: 'row', gap: 90 }}>
      {capas.map((_, k) => <Sfx key={k} src="whoosh-corto.wav" en={20 + k * 10} vol={0.25} />)}
      <div style={{ width: 560 }}>
        <Etiqueta retraso={4}>Arquitectura</Etiqueta>
        <Palabras texto="Cuatro capas y una base de datos" retraso={8} tam={84} resaltar={['capas']} />
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'center', perspective: 1600 }}>
        {capas.map((c, k) => {
          const sp = spring({ frame: f - 20 - k * 10, fps: FPS, config: { damping: 14 } })
          const on = k === activa
          return (
            <div key={c.t} style={{ display: 'flex', alignItems: 'center', gap: 30, padding: '26px 36px', borderRadius: 24, background: on ? C.papel : 'rgba(255,255,255,0.6)', borderLeft: `12px solid ${c.c}`, boxShadow: on ? '0 26px 60px rgba(11,31,26,0.2)' : 'none', transform: `rotateX(${(1 - sp) * 60}deg) translateY(${(1 - sp) * 80}px) scale(${on ? 1.04 : 0.98})`, opacity: sp * (on ? 1 : 0.7), marginTop: k === 4 ? 26 : 0 }}>
              <div style={{ fontFamily: TITULO, fontSize: 42, fontWeight: 700, color: C.tinta, width: 420 }}>{c.t}</div>
              <div style={{ fontSize: 30, color: C.bruma, flex: 1 }}>{c.d}</div>
            </div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}

/* --- estructura de carpetas ---------------------------------------------- */
function Arbol({ s }: { s: Seccion }) {
  const f = useCurrentFrame()
  const { i } = useFrase(s)
  const filas: { t: string; n: number; g: number; d?: string }[] = [
    { t: 'pulso/', n: 0, g: -1 },
    { t: 'supabase/migrations/', n: 1, g: 1, d: 'esquema de la base de datos (SQL)' },
    { t: 'src/', n: 1, g: 2 },
    { t: 'pages/  components/', n: 2, g: 2, d: 'pantallas y componentes' },
    { t: 'context/  lib/', n: 2, g: 2, d: 'estado, sincronización y lógica' },
    { t: 'tests/', n: 1, g: 3, d: 'unitarias' },
    { t: 'integracion/', n: 2, g: 3, d: 'contra Supabase real' },
    { t: 'scripts/', n: 1, g: 4, d: 'capturas y auditoría' },
    { t: 'README.md', n: 1, g: 5, d: 'instalación y ejecución' },
  ]
  return (
    <AbsoluteFill style={{ padding: '170px 150px 100px', flexDirection: 'row', gap: 90 }}>
      <div style={{ width: 560 }}>
        <Etiqueta retraso={4}>Estructura del proyecto</Etiqueta>
        <Palabras texto="Así está organizado" retraso={8} tam={88} />
      </div>
      <div style={{ flex: 1, background: '#0D1117', borderRadius: 26, padding: '36px 44px', boxShadow: '0 40px 80px rgba(11,31,26,0.35)', alignSelf: 'center' }}>
        {filas.map((r, k) => {
          const op = interpolate(f, [16 + k * 6, 26 + k * 6], [0, 1], clamp)
          const on = r.g === i
          return (
            <div key={r.t} style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '10px 18px', borderRadius: 12, background: on ? 'rgba(233,181,119,0.16)' : 'transparent', opacity: op, fontFamily: 'Consolas, monospace' }}>
              <span style={{ fontSize: 32, color: on ? C.ambarClaro : '#C9D1D9', paddingLeft: r.n * 40, width: 600, flex: 'none', whiteSpace: 'nowrap' }}>{r.n ? (r.t.endsWith('.md') ? '📄 ' : '📁 ') : '📦 '}{r.t}</span>
              {r.d && <span style={{ fontSize: 28, color: on ? '#E6EDF3' : '#7D8590', fontFamily: TEXTO }}>{r.d}</span>}
            </div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}

/* --- código resaltado ----------------------------------------------------- */
const TITULOS_CODIGO: Record<string, string> = {
  bd: 'Seguridad en la base de datos', cambios: 'Enviar solo lo que cambió', sync: 'Sincronización sin conexión',
  rangos: 'La regla clínica', prueba: 'La prueba más importante',
}

function Codigo({ s }: { s: Seccion }) {
  const f = useCurrentFrame()
  const v = s.visual as Extract<Seccion['visual'], { tipo: 'codigo' }>
  const frag = (CODIGO as Record<string, { archivo: string; lineas: { t: string; c?: string }[][] }>)[v.fragmento]
  const { i, fr } = useFrase(s)
  const [desde, hasta] = v.foco[Math.min(i, v.foco.length - 1)]
  // Transición suave del resaltado entre una frase y la siguiente.
  const tCambio = fr[i].desde * FPS
  const k = interpolate(f, [tCambio, tCambio + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })
  const [d0, h0] = i > 0 ? v.foco[Math.min(i - 1, v.foco.length - 1)] : [desde, hasta]
  // Todo el fragmento cabe en pantalla: el alto de línea y la letra se ajustan a su tamaño.
  const alto = Math.min(46, Math.floor(760 / frag.lineas.length))
  const maxCar = Math.max(...frag.lineas.map((l) => l.reduce((n, x) => n + x.t.length, 0)))
  const yTop = (d0 - 1 + (desde - d0) * k) * alto
  const yAlto = (h0 - d0 + 1 + (hasta - desde - (h0 - d0)) * k) * alto
  const editor = spring({ frame: f - 6, fps: FPS, config: { damping: 15, stiffness: 90 } })
  const tamLetra = Math.min(30, Math.floor(alto * 0.66), Math.floor(1120 / (maxCar * 0.6)))
  return (
    <AbsoluteFill style={{ padding: '140px 70px 110px 100px', flexDirection: 'row', gap: 50, alignItems: 'center' }}>
      <Sfx src="whoosh.wav" en={6} vol={0.35} />
      {fr.slice(1).map((x, n) => <Sfx key={n} src="toque.wav" en={x.desde * FPS} vol={0.18} />)}
      <div style={{ width: 400 }}>
        <Etiqueta retraso={4}>Código</Etiqueta>
        <Palabras texto={TITULOS_CODIGO[v.fragmento]} retraso={8} tam={66} />
        <div style={{ marginTop: 34, fontFamily: 'Consolas, monospace', fontSize: 21, color: C.bruma, background: 'rgba(255,255,255,0.7)', padding: '10px 16px', borderRadius: 12, display: 'inline-block', wordBreak: 'break-all' }}>{frag.archivo}</div>
      </div>
      <div style={{ flex: 1, minWidth: 0, background: '#0D1117', borderRadius: 26, overflow: 'hidden', boxShadow: '0 50px 100px rgba(11,31,26,0.40)', transform: `translateX(${(1 - editor) * 900}px) rotateY(${(1 - editor) * -20}deg)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 22px', background: '#161B22', borderBottom: '1px solid #30363D' }}>
          {['#E06C5C', '#E9B577', '#4E8C7A'].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: '50%', background: c }} />)}
          <div style={{ marginLeft: 18, color: '#C9D1D9', fontSize: 22, fontFamily: 'Consolas, monospace', background: '#0D1117', padding: '6px 16px', borderRadius: 8 }}>{frag.archivo.split('/').pop()}</div>
        </div>
        <div style={{ position: 'relative', padding: '18px 0' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 18 + yTop, height: yAlto, background: 'rgba(233,181,119,0.13)', borderLeft: `6px solid ${C.ambarClaro}` }} />
          {frag.lineas.map((l, n) => {
            const dentro = n + 1 >= desde && n + 1 <= hasta
            const op = interpolate(f, [10 + n * 2, 18 + n * 2], [0, 1], clamp)
            return (
              <div key={n} style={{ display: 'flex', height: alto, alignItems: 'center', fontFamily: 'Consolas, "Cascadia Code", monospace', fontSize: tamLetra, whiteSpace: 'pre', opacity: op * (dentro ? 1 : 0.34) }}>
                <span style={{ width: 62, flex: 'none', textAlign: 'right', paddingRight: 18, color: '#6E7681', fontSize: Math.min(22, tamLetra) }}>{n + 1}</span>
                {l.map((t, j) => <span key={j} style={{ color: t.c ?? '#E6EDF3' }}>{t.t}</span>)}
              </div>
            )
          })}
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* --- demo ------------------------------------------------------------------ */
const PASOS = ['Entrar', 'Bienvenida', 'Hoy', 'Registrar', 'Medicamento', 'Historial', 'Citas', 'Informe', 'Accesibilidad', 'En la laptop']

function Demo({ s }: { s: Seccion }) {
  const f = useCurrentFrame()
  const v = s.visual as Extract<Seccion['visual'], { tipo: 'demo' }>
  const tel = spring({ frame: f - 2, fps: FPS, config: { damping: 15, stiffness: 80 } })
  const laptop = v.dispositivo === 'laptop'
  return (
    <AbsoluteFill style={{ padding: '140px 120px 90px', flexDirection: 'row', alignItems: 'center', gap: 80, perspective: 1800 }}>
      <SonidosClip clip={v.clip} desde={15} />
      <Sfx src="whoosh.wav" en={2} vol={0.35} />
      <div style={{ width: laptop ? 470 : 640 }}>
        <Etiqueta retraso={4}>Demostración · paso {v.paso + 1} de {PASOS.length}</Etiqueta>
        <Palabras texto={PASOS[v.paso]} retraso={8} tam={100} resaltar={[PASOS[v.paso]]} />
        <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {PASOS.map((p, k) => (
            <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, fontWeight: k === v.paso ? 800 : 500, color: k === v.paso ? C.tinta : k < v.paso ? C.salviaFuerte : 'rgba(20,49,43,0.35)' }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, background: k === v.paso ? C.ambar : k < v.paso ? C.salviaSuave : 'transparent', color: k === v.paso ? '#fff' : C.salviaFuerte, border: k > v.paso ? '2px solid rgba(20,49,43,0.15)' : 'none' }}>{k < v.paso ? '✓' : k + 1}</div>
              {p}
            </div>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - tel) * 900}px) rotateY(${laptop ? 0 : interpolate(f, [0, 900], [-10, 6], clamp)}deg)` }}>
        {laptop ? <Laptop clip={v.clip} desde={15} ancho={1100} /> : <div style={{ transform: 'scale(0.93)' }}><Telefono clip={v.clip} desde={15} ancho={390} /></div>}
      </div>
    </AbsoluteFill>
  )
}

/* --- pruebas --------------------------------------------------------------- */
function Pruebas({ s }: { s: Seccion }) {
  const f = useCurrentFrame()
  const { fr } = useFrase(s)
  const p = PRUEBAS as { unitarias: [string, number][]; resumenU: string[]; integracion: string[]; resumenI: string[]; fechaI: string }
  const tInt = fr[Math.min(3, fr.length - 1)].desde * FPS
  const tInc = fr[Math.min(5, fr.length - 1)].desde * FPS
  return (
    <AbsoluteFill style={{ padding: '150px 110px 100px', flexDirection: 'row', gap: 50 }}>
      {p.unitarias.map((_, k) => <Sfx key={k} src="tecla.wav" en={30 + k * 14} vol={0.3} />)}
      <Sfx src="ding.wav" en={30 + p.unitarias.length * 14 + 10} vol={0.5} />
      {p.integracion.map((_, k) => <Sfx key={`i${k}`} src="tecla.wav" en={tInt + k * 14} vol={0.3} />)}
      <Sfx src="pop.wav" en={tInc} vol={0.4} /><Sfx src="pop.wav" en={tInc + 20} vol={0.4} />
      <div style={{ flex: 1.05, background: '#07130F', borderRadius: 26, padding: '30px 36px', fontFamily: 'Consolas, monospace', boxShadow: '0 40px 80px rgba(0,0,0,0.45)', border: '2px solid #23443B' }}>
        <div style={{ color: '#8FB5A9', fontSize: 28, marginBottom: 14 }}>$ npm test</div>
        {p.unitarias.map(([a, n], k) => (
          <div key={a} style={{ fontSize: 26, color: '#7FD1A8', opacity: interpolate(f, [30 + k * 14, 36 + k * 14], [0, 1], clamp), margin: '6px 0' }}>✓ {a.replace('tests/', '')} <span style={{ color: '#5C7D73' }}>({n})</span></div>
        ))}
        <div style={{ marginTop: 18, opacity: interpolate(f, [30 + p.unitarias.length * 14, 40 + p.unitarias.length * 14], [0, 1], clamp) }}>
          {p.resumenU.map((l) => <div key={l} style={{ fontSize: 30, color: C.ambarClaro, fontWeight: 700 }}>{l}</div>)}
        </div>
        <div style={{ color: '#8FB5A9', fontSize: 28, margin: '30px 0 10px', opacity: interpolate(f, [tInt - 10, tInt], [0, 1], clamp) }}>$ npm run test:integracion <span style={{ color: '#5C7D73', fontSize: 22 }}>· {p.fechaI}</span></div>
        {p.integracion.map((t, k) => (
          <div key={t} style={{ fontSize: 23, color: '#7FD1A8', opacity: interpolate(f, [tInt + k * 14, tInt + 6 + k * 14], [0, 1], clamp), margin: '4px 0' }}>✓ {t}</div>
        ))}
        <div style={{ fontSize: 30, color: C.ambarClaro, fontWeight: 700, marginTop: 12, opacity: interpolate(f, [tInt + p.integracion.length * 14, tInt + 10 + p.integracion.length * 14], [0, 1], clamp) }}>{p.resumenI[0]}</div>
      </div>
      <div style={{ width: 560, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
        <Etiqueta retraso={4} claro>Resultados de pruebas</Etiqueta>
        <Palabras texto="84 + 6 pruebas, todas en verde." retraso={8} tam={64} color={C.lino} resaltar={['verde.']} />
        {[{ id: 'INC-01', t: 'La edad salía un año menos el día del cumpleaños', en: tInc }, { id: 'INC-04', t: 'Con la misma cuenta en dos teléfonos, uno se bloqueaba', en: tInc + 20 }].map((x) => {
          const sp = spring({ frame: f - x.en, fps: FPS, config: { damping: 12 } })
          return (
            <div key={x.id} style={{ background: 'rgba(255,255,255,0.08)', borderLeft: `8px solid ${C.ambar}`, borderRadius: 20, padding: '20px 24px', transform: `scale(${sp})`, opacity: sp }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: C.ambarClaro, letterSpacing: 2 }}>{x.id} · CORREGIDA</div>
              <div style={{ fontSize: 30, color: C.lino, marginTop: 6 }}>{x.t}</div>
            </div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}

/* --- cierre ---------------------------------------------------------------- */
function Cierre() {
  const f = useCurrentFrame()
  const sp = spring({ frame: f - 4, fps: FPS, config: { damping: 11 } })
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <Sfx src="impacto.wav" en={4} vol={0.5} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, transform: `scale(${0.6 + sp * 0.4})`, opacity: sp }}>
        <Corazon tam={150} color={C.ambarClaro} />
        <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 180, color: C.lino }}>¡Gracias!</span>
      </div>
      <div style={{ fontSize: 44, color: C.salviaSuave, marginTop: 20, opacity: interpolate(f, [30, 50], [0, 1], clamp) }}>Pulso · Tu libreta de salud, siempre contigo.</div>
      <div style={{ fontSize: 36, fontWeight: 700, color: C.lino, marginTop: 60, opacity: interpolate(f, [50, 70], [0, 1], clamp) }}>Jezel Pujols · Rebeca Mary Astacio Bryan</div>
      <div style={{ fontSize: 30, color: C.salviaSuave, marginTop: 12, opacity: interpolate(f, [60, 80], [0, 1], clamp) }}>github.com/ImJezel/pulso</div>
    </AbsoluteFill>
  )
}

function Contenido({ s }: { s: Seccion }) {
  switch (s.visual.tipo) {
    case 'portada': return <Portada s={s} />
    case 'diapo': return <Diapo s={s} />
    case 'capas': return <Capas s={s} />
    case 'arbol': return <Arbol s={s} />
    case 'codigo': return <Codigo s={s} />
    case 'demo': return <Demo s={s} />
    case 'pruebas': return <Pruebas s={s} />
    case 'cierre': return <Cierre />
  }
}

const esOscuro = (s: Seccion) =>
  (s.visual.tipo === 'diapo' && Boolean(s.visual.oscuro)) || s.visual.tipo === 'pruebas' || s.visual.tipo === 'cierre'

/** Teleprompter: la frase actual en grande y la siguiente atenuada. */
function Teleprompter({ s }: { s: Seccion }) {
  const { i, fr } = useFrase(s)
  const sig = fr[i + 1]
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 26 }}>
      <div style={{ maxWidth: 1700, background: 'rgba(11,31,26,0.9)', color: '#fff', fontFamily: TEXTO, borderRadius: 18, padding: '14px 30px', textAlign: 'center' }}>
        <div style={{ fontSize: 34, lineHeight: 1.35 }}><b style={{ color: C.ambarClaro }}>{s.voz}: </b>{fr[i].texto}</div>
        {sig && <div style={{ fontSize: 24, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>{sig.texto}</div>}
      </div>
    </AbsoluteFill>
  )
}

export const Exposicion = ({ subtitulos }: { subtitulos: boolean }) => (
  <AbsoluteFill style={{ background: C.lino }}>
    <Sequence durationInFrames={DURACION_ANUNCIO} name="anuncio">
      <Video subtitulos={subtitulos} musica />
    </Sequence>
    <Sequence from={DURACION_ANUNCIO} name="música de fondo">
      <Audio src={staticFile('fondo.wav')} loop volume={(f) => interpolate(f, [0, 60], [0, 0.22], clamp)} />
    </Sequence>
    {SECCIONES.map((s, idx) => (
      <Sequence key={s.id} from={INICIOS[idx]} durationInFrames={DURACIONES[idx]} name={s.id}>
        <Escena duracion={DURACIONES[idx]} oscuro={esOscuro(s)}>
          <Contenido s={s} />
          <Marco s={s} idx={idx} oscuro={esOscuro(s)} />
        </Escena>
        {subtitulos && <Teleprompter s={s} />}
      </Sequence>
    ))}
  </AbsoluteFill>
)

export type { ReactNode }
