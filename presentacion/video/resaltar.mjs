/* Extrae fragmentos REALES del código de Pulso y los colorea con shiki (el
   resaltador de VS Code). Salida: src/expo/codigo.json, que el video dibuja
   línea por línea. Uso: node presentacion/video/resaltar.mjs (desde la raíz). */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { codeToTokens } from 'shiki'

const leer = (f) => readFileSync(resolve(f), 'utf8').split(/\r?\n/)
const lineas = (f, a, b) => leer(f).slice(a - 1, b)
const ELIDE = ['  // …']

const FRAGMENTOS = {
  bd: { archivo: 'supabase/migrations/20261027010000_esquema_inicial.sql', lang: 'sql',
    codigo: [...lineas('supabase/migrations/20261027010000_esquema_inicial.sql', 62, 72), '', ...lineas('supabase/migrations/20261027010000_esquema_inicial.sql', 141, 152)] },
  cambios: { archivo: 'src/lib/remoto.ts', lang: 'ts',
    codigo: [...lineas('src/lib/remoto.ts', 327, 334), '', lineas('src/lib/remoto.ts', 341, 341)[0], ...ELIDE, ...lineas('src/lib/remoto.ts', 357, 366)] },
  sync: { archivo: 'src/context/useSincronizacion.ts', lang: 'ts',
    codigo: [...lineas('src/context/useSincronizacion.ts', 82, 97), ...lineas('src/context/useSincronizacion.ts', 100, 106)] },
  rangos: { archivo: 'src/lib/rangos.ts', lang: 'ts',
    codigo: [...lineas('src/lib/rangos.ts', 18, 25), '', ...lineas('src/lib/rangos.ts', 46, 47), ...ELIDE] },
  prueba: { archivo: 'tests/integracion/supabase.test.ts', lang: 'ts',
    codigo: lineas('tests/integracion/supabase.test.ts', 96, 113) },
}

const salida = {}
for (const [id, f] of Object.entries(FRAGMENTOS)) {
  // Se quita la sangría común para que el fragmento quepa en pantalla.
  const sangria = Math.min(...f.codigo.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length))
  const texto = f.codigo.map((l) => l.slice(sangria)).join('\n')
  const { tokens } = await codeToTokens(texto, { lang: f.lang, theme: 'github-dark' })
  salida[id] = { archivo: f.archivo, lineas: tokens.map((l) => l.map((t) => ({ t: t.content, c: t.color }))) }
  console.log(id, tokens.length, 'líneas')
}
writeFileSync(resolve('presentacion/video/src/expo/codigo.json'), JSON.stringify(salida))
