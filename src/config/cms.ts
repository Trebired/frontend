import { assertPlainObject, invalidConfig } from "./shared.js";
import type { NormalizedFrontendCmsConfig } from "./types/cms.js";
import { CMS_DEFAULT_SITE } from "./../cms/site.js";

const CMS_FIELDS = ["editorOrigins", "enabled", "mediaBase", "site"];
const ORIGIN_PATTERN = /^https?:\/\/[^/]+$/u;
const SITE_PATTERN = /^[a-z0-9][a-z0-9_-]*$/u;

const DISABLED_CMS_CONFIG: NormalizedFrontendCmsConfig = Object.freeze({
    editorOrigins: [],
    enabled: false,
    mediaBase: `/${CMS_DEFAULT_SITE}/`,
    site: CMS_DEFAULT_SITE,
}) as NormalizedFrontendCmsConfig;

function normalizeOrigins(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw invalidConfig("cms.editorOrigins must be an array of origins");
  return value.map((entry) => {
      const origin = String(entry || "").trim().replace(/\/+$/u, "");
      if (!ORIGIN_PATTERN.test(origin)) throw invalidConfig(`cms.editorOrigins has an invalid origin: ${String(entry)}`);
      return origin;
  });
}

function normalizeCmsConfig(value: unknown): NormalizedFrontendCmsConfig {
  if (value === undefined || value === false) return DISABLED_CMS_CONFIG;
  const source = assertPlainObject(value, "cms");
  if ("contentDir"in source) throw invalidConfig("cms.contentDir is now cms.site: the key of this site's content in the database, not a folder");
  const unknown = Object.keys(source).find((key) => !CMS_FIELDS.includes(key));
  if (unknown) throw invalidConfig(`cms.${unknown} is not supported`);
  const site = String(source.site ?? CMS_DEFAULT_SITE).trim();
  if (!SITE_PATTERN.test(site)) throw invalidConfig("cms.site must be lowercase letters, digits, - or _");
  return {
    editorOrigins: normalizeOrigins(source.editorOrigins),
    enabled: source.enabled === true,
    mediaBase: String(source.mediaBase ?? `/${site}/`),
    site,
  };
}

export { DISABLED_CMS_CONFIG, normalizeCmsConfig };
