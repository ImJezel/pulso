/* ============================================================================
   Pulso — Video promocional (motion graphics)
   ----------------------------------------------------------------------------
   9 escenas, ~84 s, 1920×1080 a 30 fps. Paleta y tipografía de la app:
   tinta, salvia, lino y ámbar; Fraunces para títulos y Public Sans para texto.
   Las pantallas son capturas REALES de Pulso (public/), no maquetas.
   Render:  npm run render   → salida/Pulso-promo.mp4
   ========================================================================== */

import type { CSSProperties, ReactNode } from 'react'
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'
import { loadFont as cargarFraunces } from '@remotion/google-fonts/Fraunces'
import { loadFont as cargarPublicSans } from '@remotion/google-fonts/PublicSans'
import { ESCENAS, INICIO } from './guion'

const { fontFamily: TITULO } = cargarFraunces('normal', { weights: ['600', '700'], subsets: ['latin'] })
const { fontFamily: TEXTO } = cargarPublicSans('normal', { weights: ['400', '600', '700'], subsets: ['latin'] })

const C = {
  tinta: '#14312B',
  salvia: '#4E8C7A',
  salviaFuerte: '#3A6B5C',
  salviaSuave: '#E3EEEA',
  lino: '#F6F3EC',
  papel: '#FFFFFF',
  ambar: '#C87A2C',
  ambarSuave: '#F8EEDF',
  bruma: '#5C6B66',
}

/* --- utilidades de animación ------------------------------------------- */

function useEntrada(retraso = 0, rigidez = 120) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - retraso, fps, config: { damping: 18, stiffness: rigidez, mass: 0.8 } })
}

function Aparece({
  retraso = 0,
  desde = 40,
  children,
  style,
}: {
  retraso?: number
  desde?: number
  children: ReactNode
  style?: CSSProperties
}) {
  const p = useEntrada(retraso)
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * desde}px)`, ...style }}>
      {children}
    </div>
  )
}

/** Fundido de entrada y salida de cada escena. */
function Escena({ duracion, children, fondo = C.lino }: { duracion: number; children: ReactNode; fondo?: string }) {
  const f = useCurrentFrame()
  const opacidad = interpolate(f, [0, 10, duracion - 10, duracion], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  return <AbsoluteFill style={{ background: fondo, opacity: opacidad, fontFamily: TEXTO }}>{children}</AbsoluteFill>
}

/** Manchas suaves que se mueven despacio: dan vida sin distraer. */
function Fondo({ oscuro = false }: { oscuro?: boolean }) {
  const f = useCurrentFrame()
  const color = oscuro ? 'rgba(78,140,122,0.28)' : 'rgba(78,140,122,0.16)'
  const color2 = oscuro ? 'rgba(200,122,44,0.14)' : 'rgba(200,122,44,0.10)'
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute', width: 900, height: 900, borderRadius: '50%', background: color, filter: 'blur(120px)',
          left: -200 + Math.sin(f / 60) * 60, top: -300 + Math.cos(f / 70) * 50,
        }}
      />
      <div
        style={{
          position: 'absolute', width: 700, height: 700, borderRadius: '50%', background: color2, filter: 'blur(120px)',
          right: -150 + Math.cos(f / 55) * 50, bottom: -250 + Math.sin(f / 65) * 50,
        }}
      />
    </AbsoluteFill>
  )
}

function Icono({ d, tam = 48, color = C.salviaFuerte, grosor = 2 }: { d: string[]; tam?: number; color?: string; grosor?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round">
      {d.map((x) => (
        <path key={x} d={x} />
      ))}
    </svg>
  )
}

const ICONO = {
  corazon: [
    'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
    'M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27',
  ],
  check: ['M20 6 9 17l-5-5'],
  candado: ['M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z', 'M7 11V7a5 5 0 0 1 10 0v4'],
  sinNube: [
    'm2 2 20 20',
    'M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193',
    'M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07',
  ],
  deshacer: ['M9 14 4 9l5-5', 'M4 9h10.5a5.5 5.5 0 0 1 0 11H11'],
}

/** Teléfono con una o varias capturas que se cruzan en el tiempo. */
function Telefono({
  pantallas,
  ancho = 400,
  style,
  toque,
}: {
  pantallas: { src: string; desde: number }[]
  ancho?: number
  style?: CSSProperties
  /** Onda de toque: posición relativa (0–1) y cuadro en que ocurre. */
  toque?: { x: number; y: number; cuadro: number }
}) {
  const f = useCurrentFrame()
  const alto = ancho * (1688 / 780)
  const onda = toque ? interpolate(f, [toque.cuadro, toque.cuadro + 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0
  return (
    <div
      style={{
        width: ancho + 28, height: alto + 28, padding: 14, borderRadius: 64, background: '#0E1A17',
        boxShadow: '0 50px 100px rgba(20,49,43,0.35), 0 0 0 2px #2A3A35 inset', position: 'relative', ...style,
      }}
    >
      <div style={{ width: ancho, height: alto, borderRadius: 50, overflow: 'hidden', position: 'relative', background: C.lino }}>
        {pantallas.map((p, i) => {
          const sig = pantallas[i + 1]
          const op =
            interpolate(f, [p.desde, p.desde + 12], [i === 0 ? 1 : 0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) *
            (sig ? interpolate(f, [sig.desde + 12, sig.desde + 13], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1)
          return (
            <Img key={p.src} src={staticFile(p.src)} style={{ position: 'absolute', inset: 0, width: '100%', opacity: op }} />
          )
        })}
        {toque && onda > 0 && onda < 1 && (
          <div
            style={{
              position: 'absolute', left: `${toque.x * 100}%`, top: `${toque.y * 100}%`, width: 140, height: 140,
              marginLeft: -70, marginTop: -70, borderRadius: '50%', border: `6px solid ${C.ambar}`,
              transform: `scale(${0.2 + onda})`, opacity: 1 - onda,
            }}
          />
        )}
      </div>
    </div>
  )
}

function Chip({ children, retraso, icono }: { children: ReactNode; retraso: number; icono?: string[] }) {
  return (
    <Aparece retraso={retraso} desde={30}>
      <div
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 16, background: C.papel, borderRadius: 999,
          padding: '18px 30px', fontSize: 34, fontWeight: 600, color: C.tinta, marginBottom: 18,
          boxShadow: '0 10px 30px rgba(20,49,43,0.10)', border: `2px solid ${C.salviaSuave}`,
        }}
      >
        <Icono d={icono ?? ICONO.check} tam={34} />
        {children}
      </div>
    </Aparece>
  )
}

function Kicker({ children, retraso = 0, claro = false }: { children: ReactNode; retraso?: number; claro?: boolean }) {
  return (
    <Aparece retraso={retraso} desde={20}>
      <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', color: claro ? '#E9B577' : C.ambar, marginBottom: 14 }}>
        {children}
      </div>
    </Aparece>
  )
}

function Titulo({ children, retraso = 4, tam = 88, color = C.tinta }: { children: ReactNode; retraso?: number; tam?: number; color?: string }) {
  return (
    <Aparece retraso={retraso}>
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: tam, lineHeight: 1.05, color, marginBottom: 36 }}>{children}</div>
    </Aparece>
  )
}

/* --- escenas ------------------------------------------------------------ */

function Gancho({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const palabras = '¿Se te olvidó la pastilla de hoy?'.split(' ')
  const rebote = Math.sin(f / 8) * 10
  const pastilla = useEntrada(28, 90)
  return (
    <Escena duracion={duracion}>
      <Fondo />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ transform: `translateY(${rebote}px) rotate(${-20 + pastilla * 20 + Math.sin(f / 15) * 6}deg) scale(${pastilla})`, marginBottom: 60 }}>
          <svg width="260" height="110" viewBox="0 0 260 110">
            <rect x="5" y="5" width="250" height="100" rx="50" fill={C.papel} stroke={C.tinta} strokeWidth="6" />
            <path d="M130 5 H205 a50 50 0 0 1 0 100 H130 Z" fill={C.salvia} stroke={C.tinta} strokeWidth="6" />
          </svg>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1500, gap: '0 28px' }}>
          {palabras.map((p, i) => (
            <Aparece key={i} retraso={i * 5} desde={60}>
              <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 120, color: p.includes('pastilla') ? C.salviaFuerte : C.tinta }}>
                {p}
              </span>
            </Aparece>
          ))}
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Problema({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const entra = useEntrada(0, 80)
  const lineas = ['Lun  140/90  ✓', 'Mar  135/88  ✓', 'Mié  ', 'Jue  150/95  ', 'Vie  ']
  const tachon = interpolate(f, [150, 190], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })
  return (
    <Escena duracion={duracion}>
      <Fondo />
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 140px', gap: 120 }}>
        <div style={{ transform: `rotate(${-8 + entra * 4}deg) translateX(${(1 - entra) * -300}px)`, opacity: entra }}>
          <div style={{ width: 560, height: 700, background: '#FFFDF5', borderRadius: 16, boxShadow: '0 40px 80px rgba(20,49,43,0.25)', position: 'relative', padding: '80px 60px 0 90px', border: '2px solid #E5DFD0' }}>
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} style={{ position: 'absolute', left: 30, top: 60 + i * 70, width: 26, height: 26, borderRadius: '50%', background: C.lino, border: '3px solid #B9B2A3' }} />
            ))}
            {lineas.map((l, i) => {
              const op = interpolate(f, [20 + i * 14, 34 + i * 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
              const olvidada = !l.trim().includes('/')
              return (
                <div key={i} style={{ fontFamily: 'Comic Sans MS, cursive', fontSize: 46, color: '#2B4A8A', borderBottom: '2px solid #C9D6E8', height: 96, display: 'flex', alignItems: 'flex-end', paddingBottom: 8, opacity: op }}>
                  {l}
                  {olvidada && op > 0.9 && <span style={{ color: C.ambar, fontFamily: TITULO, fontWeight: 700, marginLeft: 20 }}>¿?</span>}
                </div>
              )
            })}
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(transparent ${100 - tachon * 45}%, rgba(78,140,122,0.18))`, borderRadius: 16 }} />
          </div>
        </div>
        <div>
          <Aparece retraso={40}><div style={{ fontFamily: TITULO, fontSize: 86, fontWeight: 700, color: C.tinta }}>Se pierde.</div></Aparece>
          <Aparece retraso={80}><div style={{ fontFamily: TITULO, fontSize: 86, fontWeight: 700, color: C.tinta }}>Se moja.</div></Aparece>
          <Aparece retraso={130}>
            <div style={{ fontFamily: TITULO, fontSize: 86, fontWeight: 700, color: C.ambar, maxWidth: 900, lineHeight: 1.1, marginTop: 20 }}>
              Y nunca anota lo que se olvidó.
            </div>
          </Aparece>
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Logo({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const trazo = interpolate(f, [0, 50], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
  const corazon = useEntrada(40, 140)
  return (
    <Escena duracion={duracion} fondo={C.tinta}>
      <Fondo oscuro />
      <svg width="1920" height="1080" style={{ position: 'absolute' }}>
        <path
          d="M0 560 H640 L700 560 L730 470 L770 680 L810 380 L850 620 L880 560 H1920"
          fill="none" stroke={C.salvia} strokeWidth="8" strokeLinejoin="round" pathLength={1}
          strokeDasharray={1} strokeDashoffset={trazo} opacity={0.55}
        />
      </svg>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36, transform: `scale(${0.6 + corazon * 0.4})`, opacity: corazon }}>
          <Icono d={ICONO.corazon} tam={170} color="#E9B577" grosor={2.2} />
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 200, color: C.lino, letterSpacing: -4 }}>Pulso</span>
        </div>
        <Aparece retraso={70}>
          <div style={{ fontSize: 50, color: C.salviaSuave, marginTop: 20 }}>Tu libreta de salud, siempre contigo.</div>
        </Aparece>
      </AbsoluteFill>
    </Escena>
  )
}

function Dosis({ duracion }: { duracion: number }) {
  const tel = useEntrada(6, 70)
  return (
    <Escena duracion={duracion}>
      <Fondo />
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 160px', justifyContent: 'space-between' }}>
        <div style={{ maxWidth: 900 }}>
          <Kicker>1 · Medicamentos</Kicker>
          <Titulo>Tus dosis,<br />a tiempo</Titulo>
          <Chip retraso={50}>«Tomé» u «Omití» con un toque</Chip>
          <br />
          <Chip retraso={150} icono={ICONO.deshacer}>Deshacer durante 8 segundos</Chip>
          <br />
          <Chip retraso={230}>La cinta del día, de un vistazo</Chip>
        </div>
        <div style={{ transform: `translateX(${(1 - tel) * 700}px) rotate(${(1 - tel) * 10}deg)` }}>
          <Telefono
            pantallas={[{ src: '07-hoy-dosis-pendiente.png', desde: 0 }, { src: '07b-hoy-dosis-tomada.png', desde: 150 }]}
            toque={{ x: 0.31, y: 0.46, cuadro: 135 }}
          />
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Mediciones({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const tel = useEntrada(6, 70)
  const toques = [40, 140, 250]
  return (
    <Escena duracion={duracion}>
      <Fondo />
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', padding: '0 160px', justifyContent: 'space-between' }}>
        <div style={{ transform: `translateX(${(1 - tel) * -700}px) rotate(${(tel - 1) * 10}deg)` }}>
          <Telefono
            pantallas={[
              { src: '08-registrar.png', desde: 0 },
              { src: '09-registrar-valor.png', desde: 130 },
              { src: '10-registrar-guardada.png', desde: 260 },
            ]}
          />
        </div>
        <div style={{ maxWidth: 920 }}>
          <Kicker>2 · Mediciones</Kicker>
          <Titulo>Presión, glucosa<br />y peso en 3 toques</Titulo>
          <div style={{ display: 'flex', gap: 26, marginBottom: 40 }}>
            {toques.map((t, i) => {
              const activo = f >= t
              const s = spring({ frame: f - t, fps: 30, config: { damping: 12 } })
              return (
                <div key={i} style={{ width: 130, height: 130, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITULO, fontSize: 72, fontWeight: 700, background: activo ? C.salviaFuerte : C.papel, color: activo ? C.lino : C.bruma, transform: `scale(${activo ? 0.85 + s * 0.15 : 0.85})`, boxShadow: '0 10px 30px rgba(20,49,43,0.12)' }}>
                  {i + 1}
                </div>
              )
            })}
          </div>
          <Chip retraso={200}>Comparado con el rango de TU médico</Chip>
          <br />
          <Chip retraso={280}>Nunca diagnostica: remite al médico</Chip>
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Informe({ duracion }: { duracion: number }) {
  const a = useEntrada(10, 60)
  const b = useEntrada(30, 60)
  return (
    <Escena duracion={duracion}>
      <Fondo />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 70 }}>
        <Kicker>3 · Informe</Kicker>
        <Titulo tam={84}>Un informe para tu médico</Titulo>
      </AbsoluteFill>
      <AbsoluteFill style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', gap: 80, top: 260 }}>
        <div style={{ transform: `translateY(${(1 - a) * 700}px) rotate(-6deg)` }}>
          <Telefono pantallas={[{ src: '13-historial.png', desde: 0 }]} ancho={330} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 160 }}>
          <Chip retraso={70}>Tendencias de 30, 60 o 90 días</Chip>
          <Chip retraso={120}>Adherencia al tratamiento</Chip>
          <Chip retraso={170}>Imprimir o guardar en PDF</Chip>
        </div>
        <div style={{ transform: `translateY(${(1 - b) * 700}px) rotate(6deg)` }}>
          <Telefono pantallas={[{ src: '15-informe.png', desde: 0 }]} ancho={330} />
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Pilares({ duracion }: { duracion: number }) {
  const tarjetas = [
    { icono: null, titulo: 'Accesible', texto: 'Texto grande y alto contraste, pensado para adultos mayores' },
    { icono: ICONO.sinNube, titulo: 'Sin internet', texto: 'Guarda en el teléfono y sube solo al volver la señal' },
    { icono: ICONO.candado, titulo: 'Privado', texto: 'Cada paciente ve solo sus datos (Row Level Security)' },
  ]
  return (
    <Escena duracion={duracion}>
      <Fondo />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 90 }}>
        <Kicker>4 · Hecho para quien lo usa</Kicker>
        <Titulo tam={80}>Simple. Confiable. Tuyo.</Titulo>
        <div style={{ display: 'flex', gap: 50, marginTop: 20 }}>
          {tarjetas.map((t, i) => (
            <Aparece key={t.titulo} retraso={30 + i * 70} desde={80}>
              <div style={{ width: 470, height: 430, background: C.papel, borderRadius: 40, padding: 50, boxShadow: '0 30px 70px rgba(20,49,43,0.14)', borderTop: `10px solid ${i === 2 ? C.ambar : C.salvia}` }}>
                <div style={{ height: 110, display: 'flex', alignItems: 'center' }}>
                  {t.icono ? <Icono d={t.icono} tam={96} /> : <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 96, color: C.salviaFuerte }}>Aa</span>}
                </div>
                <div style={{ fontFamily: TITULO, fontSize: 60, fontWeight: 700, color: C.tinta, margin: '20px 0 14px' }}>{t.titulo}</div>
                <div style={{ fontSize: 34, lineHeight: 1.35, color: C.bruma }}>{t.texto}</div>
              </div>
            </Aparece>
          ))}
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Tecnologia({ duracion }: { duracion: number }) {
  const f = useCurrentFrame()
  const techs = ['React 19', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vite', 'PWA', 'Tailwind CSS', 'Vitest']
  const contar = (n: number, desde: number) =>
    Math.round(interpolate(f, [desde, desde + 50], [0, n], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }))
  const cifras = [
    { n: contar(84, 120), texto: 'pruebas unitarias' },
    { n: contar(6, 140), texto: 'pruebas de integración' },
    { n: contar(9, 160), texto: 'tablas protegidas' },
  ]
  return (
    <Escena duracion={duracion} fondo={C.tinta}>
      <Fondo oscuro />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 90 }}>
        <Kicker claro>5 · Por dentro</Kicker>
        <Titulo tam={80} color={C.lino}>Tecnología moderna, probada</Titulo>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22, maxWidth: 1500 }}>
          {techs.map((t, i) => (
            <Aparece key={t} retraso={20 + i * 8} desde={30}>
              <div style={{ padding: '20px 40px', borderRadius: 999, border: `3px solid ${C.salvia}`, color: C.lino, fontSize: 38, fontWeight: 600, background: 'rgba(78,140,122,0.15)' }}>{t}</div>
            </Aparece>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 120, marginTop: 90 }}>
          {cifras.map((c, i) => (
            <Aparece key={c.texto} retraso={110 + i * 20}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: TITULO, fontSize: 150, fontWeight: 700, color: '#E9B577', lineHeight: 1 }}>{c.n}</div>
                <div style={{ fontSize: 36, color: C.salviaSuave, marginTop: 10, display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
                  <Icono d={ICONO.check} tam={36} color={C.salvia} grosor={3} /> {c.texto}
                </div>
              </div>
            </Aparece>
          ))}
        </div>
      </AbsoluteFill>
    </Escena>
  )
}

function Cierre({ duracion }: { duracion: number }) {
  const logo = useEntrada(0, 100)
  return (
    <Escena duracion={duracion}>
      <Fondo />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, transform: `scale(${0.7 + logo * 0.3})`, opacity: logo }}>
          <Icono d={ICONO.corazon} tam={140} color={C.salviaFuerte} grosor={2.2} />
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 170, color: C.tinta }}>Pulso</span>
        </div>
        <Aparece retraso={25}><div style={{ fontSize: 46, color: C.bruma, marginTop: 10 }}>Tu libreta de salud, siempre contigo.</div></Aparece>
        <Aparece retraso={55}>
          <div style={{ fontSize: 42, fontWeight: 700, color: C.tinta, marginTop: 70 }}>Jezel Pujols · Rebeca Mary Astacio Bryan</div>
        </Aparece>
        <Aparece retraso={75}>
          <div style={{ fontSize: 34, color: C.bruma, marginTop: 16 }}>ITLA · Programación III · 2026 · github.com/ImJezel/pulso</div>
        </Aparece>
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
  const op = interpolate(f, [8, 18, duracion - 12, duracion - 4], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 40, opacity: op }}>
      <div style={{ maxWidth: 1600, background: 'rgba(14,26,23,0.82)', color: '#fff', fontFamily: TEXTO, fontSize: 34, lineHeight: 1.35, padding: '16px 30px', borderRadius: 18, textAlign: 'center' }}>
        <b style={{ color: '#E9B577' }}>{voz}: </b>
        {texto}
      </div>
    </AbsoluteFill>
  )
}

export const Video = ({ subtitulos }: { subtitulos: boolean }) => (
  <AbsoluteFill style={{ background: C.lino }}>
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
