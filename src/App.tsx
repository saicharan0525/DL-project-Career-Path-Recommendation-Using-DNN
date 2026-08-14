import React, { useEffect, useMemo, useState } from "react";
import {
  careerModelService,
  INTERESTS,
  EDUCATION_STATUSES,
  BRANCHES,
  SKILLS,
  PredictionResult,
} from "./services/careerModel";

import {
  Brain,
  GraduationCap,
  Target,
  TrendingUp,
  Loader2,
  Play,
  BookOpen,
  Briefcase,
  Code2,
  Cpu,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Globe,
  FileText,
  MessageSquare,
  Plus,
  Bot,
  Laptop,
  BarChart3,
  CalendarDays,
  Clock3,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Calculator,
} from "lucide-react";

import { motion, AnimatePresence } from "motion/react";

type Topic = {
  topic: string;
  hours: number;
  subtopics: string[];
  project?: string;
};

type CareerPlan = {
  description: string;
  icon: React.ReactNode;
  color: string;
  totalHours: number;
  durationWeeks: number;
  topics: Topic[];
  certifications: string[];
};

const CAREER_DETAILS: Record<
  string,
  {
    description: string;
    icon: React.ReactNode;
    color: string;
  }
> = {
  "ML Engineer": {
    description:
      "Design and implement machine learning and deep learning systems for real-world applications.",
    icon: <Bot className="w-6 h-6" />,
    color: "bg-purple-500",
  },
  "Web Developer": {
    description:
      "Build modern, responsive web applications and full-stack products.",
    icon: <Globe className="w-6 h-6" />,
    color: "bg-blue-500",
  },
  "Data Scientist": {
    description:
      "Use statistics, programming and machine learning to discover insights from data.",
    icon: <BarChart3 className="w-6 h-6" />,
    color: "bg-emerald-500",
  },
  "Cyber Security": {
    description:
      "Protect systems, applications and networks from security threats.",
    icon: <ShieldCheck className="w-6 h-6" />,
    color: "bg-rose-500",
  },
  "Software Developer": {
    description:
      "Design, develop and maintain software applications using robust engineering practices.",
    icon: <Laptop className="w-6 h-6" />,
    color: "bg-slate-600",
  },
};

const CAREER_PLANS: Record<string, CareerPlan> = {
  "ML Engineer": {
    ...CAREER_DETAILS["ML Engineer"],
    totalHours: 240,
    durationWeeks: 12,
    certifications: [
      "TensorFlow Developer learning path",
      "AWS Machine Learning learning path",
      "DeepLearning.AI specialization",
    ],
    topics: [
      {
        topic: "Python Programming",
        hours: 24,
        subtopics: ["Functions", "OOP", "Modules", "File handling", "Error handling"],
        project: "Build a command-line data processing tool",
      },
      {
        topic: "NumPy",
        hours: 18,
        subtopics: ["Arrays", "Broadcasting", "Vectorization", "Linear algebra basics"],
      },
      {
        topic: "Pandas",
        hours: 18,
        subtopics: ["Series", "DataFrames", "Cleaning", "Grouping", "Merging"],
        project: "Analyze a student-performance dataset",
      },
      {
        topic: "Statistics & Probability",
        hours: 24,
        subtopics: ["Mean/median", "Variance", "Probability", "Distributions", "Correlation"],
      },
      {
        topic: "Machine Learning",
        hours: 40,
        subtopics: [
          "Regression",
          "Classification",
          "Clustering",
          "Feature engineering",
          "Model evaluation",
        ],
        project: "Build a career prediction model",
      },
      {
        topic: "Deep Learning",
        hours: 40,
        subtopics: [
          "Neural networks",
          "Activation functions",
          "Backpropagation",
          "Overfitting",
          "Regularization",
        ],
      },
      {
        topic: "TensorFlow",
        hours: 24,
        subtopics: ["Tensors", "Layers", "Training", "Validation", "Saving models"],
      },
      {
        topic: "NLP / Computer Vision",
        hours: 22,
        subtopics: ["Embeddings", "CNN basics", "Image classification", "Text classification"],
      },
      {
        topic: "MLOps & Deployment",
        hours: 14,
        subtopics: ["REST APIs", "Docker", "Model serving", "Monitoring"],
      },
      {
        topic: "Capstone Project",
        hours: 16,
        subtopics: ["Problem definition", "Dataset", "Training", "Evaluation", "Deployment"],
        project: "Deploy an end-to-end AI recommendation system",
      },
    ],
  },
  "Web Developer": {
    ...CAREER_DETAILS["Web Developer"],
    totalHours: 220,
    durationWeeks: 11,
    certifications: [
      "Meta Front-End learning path",
      "React learning path",
      "AWS Cloud Practitioner learning path",
    ],
    topics: [
      {
        topic: "HTML & CSS",
        hours: 24,
        subtopics: ["Semantic HTML", "Flexbox", "Grid", "Responsive design"],
        project: "Build a responsive portfolio",
      },
      {
        topic: "JavaScript",
        hours: 30,
        subtopics: ["ES6", "Functions", "Async/await", "DOM", "Fetch API"],
      },
      {
        topic: "React",
        hours: 36,
        subtopics: ["Components", "Props", "State", "Hooks", "Routing"],
        project: "Build a task-management dashboard",
      },
      {
        topic: "Node.js & Express",
        hours: 28,
        subtopics: ["REST APIs", "Middleware", "Validation", "Authentication"],
      },
      {
        topic: "Databases",
        hours: 24,
        subtopics: ["SQL basics", "MongoDB", "CRUD", "Indexing"],
      },
      {
        topic: "Git & GitHub",
        hours: 12,
        subtopics: ["Branches", "Pull requests", "Merge conflicts", "Releases"],
      },
      {
        topic: "Testing & Security",
        hours: 18,
        subtopics: ["Unit testing", "API testing", "OWASP basics", "Input validation"],
      },
      {
        topic: "Deployment",
        hours: 18,
        subtopics: ["Builds", "Environment variables", "Cloud hosting", "Monitoring"],
      },
      {
        topic: "Full-Stack Capstone",
        hours: 30,
        subtopics: ["Requirements", "Frontend", "Backend", "Database", "Deployment"],
        project: "Build and deploy a full-stack career planner",
      },
    ],
  },
  "Data Scientist": {
    ...CAREER_DETAILS["Data Scientist"],
    totalHours: 240,
    durationWeeks: 12,
    certifications: [
      "IBM Data Science learning path",
      "Google Data Analytics learning path",
      "Azure AI Fundamentals learning path",
    ],
    topics: [
      {
        topic: "Python for Data Science",
        hours: 24,
        subtopics: ["Functions", "Collections", "OOP", "File handling"],
      },
      {
        topic: "NumPy & Pandas",
        hours: 28,
        subtopics: ["Arrays", "Cleaning", "Aggregation", "Merging", "Time series basics"],
      },
      {
        topic: "Statistics",
        hours: 30,
        subtopics: ["Descriptive statistics", "Probability", "Distributions", "Hypothesis testing"],
      },
      {
        topic: "SQL",
        hours: 28,
        subtopics: ["SELECT", "JOIN", "GROUP BY", "Subqueries", "Window functions"],
      },
      {
        topic: "Data Visualization",
        hours: 20,
        subtopics: ["Charts", "Dashboards", "Storytelling", "Exploratory analysis"],
        project: "Create an analytics dashboard",
      },
      {
        topic: "Machine Learning",
        hours: 44,
        subtopics: ["Regression", "Classification", "Clustering", "Pipelines", "Metrics"],
      },
      {
        topic: "Deep Learning",
        hours: 30,
        subtopics: ["ANNs", "CNN basics", "Training", "Validation", "Regularization"],
      },
      {
        topic: "Model Deployment",
        hours: 16,
        subtopics: ["APIs", "Docker", "Serialization", "Monitoring"],
      },
      {
        topic: "Capstone Project",
        hours: 20,
        subtopics: ["Dataset", "EDA", "Modeling", "Insights", "Presentation"],
        project: "Build an end-to-end predictive analytics project",
      },
    ],
  },
  "Cyber Security": {
    ...CAREER_DETAILS["Cyber Security"],
    totalHours: 230,
    durationWeeks: 12,
    certifications: [
      "CompTIA Security+ learning path",
      "CEH learning path",
      "Cisco Cybersecurity learning path",
    ],
    topics: [
      {
        topic: "Networking Fundamentals",
        hours: 30,
        subtopics: ["OSI", "TCP/IP", "Routing", "DNS", "HTTP/HTTPS"],
      },
      {
        topic: "Linux",
        hours: 24,
        subtopics: ["Shell", "Permissions", "Processes", "Networking", "Logs"],
      },
      {
        topic: "Python for Security",
        hours: 20,
        subtopics: ["Sockets", "Automation", "Parsing", "APIs"],
      },
      {
        topic: "Cryptography",
        hours: 22,
        subtopics: ["Hashing", "Encryption", "Keys", "Certificates"],
      },
      {
        topic: "Ethical Hacking",
        hours: 34,
        subtopics: ["Reconnaissance", "Scanning", "Authentication", "Reporting"],
      },
      {
        topic: "Web Security",
        hours: 28,
        subtopics: ["OWASP Top 10", "Sessions", "Input validation", "Secure APIs"],
      },
      {
        topic: "Security Monitoring",
        hours: 24,
        subtopics: ["Logs", "SIEM concepts", "Alerts", "Incident response"],
      },
      {
        topic: "Cloud Security",
        hours: 20,
        subtopics: ["IAM", "Network controls", "Secrets", "Monitoring"],
      },
      {
        topic: "Security Capstone",
        hours: 28,
        subtopics: ["Threat model", "Testing", "Findings", "Remediation", "Report"],
        project: "Perform a security assessment on a legal lab environment",
      },
    ],
  },
  "Software Developer": {
    ...CAREER_DETAILS["Software Developer"],
    totalHours: 230,
    durationWeeks: 12,
    certifications: [
      "Oracle Java learning path",
      "Microsoft Azure Fundamentals",
      "AWS Developer learning path",
    ],
    topics: [
      {
        topic: "Java / C++ Fundamentals",
        hours: 32,
        subtopics: ["Syntax", "Functions", "OOP", "Collections", "Exceptions"],
      },
      {
        topic: "Data Structures",
        hours: 36,
        subtopics: ["Arrays", "Linked lists", "Stacks", "Queues", "Trees", "Graphs"],
      },
      {
        topic: "Algorithms",
        hours: 32,
        subtopics: ["Sorting", "Searching", "Recursion", "Greedy", "Dynamic programming"],
      },
      {
        topic: "DBMS & SQL",
        hours: 24,
        subtopics: ["Keys", "Normalization", "Transactions", "Queries", "Indexes"],
      },
      {
        topic: "Operating Systems",
        hours: 20,
        subtopics: ["Processes", "Threads", "Memory", "Scheduling", "File systems"],
      },
      {
        topic: "Computer Networks",
        hours: 18,
        subtopics: ["TCP/IP", "HTTP", "DNS", "Sockets", "Security basics"],
      },
      {
        topic: "Software Engineering",
        hours: 18,
        subtopics: ["Git", "Agile", "Testing", "Design patterns", "Code review"],
      },
      {
        topic: "Backend Development",
        hours: 22,
        subtopics: ["REST APIs", "Authentication", "Validation", "Deployment"],
      },
      {
        topic: "Capstone Project",
        hours: 28,
        subtopics: ["Requirements", "Architecture", "Implementation", "Testing", "Deployment"],
        project: "Build a production-style software application",
      },
    ],
  },
};

const WEEKDAY_PLAN: Record<string, string[]> = {
  Monday: ["Learn theory", "Practice examples", "30 min revision"],
  Tuesday: ["Coding practice", "Topic exercises", "30 min aptitude"],
  Wednesday: ["Learn theory", "Mini assignment", "Review mistakes"],
  Thursday: ["Coding practice", "Project work", "Technical notes"],
  Friday: ["Revision", "Interview questions", "Portfolio work"],
  Saturday: ["Long practice session", "Project work", "Weekly quiz"],
  Sunday: ["Revision", "Weak-topic repair", "Plan next week"],
};

function normalizeSkill(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

export default function App() {
  const [cgpa, setCgpa] = useState<string>("3.5");
  const [education, setEducation] = useState(EDUCATION_STATUSES[0]);
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [interest, setInterest] = useState(INTERESTS[0]);
  const [skills, setSkills] = useState("");
  const [customSkills, setCustomSkills] = useState<string[]>([]);
  const [otherSkillInput, setOtherSkillInput] = useState("");
  const [studyHoursPerDay, setStudyHoursPerDay] = useState("2");

  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isTraining, setIsTraining] = useState(false);
  const [isPredicting, setIsPredicting] = useState(false);
  const [isApiPredicting, setIsApiPredicting] = useState(false);

  const [trainingProgress, setTrainingProgress] = useState<
    { epoch: number; loss: number; acc: number }[]
  >([]);
  const [modelStatus, setModelStatus] = useState<
    "untrained" | "training" | "trained"
  >("untrained");

  const [showRoadmap, setShowRoadmap] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        await careerModelService.loadModel();
      } catch (error) {
        console.error("Model load error:", error);
      }
    };
    load();
  }, []);

  const selectedCareer = prediction?.topPredictions?.[0]?.career ?? "";
  const selectedPlan = selectedCareer ? CAREER_PLANS[selectedCareer] : null;

  const studentSkills = useMemo(
    () =>
      skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [skills]
  );

  const requiredSkills = useMemo(() => {
    if (!selectedCareer) return [];
    const plan = CAREER_PLANS[selectedCareer];
    if (!plan) return [];

    const skillMap: Record<string, string[]> = {
      "ML Engineer": [
        "Python",
        "NumPy",
        "Pandas",
        "TensorFlow",
        "SQL",
        "Docker",
        "AWS",
        "Machine Learning",
        "Deep Learning",
      ],
      "Web Developer": [
        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "Node.js",
        "SQL",
        "Git",
      ],
      "Data Scientist": [
        "Python",
        "NumPy",
        "Pandas",
        "SQL",
        "Statistics",
        "Machine Learning",
        "TensorFlow",
      ],
      "Cyber Security": [
        "Python",
        "Linux",
        "Networking",
        "Cryptography",
        "Ethical Hacking",
        "OWASP",
        "Docker",
      ],
      "Software Developer": [
        "Java",
        "C++",
        "SQL",
        "DSA",
        "OOP",
        "Git",
        "Operating Systems",
      ],
    };

    return skillMap[selectedCareer] ?? [];
  }, [selectedCareer]);

  const missingSkills = useMemo(() => {
    const normalized = new Set(studentSkills.map(normalizeSkill));
    return requiredSkills.filter(
      (skill) => !normalized.has(normalizeSkill(skill))
    );
  }, [requiredSkills, studentSkills]);

  const schedule = useMemo(() => {
    if (!selectedPlan) return [];

    const hoursPerDay = Math.max(
      0.5,
      Number.parseFloat(studyHoursPerDay) || 2
    );
    const hoursPerWeek = hoursPerDay * 7;

    let accumulatedHours = 0;

    return selectedPlan.topics.map((item, index) => {
      const startHour = accumulatedHours;
      const startWeek = Math.floor(startHour / hoursPerWeek) + 1;
      const weekSpan = Math.max(1, Math.ceil(item.hours / hoursPerWeek));
      accumulatedHours += item.hours;
      const endWeek = startWeek + weekSpan - 1;

      return {
        ...item,
        index,
        startWeek,
        endWeek,
        weekLabel:
          startWeek === endWeek
            ? `Week ${startWeek}`
            : `Weeks ${startWeek}-${endWeek}`,
      };
    });
  }, [selectedPlan, studyHoursPerDay]);

  const totalPlanHours = selectedPlan?.topics.reduce(
    (sum, item) => sum + item.hours,
    0
  ) ?? 0;

  const estimatedWeeks =
    selectedPlan && Number.parseFloat(studyHoursPerDay) > 0
      ? Math.ceil(
          totalPlanHours / (Number.parseFloat(studyHoursPerDay) * 7)
        )
      : 0;

  const handleTrain = async () => {
    setIsTraining(true);
    setModelStatus("training");
    setTrainingProgress([]);

    try {
      await careerModelService.trainModel((epoch, logs) => {
        const accuracy =
          typeof logs?.acc === "number"
            ? logs.acc
            : typeof logs?.accuracy === "number"
            ? logs.accuracy
            : 0;

        setTrainingProgress((previous) => [
          ...previous.slice(-24),
          {
            epoch,
            loss: typeof logs?.loss === "number" ? logs.loss : 0,
            acc: accuracy,
          },
        ]);
      });

      await careerModelService.saveModel();
      setModelStatus("trained");
    } catch (error) {
      console.error(error);
      setModelStatus("untrained");
      alert(
        "Training failed. Make sure public/datasets/career_dataset.csv exists and has the expected columns."
      );
    } finally {
      setIsTraining(false);
    }
  };

  const handlePredict = async () => {
    const cleanedCgpa = String(cgpa).trim().replace(",", ".");
    const numericCgpa = Number(cleanedCgpa);

    if (!Number.isFinite(numericCgpa) || numericCgpa < 0 || numericCgpa > 10) {
      alert(`Invalid CGPA: "${cgpa}". Please enter a number between 0 and 10.`);
      return;
    }

    if (modelStatus === "untrained") {
      alert("Please train the model first.");
      return;
    }

    setIsPredicting(true);

    try {
      const result = await careerModelService.predict(
        numericCgpa,
        education,
        branch,
        interest,
        skills
      );

      setPrediction(result);
      setShowRoadmap(true);
    } catch (error) {
      console.error("Prediction error:", error);
      alert("Prediction failed. Please train the model and try again.");
    } finally {
      setIsPredicting(false);
    }
  };

  const handlePredictApi = async () => {
    const cleanedCgpa = String(cgpa).trim().replace(",", ".");
    const numericCgpa = Number(cleanedCgpa);

    if (!Number.isFinite(numericCgpa) || numericCgpa < 0 || numericCgpa > 10) {
      alert(`Invalid CGPA: "${cgpa}". Please enter a number between 0 and 10.`);
      return;
    }

    setIsApiPredicting(true);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cgpa: numericCgpa,
          education,
          branch,
          interest,
          skills,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.error) {
        throw new Error(result.error || "API prediction failed.");
      }

      setPrediction(result);
      setShowRoadmap(true);
    } catch (error: any) {
      console.error("API prediction error:", error);
      alert("API Error: " + (error?.message ?? "Unknown error"));
    } finally {
      setIsApiPredicting(false);
    }
  };

  const toggleSkill = (skill: string) => {
    const current = new Set(studentSkills);

    if (current.has(skill)) current.delete(skill);
    else current.add(skill);

    setSkills(Array.from(current).join(", "));
  };

  const addCustomSkill = () => {
    const newSkill = otherSkillInput.trim();
    if (!newSkill) return;

    const existing = [...SKILLS, ...customSkills].map(normalizeSkill);
    if (!existing.includes(normalizeSkill(newSkill))) {
      setCustomSkills((prev) => [...prev, newSkill]);
      setSkills((prev) => {
        const current = prev
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        if (
          !current.some(
            (item) => normalizeSkill(item) === normalizeSkill(newSkill)
          )
        ) {
          return [...current, newSkill].join(", ");
        }

        return prev;
      });
    }

    setOtherSkillInput("");
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans p-4 md:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-200">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl font-light tracking-tight">
                Career<span className="font-bold text-indigo-600">Predictor</span>
              </h1>
            </div>
            <p className="text-slate-500 mt-2 ml-14">
              Deep Learning powered career guidance and academic planning system
            </p>
          </div>

          <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-5">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400">
                Model Status
              </p>
              <p
                className={`font-bold mt-1 text-sm ${
                  modelStatus === "trained"
                    ? "text-emerald-600"
                    : modelStatus === "training"
                    ? "text-amber-600"
                    : "text-slate-500"
                }`}
              >
                {modelStatus.toUpperCase()}
              </p>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-400">
                Engine
              </p>
              <p className="font-bold text-sm text-indigo-600">TFJS 4.22</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          <section className="xl:col-span-5 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100"
            >
              <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                <div className="bg-indigo-50 p-2 rounded-xl">
                  <GraduationCap className="w-6 h-6 text-indigo-600" />
                </div>
                Student Profile
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Academic CGPA
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    max="10"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    className="mt-2 w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:border-indigo-500 focus:bg-white outline-none"
                    placeholder="e.g. 8.5"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Education Status
                  </label>
                  <select
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="mt-2 w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:border-indigo-500 focus:bg-white outline-none"
                  >
                    {EDUCATION_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Engineering Branch
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="mt-2 w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:border-indigo-500 focus:bg-white outline-none"
                  >
                    {BRANCHES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Primary Interest
                  </label>
                  <select
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="mt-2 w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:border-indigo-500 focus:bg-white outline-none"
                  >
                    {INTERESTS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Technical Skills
                  </label>

                  <div className="flex flex-wrap gap-2 mt-3">
                    {[...SKILLS, ...customSkills].map((skill) => {
                      const selected = studentSkills.some(
                        (item) => normalizeSkill(item) === normalizeSkill(skill)
                      );

                      return (
                        <button
                          type="button"
                          key={skill}
                          onClick={() => toggleSkill(skill)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                            selected
                              ? "bg-indigo-600 border-indigo-600 text-white"
                              : "bg-white border-slate-100 text-slate-500 hover:border-indigo-200"
                          }`}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Add Other Skill
                  </label>
                  <div className="mt-2 flex gap-3">
                    <input
                      value={otherSkillInput}
                      onChange={(e) => setOtherSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomSkill();
                        }
                      }}
                      className="flex-1 bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 focus:border-indigo-500 focus:bg-white outline-none"
                      placeholder="Type skill and press Enter"
                    />
                    <button
                      type="button"
                      onClick={addCustomSkill}
                      className="bg-indigo-600 text-white rounded-2xl px-4 hover:bg-indigo-700"
                      aria-label="Add skill"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Study Time Per Day
                  </label>
                  <div className="mt-2 relative">
                    <Clock3 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="number"
                      min="0.5"
                      max="12"
                      step="0.5"
                      value={studyHoursPerDay}
                      onChange={(e) => setStudyHoursPerDay(e.target.value)}
                      className="w-full bg-slate-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-4 focus:border-indigo-500 focus:bg-white outline-none"
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    This is used to calculate the personalized weekly schedule.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <button
                    onClick={handleTrain}
                    disabled={isTraining}
                    className="bg-slate-900 text-white rounded-2xl py-4 font-bold flex items-center justify-center gap-3 hover:bg-slate-800 disabled:opacity-50"
                  >
                    {isTraining ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Play className="w-5 h-5" />
                    )}
                    {modelStatus === "trained"
                      ? "Retrain Engine"
                      : "Train Engine"}
                  </button>

                  <button
                    onClick={handlePredict}
                    disabled={isTraining || isPredicting || isApiPredicting}
                    className="bg-indigo-600 text-white rounded-2xl py-4 font-bold flex items-center justify-center gap-3 hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isPredicting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Target className="w-5 h-5" />
                    )}
                    Predict Career
                  </button>
                </div>

                <button
                  onClick={handlePredictApi}
                  disabled={isTraining || isPredicting || isApiPredicting}
                  className="w-full bg-white text-indigo-600 border-2 border-indigo-100 rounded-2xl py-4 font-bold flex items-center justify-center gap-3 hover:bg-indigo-50 disabled:opacity-50"
                >
                  {isApiPredicting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <TrendingUp className="w-5 h-5" />
                  )}
                  Predict via Express API
                </button>
              </div>
            </motion.div>

            <AnimatePresence>
              {trainingProgress.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="bg-slate-900 rounded-[2rem] p-7 text-white"
                >
                  <div className="flex items-center justify-between mb-7">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-slate-500">
                        Neural Training
                      </p>
                      <h3 className="font-bold mt-1">TensorFlow.js learning process</h3>
                    </div>
                    <div className="text-xs bg-white/10 px-3 py-2 rounded-xl">
                      Epoch{" "}
                      {trainingProgress[trainingProgress.length - 1].epoch + 1}
                      /100
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-slate-400">Loss</span>
                        <span>
                          {trainingProgress[
                            trainingProgress.length - 1
                          ].loss.toFixed(4)}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-rose-500 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              trainingProgress[
                                trainingProgress.length - 1
                              ].loss * 30
                            )}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-slate-400">Accuracy</span>
                        <span>
                          {(
                            trainingProgress[
                              trainingProgress.length - 1
                            ].acc * 100
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              trainingProgress[
                                trainingProgress.length - 1
                              ].acc * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <section className="xl:col-span-7">
            <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100 min-h-[720px]">
              <h2 className="text-2xl font-bold flex items-center gap-3 mb-8">
                <div className="bg-emerald-50 p-2 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-emerald-600" />
                </div>
                Analysis Result
              </h2>

              <AnimatePresence mode="wait">
                {prediction ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-5">
                        Top Career Matches
                      </p>

                      <div className="space-y-4">
                        {prediction.topPredictions.map((pred, index) => {
                          const details =
                            CAREER_DETAILS[pred.career] ??
                            CAREER_DETAILS["Software Developer"];

                          return (
                            <motion.div
                              key={pred.career}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="bg-slate-50 rounded-3xl p-6 border border-transparent hover:border-slate-200 hover:bg-white hover:shadow-lg transition-all"
                            >
                              <div className="flex gap-4">
                                <div
                                  className={`${details.color} p-3 rounded-2xl text-white h-fit`}
                                >
                                  {details.icon}
                                </div>

                                <div className="flex-1">
                                  <div className="flex items-center justify-between gap-4">
                                    <h3 className="text-lg font-bold text-slate-800">
                                      {pred.career}
                                    </h3>
                                    <span className="text-sm font-black text-indigo-600">
                                      {(pred.confidence * 100).toFixed(1)}%
                                    </span>
                                  </div>

                                  <p className="text-sm text-slate-500 leading-relaxed mt-2">
                                    {details.description}
                                  </p>

                                  <div className="mt-4 h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{
                                        width: `${Math.max(
                                          0,
                                          Math.min(100, pred.confidence * 100)
                                        )}%`,
                                      }}
                                      transition={{ duration: 0.8 }}
                                      className={`${details.color} h-full`}
                                    />
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>

                    {selectedPlan && (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-indigo-600 rounded-[2rem] p-7 text-white shadow-xl shadow-indigo-200"
                      >
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                          <div className="flex items-center gap-3">
                            <div className="bg-white/20 p-2 rounded-xl">
                              <Sparkles className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-xs text-white/60 uppercase tracking-widest">
                                Academic Focus Roadmap
                              </p>
                              <h3 className="text-xl font-bold mt-1">
                                {selectedCareer}
                              </h3>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setShowRoadmap((v) => !v)}
                            className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/20 text-sm font-bold flex items-center gap-2"
                          >
                            {showRoadmap ? "Hide Roadmap" : "Show Roadmap"}
                            {showRoadmap ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                          <div className="rounded-2xl bg-white/10 p-4">
                            <Clock3 className="w-5 h-5 mb-2" />
                            <p className="text-xs text-white/60">Total topic hours</p>
                            <p className="text-xl font-bold">
                              {totalPlanHours} hrs
                            </p>
                          </div>

                          <div className="rounded-2xl bg-white/10 p-4">
                            <CalendarDays className="w-5 h-5 mb-2" />
                            <p className="text-xs text-white/60">
                              Personalized duration
                            </p>
                            <p className="text-xl font-bold">
                              {estimatedWeeks} weeks
                            </p>
                          </div>

                          <div className="rounded-2xl bg-white/10 p-4">
                            <Calculator className="w-5 h-5 mb-2" />
                            <p className="text-xs text-white/60">Study load</p>
                            <p className="text-xl font-bold">
                              {studyHoursPerDay} hr/day
                            </p>
                          </div>
                        </div>

                        {showRoadmap && (
                          <div className="mt-7 space-y-4">
                            <p className="text-sm text-white/70">
                              This schedule is calculated from the predicted career,
                              the topic hours defined for that career, and your chosen
                              daily study time.
                            </p>

                            {schedule.map((item) => (
                              <div
                                key={`${item.topic}-${item.index}`}
                                className="rounded-2xl bg-white/10 p-5 border border-white/10"
                              >
                                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                                  <div>
                                    <div className="flex items-center gap-3">
                                      <div className="w-9 h-9 rounded-xl bg-white text-indigo-600 flex items-center justify-center font-black">
                                        {item.index + 1}
                                      </div>
                                      <div>
                                        <p className="font-bold">{item.topic}</p>
                                        <p className="text-xs text-white/60">
                                          {item.weekLabel}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                      {item.subtopics.map((subtopic) => (
                                        <span
                                          key={subtopic}
                                          className="text-xs bg-white/10 px-3 py-1.5 rounded-full"
                                        >
                                          {subtopic}
                                        </span>
                                      ))}
                                    </div>

                                    {item.project && (
                                      <p className="text-xs mt-4 text-white/80">
                                        Project: <span className="font-semibold">{item.project}</span>
                                      </p>
                                    )}
                                  </div>

                                  <div className="md:min-w-[120px] md:text-right">
                                    <p className="text-xs text-white/60">Time required</p>
                                    <p className="text-2xl font-black">{item.hours} hrs</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="border border-slate-200 rounded-3xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <Target className="w-5 h-5 text-indigo-600" />
                          <h3 className="font-bold text-slate-800">
                            Skill Gap Analysis
                          </h3>
                        </div>

                        {missingSkills.length === 0 ? (
                          <div className="flex items-center gap-3 text-emerald-600 bg-emerald-50 rounded-2xl p-4">
                            <CheckCircle2 className="w-5 h-5" />
                            <p className="text-sm font-semibold">
                              Your selected skills already cover the main roadmap skills.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {missingSkills.map((skill) => (
                              <div
                                key={skill}
                                className="flex items-center justify-between bg-rose-50 rounded-2xl p-4"
                              >
                                <div>
                                  <p className="font-semibold text-slate-800">{skill}</p>
                                  <p className="text-xs text-slate-500">
                                    Recommended for {selectedCareer}
                                  </p>
                                </div>
                                <ArrowRight className="w-5 h-5 text-rose-500" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="border border-slate-200 rounded-3xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <Award className="w-5 h-5 text-amber-500" />
                          <h3 className="font-bold text-slate-800">
                            Recommended Certifications
                          </h3>
                        </div>

                        <div className="space-y-3">
                          {selectedPlan?.certifications.map((certification) => (
                            <div
                              key={certification}
                              className="flex items-center gap-3 bg-amber-50 rounded-2xl p-4"
                            >
                              <CheckCircle2 className="w-5 h-5 text-amber-600" />
                              <span className="text-sm font-medium text-slate-700">
                                {certification}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="border border-slate-200 rounded-3xl p-6">
                      <div className="flex items-center gap-3 mb-5">
                        <CalendarDays className="w-5 h-5 text-indigo-600" />
                        <h3 className="font-bold text-slate-800">
                          Weekly Academic Schedule
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(WEEKDAY_PLAN).map(([day, tasks]) => (
                          <div
                            key={day}
                            className="bg-slate-50 rounded-2xl p-4 border border-slate-100"
                          >
                            <p className="font-bold text-slate-800">{day}</p>
                            <div className="mt-3 space-y-2">
                              {tasks.map((task) => (
                                <div
                                  key={task}
                                  className="flex items-center gap-2 text-sm text-slate-600"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                  {task}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-slate-900 text-white rounded-3xl p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <Sparkles className="w-5 h-5 text-indigo-300" />
                        <h3 className="font-bold">Next Steps</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="bg-white/5 rounded-2xl p-4">
                          <p className="font-semibold">1. Start with Week 1</p>
                          <p className="text-slate-400 mt-1">
                            Follow the first topic in the roadmap before moving to the
                            next one.
                          </p>
                        </div>

                        <div className="bg-white/5 rounded-2xl p-4">
                          <p className="font-semibold">2. Practice daily</p>
                          <p className="text-slate-400 mt-1">
                            Use your {studyHoursPerDay} daily study hours consistently.
                          </p>
                        </div>

                        <div className="bg-white/5 rounded-2xl p-4">
                          <p className="font-semibold">3. Build projects</p>
                          <p className="text-slate-400 mt-1">
                            Complete the project attached to each major topic where
                            available.
                          </p>
                        </div>

                        <div className="bg-white/5 rounded-2xl p-4">
                          <p className="font-semibold">4. Review weekly</p>
                          <p className="text-slate-400 mt-1">
                            Use Sunday to repair weak areas and update your plan.
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-[620px] flex flex-col items-center justify-center text-center"
                  >
                    <div className="w-24 h-24 rounded-[2rem] border-4 border-dashed border-slate-100 flex items-center justify-center">
                      <Brain className="w-10 h-10 text-slate-300" />
                    </div>

                    <p className="mt-6 font-bold text-slate-400 uppercase tracking-widest text-xs">
                      Awaiting Analysis
                    </p>

                    <p className="mt-3 text-sm text-slate-500 max-w-md leading-6">
                      Complete the profile, train the TensorFlow.js model, and click
                      Predict Career. The system will then show the predicted career
                      and generate a career-specific academic schedule.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>

        <footer className="mt-16 pb-6">
          <div className="flex items-center justify-center gap-6 text-slate-300">
            <div className="h-px w-16 bg-slate-200" />
            <Brain className="w-5 h-5" />
            <div className="h-px w-16 bg-slate-200" />
          </div>

          <p className="text-center mt-5 text-[11px] font-bold uppercase tracking-[0.25em] text-slate-400">
            Powered by TensorFlow.js Deep Learning Engine
          </p>
        </footer>
      </div>
    </div>
  );
}
