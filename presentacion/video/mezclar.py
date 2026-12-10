"""Une las voces grabadas con la grabadora al video final.

Uso (desde la raíz del repo):
    python presentacion/video/mezclar.py presentacion/voces/pulso-voces-Jezel.zip presentacion/voces/pulso-voces-Rebeca.zip

Cada toma se coloca en el segundo exacto en que empieza su sección
(grabadora/secciones.json), descontando el pequeño desfase entre el inicio de
la grabación y el del video. La música y los efectos del video bajan solos
cuando hay voz (sidechain), y las voces se igualan en volumen.
Salida: presentacion/video/salida/Pulso-exposicion-final.mp4
"""
import json, pathlib, subprocess, sys, tempfile, zipfile

RAIZ = pathlib.Path(__file__).resolve().parents[2]
VIDEO = RAIZ / "presentacion/video/salida/Pulso-exposicion.mp4"
SALIDA = RAIZ / "presentacion/video/salida/Pulso-exposicion-final.mp4"
# Se identifican por número: hay ids repetidos entre el anuncio y la exposición (p. ej. «cierre»).
SECCIONES = {s["n"]: s for s in json.loads((RAIZ / "grabadora/secciones.json").read_text(encoding="utf-8"))["secciones"]}


def main(zips):
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="pulso-voces-"))
    tomas = []
    for z in zips:
        with zipfile.ZipFile(z) as f:
            man = json.loads(f.read("manifiesto.json"))
            for t in man["tomas"]:
                destino = tmp / t["archivo"]
                destino.write_bytes(f.read(t["archivo"]))
                tomas.append({**t, "ruta": destino})
    if not tomas:
        sys.exit("No hay tomas en los .zip")

    faltan = sorted(set(SECCIONES) - {t["n"] for t in tomas})
    print(f"{len(tomas)} tomas · secciones sin voz: {faltan or 'ninguna'}")

    entradas = ["-i", str(VIDEO)]
    filtros = []
    for k, t in enumerate(tomas, start=1):
        s = SECCIONES[t["n"]]
        retraso = int(round(s["inicio"] * 1000))
        entradas += ["-i", str(t["ruta"])]
        # Se recorta el desfase (la voz empieza justo con el video de su sección) y lo
        # que pase del final de la sección, para que nunca pise la siguiente;
        # se limpia el retumbe de baja frecuencia y se coloca en su segundo.
        filtros.append(
            f"[{k}:a]atrim=start={t['desfase']:.3f}:end={t['desfase'] + s['duracion']:.3f},asetpts=PTS-STARTPTS,highpass=f=80,"
            f"loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000,adelay={retraso}|{retraso}[v{k}]"
        )
    voces = "".join(f"[v{k}]" for k in range(1, len(tomas) + 1))
    filtros.append(f"{voces}amix=inputs={len(tomas)}:normalize=0,asplit=2[voz][llave]")
    # La música baja cuando alguien habla y vuelve a subir en las pausas.
    filtros.append("[0:a]aresample=48000,volume=0.8[fondo]")
    filtros.append("[fondo][llave]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[fondo_bajo]")
    filtros.append("[fondo_bajo][voz]amix=inputs=2:normalize=0,alimiter=limit=0.95[mezcla]")

    cmd = ["ffmpeg", "-y", *entradas, "-filter_complex", ";".join(filtros),
           "-map", "0:v", "-map", "[mezcla]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", str(SALIDA)]
    subprocess.run(cmd, check=True)
    print("listo:", SALIDA)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
