import AdmZip from "adm-zip";
import fs from "fs";
import path from "path";
import xml2js from "xml2js";

export async function unzipAndParse(zipFilePath, destFolder) {
  const zip = new AdmZip(zipFilePath);
  zip.extractAllTo(destFolder, true);

  // find manifest
  const manifestPath = path.join(destFolder, "imsmanifest.xml");
  if (!fs.existsSync(manifestPath)) {
    throw new Error("imsmanifest.xml not found in SCORM package");
  }

  const manifestXml = fs.readFileSync(manifestPath, "utf8");
  const manifest = await xml2js.parseStringPromise(manifestXml, {
    explicitArray: false,
    mergeAttrs: true,
  });

  return manifest;
}
