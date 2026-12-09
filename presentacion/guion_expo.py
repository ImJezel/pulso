"""Genera Guion-Narracion-Exposicion.pdf: qué leer, quién lo lee y en qué minuto.

Uso: python presentacion/guion_expo.py  (lee presentacion/narracion.json)
"""
import json, pathlib, subprocess, tempfile, time

D = pathlib.Path(__file__).parent
datos = json.loads((D / "narracion.json").read_text(encoding="utf-8"))


def mmss(s):
    s = int(s)
    return f"{s // 60}:{s % 60:02d}"


filas = ""
bloque = None
for f in datos["filas"]:
    if f["bloque"] != bloque:
        bloque = f["bloque"]
        filas += f'<tr class="bloque"><td colspan="3">{bloque}</td></tr>'
    color = {"Jezel": "#2F6B5B", "Rebeca": "#A35E1C"}.get(f["voz"], "#14312B")
    filas += f'<tr><td class="t">{mmss(f["inicio"])}</td><td class="v" style="color:{color}">{f["voz"]}</td><td>{f["texto"]}</td></tr>'

palabras = {v: sum(len(f["texto"].split()) for f in datos["filas"] if f["voz"] == v) for v in ("Jezel", "Rebeca", "Ambos", "Los dos")}

html = f"""<!doctype html><html lang="es-DO"><head><meta charset="utf-8"><title>Guion de la narración – Pulso</title>
<style>
@page {{ size: A4; margin: 14mm 14mm 16mm; @bottom-center {{ content: counter(page); font: 9pt "Segoe UI"; color: #8A9A94; }} }}
html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ font-family: "Segoe UI", Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #1f2937; margin: 0; }}
h1 {{ font-size: 18pt; color: #14312B; border-bottom: 2px solid #4E8C7A; padding-bottom: 4px; margin: 0 0 10px; }}
h2 {{ font-size: 13pt; color: #2F6B5B; margin: 16px 0 6px; }}
p, li {{ margin: 0 0 6px; }}
table {{ width: 100%; border-collapse: collapse; margin-top: 8px; }}
td {{ border-bottom: 1px solid #E3E7E5; padding: 7px 6px; vertical-align: top; }}
tr {{ break-inside: avoid; }}
td.t {{ width: 13mm; font-family: Consolas, monospace; color: #5F6F69; }}
td.v {{ width: 17mm; font-weight: 700; }}
tr.bloque td {{ background: #14312B; color: #F6F3EC; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; font-size: 9.5pt; padding: 5px 8px; }}
.nota {{ background: #F6F3EC; border-left: 4px solid #4E8C7A; padding: 8px 12px; margin: 8px 0 12px; }}
.salto {{ break-before: page; }}
code {{ font-family: Consolas, monospace; background: #E8F1EE; padding: 0 3px; }}
</style></head><body>
<h1>Pulso · Guion de la narración (video de {mmss(datos["total"])} minutos)</h1>
<p><b>Programación III · Jezel Pujols y Rebeca Mary Astacio Bryan</b><br>
Reparto: Jezel ≈ {palabras["Jezel"]} palabras · Rebeca ≈ {palabras["Rebeca"]} palabras · juntos al final.</p>

<h2>Cómo grabar la voz (la forma más fácil)</h2>
<ol>
<li>Descarguen <b>CapCut</b> para computadora (gratis). Creen un proyecto e importen <code>Pulso-exposicion-con-subtitulos.mp4</code>.</li>
<li>Pulsen el botón del micrófono (<b>Grabar voz en off</b>). CapCut graba mientras el video avanza, así que la voz queda alineada sola.</li>
<li>Lean el subtítulo que aparece abajo: dice quién habla y la frase; debajo, más pequeña, viene la siguiente. Hablen despacio y con calma; el video está calculado para ese ritmo.</li>
<li>Si se equivocan, paren, regresen al inicio de esa sección (el minuto está en esta tabla) y graben solo esa parte.</li>
<li>Al terminar, reemplacen el video con subtítulos por <code>Pulso-exposicion.mp4</code> (mismos tiempos, sin subtítulos) y exporten en 1080p.</li>
</ol>
<div class="nota"><b>Para entregarlo por link:</b> súbanlo a YouTube como <b>«No listado»</b> (solo lo ve quien tiene el enlace) o a Google Drive con «Cualquier persona con el enlace puede ver». Copien ese link en la tarea.</div>
<p>Consejos: graben en un cuarto sin eco (con ropa o cortinas alrededor), con el teléfono o el micrófono a un palmo de la boca. Si la música de fondo tapa la voz, bájenla 3–4 dB en CapCut.</p>

<h2 class="salto">Narración completa, minuto a minuto</h2>
<table>{filas}</table>
</body></html>"""

out = D / "guion_expo.html"
out.write_text(html, encoding="utf-8")
pdf = D / "Guion-Narracion-Exposicion.pdf"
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
