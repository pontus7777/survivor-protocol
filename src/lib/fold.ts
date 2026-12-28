/** Lowercase without accents or punctuation, so "N'kuhana" and "nkuhana" match in searches. */
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’.-]/g, "")
    .toLowerCase();
