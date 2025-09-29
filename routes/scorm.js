import express from "express";
import multer from "multer";
import ScormPackage from "../models/ScormPackage.js";
import { launchScorm, commitProgress, uploadScorm } from "../controllers/scormController.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

console.log("✅ SCORM routes loaded");

// 📂 Upload SCORM
router.post("/", upload.single("file"), uploadScorm);

// 📦 Get all SCORM packages (for MyLearning list)
router.get("/packages", async (req, res) => {
  try {
    const pkgs = await ScormPackage.find().select("_id filename manifestJson");

    const formatted = pkgs.map(pkg => ({
      id: pkg._id.toString(), // frontend ke liye string
      title:
        pkg.manifestJson?.manifest?.organizations?.organization?.title ||
        pkg.filename,
      progress: 0, // TODO: user progress model se replace karna
    }));

    res.json(formatted);
  } catch (err) {
    console.error("❌ Error fetching packages:", err);
    res.status(500).json({ error: "Failed to fetch SCORM packages" });
  }
});

// ▶️ Launch specific SCORM package (FIXED_ID)
const FIXED_ID = "68d6bb006cb8e90bd44fa32f";

router.get(`/packages/${FIXED_ID}/launch`, (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>SCORM Player</title>
        <script>
          window.API = {
            LMSInitialize: () => "true",
            LMSFinish: () => "true",
            LMSGetValue: (key) => "",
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
      <body>
        <h2>✅ SCORM package launched successfully!</h2>
      </body>
    </html>
  `);
});

// 💾 Commit progress
router.post("/packages/progress", commitProgress);

export default router;
