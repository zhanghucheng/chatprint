#!/usr/bin/env python3
"""
Builds ChatPrint (chatprint.meloza.app) static site + standalone offline Pro ZIP deliverable
(including a Chrome/Edge MV3 companion extension to capture active ChatGPT/Claude/Gemini threads).
"""
import json
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DOCS = ROOT / "docs"
ASSETS = ROOT / "assets"
DELIV_DIR = Path("/Users/zhanghucheng/Documents/盈利/deliverables/dist-first")
CONFIG_PATH = ROOT / "config.json"

DEFAULT_CFG = {
    "domain": "chatprint.meloza.app",
    "creem_url": "https://www.creem.io/product/REPLACE_ME",
    "price_usd": 19,
    "has_demo_video": False,
}


def load_config():
    if CONFIG_PATH.exists():
        cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
        return {**DEFAULT_CFG, **cfg}
    CONFIG_PATH.write_text(json.dumps(DEFAULT_CFG, indent=2), encoding="utf-8")
    return DEFAULT_CFG


def header_html(is_offline=False):
    nav = (
        '<span class="brand-tag">OFFLINE PRO EDITION · UNLOCKED</span>'
        if is_offline
        else '<nav class="nav-links">'
        '<a href="#tool">Live Formatter</a>'
        '<a href="#why">Why Local?</a>'
        '<a href="#pricing" class="cta-sm">Get Lifetime Pro ($19)</a>'
        "</nav>"
    )
    return f"""
    <header class="site-hdr">
      <a class="brand" href="./index.html">Chat<span>Print</span> <span class="brand-tag">LaTeX · Code · Tables</span></a>
      {nav}
    </header>"""


def footer_html(is_offline=False):
    if is_offline:
        return """
        <footer class="site-ftr">
          <div>ChatPrint Pro Offline Edition · 100% browser-local with zero uploads.</div>
          <div>Support: support@meloza.app</div>
        </footer>"""
    return """
    <footer class="site-ftr">
      <div>© 2026 ChatPrint by Meloza · Built for ChatGPT, Claude &amp; DeepSeek power users tired of broken copy-paste &amp; $12/mo exporter subscriptions.</div>
      <div style="display:flex;gap:16px;flex-wrap:wrap;">
        <a href="./terms.html">Terms</a>
        <a href="./privacy.html">Privacy</a>
        <a href="./refund.html">Refunds</a>
        <a href="mailto:support@meloza.app">support@meloza.app</a>
      </div>
    </footer>"""


def build_index_html(cfg, is_offline=False):
    creem_url = cfg["creem_url"]
    price = cfg["price_usd"]
    video_block = ""
    if not is_offline and cfg.get("has_demo_video"):
        video_block = """
        <div class="video-showcase">
          <video autoplay muted loop playsinline controls poster="./assets/demo-poster.jpg">
            <source src="./assets/chatprint-demo-16x9.mp4" type="video/mp4" />
          </video>
        </div>"""

    hero_html = (
        """
        <section class="hero" style="padding:24px 0 16px;">
          <div class="eyebrow">✓ Lifetime Offline Pro Edition Activated · 0 KB Uploaded</div>
          <h1 style="font-size:2rem;">AI Chat → Publication-Grade PDF, Word (.doc) &amp; Obsidian</h1>
        </section>"""
        if is_offline
        else f"""
        <section class="hero">
          <div class="eyebrow">Built from r/ChatGPT &amp; r/ClaudeAI export complaints · Zero monthly subscription</div>
          <h1>Export ChatGPT &amp; Claude Chats to Clean PDF &amp; Word — Without Broken LaTeX, Black Code Boxes, or $12/mo Extensions.</h1>
          <p class="lead">
            Direct copy-paste from ChatGPT or Claude ruins math formulas, collapses tables, and turns code blocks into dark ink blobs.
            <strong>ChatPrint</strong> formats your AI conversations into board-ready <strong>PDF, Word (.doc), and Obsidian Markdown</strong>
            <strong>100% locally in your browser</strong> — zero uploads, zero broken DOM scrapers.
          </p>
          <div class="trust-strip">
            <span>✓ Offline LaTeX math fractions &amp; Greek symbols</span>
            <span>✓ Print-safe syntax-highlighted code blocks</span>
            <span>✓ Imports Markdown OR ChatGPT conversations.json</span>
            <span>✓ ${price} once — includes Chrome MV3 Companion Extension</span>
          </div>
          {video_block}
        </section>"""
    )

    marketing_sections = (
        ""
        if is_offline
        else f"""
        <section class="section" id="why">
          <h2>Why ChatGPT &amp; Claude Power Users Ditch Broken Exporter Extensions</h2>
          <p class="sub">Every time OpenAI or Anthropic tweaks a CSS class, brittle browser extensions break — or demand a $12/mo subscription just to export clean Word &amp; PDF reports.</p>
          <div class="compare-grid">
            <div class="card">
              <h3>😫 Native Copy-Paste / Cmd+P</h3>
              <ul>
                <li>Raw <code>$$\\frac&#123;a&#125;&#123;b&#125;$$</code> gibberish instead of clean equations</li>
                <li>Tables lose borders and wrap into unreadable columns</li>
                <li>Dark-mode code blocks waste printer ink and clip long lines</li>
              </ul>
            </div>
            <div class="card">
              <h3>💸 Cloud Converters &amp; SaaS Extensions ($9–$15/mo)</h3>
              <ul>
                <li>Forces you to send confidential company/client AI chats to external servers</li>
                <li>Recurring monthly charges just to format text you already wrote</li>
                <li>Locks Word (.doc) and executive themes behind ongoing paywalls</li>
              </ul>
            </div>
            <div class="card" style="border-color:#1d4ed8;background:#f8fbff;">
              <h3>✨ ChatPrint Local Studio (${price} Once)</h3>
              <ul>
                <li><strong>100% offline browser engine</strong> — 0 KB uploaded, safe for client &amp; legal work</li>
                <li><strong>4 Editorial Print Themes</strong>: Academic Paper, Executive Brief, Technical Spec, Obsidian</li>
                <li><strong>1-Click Word (.doc), Vector PDF, Obsidian YAML (.md)</strong> + ChatGPT JSON import</li>
                <li><strong>Bonus Chrome/Edge MV3 Extension</strong> included inside your offline Pro ZIP</li>
              </ul>
            </div>
          </div>
        </section>

        <section class="section" id="pricing">
          <div class="pricing-box">
            <div class="pricing-top">
              <div>
                <div style="color:#60a5fa;font-weight:800;font-size:0.82rem;text-transform:uppercase;letter-spacing:0.06em;">Founding Member Lifetime Pass</div>
                <h2 style="text-align:left;margin:4px 0 0;color:#fff;">ChatPrint Pro + Offline App + Chrome Extension</h2>
              </div>
              <div class="price-tag">${price} <small>USD once · no subscription</small></div>
            </div>
            <ul>
              <li>✓ 1-Click Microsoft Word (.doc) with clean math &amp; tables</li>
              <li>✓ 1-Click Obsidian Markdown (.md) with YAML frontmatter</li>
              <li>✓ All 4 Editorial Themes + zero footer watermark</li>
              <li>✓ Import raw Markdown or full ChatGPT conversations.json</li>
              <li>✓ Standalone Offline HTML5 Studio (works with Wi-Fi off)</li>
              <li>✓ Bonus: Chrome / Edge MV3 1-Click Chat Capture Extension</li>
            </ul>
            <a class="btn btn-primary" href="{creem_url}" target="_blank" rel="noopener">
              Get ChatPrint Pro Lifetime (${price} One-Time) →
            </a>
            <div class="guarantee">Instant automated download after Creem checkout · 14-day no-questions-asked refund guarantee · support@meloza.app</div>
          </div>
        </section>"""
    )

    css_tag = (
        f"<style>{(ASSETS / 'style.css').read_text(encoding='utf-8')}</style>"
        if is_offline
        else '<link rel="stylesheet" href="./assets/style.css" />'
    )
    js_tag = (
        f"<script>window.__CHATPRINT_PRO_OFFLINE__ = true;</script>\n<script>{(ASSETS / 'chatprint.js').read_text(encoding='utf-8')}</script>"
        if is_offline
        else '<script src="./assets/chatprint.js"></script>'
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ChatPrint — Export ChatGPT &amp; Claude to Clean PDF, Word &amp; Obsidian ($19 Once)</title>
  <meta name="description" content="Turn ChatGPT, Claude, and DeepSeek conversations into clean print-grade PDF, Microsoft Word (.doc), and Obsidian Markdown with rendered LaTeX math, syntax-highlighted code, and crisp tables. 100% browser-local." />
  <link rel="canonical" href="https://{cfg['domain']}/" />
  <meta property="og:title" content="ChatPrint — ChatGPT &amp; Claude to Clean PDF, Word &amp; Obsidian ($19 Once)" />
  <meta property="og:description" content="Fix broken LaTeX equations, ugly code blocks, and mangled tables when exporting AI chats. 100% offline in browser." />
  <meta property="og:type" content="website" />
  {css_tag}
</head>
<body>
  <div class="wrap">
    {header_html(is_offline)}
    {hero_html}

    <section class="tool-shell" id="tool">
      <div class="tool-topbar">
        <span class="pro-badge" id="cp-pro-badge">Loading...</span>
        <span class="privacy-pill">🔒 0 KB Uploaded · 100% Offline Engine</span>
      </div>

      <div class="controls-bar">
        <div class="ctrl">
          <label for="cp-doc-title">Document Title</label>
          <input id="cp-doc-title" type="text" value="SaaS Unit Economics: NDR &amp; LTV:CAC Board Brief" />
        </div>
        <div class="ctrl">
          <label for="cp-doc-author">Header / Author / Client Label</label>
          <input id="cp-doc-author" type="text" value="Prepared locally · Internal Strategy Memo" />
        </div>
        <div class="ctrl">
          <label for="cp-theme">Editorial Print Theme</label>
          <select id="cp-theme">
            <option value="academic">Academic Paper (Serif · Free)</option>
            <option value="executive">Executive Consulting Brief (Pro)</option>
            <option value="tech">Technical RFC Spec (Pro)</option>
          </select>
        </div>
      </div>

      <div class="cp-status" id="cp-status">Live preview active — paste any ChatGPT / Claude response or upload ChatGPT conversations.json locally.</div>

      <div class="split-workbench">
        <div>
          <div class="pane-hdr">
            <span>RAW AI MARKDOWN / CHAT TRANSCRIPT</span>
            <div style="display:flex;gap:6px;">
              <input type="file" id="cp-file-input" accept=".md,.txt,.json" hidden />
              <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('cp-file-input').click();">📂 Load .md / .json</button>
              <button type="button" class="btn btn-ghost btn-sm" id="cp-btn-sample">✨ Sample AI Chat</button>
            </div>
          </div>
          <textarea id="cp-input" class="editor-area" spellcheck="false" placeholder="Paste ChatGPT / Claude / DeepSeek Markdown here..."></textarea>
        </div>
        <div>
          <div class="pane-hdr">
            <span>PRINT-GRADE LIVE DOCUMENT PREVIEW</span>
            <span>LaTeX ✓ · Code ✓ · Tables ✓</span>
          </div>
          <div id="cp-preview" class="cp-paper theme-academic"></div>
        </div>
      </div>

      <div class="export-bar">
        <button type="button" class="btn btn-dark" id="cp-btn-pdf">🖨 Print / Save Vector PDF (Free)</button>
        <button type="button" class="btn btn-primary" id="cp-btn-word">📘 Export Word (.doc) · Pro</button>
        <button type="button" class="btn btn-ghost" id="cp-btn-obsidian">💎 Export Obsidian (.md + YAML) · Pro</button>
        <button type="button" class="btn btn-ghost" id="cp-btn-html">📄 Export Standalone HTML</button>
      </div>
    </section>

    {marketing_sections}
    {footer_html(is_offline)}
  </div>
  {js_tag}
</body>
</html>"""


def build_claim_html(cfg):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Download ChatPrint Pro — Instant Access</title>
  <meta name="robots" content="noindex, nofollow" />
  <link rel="stylesheet" href="./assets/style.css" />
</head>
<body>
  <div class="wrap">
    {header_html(False)}
    <div class="prose">
      <h1>Your ChatPrint Pro License, Offline Studio &amp; Chrome Extension Are Ready!</h1>
      <p>Thank you! Pro mode is now unlocked in this browser AND your offline ZIP package (containing both the standalone Offline Studio and the Chrome/Edge MV3 Companion Extension) is decrypting locally right now.</p>
      <div id="claim-status" class="cp-status ok">Decrypting your offline Pro package...</div>
      <div id="claim-actions" style="display:none;margin-top:16px;gap:10px;flex-wrap:wrap;">
        <button id="btn-redownload" class="btn btn-primary">Download ChatPrint Pro ZIP Again</button>
        <a class="btn btn-dark" href="./index.html">Open Unlocked Web Studio →</a>
      </div>
      <p style="margin-top:20px;font-size:0.88rem;color:#4b5563;">Need help? Email <a href="mailto:support@meloza.app">support@meloza.app</a> with your Creem order ID.</p>
    </div>
    {footer_html(False)}
  </div>
  <script>
  (async () => {{
    const statusEl = document.getElementById("claim-status");
    const actionsEl = document.getElementById("claim-actions");
    const btnEl = document.getElementById("btn-redownload");
    try {{
      const params = new URLSearchParams(window.location.search);
      const f = params.get("f");
      const k = params.get("k");
      const outName = params.get("n") || "ChatPrint-Pro-Offline-v1.0.zip";
      if (!f || !k) {{
        statusEl.className = "cp-status warn";
        statusEl.textContent = "Missing download token. Please open the redirect URL from your completed Creem checkout.";
        return;
      }}
      window.history.replaceState(null, "", window.location.pathname);
      try {{ localStorage.setItem("chatprint_pro_unlocked", "pro"); }} catch (_) {{}}

      const pad = "=".repeat((4 - (k.length % 4)) % 4);
      const b64 = (k + pad).replace(/-/g, "+").replace(/_/g, "/");
      const rawKey = Uint8Array.from(atob(b64), c => c.charCodeAt(0));

      const resp = await fetch("./downloads/" + encodeURIComponent(f));
      if (!resp.ok) throw new Error("Encrypted package fetch failed (" + resp.status + ")");
      const buf = new Uint8Array(await resp.arrayBuffer());
      const iv = buf.slice(0, 12);
      const data = buf.slice(12);
      const cryptoKey = await crypto.subtle.importKey("raw", rawKey, {{ name: "AES-GCM" }}, false, ["decrypt"]);
      const decrypted = await crypto.subtle.decrypt({{ name: "AES-GCM", iv }}, cryptoKey, data);
      const blobUrl = URL.createObjectURL(new Blob([decrypted], {{ type: "application/zip" }}));

      const trigger = () => {{
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = outName;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }};
      trigger();
      statusEl.textContent = "✓ Pro unlocked & download started: " + outName;
      actionsEl.style.display = "flex";
      btnEl.onclick = trigger;
    }} catch (err) {{
      statusEl.className = "cp-status warn";
      statusEl.textContent = "Decryption error: " + (err && err.message ? err.message : String(err));
    }}
  }})();
  </script>
</body>
</html>"""


def build_legal_page(cfg, title, body_html):
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>{title} — ChatPrint</title><link rel="stylesheet" href="./assets/style.css" /></head>
<body><div class="wrap">{header_html(False)}<div class="prose"><h1>{title}</h1>{body_html}</div>{footer_html(False)}</div></body></html>"""


# Companion Chrome/Edge MV3 Extension bundled inside the Pro ZIP
EXT_MANIFEST = json.dumps(
    {
        "manifest_version": 3,
        "name": "ChatPrint Companion — Local AI Chat Capture",
        "version": "1.0.0",
        "description": "Copies the active ChatGPT, Claude, DeepSeek, or Gemini thread cleanly into Markdown for ChatPrint.",
        "permissions": ["activeTab", "scripting", "clipboardWrite"],
        "action": {"default_popup": "popup.html", "default_title": "Capture AI Chat"},
    },
    indent=2,
)

EXT_POPUP_HTML = """<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
body{font-family:system-ui,sans-serif;width:270px;margin:0;padding:14px;background:#f8f9fb;color:#111827;}
h3{margin:0 0 6px;font-size:15px;} p{margin:0 0 12px;font-size:12px;color:#4b5563;}
button{width:100%;padding:10px;border:0;border-radius:8px;background:#1d4ed8;color:#fff;font-weight:700;cursor:pointer;}
#st{margin-top:10px;font-size:12px;font-weight:600;color:#047857;}
</style></head><body>
<h3>ChatPrint Companion</h3>
<p>Extract current ChatGPT / Claude / Gemini thread cleanly to clipboard for ChatPrint Studio.</p>
<button id="go">Copy Thread as Clean Markdown</button>
<div id="st"></div>
<script src="popup.js"></script>
</body></html>"""

EXT_POPUP_JS = """document.getElementById("go").addEventListener("click", async () => {
  const st = document.getElementById("st");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const nodes = document.querySelectorAll("[data-message-author-role], .font-claude-message, article");
      if (!nodes.length) return document.body.innerText;
      return [...nodes].map((el) => {
        const role = el.getAttribute("data-message-author-role") || (el.className.includes("claude") ? "Claude" : "Message");
        return role.toUpperCase() + ": " + el.innerText.trim();
      }).join("\\n\\n---\\n\\n");
    }
  });
  await navigator.clipboard.writeText(result || "");
  st.textContent = "✓ Copied " + (result || "").length + " chars! Paste directly into ChatPrint Studio.";
});"""


def main():
    cfg = load_config()
    DOCS.mkdir(parents=True, exist_ok=True)
    (DOCS / "assets").mkdir(parents=True, exist_ok=True)
    (DOCS / "downloads").mkdir(parents=True, exist_ok=True)
    DELIV_DIR.mkdir(parents=True, exist_ok=True)

    shutil.copy2(ASSETS / "style.css", DOCS / "assets" / "style.css")
    shutil.copy2(ASSETS / "chatprint.js", DOCS / "assets" / "chatprint.js")

    (DOCS / "index.html").write_text(build_index_html(cfg, is_offline=False), encoding="utf-8")
    (DOCS / "claim.html").write_text(build_claim_html(cfg), encoding="utf-8")
    (DOCS / "terms.html").write_text(
        build_legal_page(cfg, "Terms of Service", "<p>ChatPrint Pro is sold as a one-time lifetime digital license for personal and commercial use. No subscriptions or recurring charges.</p>"),
        encoding="utf-8",
    )
    (DOCS / "privacy.html").write_text(
        build_legal_page(cfg, "Privacy Policy", "<p>ChatPrint formats all AI transcripts 100% locally inside your web browser. Zero prompts, chats, or exported documents are ever transmitted to any server. Checkout is handled securely by Creem.io.</p>"),
        encoding="utf-8",
    )
    (DOCS / "refund.html").write_text(
        build_legal_page(cfg, "14-Day Refund Policy", "<p>If ChatPrint does not cleanly format your ChatGPT/Claude exports, email <a href='mailto:support@meloza.app'>support@meloza.app</a> within 14 days for a full 100% refund.</p>"),
        encoding="utf-8",
    )
    (DOCS / "CNAME").write_text(cfg["domain"] + "\n", encoding="utf-8")
    (DOCS / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: https://{cfg['domain']}/sitemap.xml\n", encoding="utf-8")
    (DOCS / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"  <url><loc>https://{cfg['domain']}/</loc></url>\n</urlset>\n",
        encoding="utf-8",
    )

    offline_html = build_index_html(cfg, is_offline=True)
    readme = (
        "ChatPrint Pro — Offline Studio + Chrome/Edge MV3 Companion (v1.0)\n"
        "=================================================================\n\n"
        "1. Double-click `ChatPrint-Pro-Offline.html` to open in any browser (works 100% offline forever).\n"
        "2. Optional Chrome/Edge 1-Click Capture Extension:\n"
        "   - Open chrome://extensions (or edge://extensions)\n"
        "   - Enable 'Developer mode' -> click 'Load unpacked' -> select the `chrome-extension` folder.\n"
        "3. Export clean Vector PDFs, Microsoft Word (.doc), and Obsidian YAML Markdown (.md) with rendered LaTeX & syntax highlighting.\n\n"
        "Support: support@meloza.app\n"
    )
    zip_path = DELIV_DIR / "ChatPrint-Pro-Offline-v1.0.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("ChatPrint-Pro-Offline.html", offline_html)
        zf.writestr("README-START-HERE.txt", readme)
        zf.writestr("chrome-extension/manifest.json", EXT_MANIFEST)
        zf.writestr("chrome-extension/popup.html", EXT_POPUP_HTML)
        zf.writestr("chrome-extension/popup.js", EXT_POPUP_JS)

    print(f"Built ChatPrint site at {DOCS} and offline deliverable at {zip_path} ({zip_path.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
