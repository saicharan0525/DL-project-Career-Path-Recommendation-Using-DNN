import * as tf from "@tensorflow/tfjs";

export const INTERESTS = [
  "AI",
  "Web Development",
  "Data Science",
  "Cyber Security",
  "Core",
];

export const EDUCATION_STATUSES = [
  "Pursuing",
  "Graduated",
  "Looking for Job",
];

export const BRANCHES = [
  "CSE",
  "IT",
  "ECE",
  "MECH",
  "CIVIL",
];

export const SKILLS = [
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

export const CAREERS = [
  "ML Engineer",
  "Web Developer",
  "Data Scientist",
  "Cyber Security",
  "Software Developer",
];

export interface CareerPrediction {
  career: string;
  confidence: number;
}

export interface PredictionResult {
  topPredictions: CareerPrediction[];
}

class CareerModelService {
  private model: tf.LayersModel | null = null;
  private isTraining = false;

  constructor() {
    this.initializeModel();
  }

  private initializeModel() {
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

    model.add(tf.layers.dropout({ rate: 0.2 }));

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

    this.model = model;
  }

  private encodeFeatures(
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

    // CGPA is on a 0-10 scale.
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
        normalizedSkills.includes(item.trim().toLowerCase()) ? 1 : 0
      );
    });

    return features;
  }

  private parseCsvLine(line: string): string[] {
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

  private async loadDataset(): Promise<{
    trainData: number[][];
    labels: number[][];
  }> {
    const response = await fetch("/datasets/career_dataset.csv");

    if (!response.ok) {
      throw new Error(
        "Could not load /datasets/career_dataset.csv. Create the file under public/datasets/."
      );
    }

    const csv = await response.text();
    const rows = csv
      .replace(/\r/g, "")
      .split("\n")
      .map((row) => row.trim())
      .filter(Boolean);

    if (rows.length < 2) {
      throw new Error("career_dataset.csv must contain a header and data rows.");
    }

    rows.shift();

    const trainData: number[][] = [];
    const labels: number[][] = [];

    for (const row of rows) {
      const cols = this.parseCsvLine(row);

      if (cols.length < 15) {
        continue;
      }

      const cgpa = Number.parseFloat(cols[0]);

      if (!Number.isFinite(cgpa)) {
        continue;
      }

      const education = cols[1];
      const branch = cols[2];
      const interest = cols[3];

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

      const career = cols[14];
      const careerIndex = CAREERS.indexOf(career);

      if (careerIndex < 0) {
        continue;
      }

      trainData.push(
        this.encodeFeatures(
          cgpa,
          education,
          branch,
          interest,
          skills
        )
      );

      const label = new Array(CAREERS.length).fill(0);
      label[careerIndex] = 1;
      labels.push(label);
    }

    if (trainData.length === 0) {
      throw new Error(
        "No valid training rows were found in career_dataset.csv."
      );
    }

    return { trainData, labels };
  }

  async trainModel(
    onEpochEnd?: (epoch: number, logs?: tf.Logs) => void
  ): Promise<void> {
    if (!this.model || this.isTraining) {
      return;
    }

    this.isTraining = true;

    let xs: tf.Tensor2D | null = null;
    let ys: tf.Tensor2D | null = null;

    try {
      const dataset = await this.loadDataset();

      xs = tf.tensor2d(dataset.trainData);
      ys = tf.tensor2d(dataset.labels);

      await this.model.fit(xs, ys, {
        epochs: 100,
        batchSize: Math.min(16, dataset.trainData.length),
        shuffle: true,
        validationSplit: dataset.trainData.length >= 10 ? 0.2 : 0,
        callbacks: {
          onEpochEnd: async (epoch, logs) => {
            onEpochEnd?.(epoch, logs);
            await tf.nextFrame();
          },
        },
      });
    } finally {
      xs?.dispose();
      ys?.dispose();
      this.isTraining = false;
    }
  }

  async predict(
    cgpa: number,
    education: string,
    branch: string,
    interest: string,
    skillsStr: string
  ): Promise<PredictionResult> {
    if (!this.model) {
      throw new Error("Model not initialized.");
    }

    const safeCgpa = Number(cgpa);

    if (
      !Number.isFinite(safeCgpa) ||
      safeCgpa < 0 ||
      safeCgpa > 10
    ) {
      throw new Error("CGPA must be between 0 and 10.");
    }

    const skillsArr = skillsStr
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    const features = this.encodeFeatures(
      safeCgpa,
      education,
      branch,
      interest,
      skillsArr
    );

    const input = tf.tensor2d([features]);
    const prediction = this.model.predict(input) as tf.Tensor;
    const data = await prediction.data();

    const predictions = Array.from(data)
      .map((confidence, index) => ({
        career: CAREERS[index],
        confidence,
      }))
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 3);

    input.dispose();
    prediction.dispose();

    return {
      topPredictions: predictions,
    };
  }

  async saveModel(): Promise<void> {
    if (!this.model) {
      return;
    }

    await this.model.save("localstorage://career-model");
  }

  async loadModel(): Promise<void> {
    try {
      const loadedModel = await tf.loadLayersModel(
        "localstorage://career-model"
      );

      const inputSize =
        1 +
        EDUCATION_STATUSES.length +
        BRANCHES.length +
        INTERESTS.length +
        SKILLS.length;

      const actualInputShape = loadedModel.inputs[0]?.shape ?? [];
      const compatible =
        actualInputShape.length === 2 &&
        actualInputShape[1] === inputSize;

      if (!compatible) {
        loadedModel.dispose();
        console.warn("Saved model has an incompatible input shape.");
        return;
      }

      loadedModel.compile({
        optimizer: tf.train.adam(0.001),
        loss: "categoricalCrossentropy",
        metrics: ["accuracy"],
      });

      this.model = loadedModel;
      console.log("Saved career model loaded.");
    } catch {
      console.log("No saved career model found. Train a new model.");
    }
  }
}

export const careerModelService = new CareerModelService();
