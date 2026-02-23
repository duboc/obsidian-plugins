import type { RecipeData, IngredientGroup, Step, ExtraSection } from "./types";

// ─── CSS ─────────────────────────────────────────────────────────────────────

const CSS = `
  :root {
    --preto: #1a1410; --branco: #faf7f2; --ocre: #c8a96e; --ocre-claro: #e8d5a8;
    --cinza: #6b6560; --vermelho: #8b2020; --linha: #d4c5a9;
    --a4w: 794px; --a4h: 1123px; --mg: 56px;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Noto Sans JP', sans-serif; background: #ddd8cf; color: var(--preto); }

  /* controles */
  .controles {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    background: var(--preto); padding: 11px 32px;
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    box-shadow: 0 2px 20px rgba(0,0,0,0.5);
  }
  .controles-esq { display: flex; align-items: center; gap: 20px; }
  .controles-logo { font-family: 'Shippori Mincho', serif; font-size: 15px; color: var(--ocre); letter-spacing: 0.1em; white-space: nowrap; }
  .badge-editar { font-size: 11px; color: var(--ocre-claro); background: rgba(200,169,110,0.12); border: 1px solid rgba(200,169,110,0.3); border-radius: 20px; padding: 3px 12px; opacity: 0; transition: opacity 0.3s; }
  .badge-editar.visivel { opacity: 1; }
  .btn { font-family: 'Noto Sans JP', sans-serif; font-size: 11px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; padding: 7px 18px; border-radius: 2px; border: none; cursor: pointer; transition: all 0.2s; }
  .btn-imprimir { background: var(--ocre); color: var(--preto); }
  .btn-imprimir:hover { background: var(--ocre-claro); }
  .btn-restaurar { background: transparent; color: var(--cinza); border: 1px solid rgba(255,255,255,0.15); }
  .btn-restaurar:hover { color: #fff; border-color: rgba(255,255,255,0.35); }
  .porcoes-ctrl { display: flex; align-items: center; gap: 10px; }
  .porcoes-ctrl label { font-size: 11px; color: var(--cinza); letter-spacing: 0.08em; text-transform: uppercase; }
  .porcoes-ctrl select { background: rgba(255,255,255,0.07); color: var(--ocre-claro); border: 1px solid rgba(200,169,110,0.3); border-radius: 2px; padding: 5px 10px; font-family: 'Noto Sans JP', sans-serif; font-size: 13px; cursor: pointer; outline: none; }

  /* documento */
  .documento { padding: 90px 0 60px; display: flex; flex-direction: column; align-items: center; gap: 24px; }

  /* folha */
  .folha { background: var(--branco); width: var(--a4w); min-height: var(--a4h); padding: var(--mg); box-shadow: 0 6px 40px rgba(0,0,0,0.22); display: flex; flex-direction: column; overflow: hidden; }
  .folha-rodape { margin-top: auto; padding-top: 12px; border-top: 1.5px solid var(--preto); display: flex; justify-content: space-between; align-items: center; }
  .rodape-txt { font-family: 'Shippori Mincho', serif; font-size: 9.5px; color: var(--linha); letter-spacing: 0.18em; text-transform: uppercase; }

  /* cabeçalho */
  .cabecalho { display: grid; grid-template-columns: 1fr auto; align-items: start; gap: 28px; padding-bottom: 18px; margin-bottom: 24px; border-bottom: 2px solid var(--preto); }
  .kanji { font-family: 'Shippori Mincho', serif; font-size: 30px; line-height: 1; color: var(--linha); display: block; margin-bottom: 4px; }
  h1 { font-family: 'Shippori Mincho', serif; font-size: 32px; font-weight: 700; line-height: 1.05; letter-spacing: -0.01em; }
  .subtitulo { font-size: 12px; color: var(--cinza); margin-top: 8px; line-height: 1.6; letter-spacing: 0.02em; max-width: 440px; }
  .meta-box { border-left: 2px solid var(--ocre); padding-left: 20px; text-align: right; white-space: nowrap; }
  .meta-item { font-size: 10px; color: var(--cinza); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 1px; }
  .meta-valor { font-family: 'Shippori Mincho', serif; font-size: 20px; font-weight: 600; display: block; margin-bottom: 12px; }
  .meta-valor:last-child { margin-bottom: 0; }

  /* cabeçalho mini (pág 2+) */
  .cabecalho-mini { display: flex; align-items: center; justify-content: space-between; padding-bottom: 14px; margin-bottom: 22px; border-bottom: 2px solid var(--preto); }
  .cabecalho-mini-label { font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--cinza); margin-bottom: 4px; }
  .cabecalho-mini-titulo { font-family: 'Shippori Mincho', serif; font-size: 22px; font-weight: 700; }
  .cabecalho-mini-kanji { font-family: 'Shippori Mincho', serif; font-size: 28px; color: var(--linha); line-height: 1; }

  /* seção título */
  .secao-titulo { font-family: 'Shippori Mincho', serif; font-size: 10.5px; font-weight: 600; letter-spacing: 0.22em; text-transform: uppercase; color: var(--ocre); margin-bottom: 14px; display: flex; align-items: center; gap: 12px; }
  .secao-titulo::after { content: ''; flex: 1; height: 1px; background: var(--linha); }

  /* layout corpo */
  .corpo { display: grid; grid-template-columns: 210px 1fr; gap: 0 40px; flex: 1; }
  .col-ing { border-right: 1px solid var(--linha); padding-right: 40px; }

  /* ingredientes */
  .grupo-ingredientes { margin-bottom: 16px; }
  .grupo-titulo { font-size: 9.5px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--vermelho); margin-bottom: 7px; padding-bottom: 5px; border-bottom: 1px solid var(--linha); }
  .ingrediente { display: flex; align-items: baseline; gap: 8px; padding: 4px 0; border-bottom: 1px dotted var(--linha); }
  .ingrediente:last-child { border-bottom: none; }
  .qtd { font-family: 'Shippori Mincho', serif; font-size: 12px; font-weight: 600; min-width: 62px; text-align: right; white-space: nowrap; flex-shrink: 0; }
  .nome-ing { font-size: 11.5px; line-height: 1.4; flex: 1; }

  /* passos */
  .passo { display: grid; grid-template-columns: 24px 1fr; gap: 10px; margin-bottom: 14px; align-items: start; }
  .passo:last-child { margin-bottom: 0; }
  .passo-num { font-family: 'Shippori Mincho', serif; font-size: 18px; font-weight: 700; color: var(--ocre); line-height: 1; }
  .passo-titulo { font-family: 'Shippori Mincho', serif; font-size: 12.5px; font-weight: 600; margin-bottom: 3px; }
  .passo-texto { font-size: 11px; line-height: 1.65; color: #3d3830; display: flex; flex-direction: column; gap: 3px; }
  .passo-texto .tip { display: block; margin-top: 2px; font-size: 10px; color: #3a6b47; font-style: italic; }
  .passo-texto .warn { display: block; margin-top: 2px; font-size: 10px; color: #8b4010; font-style: italic; }
  .passo-texto .sub-item { display: flex; gap: 5px; align-items: baseline; }
  .passo-texto .sub-num { font-family: 'Shippori Mincho', serif; font-size: 10.5px; font-weight: 600; color: var(--ocre); min-width: 14px; flex-shrink: 0; }
  .passo-texto .sub-bullet { color: var(--linha); min-width: 14px; flex-shrink: 0; }
  .passo-texto .step-text { display: block; }

  /* notas */
  .notas { margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--linha); }
  .notas-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px 32px; margin-top: 12px; }
  .nota-item { font-size: 10.5px; line-height: 1.55; color: var(--cinza); padding-left: 13px; position: relative; }
  .nota-item::before { content: '◆'; font-size: 5.5px; color: var(--ocre); position: absolute; left: 0; top: 4px; }

  /* extras (Forno, Resfriamento, etc.) */
  .extras { margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--linha); }
  .extra-section { margin-bottom: 16px; }
  .extra-titulo { font-family: 'Shippori Mincho', serif; font-size: 10.5px; font-weight: 600; letter-spacing: 0.22em; text-transform: uppercase; color: var(--ocre); margin-bottom: 10px; display: flex; align-items: center; gap: 12px; }
  .extra-titulo::after { content: ''; flex: 1; height: 1px; background: var(--linha); }
  .extra-table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 8px; }
  .extra-table th { background: #f0e8d8; font-size: 9px; text-transform: uppercase; letter-spacing: 0.08em; padding: 4px 8px; text-align: left; border-bottom: 1px solid var(--linha); }
  .extra-table td { padding: 4px 8px; border-bottom: 1px dotted var(--linha); }
  .extra-steps { padding-left: 18px; font-size: 11px; line-height: 1.65; color: #3d3830; }
  .extra-steps li { margin-bottom: 6px; }
  .extra-note { font-size: 10.5px; color: var(--cinza); padding-left: 13px; position: relative; margin-bottom: 4px; }
  .extra-note::before { content: '◆'; font-size: 5.5px; color: var(--ocre); position: absolute; left: 0; top: 4px; }
  .extra-sub { font-family: 'Shippori Mincho', serif; font-size: 11px; font-weight: 600; color: var(--vermelho); margin: 10px 0 5px; text-transform: uppercase; letter-spacing: 0.1em; }
  .extra-text { font-size: 11px; line-height: 1.6; margin-bottom: 4px; }
  .callout-tip { background: #f0f7f0; border-left: 3px solid #5a9e6f; padding: 6px 10px; margin: 6px 0; font-size: 10px; color: #2d5a3d; border-radius: 0 4px 4px 0; }
  .callout-warn { background: #fff8f0; border-left: 3px solid #c8a96e; padding: 6px 10px; margin: 6px 0; font-size: 10px; color: #7a4010; border-radius: 0 4px 4px 0; }

  /* edição */
  [contenteditable] { outline: none; border-radius: 2px; transition: background 0.15s, box-shadow 0.15s; }
  [contenteditable]:hover { background: rgba(200,169,110,0.07); }
  [contenteditable]:focus { background: rgba(200,169,110,0.13); box-shadow: inset 0 -2px 0 var(--ocre); }

  /* impressão */
  @media print {
    body { background: white; }
    .controles { display: none !important; }
    .documento { padding: 0; gap: 0; }
    .folha { box-shadow: none; page-break-after: always; break-after: page; min-height: var(--a4h); }
    .folha:last-child { page-break-after: avoid; break-after: avoid; }
    [contenteditable] { background: transparent !important; box-shadow: none !important; }
    @page { size: A4; margin: 0; }
  }
`;

// ─── JS ───────────────────────────────────────────────────────────────────────

const JS = `
  const badge = document.getElementById('badge');
  document.addEventListener('focusin',  e => { if (e.target.isContentEditable) badge.classList.add('visivel'); });
  document.addEventListener('focusout', e => {
    if (e.target.isContentEditable)
      setTimeout(() => { if (!document.activeElement.isContentEditable) badge.classList.remove('visivel'); }, 100);
  });

  const ORIG = {};
  document.querySelectorAll('[contenteditable]').forEach((el, i) => { el.dataset.id = i; ORIG[i] = el.innerHTML; });

  function ajustarPorcoes(val) {
    const p = parseInt(val);
    document.getElementById('meta-porcoes').textContent = p;
    const rp = document.getElementById('rodape-porcoes');
    if (rp) rp.textContent = p;
  }

  function restaurar() {
    if (!confirm('Restaurar todo o texto original?')) return;
    document.querySelectorAll('[contenteditable]').forEach(el => el.innerHTML = ORIG[el.dataset.id]);
    const sel = document.getElementById('porcoes-sel');
    if (sel) { const base = parseInt(sel.dataset.base); sel.value = base; ajustarPorcoes(base); }
  }

  function imprimir() {
    const estilos = document.querySelector('style').textContent;
    const folhas = [...document.querySelectorAll('.folha')];
    const html = \`<!DOCTYPE html>
<html lang="pt-BR"><head>
<meta charset="UTF-8"><title>Receita</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500;600;700&family=Noto+Sans+JP:wght@300;400;500&display=swap');
  \${estilos}
  body { background: white; }
  .controles { display: none !important; }
  .documento { padding: 0; gap: 0; }
  .folha { box-shadow: none; page-break-after: always; break-after: page; }
  .folha:last-child { page-break-after: avoid; break-after: avoid; }
  [contenteditable] { background: transparent !important; box-shadow: none !important; }
  @page { size: A4; margin: 0; }
</style></head>
<body><div class="documento">
\${folhas.map(f => f.outerHTML).join('\\n')}
</div>
<script>window.onload = () => setTimeout(() => window.print(), 900);<\\/script>
</body></html>\`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (!win) {
      const a = document.createElement('a');
      a.href = url; a.download = 'receita.html'; a.click();
    }
  }
`;

// ─── HTML building helpers ───────────────────────────────────────────────────

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderIngredientGroups(groups: IngredientGroup[]): string {
  return groups.map((g) => `
    <div class="grupo-ingredientes">
      ${g.title ? `<p class="grupo-titulo">${esc(g.title)}</p>` : ""}
      ${g.items.map((item) => `
      <div class="ingrediente">
        <span class="qtd" contenteditable="true">${esc(item.qty)}</span>
        <span class="nome-ing" contenteditable="true">${item.name}</span>
      </div>`).join("")}
    </div>`).join("");
}

function renderSteps(steps: Step[]): string {
  return steps.map((s) => `
    <div class="passo">
      <span class="passo-num">${s.num}</span>
      <div>
        ${s.title ? `<p class="passo-titulo" contenteditable="true">${s.title}</p>` : ""}
        ${s.text ? `<div class="passo-texto" contenteditable="true">${s.text}</div>` : ""}
      </div>
    </div>`).join("");
}

function renderNotes(notes: string[]): string {
  if (notes.length === 0) return "";
  const items = notes.map((n) => `<p class="nota-item" contenteditable="true">${n}</p>`).join("");
  return `
  <div class="notas">
    <p class="secao-titulo">Notas</p>
    <div class="notas-grid">${items}</div>
  </div>`;
}

function renderExtras(extras: ExtraSection[]): string {
  if (extras.length === 0) return "";
  const sections = extras.map((e) => `
    <div class="extra-section">
      <p class="extra-titulo">${esc(e.title)}</p>
      ${e.html}
    </div>`).join("");
  return `<div class="extras">${sections}</div>`;
}

function buildPorcaoOptions(base: number): string {
  const opts = [1, 2, 3, 4, 6, 8, 10, 12];
  return opts.map((n) => `<option value="${n}"${n === base ? " selected" : ""}>${n}</option>`).join("");
}

// ─── Main generator ──────────────────────────────────────────────────────────

export class HtmlGenerator {
  generate(data: RecipeData): string {
    const { kanji, latinTitle, description, frontmatter, ingredientGroups, steps, notes, extraSections } = data;
    const serves = frontmatter.serves ?? 4;
    const time = frontmatter.time || "";
    const titleForLogo = kanji ? `${kanji} · Editor de Receita` : `${latinTitle} · Editor de Receita`;
    const footerLeft = kanji ? `${kanji} · ${latinTitle}` : latinTitle;

    const headerHtml = `
    <div class="cabecalho">
      <div>
        ${kanji ? `<span class="kanji">${esc(kanji)}</span>` : ""}
        <h1 contenteditable="true">${esc(latinTitle)}</h1>
        ${description ? `<p class="subtitulo" contenteditable="true">${esc(description)}</p>` : ""}
      </div>
      <div class="meta-box">
        <p class="meta-item">Porções</p>
        <span class="meta-valor" id="meta-porcoes">${serves}</span>
        ${time ? `<p class="meta-item">Tempo</p><span class="meta-valor" contenteditable="true">${esc(time)}</span>` : ""}
      </div>
    </div>`;

    const bodyHtml = `
    <div class="corpo">
      <div class="col-ing">
        <p class="secao-titulo">Ingredientes</p>
        ${renderIngredientGroups(ingredientGroups)}
      </div>
      <div class="col-preparo">
        <p class="secao-titulo">Modo de Preparo</p>
        ${renderSteps(steps)}
        ${renderExtras(extraSections)}
        ${renderNotes(notes)}
      </div>
    </div>`;

    const footerHtml = `
    <div class="folha-rodape">
      <span class="rodape-txt">${esc(footerLeft)}</span>
      <span class="rodape-txt">receita para <span id="rodape-porcoes">${serves}</span> pessoas</span>
    </div>`;

    const porcaoOpts = buildPorcaoOptions(serves);

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(latinTitle)} — Receita</title>
  <link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500;600;700&family=Noto+Sans+JP:wght@300;400;500&display=swap" rel="stylesheet">
  <style>${CSS}</style>
</head>
<body>

<div class="controles">
  <div class="controles-esq">
    <span class="controles-logo">${esc(titleForLogo)}</span>
    <span class="badge-editar" id="badge">✎ editando</span>
  </div>
  <div style="display:flex;align-items:center;gap:20px;">
    <div class="porcoes-ctrl">
      <label for="porcoes-sel">Porções</label>
      <select id="porcoes-sel" data-base="${serves}" onchange="ajustarPorcoes(this.value)">
        ${porcaoOpts}
      </select>
    </div>
    <button class="btn btn-restaurar" onclick="restaurar()">Restaurar</button>
    <button class="btn btn-imprimir" onclick="imprimir()">⬡ Imprimir</button>
  </div>
</div>

<div class="documento">
  <div class="folha">
    ${headerHtml}
    ${bodyHtml}
    ${footerHtml}
  </div>
</div>

<script>${JS}</script>
</body>
</html>`;
  }
}
