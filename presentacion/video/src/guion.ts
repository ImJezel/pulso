/* El guion de la voz en off vive aquí y no en el video: así los subtítulos,
   los tiempos de cada escena y el documento del guion salen de la misma
   fuente. 30 fps → 30 cuadros = 1 segundo. */

export const FPS = 30

export interface Escena {
  id: string
  duracion: number // en cuadros
  voz: 'Rebeca' | 'Jezel' | 'Ambos'
  texto: string
}

export const ESCENAS: Escena[] = [
  { id: 'gancho', duracion: 6 * FPS, voz: 'Rebeca', texto: '¿Alguna vez se te olvidó la pastilla de la presión?' },
  {
    id: 'problema',
    duracion: 9 * FPS,
    voz: 'Jezel',
    texto: 'Miles de dominicanos llevan su tratamiento en una libreta… que se pierde, se moja y nunca anota lo que se olvidó.',
  },
  { id: 'logo', duracion: 6 * FPS, voz: 'Rebeca', texto: 'Por eso creamos Pulso: tu libreta de salud, siempre contigo.' },
  {
    id: 'dosis',
    duracion: 12 * FPS,
    voz: 'Jezel',
    texto: 'Pulso te muestra las dosis del día. Con un toque marcas «Tomé», y si te equivocas, lo deshaces. La cinta del día te dice cómo vas sin leer nada.',
  },
  {
    id: 'mediciones',
    duracion: 12 * FPS,
    voz: 'Rebeca',
    texto: 'Registrar la presión, la glucosa o el peso toma tres toques. Y Pulso te dice si está dentro del rango que te dio tu médico, sin diagnosticar nunca.',
  },
  {
    id: 'informe',
    duracion: 10 * FPS,
    voz: 'Jezel',
    texto: 'Antes de la consulta, generas un informe con tus tendencias y tu adherencia, listo para imprimir o enviar en PDF.',
  },
  {
    id: 'pilares',
    duracion: 11 * FPS,
    voz: 'Rebeca',
    texto: 'Es accesible, con texto grande y alto contraste. Funciona sin internet. Y tus datos están protegidos para que solo tú los veas.',
  },
  {
    id: 'tecnologia',
    duracion: 10 * FPS,
    voz: 'Jezel',
    texto: 'Lo construimos con React, TypeScript y Supabase, y lo respaldan 84 pruebas automáticas y 6 contra la base de datos real.',
  },
  { id: 'cierre', duracion: 8 * FPS, voz: 'Ambos', texto: 'Pulso. Hecho por Jezel Pujols y Rebeca Astacio, para el ITLA.' },
]

export const DURACION_TOTAL = ESCENAS.reduce((s, e) => s + e.duracion, 0)

/** Cuadro en que empieza cada escena. */
export const INICIO: Record<string, number> = (() => {
  let t = 0
  const r: Record<string, number> = {}
  for (const e of ESCENAS) {
    r[e.id] = t
    t += e.duracion
  }
  return r
})()
