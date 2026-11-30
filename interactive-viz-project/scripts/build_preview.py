"""Package the same website as one HTML file for opening without a server.

Optional delivery helper, separate from the visualization code.
"""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
site = ROOT / 'site'
html = (site / 'index.html').read_text()
html = re.sub(r'<link\b[^>]*href="style.css"[^>]*>',
              lambda match: '<style>\n' + (site / 'style.css').read_text() + '\n</style>', html)
html = re.sub(r'<script\b[^>]*\bsrc="[^"]+"[^>]*>\s*</script>', '', html)


def script(source):
    return '<script>\n' + source.replace('</script', '<\\/script') + '\n</script>'


scripts = script((site / 'js/d3.v7.js').read_text())
for variable, filename in [('SURVEY_AGGREGATES', 'aggregates.json'),
                           ('DISORDER_GUIDE', 'disorders.json')]:
    data = json.loads((site / 'data' / filename).read_text())
    encoded = json.dumps(data, allow_nan=False).replace('<', '\\u003c')
    scripts += script('window.' + variable + ' = ' + encoded + ';')
scripts += script((site / 'js/quiz.js').read_text())
scripts += script((site / 'js/app.js').read_text())
html = html.replace('</body>', scripts + '\n</body>')
output = site / 'preview.html'
output.write_text(html.rstrip() + "\n")
print(output)
