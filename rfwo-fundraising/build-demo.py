#!/usr/bin/env python3
"""Build a single-file, demo-safe copy of the site for hosting as a page.

    python3 build-demo.py OUT.html

The output inlines CSS, JS and a small logo, switches config to demo mode, and replaces the real
Easypaisa account with a placeholder. It has no doctype/head/body of its own, which is the format
some page hosts expect (they add the document skeleton). Nothing in the source files is changed.
"""
import base64, io, re, sys, pathlib

root = pathlib.Path(__file__).parent
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "demo.html")

index = (root / "index.html").read_text()
css = (root / "css/styles.css").read_text()
js = "\n".join((root / f"js/{n}.js").read_text() for n in ("config", "store", "app"))

# demo-safe config
js = js.replace("demo: false,", "demo: true,")
js = re.sub(r'number: "[^"]*"', 'number: "03XX-XXXXXXX"', js, count=1)
js = re.sub(r'holder: "[^"]*"', 'holder: "Demo account (not real)"', js, count=1)
js = re.sub(r'holderRole: "[^"]*"', 'holderRole: "demo placeholder"', js, count=1)
js = re.sub(r'note: "Direct transfer\.[^"]*"', 'note: "This is a demo. No real transfer is needed and no money moves."', js, count=1)
assert "03004475006" not in js and "Hoor" not in js, "real payment details leaked into demo build"

# small inline logo
logo_src = root / "assets/rfwo-logo.png"
try:
    from PIL import Image
    im = Image.open(logo_src).convert("RGBA"); im.thumbnail((96, 96))
    buf = io.BytesIO(); im.save(buf, "PNG", optimize=True); logo = buf.getvalue()
except ImportError:
    logo = logo_src.read_bytes()
logo_uri = "data:image/png;base64," + base64.b64encode(logo).decode()

body = re.search(r"<body>(.*)</body>", index, re.S).group(1)
body = re.sub(r"\s*<script src=[^>]*></script>", "", body)
body = body.replace("assets/rfwo-logo.png", logo_uri)
body = re.sub(
    r'<div class="demo-banner".*?</div>',
    '<div class="demo-banner" role="note">Demo version: fundraisers, donors and amounts marked <b>Sample</b> are made up and stay in your browser. '
    'No money moves and no real payment account is shown.</div>', body, count=1, flags=re.S)
assert "</script" not in js

page = (
    "<title>RFWO Fundraisers</title>\n"
    '<meta name="description" content="Demo of a GoFundMe-style fundraising site for Raah-e-Falah Welfare Organization, Lahore.">\n'
    f"<style>\n{css}\n</style>\n{body}\n<script>\n{js}\n</script>\n"
)
out.write_text(page)
print(f"wrote {out} ({len(page)//1024} KB)")
