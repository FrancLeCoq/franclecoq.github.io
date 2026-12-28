"""Ecrit sitemap.xml et robots.txt.  python3 plan.py [adresse du site]"""
import re, sys
from pathlib import Path

ICI = Path(__file__).parent
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'https://franclecoq.github.io/').rstrip('/') + '/'
jeux = re.findall(r'"slug":\s*"([^"]+)"', (ICI / 'js/jeux.js').read_text())
pages = ['', 'jeux.html', 'franc.html', 'wallet.html', 'nous.html', 'mentions.html'] + [f'jeu.html?j={j}' for j in jeux]

def adresse(page, langue):
    return BASE + page + ('&amp;' if '?' in page else '?') + 'lang=' + langue

lignes = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for page in pages:
    versions = ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{adresse(page, l)}"/>' for l in ('fr', 'en'))
    lignes += [f'<url><loc>{adresse(page, l)}</loc>{versions}</url>' for l in ('fr', 'en')]
(ICI / 'sitemap.xml').write_text('\n'.join(lignes + ['</urlset>', '']))
(ICI / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')
print(len(pages), 'pages,', len(jeux), 'jeux')
