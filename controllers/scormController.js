import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import ScormPackage from "../models/ScormPackage.js";
import Progress from "../models/Progress.js";
import { unzipAndParse } from "../utils/unzipScorm.js";

// __dirname workaround for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 📥 Upload SCORM
export const uploadScorm = async (req, res) => {
  console.log("📥 Upload route hit");
  console.log("File received:", req.file);

  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  try {
    // unzip + parse SCORM manifest
    const manifest = await unzipAndParse(req.file.path, path.join(__dirname, "../../public"));
    console.log("✅ Manifest parsed");
    // save SCORM package info in DB
    const pkg = new ScormPackage({
      filename: req.file.originalname,
      storagePath: `scorm/${Date.now()}/`,
      manifestJson: manifest
    });
    await pkg.save();
    res.json({ message: "Upload success", packageId: pkg._id, manifest });
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).json({ error: err.message });
  }
};

// 🚀 Launch SCORM
export const launchScorm = async (req, res) => {
  try {
   console.log("request params:", req.params); // Debugging
    const pkgId = req.params.id; 
    const pkg = await ScormPackage.findById(pkgId);
    if (!pkg) return res.status(404).send("Package not found");

    const manifest = pkg.manifestJson;
    const orgs = manifest.manifest.organizations;

    let launchHref = null;
    if (orgs?.organization?.item) {
      const item = orgs.organization.item;
      const resourceId = item.identifierref;
      const resources = manifest.manifest.resources.resource;
      const resArr = Array.isArray(resources) ? resources : [resources];
      const matched = resArr.find(r => r.identifier === resourceId);
      if (matched) launchHref = matched.href;
    }

    if (!launchHref) return res.status(400).send("Launch href not found in manifest");

    const wrapperHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>SCORM Player</title>
        <script>
          window.API = {
            LMSInitialize: () => "true",
            LMSFinish: () => "true",
            LMSGetValue: key => "",
            LMSSetValue: (key, value) => {
              parent.postMessage({ type: "scorm-set", key, value }, "*");
              return "true";
            },
            LMSCommit: () => {
              parent.postMessage({ type: "scorm-commit" }, "*");
              return "true";
            }
          };
        </script>
      </head>
      <body style="margin:0;">
        <iframe src="/${pkg.storagePath}${launchHref}" width="100%" height="100%" frameborder="0"></iframe>
      </body>
      </html>
    `;

    res.send(wrapperHtml);
  } catch (err) {
    console.error("launchScorm error:", err);
    res.status(500).send("Server error");
  }
};


// 💾 Commit Progress
export const commitProgress = async (req, res) => {
  try {
    const { packageId, userId, progress } = req.body;
    if (!packageId || !userId) {
      return res.status(400).json({ error: "packageId + userId required" });
    }
    let pr = await Progress.findOne({ user: userId, scormPackage: packageId });
    if (!pr) {
      pr = new Progress({ user: userId, scormPackage: packageId });
    }
    pr.cmiData = progress;
    if (progress.status) pr.lastStatus = progress.status;
    if (progress.score) pr.lastScore = Number(progress.score);
    await pr.save();
    return res.json({ success: true });

  } catch (err) {

    console.error("commitProgress error:", err);

    res.status(500).json({ error: err.message });

  }

}
