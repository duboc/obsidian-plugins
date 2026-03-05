# Recipe Print — Plugin para Obsidian

Exporte qualquer nota de receita para uma **página HTML otimizada para impressão** que abre diretamente no seu navegador.

![Preview do Recipe Print](https://raw.githubusercontent.com/duboc/obsidian-plugins/main/recipe-print/assets/preview.png)

---

## Funcionalidades

- **Exportação com um comando** — pressione `Ctrl+P` → "Export Recipe to Print" e seu navegador abre instantaneamente
- **Layout A4** — design em pergaminho pixel-perfect com tipografia Shippori Mincho + Noto Sans JP
- **Corpo em duas colunas** — ingredientes à esquerda, modo de preparo à direita
- **Edição no navegador** — todos os campos são `contenteditable`: ajuste o texto antes de imprimir sem alterar suas notas
- **Seletor de porções** — escolha de 1 a 12 porções no dropdown da barra de ferramentas
- **Restaurar** — um clique reseta todas as edições para o conteúdo original da nota
- **Imprimir** — serializa o DOM atual (incluindo suas edições) em um HTML autônomo, abre em uma nova aba e dispara `window.print()` automaticamente após 900ms
- **Suporte a kanji** — títulos de receitas japonesas com caracteres CJK exibem o kanji em uma legenda decorativa grande acima do título em latim
- **Visibilidade inteligente do comando** — o comando só aparece na paleta quando a nota ativa tem `tags: recipe` no frontmatter

---

## Requisitos

- Obsidian **v1.4.0** ou superior
- Apenas desktop (usa `shell.openPath()` do Electron)
- Conexão com a internet para Google Fonts (Shippori Mincho + Noto Sans JP)

---

## Instalação

Este plugin não está no diretório de Plugins da Comunidade. Instale-o manualmente:

1. Baixe `main.js` e `manifest.json` da [última release](https://github.com/duboc/obsidian-plugins/releases)
2. Crie a pasta `<vault>/.obsidian/plugins/recipe-print/`
3. Coloque ambos os arquivos dentro dessa pasta
4. Abra o Obsidian → **Configurações → Plugins da Comunidade** → desative o Modo Seguro se necessário → ative **Recipe Print**

---

## Formato da Nota de Receita

O plugin espera notas com o seguinte frontmatter e estrutura:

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

> Comida reconfortante clássica japonesa...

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

### Seções suportadas

| O título da seção contém | Renderizado como |
|--------------------------|------------------|
| `ingrediente` | Tabela de ingredientes (coluna esquerda) |
| `preparo` ou `modo` | Passos numerados (coluna direita) |
| `nota` ou `variações` | Grade de notas na parte inferior |
| `links` ou `🔗` | Ignorado (não impresso) |
| qualquer outra coisa | Seção extra abaixo dos passos |

### Callouts

| Markdown | Renderizado como |
|----------|------------------|
| `> 💡 texto` | Callout verde de dica |
| `> ⚠️ texto` | Callout âmbar de aviso |

---

## Desenvolvimento

```bash
git clone git@github.com:duboc/obsidian-plugins.git
cd obsidian-plugins/recipe-print
npm install

# Modo watch — reconstrói automaticamente ao salvar
npm run dev

# Build de produção
npm run build
```

Depois recarregue o Obsidian com **Ctrl+R** (ou pelo comando "Reload app without saving") para aplicar as mudanças.

### Estrutura do projeto

```
recipe-print/
├── src/
│   ├── main.ts           # Ponto de entrada do plugin — registro de comandos
│   ├── RecipeParser.ts   # Markdown → RecipeData (máquina de estados por linha)
│   ├── HtmlGenerator.ts  # RecipeData → string HTML autônoma
│   └── types.ts          # Interfaces TypeScript
├── manifest.json
├── package.json
├── tsconfig.json
└── esbuild.config.mjs    # Empacota para a pasta do plugin no vault
```

---

## Licença

MIT
