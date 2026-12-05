type CodeTokenType = "key" | "literal" | "number" | "punctuation" | "string";

type CodeToken = {
  text: string;
  type: CodeTokenType | "";
};

type CodeTokenPalette = Record<CodeTokenType, string>;

const CODE_TOKEN_TYPES: readonly CodeTokenType[] = Object.freeze(["key", "literal", "number", "punctuation", "string"]);

const CODE_TOKEN_PALETTE: Readonly<Record<"dark"|"light", CodeTokenPalette>> = Object.freeze({
    dark: Object.freeze({ key: "#9CDCFE", literal: "#569CD6", number: "#B5CEA8", punctuation: "#D4D4D4", string: "#CE9178" }),
    light: Object.freeze({ key: "#0451A5", literal: "#0000FF", number: "#098658", punctuation: "#000000", string: "#A31515" }),
});

const JSON_NUMBER = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/u;
const JSON_LITERAL = /^(?:true|false|null)\b/u;
const JSON_PUNCTUATION = "{}[],:";

function readJsonString(source: string, start: number) {
  let index = start + 1;
  while (index < source.length) {
    const char = source[index];
    if (char === "\\") index += 2;
    else if (char === "\"" || char === "\n") return index + 1;
    else index += 1;
  }
  return source.length;
}

function isJsonKey(source: string, end: number) {
  let index = end;
  while (index < source.length && /\s/u.test(source[index])) index += 1;
  return source[index] === ":";
}

function pushToken(tokens: CodeToken[], text: string, type: CodeToken["type"]) {
  const last = tokens[tokens.length - 1];
  if (last && last.type === type) last.text += text;
  else tokens.push({ text, type });
}

function jsonTokenAt(source: string, index: number): [number, CodeToken["type"]] {
  const char = source[index];
  if (char === "\"") {
    const end = readJsonString(source, index);
    return [end, isJsonKey(source, end) ? "key" : "string"];
  }
  if (JSON_PUNCTUATION.includes(char)) return [index + 1, "punctuation"];
  const rest = source.slice(index, index + 32);
  const number = JSON_NUMBER.exec(rest);
  if (number) return [index + number[0].length, "number"];
  const literal = JSON_LITERAL.exec(rest);
  if (literal) return [index + literal[0].length, "literal"];
  return [index + 1, ""];
}

function tokenizeJson(source: string) {
  const tokens: CodeToken[] = [];
  let index = 0;
  while (index < source.length) {
    const [end, type] = jsonTokenAt(source, index);
    pushToken(tokens, source.slice(index, end), type);
    index = end;
  }
  return tokens;
}

const TOKENIZERS: Readonly<Record<string, (source:string)=>CodeToken[]>> = Object.freeze({
    json: tokenizeJson,
    jsonc: tokenizeJson,
});

function codeTokenizerFor(language: unknown) {
  return TOKENIZERS[String(language || "").trim().toLowerCase()] || null;
}

function tokenizeCode(source: string, language: unknown) {
  const tokenizer = codeTokenizerFor(language);
  return tokenizer ? tokenizer(String(source)) : null;
}

export { CODE_TOKEN_PALETTE, CODE_TOKEN_TYPES, codeTokenizerFor, tokenizeCode };
export type { CodeToken, CodeTokenPalette, CodeTokenType };
