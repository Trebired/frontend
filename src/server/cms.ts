import fs from "node:fs/promises";
import path from "node:path";
import { CMS_SCHEMA_PATH, cmsManifestJson } from "./../cms/manifest.js";
import type { CmsSchema } from "./../cms/schema.js";

async function writeCmsManifest(outDir: string, schema: CmsSchema, locales: string[]): Promise<string> {
  const target = path.join(outDir, CMS_SCHEMA_PATH);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, cmsManifestJson(schema, locales), "utf8");
  return target;
}

export { writeCmsManifest };
