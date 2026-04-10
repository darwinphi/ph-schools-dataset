import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const metaPath = resolve(rootDir, "dataset-meta.json");

function sha256Hex(value) {
  return createHash("sha256").update(value).digest("hex");
}

function assertNonEmptyString(value, field) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`dataset-meta.json field ${field} must be a non-empty string.`);
  }
}

async function main() {
  const metaRaw = await readFile(metaPath, "utf8");
  const meta = JSON.parse(metaRaw);

  assertNonEmptyString(meta.datasetName, "datasetName");
  assertNonEmptyString(meta.schoolYear, "schoolYear");
  assertNonEmptyString(meta.sourceOrganization, "sourceOrganization");
  assertNonEmptyString(meta.sourceFile, "sourceFile");
  assertNonEmptyString(meta.sha256, "sha256");
  assertNonEmptyString(meta.publishedDate, "publishedDate");
  assertNonEmptyString(meta.dataVersion, "dataVersion");

  if (typeof meta.recordCount !== "number" || !Number.isInteger(meta.recordCount) || meta.recordCount < 0) {
    throw new Error("dataset-meta.json field recordCount must be a non-negative integer.");
  }

  const sourcePath = resolve(rootDir, meta.sourceFile);
  const sourceRaw = await readFile(sourcePath, "utf8");
  const records = JSON.parse(sourceRaw);

  if (!Array.isArray(records)) {
    throw new Error("Source dataset JSON must be an array.");
  }

  const actualChecksum = sha256Hex(sourceRaw);

  if (actualChecksum !== String(meta.sha256).toLowerCase()) {
    throw new Error(
      `Checksum mismatch: dataset-meta.json has ${meta.sha256}, actual is ${actualChecksum}.`
    );
  }

  if (records.length !== meta.recordCount) {
    throw new Error(
      `Record count mismatch: dataset-meta.json has ${meta.recordCount}, actual is ${records.length}.`
    );
  }

  console.log(`Validated dataset: ${meta.sourceFile}`);
  console.log(`recordCount: ${records.length}`);
  console.log(`sha256: ${actualChecksum}`);
  console.log(`dataVersion: ${meta.dataVersion}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
