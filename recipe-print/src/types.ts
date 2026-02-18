export interface RecipeFrontmatter {
  cuisine: string;
  serves: number | null;
  time: string;
  source: string | null;
  dateAdded: string | null;
}

export interface Ingredient {
  qty: string;
  name: string;
}

export interface IngredientGroup {
  title: string;
  items: Ingredient[];
}

export interface Step {
  num: number;
  title: string;
  text: string;
}

export interface RecipeData {
  /** Raw file path for Obsidian API */
  sourcePath: string;
  /** Full H1 title, may include kanji + romanized: "親子丼 Oyakodon" */
  fullTitle: string;
  /** Kanji portion only, if present: "親子丼" */
  kanji: string | null;
  /** Romanized/Latin title: "Oyakodon" */
  latinTitle: string;
  /** Blockquote description under H1 */
  description: string;
  frontmatter: RecipeFrontmatter;
  ingredientGroups: IngredientGroup[];
  steps: Step[];
  notes: string[];
  /** Content of extra sections: Forno, Resfriamento, Variações — rendered as plain HTML snippets */
  extraSections: ExtraSection[];
}

export interface ExtraSection {
  title: string;
  /** pre-rendered HTML string for the section body */
  html: string;
}
