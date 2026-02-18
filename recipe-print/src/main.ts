import { Plugin, Notice } from "obsidian";
import type { TFile } from "obsidian";
import { RecipeParser } from "./RecipeParser";
import { HtmlGenerator } from "./HtmlGenerator";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export default class RecipePrintPlugin extends Plugin {
  async onload() {
    this.addCommand({
      id: "export-recipe-to-print",
      name: "Export Recipe to Print",
      checkCallback: (checking: boolean) => {
        const file = this.app.workspace.getActiveFile();
        if (!file) return false;

        const cache = this.app.metadataCache.getFileCache(file);
        const tags: unknown = cache?.frontmatter?.tags ?? [];
        const tagArray: string[] = Array.isArray(tags)
          ? (tags as string[])
          : typeof tags === "string"
          ? [tags]
          : [];

        if (!tagArray.includes("recipe")) return false;

        if (!checking) {
          this.exportRecipe(file);
        }
        return true;
      },
    });
  }

  async exportRecipe(file: TFile): Promise<void> {
    try {
      const parser = new RecipeParser(this.app);
      const data = await parser.parse(file);
      const html = new HtmlGenerator().generate(data);

      const tmpFile = path.join(
        os.tmpdir(),
        `recipe-${Date.now()}.html`
      );
      fs.writeFileSync(tmpFile, html, "utf-8");

      // Electron's shell is available in Obsidian desktop
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { shell } = require("electron") as typeof import("electron");
      const err = await shell.openPath(tmpFile);
      if (err) {
        new Notice(`Recipe Print: could not open browser — ${err}`);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      new Notice(`Recipe Print error: ${msg}`);
      console.error("[Recipe Print]", e);
    }
  }
}
