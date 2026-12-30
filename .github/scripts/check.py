#!/usr/bin/env python3
"""CI minima del sitio (Fase 2 D, 2026-12-30). Solo stdlib.

Errores (rompen CI): enlaces internos rotos, secretos en texto, URLs del
sitemap inexistentes, precio visible en /book/ o /booking-confirmed/,
HTML sin doctype/cierre/title.
Avisos (no rompen): skew de versiones de assets, peso sobre presupuesto.
La existencia de archivos se contrasta contra `git ls-tree -r HEAD`
(funciona con sparse-checkout); el contenido se lee del working tree.
Uso: python3 .github/scripts/check.py [raiz]
"""
import json
import pathlib
import re
import subprocess
import sys
import urllib.parse

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
SKIP_DIRS = {"delivery", "sample-report", ".git", "node_modules"}
errors, warnings = [], []

# --- inventario del repo (sin descargar blobs) ---
try:
    out = subprocess.run(["git", "ls-tree", "-r", "--name-only", "HEAD"],
                         cwd=ROOT, capture_output=True, text=True, timeout=60)
    tree = set(out.stdout.splitlines())
except Exception:
    tree = set()
if not tree:  # fallback: lo que haya en disco
    tree = {str(p.relative_to(ROOT)) for p in ROOT.rglob("*") if p.is_file()}

html_files = [p for p in ROOT.rglob("*.html")
              if not SKIP_DIRS.intersection(p.relative_to(ROOT).parts)]
texts = {}
for p in html_files:
    texts[str(p.relative_to(ROOT))] = p.read_text("utf-8", "ignore")

REF = re.compile(r'''(?:href|src)\s*=\s*["']([^"']+)["']''', re.I)
SKIP_SCHEMES = ("http://", "https://", "//", "mailto:", "tel:", "sms:",
                "data:", "javascript:", "#", "blob:")

def exists(rel):
    rel = rel.strip("/")
    if not rel:
        return "index.html" in tree
    return rel in tree or (rel + "/index.html") in tree

broken = {}
for rel, txt in texts.items():
    base = pathlib.PurePosixPath(rel).parent
    for ref in REF.findall(txt):
        ref = ref.strip()
        # Anti-repeat gate (Dec 30, 2026): "//assets/..." is protocol-relative
        # to a nonexistent host "assets" and blinded the beacon sitewide
        # 4:15-5:13 PM ET. It must ERROR, never fall into the "//" skip below.
        if ref.startswith("//assets/"):
            errors.append(f"{rel}: referencia rota protocol-relative {ref} "
                          "(host inexistente; defecto beacon Dec 30, 2026)")
            continue
        if not ref or ref.startswith(SKIP_SCHEMES) or "${" in ref or "{{" in ref:
            continue
        path = urllib.parse.urlparse(ref).path
        path = urllib.parse.unquote(path)
        if not path or path == "/" or path.startswith("/cdn-cgi/"):
            continue
        if path.startswith("/"):
            target = path[1:]
        else:
            target = str(base / path)
        # normalizar ../
        parts = []
        for seg in target.split("/"):
            if seg == "..":
                if parts:
                    parts.pop()
            elif seg not in (".", ""):
                parts.append(seg)
        target = "/".join(parts)
        if target and not exists(target):
            broken.setdefault(target, []).append(rel)
for target, pages in sorted(broken.items()):
    errors.append(f"enlace interno roto: /{target}  <- {pages[0]}"
                  + (f" (+{len(pages)-1} paginas)" if len(pages) > 1 else ""))

# --- HTML basico + peso ---
BUDGET = {"index.html": 280_000, "book/index.html": 180_000}
for rel, txt in texts.items():
    low = txt.lower()
    if "<!doctype html" not in low:
        errors.append(f"{rel}: sin doctype")
    if "</html>" not in low:
        errors.append(f"{rel}: sin </html>")
    if "<title>" not in low:
        errors.append(f"{rel}: sin <title>")
    size = len(txt.encode("utf-8", "ignore"))
    budget = BUDGET.get(rel, 320_000)
    if size > budget:
        warnings.append(f"peso: {rel} {size//1024}KB > presupuesto {budget//1024}KB")

# --- /book/ cero precio (regla del dueno) ---
for rel in ("book/index.html", "booking-confirmed/index.html"):
    txt = texts.get(rel, "")
    for needle in ("Your price", "Total due", "$280", "$330", "$360"):
        if needle in txt:
            errors.append(f"{rel}: contiene precio '{needle}' (formulario gratis)")

# --- sitemap ---
sm = ROOT / "sitemap.xml"
if sm.exists():
    for loc in re.findall(r"<loc>([^<]+)</loc>", sm.read_text("utf-8", "ignore")):
        path = urllib.parse.urlparse(loc).path.strip("/")
        if not exists(path):
            errors.append(f"sitemap: URL inexistente {loc}")

# --- secretos (patrones; nunca imprimir el valor) ---
SECRET = re.compile(
    r"(sk_live_[A-Za-z0-9]{10,}|rk_live_[A-Za-z0-9]{10,}|"
    r"ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|"
    r"AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|"
    r"re_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,})")
for p in ROOT.rglob("*"):
    if not p.is_file() or SKIP_DIRS.intersection(p.relative_to(ROOT).parts):
        continue
    if p.suffix.lower() not in (".html", ".js", ".css", ".json", ".md",
                                ".txt", ".xml", ".yml", ".py"):
        continue
    if SECRET.search(p.read_text("utf-8", "ignore")):
        errors.append(f"posible secreto en {p.relative_to(ROOT)} (valor omitido)")

# --- version unica de assets (aviso: hay trabajo concurrente) ---
def versions(pattern):
    found = {}
    for rel, txt in texts.items():
        for m in re.findall(pattern, txt):
            found.setdefault(m, []).append(rel)
    return found

for label, pattern in (
    ("CSS principal", r"site-\d+\.css\?v=\d+"),
    ("track", r"track-\d+\.js"),
    ("retention JS", r"retention-\d+\.js"),
    ("retention CSS", r"retention-\d+\.css"),
    ("vehicle-models", r"vehicle-models-\d+\.js"),
):
    found = versions(pattern)
    if len(found) > 1:
        detail = ", ".join(f"{k} x{len(v)}" for k, v in sorted(found.items()))
        warnings.append(f"skew {label}: {detail}")

shell = ROOT / "tools" / "site-shell.json"
if shell.exists():
    declared = json.loads(shell.read_text()).get("css", "")
    live = versions(r"site-\d+\.css\?v=\d+")
    if declared and live and declared.split("/")[-1] not in live:
        warnings.append(f"site-shell.json declara {declared} pero las paginas "
                        f"usan {sorted(live)}")

print(f"paginas revisadas: {len(texts)}  archivos en arbol: {len(tree)}")
for w in warnings:
    print("AVISO:", w)
for e in errors:
    print("ERROR:", e)
print(f"resultado: {len(errors)} errores, {len(warnings)} avisos")
sys.exit(1 if errors else 0)
