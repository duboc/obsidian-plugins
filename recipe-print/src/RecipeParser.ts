import type { App, TFile, CachedMetadata } from "obsidian";
import type {
  RecipeData,
  RecipeFrontmatter,
  IngredientGroup,
  Ingredient,
  Step,
  ExtraSection,
} from "./types";

// ─── Inline transforms ────────────────────────────────────────────────────────

function renderInline(text: string): string {
  // Remove image embeds: ![[image.png|500]]
  text = text.replace(/!\[\[[^\]]+\]\]/g, "");
  // Strip wikilinks: [[Note]] → Note
  text = text.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "$1");
  // External links: [text](url) → text
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  // Bold: **text** → <strong>text</strong>
  text = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  // Italic: *text* or *(text)* → <em>text</em>
  text = text.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  // Inline code
  text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
  return text.trim();
}

// ─── Frontmatter strip ────────────────────────────────────────────────────────

function stripFrontmatter(raw: string): string {
  if (!raw.startsWith("---")) return raw;
  const end = raw.indexOf("\n---", 3);
  if (end === -1) return raw;
  return raw.slice(end + 4).trimStart();
}

// ─── Title parsing ────────────────────────────────────────────────────────────

// Detect if string contains CJK characters
function containsCJK(s: string): boolean {
  return /[\u3000-\u9fff\uf900-\ufaff]/.test(s);
}

function parseTitle(raw: string): {
  kanji: string | null;
  latinTitle: string;
  fullTitle: string;
} {
  // Remove leading emoji from H1: "# 🍰 Cheesecake..." → "Cheesecake..."
  const full = raw.replace(/^[#\s]+/, "").trim();

  if (!containsCJK(full)) {
    return { kanji: null, latinTitle: full, fullTitle: full };
  }

  // Split on first space that separates CJK from latin
  // e.g. "親子丼 Oyakodon" → kanji="親子丼", latin="Oyakodon"
  const match = full.match(/^([\u3000-\u9fff\uf900-\ufaff\s·]+?)\s+(.+)$/);
  if (match) {
    return {
      kanji: match[1].trim(),
      latinTitle: match[2].trim(),
      fullTitle: full,
    };
  }

  // All CJK, no latin portion
  return { kanji: full, latinTitle: full, fullTitle: full };
}

// ─── Section line classifier ──────────────────────────────────────────────────

type LineKind =
  | { k: "h1"; text: string }
  | { k: "h2"; text: string }
  | { k: "h3"; text: string }
  | { k: "table-row"; cells: string[] }
  | { k: "table-sep" }
  | { k: "callout-tip"; text: string }
  | { k: "callout-warn"; text: string }
  | { k: "blockquote"; text: string }
  | { k: "ordered"; num: number; text: string }
  | { k: "unordered"; text: string }
  | { k: "hr" }
  | { k: "blank" }
  | { k: "text"; text: string };

function classifyLine(line: string): LineKind {
  if (/^-{3,}$/.test(line.trim())) return { k: "hr" };
  if (line.startsWith("# ")) return { k: "h1", text: line.slice(2).trim() };
  if (line.startsWith("## ")) return { k: "h2", text: line.slice(3).trim() };
  if (line.startsWith("### ")) return { k: "h3", text: line.slice(4).trim() };

  // Table separator
  if (/^\|[\s\-:|]+\|/.test(line.trim())) return { k: "table-sep" };
  // Table row
  if (line.trim().startsWith("|")) {
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    return { k: "table-row", cells };
  }

  // Callouts: "> 💡 ..." or "> ⚠️ ..."
  if (line.startsWith("> ")) {
    const inner = line.slice(2);
    if (inner.startsWith("💡")) return { k: "callout-tip", text: inner.slice(1).trim() };
    if (inner.startsWith("⚠️")) return { k: "callout-warn", text: inner.slice(2).trim() };
    return { k: "blockquote", text: inner.trim() };
  }

  // Ordered list: "1. text" or "   1. text" (indented)
  const ordMatch = /^\s*(\d+)\.\s+(.+)/.exec(line);
  if (ordMatch) return { k: "ordered", num: parseInt(ordMatch[1]), text: ordMatch[2] };

  // Unordered list: "- text" or "  - text"
  const unordMatch = /^\s*[-*]\s+(.+)/.exec(line);
  if (unordMatch) return { k: "unordered", text: unordMatch[1] };

  if (line.trim() === "") return { k: "blank" };
  return { k: "text", text: line.trim() };
}

// ─── Table parser helper ──────────────────────────────────────────────────────

interface ParsedTable {
  headers: string[];
  rows: string[][];
}

function parseTableLines(lines: LineKind[]): ParsedTable {
  const tableLines = lines.filter((l) => l.k === "table-row") as { k: "table-row"; cells: string[] }[];
  if (tableLines.length === 0) return { headers: [], rows: [] };
  const [headerRow, ...dataRows] = tableLines;
  return {
    headers: headerRow.cells,
    rows: dataRows.map((r) => r.cells),
  };
}

// ─── Ingredient table parser ──────────────────────────────────────────────────

function parseIngredientTable(lines: LineKind[]): Ingredient[] {
  const table = parseTableLines(lines);
  return table.rows.map((row) => ({
    qty: row[1] ?? "",
    name: row[0] ?? "",
  }));
}

// ─── Extra section HTML renderer ─────────────────────────────────────────────

function renderExtraSectionHtml(lines: LineKind[]): string {
  const parts: string[] = [];
  let inOl = false;
  let inTable = false;
  const tableRows: string[][] = [];
  let tableHeaders: string[] = [];

  const flushTable = () => {
    if (!inTable) return;
    let html = '<table class="extra-table">';
    if (tableHeaders.length > 0) {
      html += "<thead><tr>" + tableHeaders.map((h) => `<th>${renderInline(h)}</th>`).join("") + "</tr></thead>";
    }
    html += "<tbody>" + tableRows.map((r) => "<tr>" + r.map((c) => `<td>${renderInline(c)}</td>`).join("") + "</tr>").join("") + "</tbody></table>";
    parts.push(html);
    inTable = false;
    tableHeaders = [];
    tableRows.length = 0;
  };

  const flushOl = () => {
    if (inOl) { parts.push("</ol>"); inOl = false; }
  };

  for (const line of lines) {
    if (line.k === "table-sep") { inTable = true; continue; }
    if (line.k === "table-row") {
      if (tableHeaders.length === 0) { tableHeaders = line.cells; }
      else { tableRows.push(line.cells); }
      continue;
    }
    flushTable();

    if (line.k === "ordered") {
      if (!inOl) { parts.push('<ol class="extra-steps">'); inOl = true; }
      parts.push(`<li>${renderInline(line.text)}</li>`);
    } else if (line.k === "callout-tip") {
      flushOl();
      parts.push(`<div class="callout-tip">💡 ${renderInline(line.text)}</div>`);
    } else if (line.k === "callout-warn") {
      flushOl();
      parts.push(`<div class="callout-warn">⚠️ ${renderInline(line.text)}</div>`);
    } else if (line.k === "unordered") {
      flushOl();
      parts.push(`<p class="extra-note">◆ ${renderInline(line.text)}</p>`);
    } else if (line.k === "text") {
      flushOl();
      parts.push(`<p class="extra-text">${renderInline(line.text)}</p>`);
    } else if (line.k === "h3") {
      flushOl();
      parts.push(`<p class="extra-sub">${renderInline(line.text)}</p>`);
    } else if (line.k === "blank" || line.k === "hr") {
      flushOl();
    }
  }
  flushOl();
  flushTable();
  return parts.join("\n");
}

// ─── Main parser ──────────────────────────────────────────────────────────────

interface RawSection {
  heading: string;
  lines: LineKind[];
}

export class RecipeParser {
  constructor(private app: App) {}

  async parse(file: TFile): Promise<RecipeData> {
    const raw = await this.app.vault.read(file);
    const cache: CachedMetadata | null = this.app.metadataCache.getFileCache(file);
    const fm = cache?.frontmatter ?? {};

    const frontmatter: RecipeFrontmatter = {
      cuisine: fm.cuisine ?? "",
      serves: fm.serves ?? null,
      time: fm.time ?? "",
      source: fm.source ?? null,
      dateAdded: fm["date added"] ?? null,
    };

    const body = stripFrontmatter(raw);
    const classified = body.split("\n").map(classifyLine);

    // Extract H1 title and description
    let fullTitle = "";
    let description = "";
    const h1idx = classified.findIndex((l) => l.k === "h1");
    if (h1idx !== -1) {
      fullTitle = (classified[h1idx] as { k: "h1"; text: string }).text;
      // Look for blockquote immediately after H1 (skip blanks/HR)
      for (let i = h1idx + 1; i < classified.length; i++) {
        const l = classified[i];
        if (l.k === "blank" || l.k === "hr") continue;
        if (l.k === "blockquote") description = l.text;
        break;
      }
    }

    const { kanji, latinTitle } = parseTitle(fullTitle);

    // Split into H2 sections
    const sections: RawSection[] = [];
    let currentSection: RawSection | null = null;

    for (const line of classified) {
      if (line.k === "h2") {
        if (currentSection) sections.push(currentSection);
        currentSection = { heading: line.text, lines: [] };
      } else if (currentSection) {
        currentSection.lines.push(line);
      }
    }
    if (currentSection) sections.push(currentSection);

    // Parse each section
    const ingredientGroups: IngredientGroup[] = [];
    const steps: Step[] = [];
    const notes: string[] = [];
    const extraSections: ExtraSection[] = [];

    // Sections to skip in extra (they go to dedicated fields)
    const SKIP_SECTIONS = ["links", "🔗"];

    for (const sec of sections) {
      const heading = sec.heading.toLowerCase();

      // ── Ingredients ──────────────────────────────────────────────────────────
      if (heading.includes("ingrediente")) {
        // May have H3 sub-groups
        let currentGroup: IngredientGroup | null = null;

        const flushGroup = () => {
          if (currentGroup && currentGroup.items.length > 0) {
            ingredientGroups.push(currentGroup);
          }
        };

        let groupLines: LineKind[] = [];
        let hasH3 = sec.lines.some((l) => l.k === "h3");

        if (!hasH3) {
          // Flat ingredient table — single unnamed group
          const items = parseIngredientTable(sec.lines);
          if (items.length > 0) {
            ingredientGroups.push({ title: "", items });
          }
        } else {
          for (const line of sec.lines) {
            if (line.k === "h3") {
              if (currentGroup) {
                currentGroup.items = parseIngredientTable(groupLines);
                flushGroup();
                groupLines = [];
              }
              currentGroup = { title: (line as { k: "h3"; text: string }).text, items: [] };
            } else {
              groupLines.push(line);
            }
          }
          if (currentGroup) {
            currentGroup.items = parseIngredientTable(groupLines);
            flushGroup();
          }
        }
        continue;
      }

      // ── Preparation steps ─────────────────────────────────────────────────
      if (heading.includes("preparo") || heading.includes("modo")) {
        let stepNum = 0;
        let currentStep: Step | null = null;
        // Track sub-item numbering within an H3 block
        let subItemNum = 0;

        const flushStep = () => {
          if (currentStep) {
            currentStep.text = currentStep.text.trim();
            steps.push(currentStep);
          }
        };

        const appendLine = (html: string) => {
          if (currentStep) {
            currentStep.text += (currentStep.text ? "\n" : "") + html;
          }
        };

        for (const line of sec.lines) {
          if (line.k === "h3") {
            flushStep();
            stepNum++;
            subItemNum = 0;
            // Strip leading "1. " numbering from H3 titles
            const raw = (line as { k: "h3"; text: string }).text.replace(/^\d+\.\s*/, "");
            currentStep = { num: stepNum, title: renderInline(raw), text: "" };
          } else if (line.k === "ordered") {
            const l = line as { k: "ordered"; num: number; text: string };
            if (!currentStep) {
              // Flat mode: no H3 grouping — each ordered item is its own step
              steps.push({ num: l.num, title: "", text: renderInline(l.text) });
            } else {
              // H3 mode: ordered items are sub-steps within the current H3
              subItemNum++;
              appendLine(`<span class="sub-item"><span class="sub-num">${subItemNum}.</span> ${renderInline(l.text)}</span>`);
            }
          } else if (line.k === "unordered") {
            const text = renderInline((line as { k: "unordered"; text: string }).text);
            if (currentStep) {
              appendLine(`<span class="sub-item"><span class="sub-bullet">—</span> ${text}</span>`);
            }
          } else if (line.k === "callout-tip") {
            const text = renderInline((line as { k: "callout-tip"; text: string }).text);
            if (currentStep) {
              appendLine(`<span class="tip">💡 ${text}</span>`);
            }
          } else if (line.k === "callout-warn") {
            const text = renderInline((line as { k: "callout-warn"; text: string }).text);
            if (currentStep) {
              appendLine(`<span class="warn">⚠️ ${text}</span>`);
            }
          } else if (line.k === "text") {
            const text = renderInline((line as { k: "text"; text: string }).text);
            if (currentStep && text) {
              appendLine(`<span class="step-text">${text}</span>`);
            }
          } else if (line.k === "blockquote") {
            const text = renderInline((line as { k: "blockquote"; text: string }).text);
            if (currentStep && text) {
              appendLine(`<span class="step-text">${text}</span>`);
            }
          }
          // blank / hr / h2 — intentionally ignored inside step section
        }
        flushStep();
        continue;
      }

      // ── Notes ────────────────────────────────────────────────────────────
      if (heading.includes("nota") || heading.includes("variações") || heading.includes("variacoes")) {
        for (const line of sec.lines) {
          if (line.k === "unordered") {
            const text = renderInline((line as { k: "unordered"; text: string }).text);
            if (text) notes.push(text);
          } else if (line.k === "text") {
            const text = renderInline((line as { k: "text"; text: string }).text);
            if (text) notes.push(text);
          }
        }
        continue;
      }

      // ── Skip links section ───────────────────────────────────────────────
      if (SKIP_SECTIONS.some((s) => heading.includes(s))) continue;

      // ── Extra sections (Forno, Resfriamento, Variações, etc.) ────────────
      extraSections.push({
        title: sec.heading,
        html: renderExtraSectionHtml(sec.lines),
      });
    }

    return {
      sourcePath: file.path,
      fullTitle,
      kanji,
      latinTitle,
      description,
      frontmatter,
      ingredientGroups,
      steps,
      notes,
      extraSections,
    };
  }
}
