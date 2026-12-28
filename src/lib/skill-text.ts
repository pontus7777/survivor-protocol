import type { Skill } from "./types";

export interface TextPart {
  text: string;
  /** Color code used by the game: damage, utility, healing, health, void. */
  tone?: string;
  keyword?: string;
  /** Damage per hit as multiples of the survivor's damage, such as 3x[0.8] or a [2.4, 14] range. */
  hits?: number;
  factors?: number[];
}

/** These hit with their own damage stat, not the survivor's. */
const ownDamage = ["TR12 Gauss Auto-Turret", "TR58 Carbonizer Turret", "CMD-SWARM"];

export function parseSkillText({ name, text }: Pick<Skill, "name" | "text">): TextPart[] {
  const pieces = text.split(/(\{[^}]*\})/).filter(Boolean);
  return pieces.map((piece, i) => {
    if (!piece.startsWith("{")) return { text: piece };
    const [tone, shown, keyword] = piece.slice(1, -1).split("|");
    const part: TextPart = { text: shown, tone, keyword };
    const context = shown + (pieces[i + 1] ?? "");
    const m = context.match(/^(?:deals )?(?:(\d+)x)?([\d,]+)%?(?:-([\d,]+))?% (?:base )?damage/);
    if (tone === "d" && m && !ownDamage.includes(name)) {
      if (m[1]) part.hits = Number(m[1]);
      part.factors = [m[2], m[3]]
        .filter(Boolean)
        .map((n) => Number(n.replaceAll(",", "")) / 100);
    }
    return part;
  });
}

export const keywordsIn = (skill: Skill): string[] => [
  ...new Set(
    [skill, ...(skill.forms ?? [])]
      .flatMap(parseSkillText)
      .flatMap((p) => (p.keyword ? [p.keyword] : [])),
  ),
];
