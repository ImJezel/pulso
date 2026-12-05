"""Genera presentacion/Guion-Presentacion-Pulso.pdf: tiempos, voz en off, demo, preguntas y plan B."""
import pathlib, shutil, subprocess, tempfile, time

D = pathlib.Path(__file__).parent

VOZ = [
    ("0:00–0:06", "Rebeca", "¿Alguna vez se te olvidó la pastilla de la presión?"),
    ("0:06–0:15", "Jezel", "Miles de dominicanos llevan su tratamiento en una libreta… que se pierde, se moja y nunca anota lo que se olvidó."),
    ("0:15–0:21", "Rebeca", "Por eso creamos Pulso: tu libreta de salud, siempre contigo."),
    ("0:21–0:33", "Jezel", "Pulso te muestra las dosis del día. Con un toque marcas «Tomé», y si te equivocas, lo deshaces. La cinta del día te dice cómo vas sin leer nada."),
    ("0:33–0:45", "Rebeca", "Registrar la presión, la glucosa o el peso toma tres toques. Y Pulso te dice si está dentro del rango que te dio tu médico, sin diagnosticar nunca."),
    ("0:45–0:55", "Jezel", "Antes de la consulta, generas un informe con tus tendencias y tu adherencia, listo para imprimir o enviar en PDF."),
    ("0:55–1:06", "Rebeca", "Es accesible, con texto grande y alto contraste. Funciona sin internet. Y tus datos están protegidos para que solo tú los veas."),
    ("1:06–1:16", "Jezel", "Lo construimos con React, TypeScript y Supabase, y lo respaldan 84 pruebas automáticas y 6 contra la base de datos real."),
    ("1:16–1:24", "Los dos", "Pulso. Hecho por Jezel Pujols y Rebeca Astacio, para el ITLA."),
]

TIEMPOS = [
    ("0:00–1:30", "Video promocional", "Video (voz en off grabada)", "Diap. 1–2"),
    ("1:30–4:00", "Introducción: problema y objetivos", "Rebeca", "Diap. 3–4"),
    ("4:00–6:00", "Tecnologías y arquitectura", "Jezel", "Diap. 5–6"),
    ("6:00–13:00", "Funcionalidades y demo en vivo", "Rebeca maneja · Jezel explica", "Diap. 7–8"),
    ("13:00–16:00", "Resultados de pruebas y evidencias", "Jezel", "Diap. 10–11"),
    ("16:00–18:00", "Conclusiones y mejoras futuras", "Rebeca", "Diap. 12–13"),
    ("18:00–20:00", "Preguntas", "Las dos personas", "Diap. 14"),
]

DEMO = [
    ("Crear una cuenta", "Abrir http://localhost:5173 → «Crear una cuenta nueva» → correo y contraseña de 8+ caracteres → «Crear cuenta».",
     "«Cada paciente tiene su cuenta. La contraseña la valida Supabase Auth y los datos quedan separados por usuario.»"),
    ("Configuración inicial", "Paso 1: nombre «María». Paso 2: Hipertensión y Diabetes tipo 2. Paso 3: presión 90–130 / 60–85; glucosa en ayunas 70–130, después de comer 70–180 → Continuar.",
     "«Fíjense en el paso 3: los rangos los pone el médico. Si no los sabe, Pulso no inventa ninguno.»"),
    ("Datos de ejemplo", "Ajustes → «Cargar datos de ejemplo».",
     "«Para que vean la app con uso real cargamos 45 días de datos ficticios; todo esto se acaba de guardar en Supabase.»"),
    ("Marcar una dosis", "Hoy → en una dosis pendiente tocar «Tomé» → señalar la cinta → tocar «Deshacer» → tocar «Tomé» otra vez.",
     "«Dos botones grandes, nada de menús. La cinta del día muestra cómo va el día sin leer. Y si se equivoca, «Deshacer» durante 8 segundos.»"),
    ("Registrar una glucosa", "Registrar → Glucosa → escribir 128 → «Después de comer» → «Guardar medición».",
     "«Tres toques. Pulso la compara con el rango del médico y lo dice con palabras, no solo con color. Nunca diagnostica: si está fuera de rango, dice «consulta con tu médico».»"),
    ("Agregar un medicamento", "Medicamentos → Agregar → «Atorvastatina», «20 mg», hora 21:00 → Guardar → volver a Hoy.",
     "«La validación no deja guardar horas repetidas ni datos vacíos. Y desde ya la dosis aparece en Hoy.»"),
    ("Historial", "Historial → Presión arterial → 30 días.",
     "«La franja verde es el rango del médico: de un vistazo se ve si la presión ha subido o bajado.»"),
    ("Informe", "Informe → 30 días → «Imprimir o guardar en PDF» → mostrar la vista previa → Cancelar.",
     "«Esto es lo que el paciente le lleva al médico: adherencia, mediciones y tendencias en una hoja A4.»"),
    ("Accesibilidad", "Ajustes → Tamaño «Muy grande» → activar Alto contraste → volver a Normal.",
     "«Toda la app cambia en vivo. Pensamos en Doña Altagracia, que tiene la vista cansada.»"),
    ("Sin internet", "Apagar el WiFi → Registrar una presión 145/92 → mostrar el aviso «Sin conexión» → encender el WiFi → el aviso desaparece.",
     "«Sin señal, Pulso guarda en el teléfono. Al volver el internet, sube solo lo que cambió. No se pierde nada.»"),
]

PREGUNTAS = [
    ("¿Por qué una aplicación web y no una app nativa?", "Porque se instala desde el navegador como PWA, funciona en Android, iPhone y computadora con un solo código, y no depende de una tienda de apps."),
    ("¿Dónde se guardan los datos?", "En Supabase, que es PostgreSQL. Además hay una copia en el teléfono para usar la app sin internet; al volver la conexión se sincroniza sola."),
    ("¿Cómo saben que un usuario no ve los datos de otro?", "Por Row Level Security: la base de datos solo devuelve filas cuyo dueño es el usuario que pregunta. Lo comprobamos con una prueba de integración que crea dos usuarios reales e intenta leer, cambiar y borrar datos ajenos."),
    ("¿Qué pasa si se borra el navegador o se pierde el teléfono?", "Los datos están en la cuenta. Se entra desde otro dispositivo y aparecen todos."),
    ("¿La app da consejos médicos?", "No. Solo compara con el rango que puso el médico y, si está fuera, dice «Consulta con tu médico». Nunca diagnostica ni sugiere rangos."),
    ("¿Qué pruebas hicieron?", "84 pruebas unitarias con Vitest (rangos, adherencia, fechas, validaciones, sincronización) y 6 de integración contra la base de datos real. Además revisamos tipos con TypeScript estricto y estilo con oxlint."),
    ("¿Qué errores encontraron?", "Por ejemplo, que la edad salía un año menos el día del cumpleaños, y que usando la misma cuenta en dos teléfonos uno podía quedar bloqueado. Los corregimos y agregamos pruebas para que no vuelvan."),
    ("¿Por qué Supabase y no un servidor propio?", "Nos da PostgreSQL, autenticación y seguridad por fila sin mantener un servidor; en un proyecto de un cuatrimestre eso nos dejó enfocarnos en la app."),
    ("¿Qué valor tiene un 120/80 y qué hace la app con 300/200?", "La app no decide qué es normal: lo define el médico. Un valor fuera de lo físicamente posible se bloquea; uno extremo pero posible se guarda con un aviso, porque es justo el dato que el médico debe ver."),
    ("¿Qué harían distinto con más tiempo?", "Recuperar la contraseña por correo, notificaciones a la hora de la dosis, acceso para la cuidadora y pruebas con pacientes reales."),
    ("¿Quién hizo qué?", "[Llenar ustedes con la verdad: qué partes hizo Jezel y cuáles Rebeca.]"),
]

CHECK = [
    "Un día antes: entrar a supabase.com y comprobar que el proyecto «pulso» está activo (si dice Paused, pulsar Restore y esperar 5–10 minutos). El plan gratis lo pausa tras 7 días sin uso.",
    "Un día antes: npm run dev, crear una cuenta de prueba y recorrer la demo completa una vez.",
    "Correr npm test y npm run test:integracion para comprobar que todo pasa.",
    "Llevar el video Pulso-anuncio.mp4 en la laptop Y en una memoria USB (no depender de internet).",
    "Antes de empezar: abrir en pestañas listas la app (localhost:5173), las diapositivas y una terminal en la carpeta del proyecto.",
    "Laptop cargada, cargador, adaptador HDMI. Zoom del navegador al 125 % para que se lea en el proyector.",
    "Ventana de la app en tamaño teléfono (F12 → modo dispositivo, iPhone 12) para que se vea como en el celular.",
]

PLANB = [
    ("No hay internet o Supabase no responde", "Cerrar el servidor y abrir npm run dev:local: la app funciona completa sin cuenta y sin internet. Decirlo con calma: «Les muestro el modo sin conexión».") ,
    ("El proyector no reproduce el video", "Saltar a la diapositiva 3 y contar el problema en vivo; el video no es obligatorio."),
    ("Falla la demo a mitad", "Pasar a la diapositiva 9 (capturas reales) y explicar sobre las capturas."),
    ("npm test tarda o falla", "Mostrar evidencias/pruebas-unitarias.log del repositorio o la diapositiva 10."),
]


def tabla(cab, filas, anchos=None):
    t = "<table><tr>" + "".join(
        f'<th{f" style=\"width:{anchos[i]}\"" if anchos and anchos[i] else ""}>{c}</th>' for i, c in enumerate(cab)) + "</tr>"
    for f in filas:
        t += "<tr>" + "".join(f"<td>{c}</td>" for c in f) + "</tr>"
    return t + "</table>"


html = f"""<!doctype html><html lang="es-DO"><head><meta charset="utf-8"><title>Guion de la presentación – Pulso</title>
<style>
@page {{ size: A4; margin: 15mm 15mm 17mm; @bottom-center {{ content: counter(page); font: 9pt "Segoe UI"; color: #8A9A94; }} }}
* {{ box-sizing: border-box; }} html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ font-family: "Segoe UI", Arial, sans-serif; font-size: 10.5pt; line-height: 1.5; color: #1f2937; margin: 0; }}
h1 {{ font-size: 18pt; color: #14312B; border-bottom: 2px solid #4E8C7A; padding-bottom: 4px; margin: 0 0 10px; }}
h2 {{ font-size: 13pt; color: #2F6B5B; margin: 18px 0 6px; break-after: avoid; }}
p {{ margin: 0 0 7px; }} .salto {{ break-before: page; }}
table {{ width: 100%; border-collapse: collapse; font-size: 9.6pt; margin: 6px 0 10px; }}
th, td {{ border: 1px solid #CFD8D4; padding: 5px 7px; text-align: left; vertical-align: top; }}
th {{ background: #3E7565; color: #fff; }} tr {{ break-inside: avoid; }} tr:nth-child(even) td {{ background: #F6F3EC; }}
.nota {{ background: #F6F3EC; border-left: 4px solid #4E8C7A; padding: 7px 11px; margin: 8px 0 12px; }}
.aviso {{ background: #F8EEDF; border-left: 4px solid #C87A2C; padding: 7px 11px; margin: 8px 0 12px; }}
code {{ font-family: Consolas, monospace; background: #E8F1EE; padding: 0 3px; border-radius: 3px; }}
li {{ margin-bottom: 4px; }}
</style></head><body>
<h1>Pulso · Guion de la presentación final</h1>
<p><b>Programación III · 2026-C-3 · Facilitadora: Eduandy Isabel Cruz Abreu</b><br>Jezel Pujols (2025-2067) · Rebeca Mary Astacio Bryan (2025-2264)</p>
<div class="nota">Cumple los tres puntos que pide la profesora: <b>exposición de 15–20 minutos</b> (ustedes hablando en vivo con diapositivas), <b>contenido completo</b> (introducción y objetivos, tecnologías, funcionalidades, pruebas con evidencias, conclusiones y mejoras) y <b>demostración en vivo</b> de la app real. El video promocional es solo la apertura.</div>

<h2>1. Línea de tiempo (20 minutos)</h2>
{tabla(["Minuto","Parte","Quién habla","Diapositivas"], TIEMPOS, ["14%","40%","28%","18%"])}

<h2>2. Voz en off del video (1:24)</h2>
<p>Graben mirando <code>Pulso-anuncio-con-subtitulos.mp4</code>: cada frase aparece en pantalla justo cuando le toca. Hablen despacio y con calma, como un anuncio.</p>
{tabla(["Tiempo","Voz","Texto a leer"], VOZ, ["12%","11%","77%"])}
<div class="nota"><b>Cómo montarla:</b> graben con el celular en un cuarto sin eco (una toma por frase o todo seguido). Luego, en <b>Clipchamp</b> (viene con Windows) o <b>CapCut</b>: importar <code>Pulso-anuncio.mp4</code> (sin subtítulos), arrastrar el audio debajo y alinear cada frase al inicio de su escena. Otra opción: pásenme el audio y lo uno yo con el video.</div>

<h1 class="salto">3. Demo en vivo, paso a paso (6:00–13:00)</h1>
<p><b>Rebeca</b> maneja la app y <b>Jezel</b> explica. Si va lento, se salta el paso 6 (medicamento) y el 9 (accesibilidad).</p>
{tabla(["#","Qué hace Rebeca","Qué dice Jezel"], [(f"<b>{i}. {t}</b>", a, d) for i, (t, a, d) in enumerate(DEMO, 1)], ["20%","40%","40%"])}

<h2>4. Pruebas en vivo (13:00–14:30)</h2>
<p>En la terminal, dentro de la carpeta del proyecto:</p>
<p><code>npm test</code> → tarda unos 15 segundos y termina en <b>84 passed</b>.<br>
<code>npm run test:integracion</code> → (si hay internet) <b>6 passed</b>: dos usuarios reales y RLS comprobado.</p>

<h1 class="salto">5. Preguntas probables y respuestas</h1>
{tabla(["Pregunta","Respuesta sugerida"], PREGUNTAS, ["34%","66%"])}
<p><b>Reparto:</b> tecnología, base de datos y pruebas → Jezel. Problema, usuarios, diseño y accesibilidad → Rebeca. Si no saben algo: «Buena pregunta, no lo probamos, pero lo haríamos así…».</p>

<h2>6. Lista de verificación antes de la clase</h2>
<ul>{"".join(f"<li>{c}</li>" for c in CHECK)}</ul>

<h2>7. Plan B</h2>
{tabla(["Si pasa esto…","…hagan esto"], PLANB, ["35%","65%"])}
<div class="aviso">Lo más importante: <b>el día antes, comprobar que Supabase está activo</b>. Si el proyecto está pausado, el login falla frente a todos.</div>
</body></html>"""

out = D / "guion.html"
out.write_text(html, encoding="utf-8")
pdf = D / "Guion-Presentacion-Pulso.pdf"
if pdf.exists():
    pdf.unlink()
edge = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
subprocess.run([edge, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                f"--user-data-dir={tempfile.mkdtemp()}", f"--print-to-pdf={pdf}", out.as_uri()], timeout=120)
last = -1
for _ in range(60):
    if pdf.exists() and pdf.stat().st_size == last and last > 0:
        break
    last = pdf.stat().st_size if pdf.exists() else -1
    time.sleep(1)
print("listo", pdf, last)
