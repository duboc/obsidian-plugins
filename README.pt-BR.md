# obsidian-plugins

Plugins pessoais para Obsidian por [@duboc](https://github.com/duboc).

---

## Plugins

### 📄 recipe-print

> Exporte notas de receitas para uma página HTML bonita e otimizada para impressão — diretamente no seu navegador.

**[→ documentação do recipe-print](./recipe-print/README.pt-BR.md)**

---

## Desenvolvimento

Cada plugin vive em sua própria subpasta com seu próprio `package.json` e configuração de build `esbuild`. O código compilado é implantado diretamente no vault local do Obsidian e **não** é commitado neste repositório.

```
obsidian-plugins/
└── recipe-print/          ← código-fonte do plugin
    ├── src/
    ├── manifest.json
    ├── package.json
    └── esbuild.config.mjs
```

---

## Licença

MIT
