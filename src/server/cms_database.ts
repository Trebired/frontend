import fs from "node:fs/promises";
import path from "node:path";
import { normalizeCmsDocument, serializeCmsDocument, type CmsDocument } from "./../cms/document.js";
import { FRONTEND_PREFIX } from "./../namespace/index.js";
import { CMS_DEFAULT_SITE } from "./../cms/site.js";

type CmsQuery = (text: string, params?: unknown[]) => Promise<Array<Record<string, any>>>;

type CmsMediaFile = { contentType: string; data: Uint8Array; name: string };

type CmsVersion = { message: string; publishedAt: string; publishedBy: string; version: number };

type CmsPublishInput = { document: CmsDocument; media: CmsMediaFile[]; message: string; publishedBy: string; site: string };

type CmsDatabaseSource = { databaseUrl?: string; site?: string };

const TABLES = {
  content: `${FRONTEND_PREFIX}_cms_content`,
  media: `${FRONTEND_PREFIX}_cms_media`,
  versions: `${FRONTEND_PREFIX}_cms_versions`,
};

const CMS_MEDIA_DIR = "media";

function cmsDatabaseSchema(): string[] {
  return [
    `create table if not exists ${TABLES.content} (site text primary key, version integer not null, document jsonb not null,
    published_at timestamptz not null default now(), published_by text)`,
    `create table if not exists ${TABLES.versions} (site text not null, version integer not null, document jsonb not null,
    message text, published_at timestamptz not null default now(), published_by text, primary key (site, version))`,
    `create table if not exists ${TABLES.media} (site text not null, name text not null, content_type text not null,
    data bytea not null, created_at timestamptz not null default now(), primary key (site, name))`,
  ];
}

async function ensureCmsSchema(query: CmsQuery): Promise<void> {
  for (const statement of cmsDatabaseSchema()) await query(statement);
}

function documentJson(document: CmsDocument): string {
  return serializeCmsDocument(normalizeCmsDocument(document));
}

async function nextVersion(query: CmsQuery, site: string): Promise<number> {
  const rows = await query(`select max(version) as version from ${TABLES.versions} where site = $1`, [site]);
  return (Number(rows[0]?.version) || 0) + 1;
}

async function publishCmsContent(query: CmsQuery, input: CmsPublishInput): Promise<number> {
  await ensureCmsSchema(query);
  const version = await nextVersion(query, input.site);
  const json = documentJson(input.document);
  for (const file of input.media) {
    await query(
      `insert into ${TABLES.media} (site, name, content_type, data) values ($1, $2, $3, $4) on conflict (site, name) do nothing`,
      [input.site, file.name, file.contentType, file.data],
    );
  }
  await query(
    `insert into ${TABLES.versions} (site, version, document, message, published_by) values ($1, $2, $3::jsonb, $4, $5)`,
    [input.site, version, json, input.message, input.publishedBy],
  );
  await query(
    `insert into ${TABLES.content} (site, version, document, published_at, published_by) values ($1, $2, $3::jsonb, now(), $4)
    on conflict (site) do update set version = excluded.version, document = excluded.document, published_at = now(),
    published_by = excluded.published_by`,
    [input.site, version, json, input.publishedBy],
  );
  return version;
}

async function tableExists(query: CmsQuery, table: string): Promise<boolean> {
  const rows = await query("select to_regclass($1) as found", [table]);
  return Boolean(rows[0]?.found);
}

async function readCmsContent(query: CmsQuery, site: string): Promise<{document:CmsDocument;version:number}|null> {
  if (!(await tableExists(query, TABLES.content))) return null;
  const rows = await query(`select version, document from ${TABLES.content} where site = $1`, [site]);
  if (!rows[0]) return null;
  const raw = typeof rows[0].document === "string" ? JSON.parse(rows[0].document) : rows[0].document;
  return { document: normalizeCmsDocument(raw), version: Number(rows[0].version) || 0 };
}

async function listCmsVersions(query: CmsQuery, site: string, limit = 30): Promise<CmsVersion[]> {
  if (!(await tableExists(query, TABLES.versions))) return [];
  const rows = await query(
    `select version, message, published_by, published_at from ${TABLES.versions} where site = $1 order by version desc limit $2`,
    [site, limit],
  );
  return rows.map((row) => ({
        message: String(row.message ?? ""),
        publishedAt: new Date(row.published_at).toISOString(),
        publishedBy: String(row.published_by ?? ""),
        version: Number(row.version) || 0,
  }));
}

async function readCmsVersion(query: CmsQuery, site: string, version: number): Promise<CmsDocument|null> {
  if (!(await tableExists(query, TABLES.versions))) return null;
  const rows = await query(`select document from ${TABLES.versions} where site = $1 and version = $2`, [site, version]);
  if (!rows[0]) return null;
  return normalizeCmsDocument(typeof rows[0].document === "string" ? JSON.parse(rows[0].document) : rows[0].document);
}

async function readCmsMediaNames(query: CmsQuery, site: string): Promise<Set<string>> {
  if (!(await tableExists(query, TABLES.media))) return new Set();
  const rows = await query(`select name from ${TABLES.media} where site = $1`, [site]);
  return new Set(rows.map((row) => String(row.name)));
}

async function withDatabase<T>(source: CmsDatabaseSource, run: (query: CmsQuery) => Promise<T>): Promise<T|null> {
  const url = source.databaseUrl ?? process.env.DATABASE_URL ?? "";
  if (!url) return null;
  const sql = new Bun.SQL(url);
  try {
    return await run(async(text, params = []) => (await sql.unsafe(text, params as any[])) as Array<Record<string, any>>);
  } finally {
    await sql.close();
  }
}

function sourceSite(source: CmsDatabaseSource): string {
  return source.site || CMS_DEFAULT_SITE;
}

async function readCmsDocument(source: CmsDatabaseSource = {}): Promise<CmsDocument> {
  const content = await withDatabase(source, (query) => readCmsContent(query, sourceSite(source)));
  return content?.document ?? normalizeCmsDocument({});
}

async function copyCmsMedia(source: CmsDatabaseSource, outDir: string, publicDir: string): Promise<number> {
  const target = path.join(outDir, publicDir.replace(/^\/+|\/+$/gu, ""), CMS_MEDIA_DIR);
  const written = await withDatabase(source, async(query) => {
      if (!(await tableExists(query, TABLES.media))) return 0;
      const rows = await query(`select name, data from ${TABLES.media} where site = $1`, [sourceSite(source)]);
      if (rows.length) await fs.mkdir(target, { recursive: true });
      for (const row of rows) await fs.writeFile(path.join(target, path.basename(String(row.name))), row.data as Uint8Array);
      return rows.length;
  });
  return written ?? 0;
}

export {
  CMS_MEDIA_DIR,
  cmsDatabaseSchema,
  copyCmsMedia,
  ensureCmsSchema,
  listCmsVersions,
  publishCmsContent,
  readCmsContent,
  readCmsDocument,
  readCmsMediaNames,
  readCmsVersion,
};
export type { CmsDatabaseSource, CmsMediaFile, CmsPublishInput, CmsQuery, CmsVersion };
