import express from "express";
import { createServer as createViteServer } from "vite";
import * as tf from "@tensorflow/tfjs";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs/promises";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INTERESTS = [
  "AI",
  "Web Development",
  "Data Science",
  "Cyber Security",
  "Core",
];

const EDUCATION_STATUSES = [
  "Pursuing",
  "Graduated",
  "Looking for Job",
];

const BRANCHES = [
  "CSE",
  "IT",
  "ECE",
  "MECH",
  "CIVIL",
];

const SKILLS = [
  "Python",
  "JavaScript",
  "React",
  "TensorFlow",
  "SQL",
  "AWS",
  "Docker",
  "Java",
  "C++",
  "Figma",
];

const CAREERS = [
  "ML Engineer",
  "Web Developer",
  "Data Scientist",
  "Cyber Security",
  "Software Developer",
];

function encodeFeatures(
  cgpa: number,
  education: string,
  branch: string,
  interest: string,
  skillsArr: string[]
): number[] {
  const safeCgpa = Math.max(0, Math.min(10, Number(cgpa) || 0));
  const normalizedSkills = skillsArr.map((skill) =>
    skill.trim().toLowerCase()
  );

  const features: number[] = [];

  // CGPA uses a 0-10 scale.
  features.push(safeCgpa / 10);

  EDUCATION_STATUSES.forEach((status) => {
    features.push(status === education ? 1 : 0);
  });

  BRANCHES.forEach((item) => {
    features.push(item === branch ? 1 : 0);
  });

  INTERESTS.forEach((item) => {
    features.push(item === interest ? 1 : 0);
  });

  SKILLS.forEach((item) => {
    features.push(
      normalizedSkills.includes(item.toLowerCase()) ? 1 : 0
    );
  });

  return features;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (insideQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

async function loadTrainingData(csvPath: string) {
  const csv = await fs.readFile(csvPath, "utf8");

  const rows = csv
    .replace(/\r/g, "")
    .split("\n")
    .map((row) => row.trim())
    .filter(Boolean);

  if (rows.length < 2) {
    throw new Error("career_dataset.csv has no training rows.");
  }

  rows.shift();

  const trainData: number[][] = [];
  const labels: number[][] = [];

  for (const row of rows) {
    const cols = parseCsvLine(row);

    if (cols.length < 15) continue;

    const cgpa = Number.parseFloat(cols[0]);
    const career = cols[14];
    const careerIndex = CAREERS.indexOf(career);

    if (!Number.isFinite(cgpa) || careerIndex < 0) continue;

    const skills: string[] = [];

    if (cols[4] === "1") skills.push("Python");
    if (cols[5] === "1") skills.push("JavaScript");
    if (cols[6] === "1") skills.push("React");
    if (cols[7] === "1") skills.push("TensorFlow");
    if (cols[8] === "1") skills.push("SQL");
    if (cols[9] === "1") skills.push("AWS");
    if (cols[10] === "1") skills.push("Docker");
    if (cols[11] === "1") skills.push("Java");
    if (cols[12] === "1") skills.push("C++");
    if (cols[13] === "1") skills.push("Figma");

    trainData.push(
      encodeFeatures(
        cgpa,
        cols[1],
        cols[2],
        cols[3],
        skills
      )
    );

    const label = new Array(CAREERS.length).fill(0);
    label[careerIndex] = 1;
    labels.push(label);
  }

  if (trainData.length === 0) {
    throw new Error("No valid training samples found in career_dataset.csv.");
  }

  return { trainData, labels };
}

function createModel() {
  const inputSize =
    1 +
    EDUCATION_STATUSES.length +
    BRANCHES.length +
    INTERESTS.length +
    SKILLS.length;

  const model = tf.sequential();

  model.add(
    tf.layers.dense({
      inputShape: [inputSize],
      units: 128,
      activation: "relu",
    })
  );

  model.add(tf.layers.dropout({ rate: 0.25 }));

  model.add(
    tf.layers.dense({
      units: 64,
      activation: "relu",
    })
  );

  model.add(
    tf.layers.dense({
      units: 32,
      activation: "relu",
    })
  );

  model.add(
    tf.layers.dense({
      units: CAREERS.length,
      activation: "softmax",
    })
  );

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  });

  return model;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT ?? 3000);

  app.use(express.json());

  let model: tf.LayersModel | null = null;
  let modelReady = false;

  const datasetPath = path.join(
    __dirname,
    "public",
    "datasets",
    "career_dataset.csv"
  );

  async function initializeModel() {
    console.log("Initializing server-side TensorFlow.js model...");

    try {
      const dataset = await loadTrainingData(datasetPath);

      const m = createModel();

      const xs = tf.tensor2d(dataset.trainData);
      const ys = tf.tensor2d(dataset.labels);

      await m.fit(xs, ys, {
        epochs: 50,
        batchSize: Math.min(16, dataset.trainData.length),
        shuffle: true,
        validationSplit: dataset.trainData.length >= 10 ? 0.2 : 0,
      });

      xs.dispose();
      ys.dispose();

      model = m;
      modelReady = true;

      console.log(
        `Server-side model ready. Training rows: ${dataset.trainData.length}`
      );
    } catch (error) {
      console.error("Server-side model initialization failed:", error);
      modelReady = false;
    }
  }

  await initializeModel();

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      modelReady,
      cgpaScale: "0-10",
    });
  });

  app.post("/api/predict", async (req, res) => {
    try {
      const { cgpa, education, branch, interest, skills } = req.body ?? {};

      const numericCgpa = Number(cgpa);

      if (
        !Number.isFinite(numericCgpa) ||
        numericCgpa < 0 ||
        numericCgpa > 10
      ) {
        return res.status(400).json({
          error: "CGPA must be a number between 0 and 10.",
        });
      }

      if (!education || !branch || !interest) {
        return res.status(400).json({
          error: "Education, branch and interest are required.",
        });
      }

      if (!modelReady || !model) {
        return res.status(503).json({
          error:
            "Server model is not ready. Check whether career_dataset.csv exists and contains valid rows.",
        });
      }

      const skillsArr =
        typeof skills === "string"
          ? skills
              .split(",")
              .map((skill: string) => skill.trim())
              .filter(Boolean)
          : Array.isArray(skills)
          ? skills
          : [];

      const features = encodeFeatures(
        numericCgpa,
        education,
        branch,
        interest,
        skillsArr
      );

      const input = tf.tensor2d([features]);
      const prediction = model.predict(input) as tf.Tensor;
      const values = await prediction.data();

      const predictions = Array.from(values)
        .map((confidence, index) => ({
          career: CAREERS[index],
          confidence,
        }))
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 3);

      input.dispose();
      prediction.dispose();

      return res.json({
        topPredictions: predictions,
      });
    } catch (error: any) {
      console.error("Prediction API error:", error);

      return res.status(500).json({
        error: error?.message ?? "Prediction failed.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
      },
      appType: "spa",
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");

    app.use(express.static(distPath));

    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Fatal server error:", error);
  process.exit(1);
});
