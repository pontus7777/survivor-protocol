import { round } from "@/lib/game";
import { parseSkillText } from "@/lib/skill-text";
import type { Skill } from "@/lib/types";

const tones: Record<string, string> = {
  d: "#f0cf62",
  u: "#8fcdec",
  h: "#8fe05c",
  hp: "#ff7a6b",
  v: "#f08bd0",
};

/** A skill's text in the game's colors. With a damage stat, it also shows what each hit deals. */
export function SkillText({ skill, damage }: { skill: Skill; damage?: number }) {
  return parseSkillText(skill).map((p, i) => (
    <span key={i} style={p.tone ? { color: tones[p.tone] } : undefined}>
      {p.text}
      {damage !== undefined && p.factors && (
        <b className="font-medium whitespace-nowrap text-ink">
          {" "}
          ({p.hits ? `${p.hits}×` : ""}
          {p.factors.map((f) => round(f * damage)).join("–")})
        </b>
      )}
    </span>
  ));
}

export function SkillIcon({ skill, className = "size-14" }: { skill: Skill; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={skill.icon} alt="" className={`shrink-0 object-contain ${className}`} />;
}
