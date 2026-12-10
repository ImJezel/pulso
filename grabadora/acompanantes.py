"""Publica las tomas de las secciones «Los dos» para que el otro las escuche al grabar.

Uso (desde la raíz del repo):
    python grabadora/acompanantes.py presentacion/voces/pulso-voces-Jezel.zip [otro.zip] --destino RUTA_GH_PAGES

Copia cada toma elegida de una sección con voz «Ambos» a <destino>/voces/ y la
anota en secciones.json (campo `acompanantes`), tanto en grabadora/ como en el
destino publicado.
"""
import argparse, json, pathlib, zipfile

RAIZ = pathlib.Path(__file__).resolve().parents[1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("zips", nargs="+")
    ap.add_argument("--destino", required=True)
    a = ap.parse_args()

    ruta = RAIZ / "grabadora/secciones.json"
    datos = json.loads(ruta.read_text(encoding="utf-8"))
    por_n = {s["n"]: s for s in datos["secciones"]}
    destino = pathlib.Path(a.destino)
    (destino / "voces").mkdir(parents=True, exist_ok=True)

    for z in a.zips:
        with zipfile.ZipFile(z) as f:
            man = json.loads(f.read("manifiesto.json"))
            for t in man["tomas"]:
                s = por_n.get(t["n"])
                if not s or s["voz"] != "Ambos":
                    continue
                archivo = f"voces/{t['archivo']}"
                (destino / archivo).write_bytes(f.read(t["archivo"]))
                otros = [x for x in s.get("acompanantes", []) if x["persona"] != t["persona"]]
                s["acompanantes"] = otros + [{"persona": t["persona"], "archivo": archivo, "desfase": t["desfase"]}]
                print(f"seccion {s['n']} ({s['id']}): voz de {t['persona']} publicada")

    texto = json.dumps(datos, ensure_ascii=False, indent=1)
    ruta.write_text(texto, encoding="utf-8")
    (destino / "secciones.json").write_text(texto, encoding="utf-8")


if __name__ == "__main__":
    main()
