/* ============================================================================
   Pulso — Anuncio promocional (motion graphics)
   ----------------------------------------------------------------------------
   84 s, 1920×1080, 30 fps. Lo que se ve dentro del teléfono y de la laptop son
   GRABACIONES REALES de Pulso en uso (grabar.mjs): el dedo, las ondas y lo que
   se escribe pasaron de verdad. Cada toque y cada tecla suenan en el cuadro
   exacto en que ocurrieron (src/marcas.json). Música y efectos: sonido.py.
   ========================================================================== */

import type { CSSProperties, ReactNode } from 'react'
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Img,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'
import { loadFont as cargarFraunces } from '@remotion/google-fonts/Fraunces'
import { loadFont as cargarPublicSans } from '@remotion/google-fonts/PublicSans'
import { ESCENAS, INICIO } from './guion'
import MARCAS from './marcas.json'

export const { fontFamily: TITULO } = cargarFraunces('normal', { weights: ['600', '700'], subsets: ['latin'] })
export const { fontFamily: TEXTO } = cargarPublicSans('normal', { weights: ['400', '600', '700', '800'], subsets: ['latin'] })

export const C = {
  tinta: '#14312B', tinta2: '#0B1F1A', salvia: '#4E8C7A', salviaFuerte: '#3A6B5C', salviaSuave: '#E3EEEA',
  lino: '#F6F3EC', papel: '#FFFFFF', ambar: '#C87A2C', ambarClaro: '#E9B577', bruma: '#5C6B66',
}

export const DURACION_CLIP: Record<string, number> = {
  dosis: 321, registrar: 330, medicamento: 474, historial: 260, informe: 260, accesible: 243, laptop: 245,
  'x-bienvenida': 1069, 'x-entrar': 776, 'x-hoy': 767, 'x-historial': 740, 'x-citas': 685, 'x-informe': 673, 'x-accesible': 713,
}

type Marca = { tipo: 'toque' | 'tecla'; t: number }
const marcas = MARCAS as Record<string, Marca[]>

/* --- utilidades ---------------------------------------------------------- */

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

export function useResorte(retraso = 0, rigidez = 140, amort = 14) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - retraso, fps, config: { damping: amort, stiffness: rigidez, mass: 0.7 } })
}

export function Sfx({ src, en, vol = 1 }: { src: string; en: number; vol?: number }) {
  return (
    <Sequence from={Math.max(0, Math.round(en))} durationInFrames={75} layout="none">
      <Audio src={staticFile(`sfx/${src}`)} volume={vol} />
    </Sequence>
  )
}

/** Sonido de cada toque y tecla de un clip, alineado con la grabación. */
export function SonidosClip({ clip, desde = 0 }: { clip: string; desde?: number }) {
  return (
    <>
      {marcas[clip].map((m, i) => (
        <Sfx key={i} src={m.tipo === 'toque' ? 'toque.wav' : 'tecla.wav'} en={desde + m.t * 30} vol={m.tipo === 'toque' ? 0.9 : 0.45} />
      ))}
    </>
  )
}

/**
 * Un clip grabado, dibujado desde su secuencia de imágenes (public/seq/<clip>/0001.jpg…).
 * Antes era <OffthreadVideo>, pero en esta máquina extraer cada cuadro del MP4
 * tardaba de 6 a 18 s; una imagen ya hecha carga en milisegundos. Antes de
 * empezar muestra el primer cuadro y al terminar se queda en el último.
 */
export function Clip({ nombre, desde = 0, style }: { nombre: string; desde?: number; style?: CSSProperties }) {
  const largo = DURACION_CLIP[nombre]
  const i = Math.min(Math.max(useCurrentFrame() - desde, 0), largo - 1)
  return (
    <Img
      src={staticFile(`seq/${nombre}/${String(i + 1).padStart(4, '0')}.jpg`)}
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style }}
    />
  )
}

/** Teléfono con la app grabada dentro, con brillo y sombra de producto. */
export function Telefono({ clip, desde = 0, ancho = 385, style }: { clip: string; desde?: number; ancho?: number; style?: CSSProperties }) {
  const alto = ancho * (844 / 390)
  return (
    <div style={{ width: ancho + 30, height: alto + 30, padding: 15, borderRadius: 70, background: 'linear-gradient(145deg,#2A3A35,#0A1411)', boxShadow: '0 60px 120px rgba(11,31,26,0.45), inset 0 0 0 2px #3B4D47', position: 'relative', ...style }}>
      <div style={{ width: ancho, height: alto, borderRadius: 56, overflow: 'hidden', position: 'relative', background: C.lino }}>
        <Clip nombre={clip} desde={desde} />
        <div style={{ position: 'absolute', top: 12, left: '50%', width: 120, height: 34, marginLeft: -60, borderRadius: 20, background: '#0A1411' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 35%)', pointerEvents: 'none' }} />
      </div>
    </div>
  )
}

/** Laptop con la app de escritorio grabada. */
export function Laptop({ clip, desde = 0, ancho = 1000, style }: { clip: string; desde?: number; ancho?: number; style?: CSSProperties }) {
  const alto = ancho * (900 / 1440)
  return (
    <div style={{ width: ancho + 60, ...style }}>
      <div style={{ margin: '0 auto', width: ancho + 36, padding: 18, borderRadius: '28px 28px 6px 6px', background: 'linear-gradient(160deg,#2A3A35,#0A1411)', boxShadow: '0 50px 100px rgba(11,31,26,0.40)' }}>
        <div style={{ width: ancho, height: alto, overflow: 'hidden', borderRadius: 6, position: 'relative', background: C.lino }}>
          <Clip nombre={clip} desde={desde} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 40%)' }} />
        </div>
      </div>
      <div style={{ height: 26, margin: '0 auto', width: ancho + 60, background: 'linear-gradient(#C9CFCB,#8E9792)', borderRadius: '0 0 30px 30px', boxShadow: '0 30px 60px rgba(11,31,26,0.35)' }} />
    </div>
  )
}

/** Partículas suaves que suben: dan profundidad a todo el video. */
export function Particulas({ oscuro = false, n = 26 }: { oscuro?: boolean; n?: number }) {
  const f = useCurrentFrame()
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(`x${i}`) * 1920
        const vel = 0.4 + random(`v${i}`) * 1.2
        const y = ((random(`y${i}`) * 1200 - f * vel) % 1200 + 1200) % 1200 - 60
        const tam = 4 + random(`s${i}`) * 14
        return <div key={i} style={{ position: 'absolute', left: x + Math.sin((f + i * 20) / 40) * 20, top: y, width: tam, height: tam, borderRadius: '50%', background: oscuro ? 'rgba(233,181,119,0.35)' : 'rgba(78,140,122,0.25)' }} />
      })}
    </AbsoluteFill>
  )
}

export function Fondo({ oscuro = false }: { oscuro?: boolean }) {
  const f = useCurrentFrame()
  return (
    <AbsoluteFill style={{ background: oscuro ? `radial-gradient(circle at 30% 20%, #1F4A40, ${C.tinta2} 70%)` : `radial-gradient(circle at 70% 30%, #FFFFFF, ${C.lino} 60%)`, overflow: 'hidden' }}>
      {/* Manchas de luz con degradado radial: el mismo efecto que un blur(140px),
          pero sin filtro, que es carísimo de dibujar en cada cuadro. */}
      <div style={{ position: 'absolute', width: 1400, height: 1400, background: `radial-gradient(circle, ${oscuro ? 'rgba(78,140,122,0.35)' : 'rgba(78,140,122,0.20)'} 0%, transparent 62%)`, left: -500 + Math.sin(f / 50) * 90, top: -600 + Math.cos(f / 60) * 70 }} />
      <div style={{ position: 'absolute', width: 1200, height: 1200, background: `radial-gradient(circle, ${oscuro ? 'rgba(200,122,44,0.20)' : 'rgba(200,122,44,0.14)'} 0%, transparent 62%)`, right: -400 + Math.cos(f / 45) * 80, bottom: -550 + Math.sin(f / 55) * 70 }} />
      <Particulas oscuro={oscuro} />
    </AbsoluteFill>
  )
}

/** Entrada con barrido + desenfoque, salida con acercamiento: transición de anuncio. */
export function Escena({ duracion, children, oscuro = false }: { duracion: number; children: ReactNode; oscuro?: boolean }) {
  const f = useCurrentFrame()
  const entra = interpolate(f, [0, 12], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) })
  const sale = interpolate(f, [duracion - 9, duracion], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
  // Acercamiento lento con tope: en escenas largas no debe recortar el contenido.
  const camara = 1 + 0.035 * Math.min(1, f / Math.max(duracion, 1))
  return (
    <AbsoluteFill style={{ fontFamily: TEXTO, overflow: 'hidden' }}>
      <Fondo oscuro={oscuro} />
      <AbsoluteFill
        style={{
          transform: `translateX(${entra * 220}px) scale(${camara + sale * 0.12})`,
          // El desenfoque solo existe durante la transición; el resto del tiempo, ningún filtro.
          filter: entra + sale > 0.001 ? `blur(${entra * 18 + sale * 14}px)` : 'none',
          opacity: 1 - sale * 0.9,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

export function Palabras({ texto, retraso = 0, tam = 110, color = C.tinta, resaltar = [] as string[], paso = 4 }: { texto: string; retraso?: number; tam?: number; color?: string; resaltar?: string[]; paso?: number }) {
  const f = useCurrentFrame()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: `0 ${tam * 0.26}px`, fontFamily: TITULO, fontWeight: 700, fontSize: tam, lineHeight: 1.06 }}>
      {texto.split(' ').map((p, i) => {
        const s = spring({ frame: f - retraso - i * paso, fps: 30, config: { damping: 12, stiffness: 170, mass: 0.6 } })
        return (
          <span key={i} style={{ display: 'inline-block', color: resaltar.includes(p) ? C.ambar : color, transform: `translateY(${(1 - s) * 70}px) rotate(${(1 - s) * 6}deg) scale(${0.6 + s * 0.4})`, opacity: Math.min(1, s * 1.5) }}>
            {p}
          </span>
        )
      })}
    </div>
  )
}

export function Etiqueta({ children, retraso = 0, claro = false }: { children: ReactNode; retraso?: number; claro?: boolean }) {
  const s = useResorte(retraso, 160)
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 999, background: claro ? 'rgba(233,181,119,0.16)' : 'rgba(200,122,44,0.12)', color: claro ? C.ambarClaro : C.ambar, fontWeight: 800, fontSize: 28, letterSpacing: 3, textTransform: 'uppercase', transform: `scale(${s})`, opacity: s, marginBottom: 22 }}>
      {children}
    </div>
  )
}

/** Burbuja que aparece junto al teléfono cuando pasa algo en la app. */
export function Burbuja({ en, children, style, icono = '✓', color = C.salviaFuerte }: { en: number; children: ReactNode; style?: CSSProperties; icono?: string; color?: string }) {
  const s = useResorte(en, 220, 11)
  const f = useCurrentFrame()
  const flota = Math.sin((f - en) / 14) * 6
  return (
    <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', gap: 16, background: C.papel, borderRadius: 26, padding: '18px 28px 18px 18px', boxShadow: '0 24px 60px rgba(11,31,26,0.22)', fontSize: 32, fontWeight: 700, color: C.tinta, transform: `translateY(${flota}px) scale(${s})`, opacity: s, transformOrigin: 'left center', ...style }}>
      <div style={{ width: 54, height: 54, borderRadius: 16, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>{icono}</div>
      {children}
    </div>
  )
}

export function Corazon({ tam, color, grosor = 2.2 }: { tam: number; color: string; grosor?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
    </svg>
  )
}

/* --- escenas ------------------------------------------------------------- */

function Gancho({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const pastilla = useResorte(4, 120, 9)
  const aviso = useResorte(96, 180, 13)
  const sacude = f > 96 && f < 110 ? Math.sin(f * 3) * 6 : 0
  return (
    <Escena duracion={duracion}>
      <Sfx src="pop.wav" en={4} vol={0.8} />
      <Sfx src="whoosh-corto.wav" en={14} vol={0.5} />
      <Sfx src="ding.wav" en={96} vol={0.7} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column', transform: `translateX(${sacude}px)` }}>
        <div style={{ transform: `rotate(${(1 - pastilla) * -160 + Math.sin(f / 12) * 8}deg) scale(${pastilla}) translateY(${Math.sin(f / 9) * 10}px)`, marginBottom: 50 }}>
          <svg width="300" height="126" viewBox="0 0 260 110"><rect x="5" y="5" width="250" height="100" rx="50" fill={C.papel} stroke={C.tinta} strokeWidth="6" /><path d="M130 5 H205 a50 50 0 0 1 0 100 H130 Z" fill={C.salvia} stroke={C.tinta} strokeWidth="6" /></svg>
        </div>
        <div style={{ maxWidth: 1500, display: 'flex', justifyContent: 'center' }}>
          <Palabras texto="¿Se te olvidó la pastilla de hoy?" retraso={14} tam={124} resaltar={['pastilla']} paso={5} />
        </div>
      </AbsoluteFill>
      {/* Notificación del teléfono que cae desde arriba */}
      <div style={{ position: 'absolute', left: '50%', top: 40, width: 760, marginLeft: -380, transform: `translateY(${(1 - aviso) * -260}px)`, opacity: aviso, background: 'rgba(255,255,255,0.92)', borderRadius: 34, padding: '24px 30px', display: 'flex', gap: 22, alignItems: 'center', boxShadow: '0 30px 70px rgba(11,31,26,0.25)' }}>
        <div style={{ width: 72, height: 72, borderRadius: 18, background: C.tinta, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Corazon tam={46} color={C.ambarClaro} /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 26, color: C.bruma, fontWeight: 600 }}>PULSO · ahora</div>
          <div style={{ fontSize: 34, color: C.tinta, fontWeight: 800 }}>Losartán 50 mg · 8:00 a. m.</div>
        </div>
      </div>
    </Escena>
  )
}

function Problema({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const libreta = useResorte(0, 80, 14)
  const lineas = ['Lun  140/90  ✓', 'Mar  135/88  ✓', 'Mié', 'Jue  150/95', 'Vie']
  const gota = interpolate(f, [150, 175], [-200, 330], { ...clamp, easing: Easing.in(Easing.quad) })
  const mancha = interpolate(f, [175, 205], [0, 1], clamp)
  return (
    <Escena duracion={duracion}>
      {lineas.map((l, i) => <Sfx key={i} src="tecla.wav" en={22 + i * 16} vol={0.35} />)}
      <Sfx src="pop.wav" en={66} vol={0.6} /><Sfx src="pop.wav" en={98} vol={0.6} />
      <Sfx src="whoosh-corto.wav" en={40} vol={0.4} /><Sfx src="whoosh-corto.wav" en={85} vol={0.4} /><Sfx src="impacto.wav" en={174} vol={0.35} />
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 150px', gap: 110, perspective: 1600 }}>
        <div style={{ transform: `rotateY(${(1 - libreta) * 50 + 14}deg) rotateZ(-5deg) translateX(${(1 - libreta) * -400}px)`, opacity: libreta, position: 'relative' }}>
          <div style={{ width: 560, height: 720, background: '#FFFDF5', borderRadius: 16, boxShadow: '0 50px 100px rgba(11,31,26,0.30)', padding: '86px 60px 0 96px', border: '2px solid #E5DFD0', position: 'relative', overflow: 'hidden' }}>
            {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: 'absolute', left: 32, top: 60 + i * 72, width: 26, height: 26, borderRadius: '50%', background: C.lino, border: '3px solid #B9B2A3' }} />)}
            {lineas.map((l, i) => {
              const op = interpolate(f, [22 + i * 16, 34 + i * 16], [0, 1], clamp)
              const falta = !l.includes('/')
              const sello = spring({ frame: f - (40 + i * 16), fps: 30, config: { damping: 9 } })
              return (
                <div key={i} style={{ fontFamily: 'Segoe Print, Comic Sans MS, cursive', fontSize: 46, color: '#2B4A8A', borderBottom: '2px solid #C9D6E8', height: 98, display: 'flex', alignItems: 'flex-end', paddingBottom: 8, opacity: op, clipPath: `inset(0 ${(1 - op) * 100}% 0 0)` }}>
                  {l}
                  {falta && <span style={{ color: C.ambar, fontFamily: TITULO, fontWeight: 700, marginLeft: 24, display: 'inline-block', transform: `scale(${sello}) rotate(${(1 - sello) * 40}deg)` }}>¿?</span>}
                </div>
              )
            })}
            <div style={{ position: 'absolute', left: 140, top: 300, width: 330, height: 260, borderRadius: '45% 55% 50% 50%', background: 'rgba(43,74,138,0.18)', filter: 'blur(14px)', transform: `scale(${mancha})`, opacity: mancha }} />
          </div>
          <div style={{ position: 'absolute', left: 280, top: gota, width: 46, height: 60, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: 'linear-gradient(#9CC3E8,#5C8FC9)', opacity: f >= 150 && f < 176 ? 1 : 0 }} />
        </div>
        <div>
          <Palabras texto="Se pierde." retraso={40} tam={96} />
          <Palabras texto="Se moja." retraso={85} tam={96} />
          <div style={{ marginTop: 26 }}><Palabras texto="Y nunca anota lo que se olvidó." retraso={135} tam={96} color={C.ambar} paso={3} /></div>
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Logo({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const trazo = interpolate(f, [0, 36], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) })
  const golpe = 36
  const corazon = spring({ frame: f - golpe, fps: 30, config: { damping: 8, stiffness: 160 } })
  const latido = 1 + Math.max(0, Math.sin(((f - golpe) / 30) * Math.PI * (112 / 60))) ** 8 * 0.08
  const destello = interpolate(f, [golpe, golpe + 10], [0.9, 0], clamp)
  const letras = 'Pulso'.split('')
  return (
    <Escena duracion={duracion} oscuro>
      <Sfx src="impacto.wav" en={golpe} vol={0.9} />
      <svg width="1920" height="1080" style={{ position: 'absolute' }}>
        <path d="M0 560 H620 L690 560 L725 430 L770 720 L815 330 L860 650 L895 560 H1920" fill="none" stroke={C.ambarClaro} strokeWidth="9" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={trazo} opacity={0.75} style={{ filter: 'drop-shadow(0 0 18px rgba(233,181,119,0.8))' }} />
      </svg>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ transform: `scale(${corazon * latido})` }}><Corazon tam={190} color={C.ambarClaro} /></div>
          <div style={{ display: 'flex' }}>
            {letras.map((l, i) => {
              const s = spring({ frame: f - golpe - 4 - i * 3, fps: 30, config: { damping: 11, stiffness: 180 } })
              return <span key={i} style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 220, color: C.lino, display: 'inline-block', transform: `translateY(${(1 - s) * 120}px)`, opacity: s }}>{l}</span>
            })}
          </div>
        </div>
        <div style={{ marginTop: 10 }}><Palabras texto="Tu libreta de salud, siempre contigo." retraso={80} tam={54} color={C.salviaSuave} paso={3} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#FFF6E8', opacity: destello }} />
    </Escena>
  )
}

function Dosis({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const tel = useResorte(4, 70, 15)
  const m = marcas.dosis.map((x) => Math.round(x.t * 30))
  const giro = interpolate(f, [0, 60, duracion], [38, -10, -16], clamp)
  return (
    <Escena duracion={duracion}>
      <SonidosClip clip="dosis" />
      <Sfx src="whoosh.wav" en={2} vol={0.6} />
      <Sfx src="pop.wav" en={m[0] + 6} vol={0.5} /><Sfx src="pop.wav" en={m[1] + 6} vol={0.5} /><Sfx src="ding.wav" en={m[2] + 8} vol={0.45} />
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 150px', justifyContent: 'space-between', perspective: 1800 }}>
        <div style={{ maxWidth: 780 }}>
          <Etiqueta retraso={6}>01 · Medicamentos</Etiqueta>
          <Palabras texto="Tus dosis, a tiempo." retraso={10} tam={110} resaltar={['tiempo.']} />
          <div style={{ fontSize: 40, color: C.bruma, marginTop: 30, opacity: interpolate(f, [40, 60], [0, 1], clamp), lineHeight: 1.35 }}>Un toque y listo. Si te equivocas,<br />lo deshaces.</div>
        </div>
        <div style={{ position: 'relative', transform: `translateY(${(1 - tel) * 900}px) rotateY(${giro}deg) rotateX(6deg)`, transformStyle: 'preserve-3d' }}>
          <Telefono clip="dosis" />
          <Burbuja en={m[0] + 6} style={{ left: -330, top: 300 }}>Dosis tomada</Burbuja>
          <Burbuja en={m[1] + 6} style={{ left: -360, top: 470 }} icono="↶" color={C.ambar}>Deshacer · 8 s</Burbuja>
          <Burbuja en={m[2] + 6} style={{ left: -300, top: 640 }}>¡Registrada!</Burbuja>
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Mediciones({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const tel = useResorte(4, 70, 15)
  const marc = marcas.registrar.filter((x) => x.tipo === 'toque').map((x) => Math.round(x.t * 30))
  const pasos = [marc[0], marc[2], marc[3]]
  const giro = interpolate(f, [0, 60, duracion], [-38, 10, 16], clamp)
  return (
    <Escena duracion={duracion}>
      <SonidosClip clip="registrar" />
      <Sfx src="whoosh.wav" en={2} vol={0.6} />
      <Sfx src="ding.wav" en={pasos[2] + 10} vol={0.8} />
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 150px', justifyContent: 'space-between', perspective: 1800 }}>
        <div style={{ position: 'relative', transform: `translateY(${(1 - tel) * 900}px) rotateY(${giro}deg) rotateX(6deg)` }}>
          <Telefono clip="registrar" />
          <Burbuja en={pasos[2] + 12} style={{ right: -400, top: 260 }} icono="♥">128 mg/dL guardado</Burbuja>
          <Burbuja en={pasos[2] + 30} style={{ right: -450, top: 420 }} icono="!" color={C.ambar}>Comparado con TU rango</Burbuja>
        </div>
        <div style={{ maxWidth: 840 }}>
          <Etiqueta retraso={6}>02 · Mediciones</Etiqueta>
          <Palabras texto="Presión, glucosa y peso en 3 toques." retraso={10} tam={96} resaltar={['3', 'toques.']} />
          <div style={{ display: 'flex', gap: 30, marginTop: 46 }}>
            {pasos.map((t, i) => {
              const activo = f >= t
              const s = spring({ frame: f - t, fps: 30, config: { damping: 9, stiffness: 200 } })
              return (
                <div key={i} style={{ width: 150, height: 150, borderRadius: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULO, fontSize: 84, fontWeight: 700, background: activo ? C.salviaFuerte : 'rgba(255,255,255,0.8)', color: activo ? C.lino : '#B5C0BC', transform: `scale(${activo ? 0.8 + s * 0.2 : 0.8})`, boxShadow: activo ? '0 20px 40px rgba(58,107,92,0.35)' : 'none' }}>
                  {i + 1}
                </div>
              )
            })}
          </div>
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Informe({ duracion }: { duracion: number }) {
  const lap = useResorte(4, 60, 16)
  const izq = useResorte(30, 70, 14)
  const der = useResorte(44, 70, 14)
  return (
    <Escena duracion={duracion}>
      <Sfx src="whoosh.wav" en={2} vol={0.6} /><Sfx src="whoosh-corto.wav" en={30} vol={0.5} /><Sfx src="whoosh-corto.wav" en={44} vol={0.5} />
      <SonidosClip clip="laptop" desde={10} />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 60 }}>
        <Etiqueta retraso={4}>03 · Informe</Etiqueta>
        <Palabras texto="Un informe para tu médico." retraso={8} tam={92} resaltar={['médico.']} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 230, perspective: 2000 }}>
        <div style={{ transform: `translateY(${(1 - lap) * 700}px) rotateX(${(1 - lap) * 30 + 6}deg)` }}>
          <Laptop clip="laptop" desde={10} ancho={860} />
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 60, top: 300, transform: `translateX(${(1 - izq) * -600}px) rotate(-8deg) scale(0.66)`, transformOrigin: 'left top' }}><Telefono clip="historial" desde={30} /></div>
      <div style={{ position: 'absolute', right: 60, top: 300, transform: `translateX(${(1 - der) * 600}px) rotate(8deg) scale(0.66)`, transformOrigin: 'right top' }}><Telefono clip="informe" desde={44} /></div>
    </Escena>
  )
}

function Pilares({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const tel = useResorte(4, 70, 15)
  const tarjetas = [
    { t: 'Accesible', d: 'Texto grande y alto contraste', icono: 'Aa', x: -760, y: 160, en: 40 },
    { t: 'Sin internet', d: 'Guarda y sube solo al volver', icono: '⇅', x: 520, y: 100, en: 90 },
    { t: 'Privado', d: 'Solo tú ves tus datos', icono: '🔒', x: 540, y: 520, en: 140 },
  ]
  return (
    <Escena duracion={duracion}>
      <Sfx src="whoosh.wav" en={2} vol={0.6} />
      <SonidosClip clip="accesible" desde={6} />
      {tarjetas.map((c) => <Sfx key={c.t} src="pop.wav" en={c.en} vol={0.7} />)}
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 56 }}>
        <Palabras texto="Simple. Confiable. Tuyo." retraso={6} tam={88} resaltar={['Tuyo.']} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingTop: 170, perspective: 1800 }}>
        <div style={{ position: 'relative', transform: `translateY(${(1 - tel) * 900}px) rotateY(${Math.sin(f / 40) * 8}deg) scale(0.8)` }}>
          <Telefono clip="accesible" desde={6} />
          {tarjetas.map((c) => {
            const s = spring({ frame: f - c.en, fps: 30, config: { damping: 10, stiffness: 170 } })
            return (
              <div key={c.t} style={{ position: 'absolute', left: c.x, top: c.y + Math.sin((f + c.en) / 16) * 10, width: 520, background: C.papel, borderRadius: 34, padding: '30px 34px', display: 'flex', gap: 24, alignItems: 'center', boxShadow: '0 30px 70px rgba(11,31,26,0.22)', transform: `scale(${s * 1.25})`, opacity: s, borderLeft: `10px solid ${c.t === 'Privado' ? C.ambar : C.salvia}` }}>
                <div style={{ width: 96, height: 96, borderRadius: 26, background: C.salviaSuave, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULO, fontWeight: 700, fontSize: 50, color: C.salviaFuerte }}>{c.icono}</div>
                <div><div style={{ fontFamily: TITULO, fontSize: 46, fontWeight: 700, color: C.tinta }}>{c.t}</div><div style={{ fontSize: 30, color: C.bruma }}>{c.d}</div></div>
              </div>
            )
          })}
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Tecnologia({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const techs = ['React 19', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vite', 'PWA', 'Tailwind', 'Vitest']
  const contar = (n: number, desde: number) => Math.round(interpolate(f, [desde, desde + 45], [0, n], { ...clamp, easing: Easing.out(Easing.cubic) }))
  const lineas = ['✓ rangos.test.ts', '✓ adherencia.test.ts', '✓ validaciones.test.ts', '✓ sincronizacion.test.tsx', '✓ integracion/supabase.test.ts', 'Tests  90 passed']
  return (
    <Escena duracion={duracion} oscuro>
      <Sfx src="subida.wav" en={0} vol={0.5} />
      {techs.map((_, i) => <Sfx key={i} src="toque.wav" en={14 + i * 5} vol={0.35} />)}
      {lineas.map((_, i) => <Sfx key={`l${i}`} src="tecla.wav" en={120 + i * 14} vol={0.4} />)}
      <Sfx src="ding.wav" en={190} vol={0.7} />
      <AbsoluteFill style={{ padding: '80px 140px', flexDirection: 'row', gap: 80, perspective: 1600 }}>
        <div style={{ flex: 1 }}>
          <Etiqueta retraso={4} claro>05 · Por dentro</Etiqueta>
          <Palabras texto="Tecnología moderna, probada." retraso={8} tam={84} color={C.lino} resaltar={['probada.']} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 40 }}>
            {techs.map((t, i) => {
              const s = spring({ frame: f - 14 - i * 5, fps: 30, config: { damping: 11, stiffness: 160 } })
              return <div key={t} style={{ padding: '18px 34px', borderRadius: 999, border: `3px solid ${C.salvia}`, color: C.lino, fontSize: 36, fontWeight: 700, background: 'rgba(78,140,122,0.18)', transform: `translateZ(${(1 - s) * 600}px) scale(${s})`, opacity: s }}>{t}</div>
            })}
          </div>
          <div style={{ display: 'flex', gap: 70, marginTop: 70 }}>
            {[{ n: contar(84, 100), t: 'unitarias' }, { n: contar(6, 110), t: 'integración' }, { n: contar(9, 120), t: 'tablas con RLS' }].map((c) => (
              <div key={c.t}><div style={{ fontFamily: TITULO, fontSize: 140, fontWeight: 700, color: C.ambarClaro, lineHeight: 1 }}>{c.n}</div><div style={{ fontSize: 32, color: C.salviaSuave }}>{c.t}</div></div>
            ))}
          </div>
        </div>
        <div style={{ width: 640, alignSelf: 'center', background: '#07130F', borderRadius: 24, padding: 34, boxShadow: '0 40px 80px rgba(0,0,0,0.45)', border: '2px solid #23443B', fontFamily: 'Consolas, monospace', transform: `rotateY(-14deg) translateX(${interpolate(f, [80, 110], [500, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px)` }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 22 }}>{['#E06C5C', '#E9B577', '#4E8C7A'].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: '50%', background: c }} />)}</div>
          <div style={{ color: '#8FB5A9', fontSize: 30, marginBottom: 14 }}>$ npm test</div>
          {lineas.map((l, i) => {
            const op = interpolate(f, [120 + i * 14, 126 + i * 14], [0, 1], clamp)
            const fin = i === lineas.length - 1
            return <div key={l} style={{ fontSize: fin ? 34 : 28, color: fin ? C.ambarClaro : '#7FD1A8', fontWeight: fin ? 700 : 400, marginTop: fin ? 18 : 6, opacity: op }}>{l}</div>
          })}
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Cierre({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const disp = useResorte(4, 60, 15)
  const logo = useResorte(30, 120, 11)
  return (
    <Escena duracion={duracion}>
      <Sfx src="whoosh.wav" en={2} vol={0.5} />
      <Sfx src="impacto.wav" en={30} vol={0.6} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 90, perspective: 1800 }}>
        <div style={{ transform: `translateX(${(1 - disp) * -700}px) rotateY(18deg) scale(0.72)` }}><Telefono clip="dosis" desde={-200} /></div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, justifyContent: 'center', transform: `scale(${0.6 + logo * 0.4})`, opacity: logo }}>
            <Corazon tam={130} color={C.salviaFuerte} />
            <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 170, color: C.tinta }}>Pulso</span>
          </div>
          <div style={{ fontSize: 44, color: C.bruma, opacity: interpolate(f, [50, 70], [0, 1], clamp) }}>Tu libreta de salud, siempre contigo.</div>
          <div style={{ marginTop: 56, fontSize: 38, fontWeight: 800, color: C.tinta, opacity: interpolate(f, [80, 100], [0, 1], clamp) }}>Jezel Pujols · Rebeca Mary Astacio Bryan</div>
          <div style={{ marginTop: 12, fontSize: 30, color: C.bruma, opacity: interpolate(f, [95, 115], [0, 1], clamp) }}>ITLA · Programación III · github.com/ImJezel/pulso</div>
        </div>
        <div style={{ transform: `translateX(${(1 - disp) * 700}px) rotateY(-18deg) scale(0.72)` }}><Telefono clip="registrar" desde={-300} /></div>
      </AbsoluteFill>
    </Escena>
  )
}

const COMPONENTES: Record<string, (p: { duracion: number }) => ReactNode> = {
  gancho: Gancho, problema: Problema, logo: Logo, dosis: Dosis, mediciones: Mediciones,
  informe: Informe, pilares: Pilares, tecnologia: Tecnologia, cierre: Cierre,
}

/** Subtítulo con la frase de la voz en off: sirve de teleprompter al grabar. */
function Subtitulo({ voz, texto, duracion }: { voz: string; texto: string; duracion: number }) {
  const f = useCurrentFrame()
  const op = interpolate(f, [8, 18, duracion - 12, duracion - 4], [0, 1, 1, 0], clamp)
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 34, opacity: op }}>
      <div style={{ maxWidth: 1600, background: 'rgba(11,31,26,0.86)', color: '#fff', fontFamily: TEXTO, fontSize: 34, lineHeight: 1.35, padding: '14px 30px', borderRadius: 18, textAlign: 'center' }}>
        <b style={{ color: C.ambarClaro }}>{voz}: </b>
        {texto}
      </div>
    </AbsoluteFill>
  )
}

export const Video = ({ subtitulos, musica = true }: { subtitulos: boolean; musica?: boolean }) => (
  <AbsoluteFill style={{ background: C.lino }}>
    {musica && <Audio src={staticFile('musica.wav')} volume={0.55} />}
    {ESCENAS.map((e) => {
      const Comp = COMPONENTES[e.id]
      return (
        <Sequence key={e.id} from={INICIO[e.id]} durationInFrames={e.duracion} name={e.id}>
          <Comp duracion={e.duracion} />
          {subtitulos && <Subtitulo voz={e.voz} texto={e.texto} duracion={e.duracion} />}
        </Sequence>
      )
    })}
  </AbsoluteFill>
)
