/**
 * Accent- and case-insensitive search helpers for Vietnamese text.
 * "Sài Gòn", "sai gon" and "SÀI GÒN" all normalize to "sai gon".
 */

// Every precomposed Vietnamese letter with a diacritic, lower and upper case, and the base letter it folds to.
// Used on both sides of a search: in JavaScript for the query, and in SQL `translate()` for the stored text.
const GROUPS: Array<[string, string]> = [
  ["àáạảãâầấậẩẫăằắặẳẵÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴ", "a"],
  ["èéẹẻẽêềếệểễÈÉẸẺẼÊỀẾỆỂỄ", "e"],
  ["ìíịỉĩÌÍỊỈĨ", "i"],
  ["òóọỏõôồốộổỗơờớợởỡÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠ", "o"],
  ["ùúụủũưừứựửữÙÚỤỦŨƯỪỨỰỬỮ", "u"],
  ["ỳýỵỷỹỲÝỴỶỸ", "y"],
  ["đĐ", "d"],
];

/** Characters `translate()` replaces… */
export const FOLD_FROM = GROUPS.map(([chars]) => chars).join("");
/** …and their replacements, position by position. */
export const FOLD_TO = GROUPS.map(([chars, base]) => base.repeat([...chars].length)).join("");

const FOLD_MAP = new Map<string, string>();
{
  const from = [...FOLD_FROM];
  const to = [...FOLD_TO];
  from.forEach((char, index) => FOLD_MAP.set(char, to[index]));
}

/** Lower case, no diacritics, single spaces. Mirrors the SQL expression in `foldedSql`. */
export function foldForSearch(value: string): string {
  return [...value.normalize("NFC")]
    .map((char) => FOLD_MAP.get(char) ?? char)
    .join("")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Cleans the admin's keyword list: comma or newline separated, trimmed, de-duplicated
 * (ignoring accents and case), stored as "Sài Gòn, Hồ Chí Minh". Returns null when empty.
 */
export function normalizeKeywords(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const seen = new Set<string>();
  const keywords: string[] = [];
  for (const part of raw.normalize("NFC").split(/[,\n;]/)) {
    const keyword = part.replace(/\s+/g, " ").trim();
    const key = foldForSearch(keyword);
    if (!keyword || seen.has(key)) continue;
    seen.add(key);
    keywords.push(keyword);
  }
  return keywords.length ? keywords.join(", ") : null;
}
