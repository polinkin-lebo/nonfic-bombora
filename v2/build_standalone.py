from pathlib import Path
import base64, hashlib, mimetypes, re, json

root = Path(__file__).resolve().parent
def uri(path):
    mime = mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode()

html = (root / 'index.html').read_text()
for name in ['reader.css', 'v2.css', 'data.js', 'summary-extra.js', 'original.js', 'carousels.js', 'reader.js', 'notifications.js', 'listening.js', 'notes.js', 'selection.js', 'original-assist.js', 'audio-examples.js', 'audio-summary.js', 'audio-notes.js', 'reader-v2.js', 'audio-carousel-v2.js']:
    digest = hashlib.sha256((root / name).read_bytes()).hexdigest()[:10]
    html = re.sub(r'(?<=")' + re.escape(name) + r'(?:\?v=[^"]*)?(?=")', name + '?v=' + digest, html)
(root / 'index.html').write_text(html)
standalone = html
css = (root / 'reader.css').read_text()
css = re.sub(r"url\('([^']+)'\)", lambda m: "url('" + uri(root / m[1]) + "')", css)
standalone = re.sub(r'<link rel="stylesheet" href="reader.css(?:\?[^"]*)?">', lambda m: '<style>' + css + '</style>', standalone)
for name in ['data.js', 'summary-extra.js', 'original.js', 'carousels.js', 'reader.js', 'notifications.js', 'listening.js', 'notes.js', 'selection.js', 'original-assist.js', 'audio-examples.js', 'audio-summary.js', 'audio-notes.js', 'reader-v2.js', 'audio-carousel-v2.js']:
    js = (root / name).read_text()
    if name == 'data.js':
        js += '\nconst ASSETS=' + json.dumps({p.name: uri(p) for p in (root / 'assets').iterdir()}) + ';'
    standalone = re.sub(r'<script src="' + re.escape(name) + r'(?:\?[^"]*)?"></script>', lambda m: '<script>' + js + '</script>', standalone)
for path in (root / 'assets').iterdir():
    standalone = standalone.replace('assets/' + path.name, uri(path))
extra_css=(root / 'v2.css').read_text()
extra_css=re.sub(r"url\('([^']+)'\)", lambda m: "url('" + uri(root / m[1]) + "')", extra_css)
standalone=re.sub(r'<link rel="stylesheet" href="v2.css(?:\?[^"]*)?">',lambda m:'<style>'+extra_css+'</style>',standalone)
(root / 'standalone.html').write_text(standalone)
print('Built standalone.html:', len(standalone.encode()), 'bytes')
