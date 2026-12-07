"""Package only JomCampus build inputs for Netlify's signed-in source upload."""
from pathlib import Path
from subprocess import run
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
for command in (["node", "--test"], ["node", "scripts/build.mjs"], ["node", "scripts/offline.mjs"]):
    run(command, cwd=root, check=True)

archive = root / "dist/release/JomCampus-build.zip"
archive.parent.mkdir(parents=True, exist_ok=True)
paths = [root / "netlify.toml", root / "package.json", root / "package-lock.json", root / "public/campus/manifest.json"]
for directory in ("lib", "netlify", "public", "scripts", "tests"):
    paths.extend(p for p in sorted((root / directory).rglob("*"))
                 if p.is_file() and p.suffix in {".mjs", ".css", ".html", ".svg", ".webp"})

with ZipFile(archive, "w", ZIP_DEFLATED) as bundle:
    for path in paths:
        bundle.write(path, path.relative_to(root).as_posix())
    # A static-only drop can still serve practice without exposing build inputs.
    # The full build publishes only dist/web, so these root-level files stay out.
    bundle.write(root / "dist/offline/JomCampus-Demo.html", "preview-fallback.html")
    bundle.writestr("_redirects", "/* /preview-fallback.html 200!\n")
print(archive)
