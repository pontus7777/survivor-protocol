import type { Curve, ItemStat, StackType } from "./types";

export const stackTypes: Record<StackType, { name: string; formula: string; plain: string }> = {
  linear: {
    name: "Linear",
    formula: "first copy + extra × (copies − 1)",
    plain: "Every copy adds the same amount.",
  },
  hyperbolic: {
    name: "Hyperbolic",
    formula: "1 − 1 ÷ (1 + listed amount × copies)",
    plain: "Every copy adds less than the last, and it never quite reaches 100%.",
  },
  reciprocal: {
    name: "Reciprocal",
    formula: "first copy ÷ copies",
    plain: "The number keeps shrinking, and the second copy makes the biggest difference.",
  },
  exponential: {
    name: "Exponential",
    formula: "first copy × change^(copies − 1)",
    plain: "Every copy multiplies what is there already.",
  },
  special: { name: "Special", formula: "", plain: "This one follows its own rule." },
  none: { name: "Doesn't stack", formula: "", plain: "Extra copies don't change this." },
};

export type CurveStat = ItemStat & { curve: Curve };
export const hasCurve = (stat: ItemStat): stat is CurveStat => stat.curve !== undefined;

/** The stat's value with this many copies (1 or more). */
export function valueAt({ type, first, step, power = 1, base = 0, max, maxCopies }: Curve, copies: number) {
  const n = Math.min(copies, maxCopies ?? copies);
  switch (type) {
    case "linear": {
      const value = first + step * (n - 1);
      return max === undefined ? value : Math.min(value, max);
    }
    case "hyperbolic":
      return 100 * (1 - 1 / (first + step * n) ** power);
    case "reciprocal":
      return base + first / (1 + step * (n - 1));
    case "exponential":
      return first * step ** (n - 1);
    case "reduction":
      return 100 * (1 - first * step ** (n - 1));
  }
}

export function formatValue(value: number, unit = "") {
  const size = Math.abs(value);
  const text = value.toLocaleString("en-US", {
    maximumFractionDigits: size >= 100 ? 0 : size >= 10 ? 1 : 2,
  });
  return unit === "" || unit.startsWith("%") ? text + unit : `${text} ${unit}`;
}
