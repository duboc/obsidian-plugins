# Recipe Print — Obsidian Plugin

🌐 **[Leia em Português](./README.pt-BR.md)**

Export any recipe note to a beautiful, **print-optimized HTML page** that opens directly in your browser.

![Recipe Print preview](https://raw.githubusercontent.com/duboc/obsidian-plugins/main/recipe-print/assets/preview.png)

---

## Features

- **One-command export** — press `Ctrl+P` → "Export Recipe to Print" and your browser opens instantly
- **A4 layout** — pixel-perfect parchment design with Shippori Mincho + Noto Sans JP typography
- **Two-column body** — ingredients on the left, preparation steps on the right
- **In-browser editing** — every field is `contenteditable`: adjust text before printing without touching your notes
- **Porções selector** — pick 1–12 servings from the toolbar dropdown
- **Restaurar** — one click resets all edits back to the original note content
- **Imprimir** — serializes the current DOM (including your edits) to a standalone HTML blob, opens it in a new tab, and fires `window.print()` automatically after 900ms
- **Kanji support** — Japanese recipe titles with CJK characters display the kanji portion in a large decorative caption above the Latin title
- **Smart command visibility** — the command only appears in the palette when the active note has `tags: recipe` in its frontmatter

---

## Requirements

- Obsidian **v1.4.0** or newer
- Desktop only (uses Electron `shell.openPath()`)
- Internet connection for Google Fonts (Shippori Mincho + Noto Sans JP)

---

## Installation

This plugin is not in the Community Plugins directory. Install it manually:

1. Download `main.js` and `manifest.json` from the [latest release](https://github.com/duboc/obsidian-plugins/releases)
2. Create the folder `<vault>/.obsidian/plugins/recipe-print/`
3. Place both files inside that folder
4. Open Obsidian → **Settings → Community Plugins** → disable Safe Mode if needed → enable **Recipe Print**

---

## Recipe Note Format

The plugin expects notes with the following frontmatter and structure:

```markdown
---
tags:
  - recipe
cuisine: japonesa
serves: 4
time: ~20 min
source: https://youtube.com/...
date added: 2025-02-18
---

# 親子丼 Oyakodon

> Classic Japanese comfort food...

## 🛒 Ingredientes

| Nome | Quantidade |
|------|-----------|
| Frango coxa | 300 g |
| Cebola | 1 unidade |

## 👨‍🍳 Modo de Preparo

### 1. Preparar o dashi

Aqueça o dashi em fogo médio...

> 💡 Não deixe ferver para preservar o sabor

## 📝 Notas & Variações

- Substitua o dashi por caldo de frango se necessário
```

### Supported sections

| Section heading contains | Rendered as |
|--------------------------|-------------|
| `ingrediente` | Ingredient table (left column) |
| `preparo` or `modo` | Numbered steps (right column) |
| `nota` or `variações` | Notes grid at the bottom |
| `links` or `🔗` | Skipped (not printed) |
| anything else | Extra section below steps |

### Callouts

| Markdown | Rendered as |
|----------|-------------|
| `> 💡 text` | Green tip callout |
| `> ⚠️ text` | Amber warning callout |

---

## Development

```bash
git clone git@github.com:duboc/obsidian-plugins.git
cd obsidian-plugins/recipe-print
npm install

# Watch mode — auto-rebuilds to vault on save
npm run dev

# Production build
npm run build
```

Then reload Obsidian with **Ctrl+R** (or via the "Reload app without saving" command) to pick up changes.

### Project structure

```
recipe-print/
├── src/
│   ├── main.ts           # Plugin entry point — command registration
│   ├── RecipeParser.ts   # Markdown → RecipeData (line state machine)
│   ├── HtmlGenerator.ts  # RecipeData → self-contained HTML string
│   └── types.ts          # TypeScript interfaces
├── manifest.json
├── package.json
├── tsconfig.json
└── esbuild.config.mjs    # Bundles to vault plugin folder
```

---

## License

MIT
