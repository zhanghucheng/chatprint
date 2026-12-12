/* ChatPrint Core Engine — 100% Browser-Local AI Chat (ChatGPT / Claude / DeepSeek / Gemini)
 * to Print-Grade PDF, Microsoft Word (.doc), & Obsidian Markdown Converter.
 * Zero uploads, zero external dependencies, offline LaTeX math & syntax highlighter.
 */
(function (global) {
  "use strict";

  const PRO_PREUNLOCKED = Boolean(global.__CHATPRINT_PRO_OFFLINE__);

  function isProUnlocked() {
    if (PRO_PREUNLOCKED) return true;
    try {
      return localStorage.getItem("chatprint_pro_unlocked") === "pro";
    } catch (_) {
      return false;
    }
  }

  function escHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // --- Offline LaTeX Math Typography Renderer (Zero CDN Required) ---
  const GREEK_MAP = {
    "\\alpha": "α", "\\beta": "β", "\\gamma": "γ", "\\delta": "δ", "\\epsilon": "ε",
    "\\theta": "θ", "\\lambda": "λ", "\\mu": "μ", "\\pi": "π", "\\rho": "ρ",
    "\\sigma": "σ", "\\tau": "τ", "\\phi": "φ", "\\omega": "ω",
    "\\Gamma": "Γ", "\\Delta": "Δ", "\\Theta": "Θ", "\\Lambda": "Λ",
    "\\Pi": "Π", "\\Sigma": "Σ", "\\Phi": "Φ", "\\Omega": "Ω",
    "\\infty": "∞", "\\partial": "∂", "\\nabla": "∇", "\\sum": "∑", "\\prod": "∏",
    "\\int": "∫", "\\pm": "±", "\\times": "×", "\\cdot": "·", "\\div": "÷",
    "\\leq": "≤", "\\le": "≤", "\\geq": "≥", "\\ge": "≥", "\\neq": "≠",
    "\\approx": "≈", "\\equiv": "≡", "\\rightarrow": "→", "\\to": "→",
    "\\leftarrow": "←", "\\Rightarrow": "⇒", "\\Leftrightarrow": "⇔",
    "\\in": "∈", "\\notin": "∉", "\\subset": "⊂", "\\forall": "∀", "\\exists": "∃",
    "\\mathbb{R}": "ℝ", "\\mathbb{E}": "𝔼", "\\mathbb{N}": "ℕ", "\\mathbb{Z}": "ℤ",
  };

  function renderMathExpr(expr) {
    let s = escHtml(expr.trim());
    // 1. Replace \text{...} / \mathrm{...} / \mathbf{...} FIRST so nested braces inside \frac{}{} are cleared
    for (let pass = 0; pass < 4; pass++) {
      s = s.replace(/\\(?:text|mathrm|mathbf)\{([^{}]+)\}/g, '<span class="cp-mtext">$1</span>');
      s = s.replace(/\^\{([^{}]+)\}/g, "<sup>$1</sup>");
      s = s.replace(/_\{([^{}]+)\}/g, "<sub>$1</sub>");
    }
    // 2. Replace \frac{a}{b} with clean stacked CSS fraction
    for (let pass = 0; pass < 4; pass++) {
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="cp-frac"><span class="cp-num">$1</span><span class="cp-den">$2</span></span>');
    }
    // 3. Replace \sqrt{x}
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, '<span class="cp-sqrt">√<span class="cp-rad">$1</span></span>');
    // 4. Replace Greek & math symbols
    for (const [cmd, sym] of Object.entries(GREEK_MAP)) {
      s = s.split(cmd).join(sym);
    }
    // 5. Single-char superscripts & subscripts
    s = s.replace(/\^([A-Za-z0-9\-+])/g, "<sup>$1</sup>");
    s = s.replace(/_([A-Za-z0-9])/g, "<sub>$1</sub>");
    // 6. Clean remaining formatting hints
    s = s.replace(/\\%/g, "%").replace(/\\left|\\right|\\quad|\\,|\\;|\\!/g, " ");
    return s;
  }

  // --- Offline Syntax Highlighter ---
  function highlightCode(raw, lang) {
    let code = escHtml(raw);
    const l = (lang || "").toLowerCase();
    // Comments
    code = code.replace(/(^|\s)(\/\/[^\n]*|#[^\n]*)/g, '$1<span class="tok-cmt">$2</span>');
    // Strings
    code = code.replace(/(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;|'[^'\n]*')/g, '<span class="tok-str">$1</span>');
    // Keywords
    const kw =
      l === "python" || l === "py"
        ? /\b(def|class|return|import|from|as|if|elif|else|for|while|in|try|except|with|async|await|None|True|False|lambda|yield)\b/g
        : /\b(function|const|let|var|return|import|export|from|if|else|for|while|async|await|try|catch|class|new|true|false|null|SELECT|FROM|WHERE|GROUP BY|ORDER BY|JOIN)\b/g;
    code = code.replace(kw, '<span class="tok-kw">$1</span>');
    // Numbers
    code = code.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tok-num">$1</span>');
    return code;
  }

  // --- Full Markdown + LaTeX + Table + Turn Parser ---
  function renderInline(text) {
    const mathTokens = [];
    let s = text.replace(/\$([^$\n]+?)\$/g, (_, expr) => {
      const id = mathTokens.length;
      mathTokens.push(`<span class="cp-math-inline">${renderMathExpr(expr)}</span>`);
      return `@@MATH${id}@@`;
    });

    const codeTokens = [];
    s = s.replace(/`([^`\n]+)`/g, (_, code) => {
      const id = codeTokens.length;
      codeTokens.push(`<code class="cp-inline-code">${escHtml(code)}</code>`);
      return `@@CODE${id}@@`;
    });

    s = escHtml(s);
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

    s = s.replace(/@@CODE(\d+)@@/g, (_, idx) => codeTokens[Number(idx)]);
    s = s.replace(/@@MATH(\d+)@@/g, (_, idx) => mathTokens[Number(idx)]);
    return s;
  }

  function parseMarkdownToHtml(rawInput) {
    const lines = String(rawInput || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Speaker Turn Markers (User: / Assistant: / You: / Claude: / ChatGPT:)
      const turnMatch = /^(?:###?\s*)?(User|You|Prompt|Human|Assistant|ChatGPT|Claude|DeepSeek|Gemini)\s*:\s*(.*)$/i.exec(line.trim());
      if (turnMatch) {
        const speaker = turnMatch[1];
        const isUser = /user|you|prompt|human/i.test(speaker);
        const rest = turnMatch[2].trim();
        out.push(
          `<div class="cp-turn ${isUser ? "cp-turn-user" : "cp-turn-ai"}"><span class="cp-turn-badge">${escHtml(speaker.toUpperCase())}</span>${
            rest ? `<span class="cp-turn-inline">${renderInline(rest)}</span>` : ""
          }</div>`
        );
        i++;
        continue;
      }

      // Fenced Code Block
      const fence = /^```([A-Za-z0-9_+-]*)\s*$/.exec(line.trim());
      if (fence) {
        const lang = fence[1] || "code";
        const buf = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i].trim())) {
          buf.push(lines[i]);
          i++;
        }
        i++;
        out.push(
          `<div class="cp-code-wrap"><div class="cp-code-hdr">${escHtml(lang)}</div><pre class="cp-pre"><code>${highlightCode(
            buf.join("\n"),
            lang
          )}</code></pre></div>`
        );
        continue;
      }

      // Block Math $$ ... $$
      if (line.trim().startsWith("$$")) {
        const single = /^\$\$(.+?)\$\$\s*$/.exec(line.trim());
        if (single) {
          out.push(`<div class="cp-math-block">${renderMathExpr(single[1])}</div>`);
          i++;
          continue;
        }
        const buf = [line.trim().slice(2)];
        i++;
        while (i < lines.length && !lines[i].trim().endsWith("$$")) {
          buf.push(lines[i]);
          i++;
        }
        if (i < lines.length) {
          buf.push(lines[i].trim().slice(0, -2));
          i++;
        }
        out.push(`<div class="cp-math-block">${renderMathExpr(buf.join(" "))}</div>`);
        continue;
      }

      // Markdown Table
      if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        const splitRow = (r) =>
          r
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => c.trim());
        const headers = splitRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
          rows.push(splitRow(lines[i]));
          i++;
        }
        const thead = "<tr>" + headers.map((h) => `<th>${renderInline(h)}</th>`).join("") + "</tr>";
        const tbody = rows
          .map((r) => "<tr>" + headers.map((_, idx) => `<td>${renderInline(r[idx] || "")}</td>`).join("") + "</tr>")
          .join("");
        out.push(`<div class="cp-table-wrap"><table class="cp-table"><thead>${thead}</thead><tbody>${tbody}</tbody></table></div>`);
        continue;
      }

      // Headings
      const hm = /^(#{1,4})\s+(.+)$/.exec(line.trim());
      if (hm) {
        const lvl = hm[1].length;
        out.push(`<h${lvl} class="cp-h${lvl}">${renderInline(hm[2])}</h${lvl}>`);
        i++;
        continue;
      }

      // Horizontal Rule
      if (/^([-*_])\1{2,}\s*$/.test(line.trim())) {
        out.push('<hr class="cp-hr" />');
        i++;
        continue;
      }

      // Blockquote
      if (line.trim().startsWith(">")) {
        const bq = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          bq.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        out.push(`<blockquote class="cp-quote">${bq.map(renderInline).join("<br/>")}</blockquote>`);
        continue;
      }

      // Unordered List
      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
          i++;
        }
        out.push('<ul class="cp-list">' + items.map((it) => `<li>${renderInline(it)}</li>`).join("") + "</ul>");
        continue;
      }

      // Ordered List
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
          i++;
        }
        out.push('<ol class="cp-list">' + items.map((it) => `<li>${renderInline(it)}</li>`).join("") + "</ol>");
        continue;
      }

      // Blank line
      if (!line.trim()) {
        i++;
        continue;
      }

      // Paragraph
      const para = [line.trim()];
      i++;
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !/^(#{1,4}\s|```|\$\$|>|\s*[-*+]\s|\s*\d+\.\s|[-*_]{3,})/.test(lines[i].trim()) &&
        !/^(?:###?\s*)?(User|You|Prompt|Human|Assistant|ChatGPT|Claude|DeepSeek|Gemini)\s*:/i.test(lines[i].trim())
      ) {
        para.push(lines[i].trim());
        i++;
      }
      out.push(`<p class="cp-p">${renderInline(para.join(" "))}</p>`);
    }

    return out.join("\n");
  }

  // --- Sample Multi-Turn ChatGPT/Claude Technical & Math Conversation ---
  const SAMPLE_CHAT = `User: Compare SaaS Net Dollar Retention (NDR) vs LTV:CAC math, include the exact LaTeX formulas, a benchmark table, and a clean Python audit function I can hand to our board.

Claude: Here is a board-ready breakdown of **Net Dollar Retention (NDR)** and **LTV:CAC** with clean formulas, benchmarks, and a zero-dependency Python verification script.

## 1. Core Financial Formulas

Net Dollar Retention measures organic revenue expansion from existing cohorts without new logo acquisition:

$$\\text{NDR} = \\frac{\\text{ARR}_{\\text{start}} + \\text{Expansion} - \\text{Contraction} - \\text{Churn}}{\\text{ARR}_{\\text{start}}} \\times 100\\%$$

For unit economics, Gross-Margin-Adjusted Lifetime Value incorporates monthly logo churn $\\lambda$ and gross margin $\\mu$:

$$\\text{LTV} = \\frac{\\text{ARPU} \\times \\mu}{\\lambda}, \\quad \\text{Payback Months} = \\frac{\\text{CAC}}{\\text{ARPU} \\times \\mu}$$

> **Board Rule of Thumb:** Any SaaS company with $\\text{NDR} \\ge 115\\%$ and $\\text{LTV}:\\text{CAC} \\ge 3.5\\times$ compounds organically even during flat acquisition quarters.

## 2. SaaS Tier Benchmarks (2026)

| Metric | Early-Stage Median | Top Quartile (Series A+) | Red Flag Zone |
| :--- | :---: | :---: | :---: |
| Net Dollar Retention (NDR) | 104% | **122%+** | < 92% |
| Gross Margin ($\\mu$) | 74% | **84%+** | < 65% |
| CAC Payback Period | 14 months | **< 9 months** | > 20 months |
| LTV : CAC Ratio | 3.1x | **5.2x+** | < 2.0x |

## 3. Automated Python Cohort Auditor

\`\`\`python
def audit_saas_cohort(arr_start: float, expansion: float, churn: float, cac: float, arpu: float, margin: float = 0.82):
    # Compute NDR and unit payback in pure Python
    ndr = (arr_start + expansion - churn) / arr_start
    monthly_churn = max(churn / (arr_start * 12.0), 0.005)
    ltv = (arpu * margin) / monthly_churn
    payback_months = cac / (arpu * margin)
    return {
        "ndr_pct": round(ndr * 100, 2),
        "ltv_usd": round(ltv, 2),
        "ltv_cac": round(ltv / cac, 2),
        "payback_mo": round(payback_months, 1),
    }
\`\`\`

### Key Takeaways for Your Board Deck
- **Never copy-paste raw AI tables into Word:** broken borders and raw \`$$\` strings kill credibility in investor updates.
- **Standardize exports:** keep equations rendered cleanly and code blocks legible on white paper without dark ink blobs.`;

  function triggerDownload(content, mime, filename) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function buildStandaloneDocumentHtml(title, author, theme, bodyHtml, includeWatermark) {
    const watermarkHtml = includeWatermark
      ? '<div class="cp-doc-foot">Formatted locally with ChatPrint (chatprint.meloza.app) · Unlock Pro ($19 once) to remove footer</div>'
      : `<div class="cp-doc-foot">${escHtml(author || "Confidential Document")} · Prepared ${new Date().toISOString().slice(0, 10)}</div>`;

    const themeCss =
      theme === "executive"
        ? "body{font-family:'Segoe UI',Inter,Arial,sans-serif;color:#111827;} .cp-doc-hdr{border-bottom:3px solid #1d4ed8;padding-bottom:14px;margin-bottom:20px;} h1,h2{color:#0f172a;}"
        : theme === "tech"
        ? "body{font-family:'SF Pro Text',Inter,sans-serif;color:#18181b;} .cp-doc-hdr{border-left:5px solid #0f766e;padding-left:14px;margin-bottom:20px;}"
        : "body{font-family:Georgia,'Times New Roman',serif;color:#1c1917;} .cp-doc-hdr{border-bottom:2px solid #1c1917;padding-bottom:12px;margin-bottom:20px;}";

    return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="en">
<head><meta charset="UTF-8"><title>${escHtml(title)}</title>
<style>
  @page { margin: 20mm; }
  body { max-width: 780px; margin: 24px auto; padding: 0 20px; line-height: 1.65; font-size: 14px; }
  ${themeCss}
  .cp-doc-title { font-size: 24px; font-weight: 800; margin: 0 0 6px; }
  .cp-doc-meta { font-size: 12px; color: #57534e; font-family: system-ui, sans-serif; }
  .cp-turn { margin: 18px 0 8px; padding: 8px 12px; border-radius: 6px; font-family: system-ui, sans-serif; font-size: 13px; }
  .cp-turn-user { background: #f3f4f6; border-left: 4px solid #374151; }
  .cp-turn-ai { background: #eff6ff; border-left: 4px solid #1d4ed8; }
  .cp-turn-badge { font-weight: 800; font-size: 11px; letter-spacing: 0.05em; margin-right: 8px; }
  .cp-math-block { margin: 14px 0; padding: 12px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; text-align: center; font-family: Georgia, serif; font-size: 16px; }
  .cp-math-inline { font-family: Georgia, serif; font-style: italic; background: #f8fafc; padding: 1px 4px; border-radius: 3px; }
  .cp-frac { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; margin: 0 3px; font-size: 0.9em; }
  .cp-num { border-bottom: 1px solid #111; padding: 0 4px 1px; }
  .cp-den { padding: 1px 4px 0; }
  .cp-code-wrap { margin: 14px 0; border: 1px solid #d4d4d8; border-radius: 6px; overflow: hidden; }
  .cp-code-hdr { background: #f4f4f5; color: #3f3f46; font-family: ui-monospace, monospace; font-size: 11px; font-weight: 700; padding: 5px 10px; border-bottom: 1px solid #d4d4d8; text-transform: uppercase; }
  .cp-pre { margin: 0; padding: 12px; background: #fafafa; font-family: ui-monospace, Menlo, monospace; font-size: 12px; overflow-x: auto; line-height: 1.5; white-space: pre-wrap; }
  .tok-kw { color: #1d4ed8; font-weight: 700; } .tok-str { color: #047857; } .tok-cmt { color: #6b7280; font-style: italic; } .tok-num { color: #b45309; }
  .cp-inline-code { background: #f4f4f5; padding: 1px 5px; border-radius: 4px; font-family: ui-monospace, monospace; font-size: 0.9em; }
  .cp-table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 13px; }
  .cp-table th, .cp-table td { border: 1px solid #d4d4d8; padding: 8px 10px; text-align: left; }
  .cp-table th { background: #f4f4f5; font-weight: 700; }
  .cp-quote { margin: 12px 0; padding: 10px 14px; border-left: 4px solid #2563eb; background: #f8fafc; color: #334155; }
  .cp-doc-foot { margin-top: 28px; padding-top: 10px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #6b7280; font-family: system-ui, sans-serif; text-align: center; }
</style></head>
<body>
  <div class="cp-doc-hdr">
    <div class="cp-doc-title">${escHtml(title || "AI Research Brief")}</div>
    <div class="cp-doc-meta">${escHtml(author || "Exported Locally via ChatPrint")} · ${new Date().toISOString().slice(0, 10)}</div>
  </div>
  ${bodyHtml}
  ${watermarkHtml}
</body></html>`;
  }

  function initApp() {
    const inputEl = document.getElementById("cp-input");
    const previewEl = document.getElementById("cp-preview");
    const titleEl = document.getElementById("cp-doc-title");
    const authorEl = document.getElementById("cp-doc-author");
    const themeEl = document.getElementById("cp-theme");
    const statusEl = document.getElementById("cp-status");
    const proBadge = document.getElementById("cp-pro-badge");
    const btnSample = document.getElementById("cp-btn-sample");
    const btnPdf = document.getElementById("cp-btn-pdf");
    const btnWord = document.getElementById("cp-btn-word");
    const btnObsidian = document.getElementById("cp-btn-obsidian");
    const btnHtml = document.getElementById("cp-btn-html");
    const fileInput = document.getElementById("cp-file-input");

    if (!inputEl || !previewEl) return;

    function setStatus(msg, tone) {
      statusEl.textContent = msg;
      statusEl.className = "cp-status " + (tone || "info");
    }

    function syncProUi() {
      const unlocked = isProUnlocked();
      if (proBadge) {
        proBadge.textContent = unlocked
          ? "✓ Pro Unlocked · Word (.doc) + Obsidian + All 4 Themes + No Watermark"
          : "Free Preview (Clean PDF Print Free · Pro unlocks Word .doc, Obsidian & Themes)";
        proBadge.classList.toggle("is-pro", unlocked);
      }
    }

    function renderLive() {
      const raw = inputEl.value || "";
      const theme = themeEl.value || "academic";
      previewEl.className = "cp-paper theme-" + theme;
      const bodyHtml = parseMarkdownToHtml(raw);
      const docTitle = escHtml(titleEl.value || "AI Research Brief");
      const docAuthor = escHtml(authorEl.value || "Prepared locally · 0 KB uploaded");
      const unlocked = isProUnlocked();

      previewEl.innerHTML = `
        <div class="cp-doc-hdr">
          <div class="cp-doc-title">${docTitle}</div>
          <div class="cp-doc-meta">${docAuthor} · ${new Date().toISOString().slice(0, 10)}</div>
        </div>
        ${bodyHtml || '<p style="color:#71717a;text-align:center;padding:36px 0;">Paste any ChatGPT / Claude / DeepSeek Markdown on the left, or click "Load Sample AI Chat" above.</p>'}
        ${
          unlocked
            ? ""
            : '<div class="cp-doc-foot">Formatted locally with ChatPrint (chatprint.meloza.app)</div>'
        }
      `;
    }

    function promptPro(featureName) {
      const p = document.getElementById("pricing");
      if (p) p.scrollIntoView({ behavior: "smooth" });
      setStatus(`${featureName} is included in ChatPrint Pro ($19 one-time — includes Word .doc, Obsidian YAML, 4 themes, Offline Studio + Chrome Companion Extension).`, "info");
    }

    inputEl.addEventListener("input", renderLive);
    titleEl.addEventListener("input", renderLive);
    authorEl.addEventListener("input", renderLive);
    themeEl.addEventListener("change", () => {
      if (!isProUnlocked() && themeEl.value !== "academic") {
        setStatus(`Previewing "${themeEl.options[themeEl.selectedIndex].text}" — unlock Pro ($19 once) to export with all 4 themes & zero footer.`, "info");
      }
      renderLive();
    });

    btnSample.addEventListener("click", () => {
      inputEl.value = SAMPLE_CHAT;
      titleEl.value = "SaaS Unit Economics: NDR & LTV:CAC Board Brief";
      renderLive();
      setStatus("✓ Loaded sample ChatGPT/Claude thread — LaTeX equations, Python syntax highlighting & Markdown table rendered 100% locally (0 KB uploaded).", "ok");
    });

    if (fileInput) {
      fileInput.addEventListener("change", async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const txt = await f.text();
        if (f.name.endsWith(".json")) {
          try {
            const parsed = JSON.parse(txt);
            const conv = Array.isArray(parsed) ? parsed[0] : parsed;
            const mapping = conv?.mapping ? Object.values(conv.mapping) : [];
            const turns = [];
            for (const node of mapping) {
              const role = node?.message?.author?.role;
              const parts = node?.message?.content?.parts;
              if ((role === "user" || role === "assistant") && Array.isArray(parts)) {
                const body = parts.filter((p) => typeof p === "string").join("\n").trim();
                if (body) turns.push(`${role === "user" ? "User" : "Assistant"}: ${body}`);
              }
            }
            if (turns.length) {
              inputEl.value = turns.join("\n\n");
              titleEl.value = conv.title || f.name.replace(/\.json$/i, "");
              renderLive();
              setStatus(`✓ Parsed ChatGPT JSON export locally (${turns.length} turns, 0 KB uploaded).`, "ok");
              return;
            }
          } catch (_) {}
        }
        inputEl.value = txt;
        titleEl.value = f.name.replace(/\.[^.]+$/, "");
        renderLive();
        setStatus(`✓ Loaded "${f.name}" locally in browser (0 KB uploaded).`, "ok");
      });
    }

    btnPdf.addEventListener("click", () => {
      if (!inputEl.value.trim()) {
        setStatus("Paste a chat or click 'Load Sample AI Chat' first.", "warn");
        return;
      }
      const unlocked = isProUnlocked();
      const docHtml = buildStandaloneDocumentHtml(
        titleEl.value,
        authorEl.value,
        unlocked ? themeEl.value : "academic",
        parseMarkdownToHtml(inputEl.value),
        !unlocked
      );
      const w = window.open("", "_blank");
      if (w) {
        w.document.open();
        w.document.write(docHtml);
        w.document.close();
        setTimeout(() => w.print(), 250);
        setStatus("✓ Opened clean vector Print / Save-as-PDF sheet (no dark UI blobs, LaTeX & tables preserved!).", "ok");
      } else {
        triggerDownload(docHtml, "text/html;charset=utf-8", "ChatPrint-PrintReady.html");
        setStatus("✓ Downloaded print-ready HTML (open & Cmd/Ctrl+P -> Save as PDF).", "ok");
      }
    });

    btnWord.addEventListener("click", () => {
      if (!inputEl.value.trim()) return setStatus("Load or paste a chat first.", "warn");
      if (!isProUnlocked()) return promptPro("Microsoft Word (.doc) Export");
      const docHtml = buildStandaloneDocumentHtml(
        titleEl.value,
        authorEl.value,
        themeEl.value,
        parseMarkdownToHtml(inputEl.value),
        false
      );
      const safeName = (titleEl.value || "ChatPrint-Brief").replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 48);
      triggerDownload("\ufeff" + docHtml, "application/msword", `${safeName}.doc`);
      setStatus(`✓ Exported Microsoft Word document (${safeName}.doc) locally with rendered math & tables!`, "ok");
    });

    btnObsidian.addEventListener("click", () => {
      if (!inputEl.value.trim()) return setStatus("Load or paste a chat first.", "warn");
      if (!isProUnlocked()) return promptPro("Obsidian Markdown (.md + YAML Frontmatter) Export");
      const safeName = (titleEl.value || "ChatPrint-Note").replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 48);
      const md = `---\ntitle: "${(titleEl.value || "AI Research Note").replace(/"/g, "'")}"\nauthor: "${(authorEl.value || "").replace(/"/g, "'")}"\ndate: ${new Date().toISOString().slice(0, 10)}\ntags: [ai-chat, research, chatprint]\n---\n\n# ${titleEl.value || "AI Research Note"}\n\n${inputEl.value.trim()}\n`;
      triggerDownload(md, "text/markdown;charset=utf-8", `${safeName}.md`);
      setStatus(`✓ Exported Obsidian-ready Markdown (${safeName}.md) with YAML frontmatter!`, "ok");
    });

    btnHtml.addEventListener("click", () => {
      if (!inputEl.value.trim()) return setStatus("Load or paste a chat first.", "warn");
      const unlocked = isProUnlocked();
      const docHtml = buildStandaloneDocumentHtml(
        titleEl.value,
        authorEl.value,
        unlocked ? themeEl.value : "academic",
        parseMarkdownToHtml(inputEl.value),
        !unlocked
      );
      const safeName = (titleEl.value || "ChatPrint-Brief").replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 48);
      triggerDownload(docHtml, "text/html;charset=utf-8", `${safeName}.html`);
      setStatus(`✓ Exported standalone print-ready HTML (${safeName}.html) locally!`, "ok");
    });

    syncProUi();
    // Auto-load sample on first view so visitors immediately see formatted math + code + tables!
    inputEl.value = SAMPLE_CHAT;
    renderLive();
  }

  global.ChatPrint = { parseMarkdownToHtml, renderMathExpr, SAMPLE_CHAT, initApp };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})(window);
