import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Readable } from "node:stream";
import { v2 as cloudinary } from "cloudinary";

import { KYC_UPLOAD_DIR } from "../config/paths.js";

/*
|--------------------------------------------------------------------------
| KYC DOCUMENT STORAGE
|--------------------------------------------------------------------------
| Development: files go to uploads/kyc on this machine.
| Production:  when CLOUDINARY_URL is set, files go to Cloudinary as
|              private ("authenticated") raw files. A cloud server's own
|              disk is wiped on every deploy, so it can't hold them.
|
| Either way the browser never gets a direct link: it asks
| GET /api/kyc/documents/:farmerId/:docId/file, which checks permission
| and then streams the file through the server.
|
| storedName is what the database keeps for each document:
|   "<uuid>.pdf"                       -> a local file
|   "cld:farmfi/kyc/<uuid>.pdf"        -> a Cloudinary file
*/

const CLOUD_PREFIX = "cld:";
const CLOUD_FOLDER = "farmfi/kyc";

export const usingCloudinary = () => Boolean(process.env.CLOUDINARY_URL);

const isCloud = (storedName) => storedName.startsWith(CLOUD_PREFIX);
const publicIdOf = (storedName) => storedName.slice(CLOUD_PREFIX.length);
const localPath = (storedName) => path.join(KYC_UPLOAD_DIR, path.basename(storedName));

// The cloudinary SDK reads CLOUDINARY_URL from the environment on its own
const cloudOptions = { resource_type: "raw", type: "authenticated" };

/** Save an uploaded file's bytes and return its storedName. */
export const saveDocument = async (buffer, extension) => {
  const name = crypto.randomUUID() + extension;

  if (!usingCloudinary()) {
    await fs.promises.mkdir(KYC_UPLOAD_DIR, { recursive: true });
    await fs.promises.writeFile(localPath(name), buffer);
    return name;
  }

  const publicId = `${CLOUD_FOLDER}/${name}`;
  await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { ...cloudOptions, public_id: publicId, overwrite: false },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
  return CLOUD_PREFIX + publicId;
};

/** Delete a stored file. Never throws: a leftover file is not worth failing a request over. */
export const removeDocument = (storedName) => {
  if (!storedName) return;
  if (isCloud(storedName)) {
    cloudinary.uploader
      .destroy(publicIdOf(storedName), { ...cloudOptions, invalidate: true })
      .catch((err) => console.error("Could not delete KYC file from Cloudinary:", err.message));
    return;
  }
  fs.promises.unlink(localPath(storedName)).catch(() => {});
};

/**
 * A readable stream of the file's bytes, or null if it no longer exists.
 */
export const openDocument = async (storedName) => {
  if (!isCloud(storedName)) {
    const file = localPath(storedName);
    return fs.existsSync(file) ? fs.createReadStream(file) : null;
  }

  // A signed delivery URL. It is only ever used here, server side.
  const url = cloudinary.url(publicIdOf(storedName), {
    ...cloudOptions,
    sign_url: true,
    secure: true
  });
  const response = await fetch(url);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Cloudinary answered ${response.status}`);
  return Readable.fromWeb(response.body);
};
