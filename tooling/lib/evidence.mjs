// Contrat de maturité : preuves exigées par statut (voir docs/QUALITY.md, « Maturité des patterns »).
export const evidenceKinds = ["keyboard", "reduced-motion", "contrast", "js-weight", "automated-test"];
export const requiredEvidence = {
  tested: ["automated-test", "keyboard", "reduced-motion"],
  stable: evidenceKinds
};

const safePath = (value) => typeof value === "string" && value.length > 0 && !/^([a-z]:)?[\\/]/i.test(value) && !value.split(/[\\/]/).includes("..");

// `fileExists(chemin relatif)` est injecté pour garder la fonction testable sans disque.
export function checkPatternEvidence(patterns, withoutKnownEvidence, fileExists) {
  const errors = [];
  const debt = new Set(withoutKnownEvidence);
  for (const pattern of patterns) {
    const required = requiredEvidence[pattern.status];
    const evidence = pattern.evidence;
    if (evidence !== undefined && !Array.isArray(evidence)) {
      errors.push(`preuves invalides pour ${pattern.id} : tableau attendu`);
      continue;
    }
    const entries = evidence ?? [];
    const kinds = new Set();
    for (const entry of entries) {
      const valid = entry && typeof entry === "object" && evidenceKinds.includes(entry.kind);
      if (!valid) {
        errors.push(`preuve de type inconnu pour ${pattern.id} : ${entry?.kind ?? "absent"}`);
        continue;
      }
      const hasRef = entry.ref !== undefined;
      const hasReason = typeof entry.notApplicable === "string" && entry.notApplicable.length >= 20;
      if (hasRef === hasReason) {
        errors.push(`preuve ${entry.kind} de ${pattern.id} : fournir soit ref, soit notApplicable (20 caractères minimum)`);
        continue;
      }
      if (hasRef && (!safePath(entry.ref) || !fileExists(entry.ref))) {
        errors.push(`preuve ${entry.kind} de ${pattern.id} : fichier absent ou chemin non sûr (${entry.ref})`);
        continue;
      }
      kinds.add(entry.kind);
    }
    if (!required) {
      if (debt.has(pattern.id)) errors.push(`${pattern.id} est listé « sans preuve connue » mais son statut ${pattern.status} n'exige pas de preuve`);
      continue;
    }
    const missing = required.filter((kind) => !kinds.has(kind));
    const proven = missing.length === 0;
    if (debt.has(pattern.id)) {
      if (entries.length > 0) errors.push(`${pattern.id} porte des preuves : le retirer de la liste « sans preuve connue »`);
    } else if (!proven) {
      errors.push(`statut ${pattern.status} sans preuve suffisante pour ${pattern.id} (manque : ${missing.join(", ")})`);
    }
  }
  const known = new Set(patterns.map((pattern) => pattern.id));
  for (const id of debt) if (!known.has(id)) errors.push(`liste « sans preuve connue » : pattern absent ${id}`);
  return errors;
}
