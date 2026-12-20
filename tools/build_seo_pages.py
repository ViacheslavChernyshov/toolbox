"""Build 24 static SEO landing pages (6 use cases x 4 languages) and update sitemap.xml.

Pure Python standard library, idempotent. Run from any directory:
    python web/tools/build_seo_pages.py
"""
from __future__ import annotations

from datetime import date
import html
import json
from pathlib import Path
import sys

SCRIPT_DIR = Path(__file__).resolve().parent
WEB_ROOT = SCRIPT_DIR.parent
sys.path.insert(0, str(SCRIPT_DIR))

from seo_content import BASE_URL, BOT_USERNAME, LANGS, PAGES, RTL_LANGS, SLUGS, UI  # noqa: E402

HOMEPAGE_HREFLANGS = ("ru", "en", "uk", "de", "es", "it", "pt", "id", "vi", "fa")

CSS = """
:root {
  --bg: #08090a;
  --surface: #111317;
  --surface-2: #171a21;
  --border: rgba(255, 255, 255, 0.1);
  --text: #f3f4f6;
  --muted: #9ca3af;
  --accent: #6366f1;
  --accent-hover: #7c7ff6;
  --radius: 14px;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
  background: radial-gradient(circle at 20% 0%, rgba(99, 102, 241, 0.14), transparent 45%), var(--bg);
  color: var(--text);
  line-height: 1.65;
}
a { color: #a5b4fc; text-decoration: none; }
a:hover { text-decoration: underline; }
.wrap { max-width: 860px; margin: 0 auto; padding: 1.5rem 1.25rem 4rem; }
header {
  display: flex; flex-wrap: wrap; gap: 0.75rem;
  justify-content: space-between; align-items: center;
  padding-bottom: 1.25rem; border-bottom: 1px solid var(--border);
  margin-bottom: 2.25rem;
}
.brand { font-weight: 700; font-size: 1.05rem; color: var(--text); display: inline-flex; gap: 0.45rem; align-items: center; }
.lang-switch { font-size: 0.9rem; color: var(--muted); display: flex; gap: 0.55rem; align-items: center; flex-wrap: wrap; }
.lang-switch a.active { color: var(--text); font-weight: 700; text-decoration: underline; }
h1 { font-size: clamp(1.9rem, 4vw, 2.65rem); line-height: 1.18; margin: 0 0 1rem; letter-spacing: -0.02em; }
h2 { font-size: 1.35rem; margin: 2.25rem 0 0.85rem; }
p { color: #d1d5db; margin: 0 0 1rem; }
.cta-box {
  margin: 1.75rem 0 2rem; padding: 1.35rem;
  background: var(--surface); border: 1px solid rgba(99, 102, 241, 0.4);
  border-radius: var(--radius);
}
.cta-btn {
  display: inline-block; background: var(--accent); color: #fff;
  font-weight: 600; padding: 0.9rem 1.6rem; border-radius: 10px;
  font-size: 1.02rem; transition: background 0.15s ease;
}
.cta-btn:hover { background: var(--accent-hover); text-decoration: none; }
.cta-note { margin: 0.75rem 0 0; font-size: 0.9rem; color: var(--muted); }
.card {
  background: var(--surface); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 1.25rem 1.35rem; margin: 1.25rem 0;
}
ol, ul { margin: 0.4rem 0 0; padding-inline-start: 1.35rem; color: #d1d5db; }
li { margin-bottom: 0.45rem; }
.faq-item { border-top: 1px solid var(--border); padding: 0.95rem 0; }
.faq-item:first-child { border-top: 0; padding-top: 0; }
.faq-q { font-weight: 600; color: var(--text); margin-bottom: 0.35rem; }
.faq-a { margin: 0; color: #d1d5db; }
.related { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.7rem; margin-top: 0.8rem; }
.related a {
  display: block; padding: 0.75rem 0.95rem; background: var(--surface-2);
  border: 1px solid var(--border); border-radius: 10px; color: var(--text); font-size: 0.95rem;
}
.related a:hover { border-color: var(--accent); text-decoration: none; }
.notice { font-size: 0.92rem; color: var(--muted); }
footer {
  margin-top: 3rem; padding-top: 1.25rem; border-top: 1px solid var(--border);
  display: flex; flex-wrap: wrap; gap: 0.8rem 1.4rem; font-size: 0.9rem; color: var(--muted);
}
""".strip()


def esc(value: str) -> str:
    return html.escape(value, quote=True)


def render_page(lang: str, slug: str, code: str) -> str:
    data = PAGES[(lang, slug)]
    ui = UI[lang]
    canonical = f"{BASE_URL}/{lang}/{slug}/"
    start_payload = f"w_seo_{code}_{lang}"
    if len(start_payload) > 64:
        raise ValueError(f"start payload too long: {start_payload}")
    cta_url = f"https://t.me/{BOT_USERNAME}?start={start_payload}"

    title = data["title"]
    desc = data["description"]
    if len(title) > 60:
        raise ValueError(f"{lang}/{slug} title too long ({len(title)}): {title}")
    if len(desc) > 155:
        raise ValueError(f"{lang}/{slug} description too long ({len(desc)}): {desc}")

    hreflang_links = "\n".join(
        f'  <link rel="alternate" hreflang="{alt}" href="{BASE_URL}/{alt}/{slug}/">'
        for alt in LANGS
    )
    hreflang_links += f'\n  <link rel="alternate" hreflang="x-default" href="{BASE_URL}/en/{slug}/">'

    faq_schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": q,
                "acceptedAnswer": {"@type": "Answer", "text": a},
            }
            for q, a in data["faq"]
        ],
    }

    lang_switch_html = " ".join(
        f'<a href="../../{alt}/{slug}/"'
        + (' class="active"' if alt == lang else "")
        + f">{alt.upper()}</a>"
        for alt in LANGS
    )
    intro_html = "\n    ".join(f"<p>{esc(p)}</p>" for p in data["intro"])
    steps_html = "\n        ".join(f"<li>{esc(s)}</li>" for s in data["steps"])
    features_html = "\n        ".join(f"<li>{esc(f)}</li>" for f in data["features"])
    faq_html = "\n      ".join(
        f'<div class="faq-item"><div class="faq-q">{esc(q)}</div><p class="faq-a">{esc(a)}</p></div>'
        for q, a in data["faq"]
    )
    related_html = "\n      ".join(
        f'<a href="../{other_slug}/">{esc(PAGES[(lang, other_slug)]["nav_label"])}</a>'
        for other_slug, _other_code in SLUGS
        if other_slug != slug
    )

    og_image = f"{BASE_URL}/assets/og-image.png"
    json_ld = json.dumps(faq_schema, ensure_ascii=False, indent=2)
    text_dir = "rtl" if lang in RTL_LANGS else "ltr"

    return f"""<!DOCTYPE html>
<html lang="{lang}" dir="{text_dir}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#08090a">
  <link rel="canonical" href="{canonical}">
{hreflang_links}
  <meta property="og:type" content="website">
  <meta property="og:url" content="{canonical}">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:image" content="{og_image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(title)}">
  <meta name="twitter:description" content="{esc(desc)}">
  <meta name="twitter:image" content="{og_image}">
  <script type="application/ld+json">
{json_ld}
  </script>
  <style>
{CSS}
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <a class="brand" href="../../">ToolBox &middot; @{BOT_USERNAME}</a>
      <nav class="lang-switch" aria-label="Languages">
        <span>{esc(ui["lang_label"])}</span>
        {lang_switch_html}
      </nav>
    </header>
    <main>
      <h1>{esc(data["h1"])}</h1>
      {intro_html}
      <div class="cta-box">
        <a class="cta-btn" href="{cta_url}" target="_blank" rel="noopener noreferrer">{esc(data["cta"])}</a>
        <p class="cta-note">{esc(ui["cta_note"])}</p>
      </div>
      <section class="card">
        <h2>{esc(ui["how_title"])}</h2>
        <ol>
          {steps_html}
        </ol>
      </section>
      <section class="card">
        <h2>{esc(ui["features_title"])}</h2>
        <ul>
          {features_html}
        </ul>
      </section>
      <section class="card">
        <h2>{esc(ui["limits_title"])}</h2>
        <p>{esc(ui["limits_text"])}</p>
        <p class="notice">{esc(ui["rights_text"])} <a href="../../terms.html">{esc(ui["terms_link"])}</a>.</p>
      </section>
      <section>
        <h2>{esc(ui["faq_title"])}</h2>
        <div class="card">
          {faq_html}
        </div>
      </section>
      <section>
        <h2>{esc(ui["other_title"])}</h2>
        <div class="related">
          {related_html}
        </div>
      </section>
    </main>
    <footer>
      <a href="../../">{esc(ui["back_home"])}</a>
      <a href="../../terms.html">Terms</a>
      <a href="../../privacy.html">Privacy</a>
      <a href="../../dmca.html">DMCA</a>
      <a href="../../donations.html">Donations</a>
    </footer>
  </div>
</body>
</html>
"""


def build_sitemap(today: str) -> str:
    urls: list[str] = []

    home_alts = [f'    <xhtml:link rel="alternate" hreflang="x-default" href="{BASE_URL}/"/>']
    for lang in HOMEPAGE_HREFLANGS:
        home_alts.append(
            f'    <xhtml:link rel="alternate" hreflang="{lang}" href="{BASE_URL}/?lang={lang}"/>'
        )
    urls.append(
        "  <url>\n"
        f"    <loc>{BASE_URL}/</loc>\n"
        f"    <lastmod>{today}</lastmod>\n"
        "    <changefreq>weekly</changefreq>\n"
        "    <priority>1.0</priority>\n"
        + "\n".join(home_alts)
        + "\n  </url>"
    )

    for slug, _code in SLUGS:
        for lang in LANGS:
            loc = f"{BASE_URL}/{lang}/{slug}/"
            alts = [
                f'    <xhtml:link rel="alternate" hreflang="x-default" href="{BASE_URL}/en/{slug}/"/>'
            ]
            for alt in LANGS:
                alts.append(
                    f'    <xhtml:link rel="alternate" hreflang="{alt}" href="{BASE_URL}/{alt}/{slug}/"/>'
                )
            urls.append(
                "  <url>\n"
                f"    <loc>{loc}</loc>\n"
                f"    <lastmod>{today}</lastmod>\n"
                "    <changefreq>monthly</changefreq>\n"
                "    <priority>0.8</priority>\n"
                + "\n".join(alts)
                + "\n  </url>"
            )

    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n'
        '        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + "\n".join(urls)
        + "\n</urlset>\n"
    )


def main() -> None:
    count = 0
    for slug, code in SLUGS:
        for lang in LANGS:
            out_dir = WEB_ROOT / lang / slug
            out_dir.mkdir(parents=True, exist_ok=True)
            out_file = out_dir / "index.html"
            out_file.write_text(render_page(lang, slug, code), encoding="utf-8")
            count += 1
    today = date.today().isoformat()
    (WEB_ROOT / "sitemap.xml").write_text(build_sitemap(today), encoding="utf-8")
    print(f"Generated {count} SEO pages and updated sitemap.xml ({today})")


if __name__ == "__main__":
    main()
