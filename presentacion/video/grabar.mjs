/* ============================================================================
   Graba la app REAL en uso para el video promocional.
   ----------------------------------------------------------------------------
   Un dedo (o un cursor, en la laptop) visible se mueve hasta cada botón, hace
   una onda al tocar y entonces pulsa de verdad: lo que se ve en el video es
   Pulso funcionando, no una animación inventada.

   Uso (desde la raíz del repo, con «npx vite --mode sincuenta --port 5174»):
       node presentacion/video/grabar.mjs
   Salida: presentacion/video/public/clips/*.webm
   ========================================================================== */

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import puppeteer from 'puppeteer-core'

const BASE = process.env.PULSO_URL_LOCAL ?? 'http://localhost:5174'
const SALIDA = resolve('presentacion/video/public/clips')
const NAVEGADOR = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync)

const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

/** Momentos (en segundos desde el inicio de cada clip) de toques y teclas, para sincronizar el sonido. */
const MARCAS = {}
let actual = null
const marcar = (tipo) => actual && MARCAS[actual.nombre].push({ tipo, t: +((Date.now() - actual.t0) / 1000).toFixed(3) })

/* El indicador vive dentro de la página para que salga en la grabación. */
const INDICADOR = (tipo) => {
  const poner = () => {
    if (document.getElementById('__dedo')) return
    const css = document.createElement('style')
    css.textContent = `
      #__dedo { position: fixed; z-index: 99999; pointer-events: none; left: 50%; top: 110%;
        transition: left 520ms cubic-bezier(.3,.7,.2,1), top 520ms cubic-bezier(.3,.7,.2,1), transform 140ms; }
      #__dedo.dedo { width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%;
        background: rgba(20,49,43,.30); border: 3px solid rgba(255,255,255,.95); box-shadow: 0 6px 18px rgba(0,0,0,.25); }
      #__dedo.cursor { width: 28px; height: 28px; margin: 0; }
      #__dedo.abajo { transform: scale(.78); }
      .__onda { position: fixed; z-index: 99998; pointer-events: none; width: 90px; height: 90px; margin: -45px 0 0 -45px;
        border-radius: 50%; border: 4px solid #C87A2C; animation: __onda 600ms ease-out forwards; }
      @keyframes __onda { from { transform: scale(.2); opacity: 1 } to { transform: scale(1.4); opacity: 0 } }`
    document.head.appendChild(css)
    const d = document.createElement('div')
    d.id = '__dedo'
    d.className = tipo
    if (tipo === 'cursor')
      d.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24"><path d="M4 2 L4 20 L9 15 L12.5 22 L15.5 20.5 L12 13.8 L19 13.8 Z" fill="#14312B" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>'
    document.body.appendChild(d)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner)
  else poner()
}

async function mover(p, x, y) {
  await p.evaluate((x, y) => {
    const d = document.getElementById('__dedo')
    d.style.left = `${x}px`
    d.style.top = `${y}px`
  }, x, y)
  await esperar(600)
}

/** Busca un control por su texto visible (o un selector CSS que empiece por «css:»). */
async function buscar(p, que) {
  const h = await p.evaluateHandle((que) => {
    if (que.startsWith('css:')) return document.querySelector(que.slice(4))
    if (que.startsWith('campo:')) {
      const l = [...document.querySelectorAll('label')].find((x) => x.offsetParent !== null && x.textContent.trim().startsWith(que.slice(6)))
      return l ? document.getElementById(l.htmlFor) : null
    }
    const todos = [...document.querySelectorAll('button, a, label, [role="switch"]')].filter((e) => e.offsetParent !== null)
    return todos.find((e) => e.textContent.replace(/\s+/g, ' ').trim().startsWith(que)) ??
      todos.find((e) => e.textContent.replace(/\s+/g, ' ').includes(que)) ?? null
  }, que)
  const el = h.asElement()
  if (!el) throw new Error(`No se encontró «${que}» en ${p.url()}`)
  return el
}

async function tocar(p, que, { pulsar = true } = {}) {
  const el = await buscar(p, que)
  await el.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'smooth' }))
  await esperar(450)
  const b = await el.boundingBox()
  const x = b.x + b.width / 2
  const y = b.y + b.height / 2
  await mover(p, x, y)
  await p.evaluate((x, y) => {
    const d = document.getElementById('__dedo')
    d.classList.add('abajo')
    const o = document.createElement('div')
    o.className = '__onda'
    o.style.left = `${x}px`
    o.style.top = `${y}px`
    document.body.appendChild(o)
    setTimeout(() => o.remove(), 700)
    setTimeout(() => d.classList.remove('abajo'), 160)
  }, x, y)
  marcar('toque')
  await esperar(120)
  if (pulsar) await el.click()
  await esperar(650)
}

async function escribir(p, texto) {
  for (const c of texto) {
    await p.keyboard.type(c)
    marcar('tecla')
    await esperar(140)
  }
  await esperar(400)
}

async function desplazar(p, px, ms = 900) {
  await p.evaluate((px) => window.scrollBy({ top: px, behavior: 'smooth' }), px)
  await esperar(ms)
}

async function main() {
  mkdirSync(SALIDA, { recursive: true })
  const b = await puppeteer.launch({ executablePath: NAVEGADOR, headless: 'new', args: ['--hide-scrollbars'] })

  // Datos de demostración generados por la propia app. Las dosis de hoy de la
  // tarde quedan pendientes para poder marcar «Tomé» en cámara.
  const semilla = await b.newPage()
  await semilla.goto(`${BASE}/#/bienvenida`, { waitUntil: 'networkidle2' })
  const demo = await semilla.evaluate(async () => {
    const { generarDatosDemo } = await import('/src/lib/demo.ts')
    const d = generarDatosDemo()
    const n = new Date()
    const hoy = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`
    const deHoy = d.registrosDosis.filter((r) => r.fechaHoraProgramada.startsWith(hoy))
    deHoy.sort((a, b) => a.fechaHoraProgramada.localeCompare(b.fechaHoraProgramada))
    deHoy.slice(2).forEach((r) => { r.estado = 'pendiente'; r.registradoEn = null })
    return JSON.stringify(d)
  })
  await semilla.close()

  async function pagina({ ancho, alto, escala, tipo }) {
    const p = await b.newPage()
    await p.setViewport({ width: ancho, height: alto, deviceScaleFactor: escala })
    await p.evaluateOnNewDocument((datos) => {
      if (!sessionStorage.getItem('sembrado')) {
        localStorage.setItem('pulso.datos.v1', datos)
        sessionStorage.setItem('sembrado', '1')
      }
    }, demo)
    await p.evaluateOnNewDocument(INDICADOR, tipo)
    return p
  }

  async function grabar(nombre, opciones, guion) {
    const p = await pagina(opciones)
    await p.goto(`${BASE}/${opciones.ruta ?? '#/'}`, { waitUntil: 'networkidle2' })
    await esperar(900)
    const rec = await p.screencast({ path: `${SALIDA}/${nombre}.webm` })
    MARCAS[nombre] = []
    actual = { nombre, t0: Date.now() }
    await esperar(500)
    await guion(p)
    await esperar(700)
    await rec.stop()
    await p.close()
    console.log(`  ✓ ${nombre}.webm`)
  }

  const TEL = { ancho: 390, alto: 844, escala: 2, tipo: 'dedo' }

  await grabar('dosis', TEL, async (p) => {
    await desplazar(p, 260, 1100)
    await tocar(p, 'Tomé')
    await esperar(900)
    await tocar(p, 'Deshacer')
    await esperar(500)
    await tocar(p, 'Tomé')
    await esperar(900)
  })

  await grabar('registrar', { ...TEL, ruta: '#/registrar' }, async (p) => {
    await tocar(p, 'Glucosa')
    await tocar(p, 'campo:Glucosa')
    await escribir(p, '128')
    await tocar(p, 'Después de comer')
    await tocar(p, 'Guardar medición')
    await esperar(1500)
  })

  await grabar('medicamento', { ...TEL, ruta: '#/medicamentos' }, async (p) => {
    await tocar(p, 'Agregar')
    await esperar(400)
    await tocar(p, 'campo:Nombre')
    await escribir(p, 'Atorvastatina')
    await tocar(p, 'campo:Dosis')
    await escribir(p, '20 mg')
    await tocar(p, '+ 8:00 p. m.')
    await tocar(p, 'Guardar')
    await esperar(1300)
  })

  await grabar('historial', { ...TEL, ruta: '#/historial' }, async (p) => {
    await tocar(p, 'Glucosa')
    await tocar(p, '90 días')
    await esperar(600)
    await desplazar(p, 420, 1300)
    await desplazar(p, 380, 1300)
  })

  await grabar('informe', { ...TEL, ruta: '#/informe' }, async (p) => {
    await tocar(p, '90 días')
    await desplazar(p, 500, 1300)
    await desplazar(p, 600, 1400)
    await desplazar(p, 600, 1400)
  })

  await grabar('accesible', { ...TEL, ruta: '#/ajustes' }, async (p) => {
    await desplazar(p, 120, 600)
    await tocar(p, 'Muy grande')
    await esperar(900)
    await tocar(p, 'css:[role="switch"]')
    await esperar(1400)
  })

  await grabar('laptop', { ancho: 1440, alto: 900, escala: 1, tipo: 'cursor', ruta: '#/' }, async (p) => {
    await esperar(600)
    await tocar(p, 'Historial')
    await esperar(1200)
    await tocar(p, 'Informe')
    await esperar(1400)
  })

  await b.close()
  writeFileSync(resolve('presentacion/video/src/marcas.json'), JSON.stringify(MARCAS, null, 1))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
