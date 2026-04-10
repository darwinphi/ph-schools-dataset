import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const metaPath = resolve(rootDir, "dataset-meta.json");

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function sha256Hex(value) {
  return createHash("sha256").update(value).digest("hex");
}

function normalizeVersionTag(input) {
  if (!input) {
    return undefined;
  }
  return input.startsWith("v") ? input : `v${input}`;
}

function parseArgs(argv) {
  const arg = argv[0];
  return {
    dataVersion: normalizeVersionTag(arg)
  };
}

function assertRecordArray(records) {
  if (!Array.isArray(records)) {
    throw new Error("Expected source dataset JSON to be an array.");
  }
}

async function main() {
  const { dataVersion } = parseArgs(process.argv.slice(2));
  const metaRaw = await readFile(metaPath, "utf8");
  const meta = JSON.parse(metaRaw);

  if (typeof meta.sourceFile !== "string" || meta.sourceFile.trim().length === 0) {
    throw new Error("dataset-meta.json must include a non-empty sourceFile.");
  }

  const sourcePath = resolve(rootDir, meta.sourceFile);
  const sourceRaw = await readFile(sourcePath, "utf8");
  const records = JSON.parse(sourceRaw);
  assertRecordArray(records);

  const nextMeta = {
    datasetName: meta.datasetName,
    schoolYear: meta.schoolYear,
    sourceOrganization: meta.sourceOrganization,
    sourceFile: meta.sourceFile,
    recordCount: records.length,
    sha256: sha256Hex(sourceRaw),
    publishedDate: todayIsoDate(),
    dataVersion: dataVersion ?? meta.dataVersion
  };

  await writeFile(metaPath, `${JSON.stringify(nextMeta, null, 2)}\n`, "utf8");

  console.log(`Updated ${metaPath}`);
  console.log(`sourceFile: ${nextMeta.sourceFile}`);
  console.log(`recordCount: ${nextMeta.recordCount}`);
  console.log(`sha256: ${nextMeta.sha256}`);
  console.log(`publishedDate: ${nextMeta.publishedDate}`);
  console.log(`dataVersion: ${nextMeta.dataVersion}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
