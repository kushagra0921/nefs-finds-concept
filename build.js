const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");

const archive = Buffer.from(fs.readFileSync("nefs-site.zip.b64", "utf8").trim(), "base64");
const outDir = "site";
const sourcePrefix = "nefs-finds-concept/";
let offset = 0;
let extracted = 0;

while (offset + 30 <= archive.length && archive.readUInt32LE(offset) === 0x04034b50) {
  const method = archive.readUInt16LE(offset + 8);
  const compressedSize = archive.readUInt32LE(offset + 18);
  const nameLength = archive.readUInt16LE(offset + 26);
  const extraLength = archive.readUInt16LE(offset + 28);
  const name = archive.toString("utf8", offset + 30, offset + 30 + nameLength);
  const dataStart = offset + 30 + nameLength + extraLength;
  const compressed = archive.subarray(dataStart, dataStart + compressedSize);
  const data = method === 0 ? compressed : method === 8 ? zlib.inflateRawSync(compressed) : null;

  if (!data) throw new Error(`Unsupported ZIP compression method ${method} in ${name}`);

  // Accept both the root-level three-file bundle and the full folder-wrapped archive.
  const relative = name.startsWith(sourcePrefix) ? name.slice(sourcePrefix.length) : name;
  const destinationPath = path.normalize(relative);
  if (destinationPath.startsWith("..") || path.isAbsolute(destinationPath)) {
    throw new Error(`Unsafe archive path: ${name}`);
  }

  if (relative && !name.endsWith("/")) {
    const destination = path.join(outDir, destinationPath);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, data);
    extracted++;
  }
  offset = dataStart + compressedSize;
}

if (!extracted || !fs.existsSync(path.join(outDir, "index.html"))) {
  throw new Error("Archive extraction failed: site/index.html was not created.");
}
console.log(`Extracted ${extracted} site files into ${outDir}/`);
