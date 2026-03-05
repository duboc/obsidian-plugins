# obsidian-plugins

🌐 **[Leia em Português](./README.pt-BR.md)**

Personal Obsidian plugins by [@duboc](https://github.com/duboc).

---

## Plugins

### 📄 recipe-print

> Export recipe notes to a beautiful, print-optimized HTML page — directly in your browser.

**[→ recipe-print documentation](./recipe-print/README.md)**

---

## Development

Each plugin lives in its own subfolder with its own `package.json` and `esbuild` build config. Compiled output is deployed directly to the local Obsidian vault and is **not** committed to this repo.

```
obsidian-plugins/
└── recipe-print/          ← plugin source
    ├── src/
    ├── manifest.json
    ├── package.json
    └── esbuild.config.mjs
```
