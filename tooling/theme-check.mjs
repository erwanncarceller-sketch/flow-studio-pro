#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import path from "node:path";
import { factoryRoot, listThemes } from "./lib/factory-core.mjs";
import { applyThemeToCss, contrastPairs, loadTheme, renderThemeCss, themeEnd, themeStart, validateTheme } from "./lib/themes.mjs";

async function main() {
  const errors = [];
  const themes = await listThemes();
  if (!themes.includes("default")) errors.push("le thème default est obligatoire");
  if (themes.length < 5 || themes.length > 8) errors.push(`5 à 8 thèmes attendus, ${themes.length} trouvés`);
  for (const id of themes) {
    try {
      errors.push(...validateTheme(await loadTheme(id), id));
    } catch (error) {
      errors.push(`thème ${id} illisible : ${error.message}`);
    }
  }
  // Le thème par défaut doit reproduire le gabarit : bloc de tokens et branding.json identiques.
  const css = (await readFile(path.join(factoryRoot, "templates/base-next/app/globals.css"), "utf8")).replaceAll("\r\n", "\n");
  const branding = JSON.parse(await readFile(path.join(factoryRoot, "templates/base-next/branding.json"), "utf8"));
  if (errors.length === 0) {
    const defaults = await loadTheme("default");
    const start = css.indexOf(themeStart);
    const end = css.indexOf(themeEnd);
    if (start === -1 || end === -1 || css.slice(start, end + themeEnd.length) !== renderThemeCss(defaults)) {
      errors.push("le bloc theme:start/theme:end de globals.css diffère du thème default");
    }
    if (applyThemeToCss(css, defaults) !== css) errors.push("l'application du thème default modifie globals.css");
    if (JSON.stringify(branding.colors) !== JSON.stringify(defaults.colors) || JSON.stringify(branding.typography) !== JSON.stringify(defaults.typography)) {
      errors.push("branding.json diffère du thème default");
    }
    for (const id of themes) {
      const lowest = Math.min(...contrastPairs((await loadTheme(id)).colors).map((pair) => pair.ratio));
      console.log(`  ${id} : contraste minimal ${lowest.toFixed(2)}:1`);
    }
  }
  if (errors.length > 0) {
    for (const error of errors) console.error(`- ${error}`);
    throw new Error(`${errors.length} erreur(s) dans les thèmes.`);
  }
  console.log(`Thèmes valides : ${themes.length} (${themes.join(", ")}), contraste AA vérifié.`);
}

main().catch((error) => {
  console.error(`Échec thèmes : ${error.message}`);
  process.exitCode = 1;
});
