/**
 * Shared `{{key}}` merge-variable helpers — used by the Email, SMS and
 * WhatsApp composers so template personalization (first name, discount
 * code, WhatsApp's numbered {{1}}/{{2}} parameters, …) is detected and
 * filled the same way everywhere, and a send is blocked while any
 * variable is still unresolved.
 */

/** Distinct `{{key}}` tokens in a string, in first-seen order. */
export function templateVariables(text: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)) {
    if (!seen.has(m[1])) {
      seen.add(m[1]);
      found.push(m[1]);
    }
  }
  return found;
}

/** Union of variables across several template strings (subject, preview text, blocks…). */
export function templateVariablesIn(texts: (string | undefined)[]): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  for (const t of texts) {
    if (!t) continue;
    for (const key of templateVariables(t)) {
      if (!seen.has(key)) {
        seen.add(key);
        found.push(key);
      }
    }
  }
  return found;
}

/** Substitutes `{{key}}` with `values[key]`; leaves the token as-is if unfilled. */
export function fillTemplate(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_, key) => values[key]?.trim() || `{{${key}}}`);
}

export function allVariablesFilled(keys: string[], values: Record<string, string>): boolean {
  return keys.every((k) => (values[k] ?? "").trim().length > 0);
}
