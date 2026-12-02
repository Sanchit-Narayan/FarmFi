import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Project root (the folder with package.json). */
export const ROOT_DIR = path.resolve(here, "../..");

/** Where uploaded KYC documents are stored. Git-ignored, never served statically. */
export const KYC_UPLOAD_DIR =
  process.env.KYC_UPLOAD_DIR || path.join(ROOT_DIR, "uploads", "kyc");
