import type { PortfolioData } from "./types";

/**
 * Offline fallback and initial content. The database is the live source of
 * truth (see repository.ts); this mirrors supabase/migrations/0008.
 * Every fact here comes from the owner's master resume or public repositories.
 */
export const SEED: PortfolioData = {
  profile: {
    name: "Sai Teja Batta",
    headline: "Machine Learning Engineer · LLMs, RAG and MLOps on AWS and Google Cloud",
    bio: "Machine Learning Engineer with 4 years of experience taking models from raw data to production in banking and enterprise consulting. At JPMorgan Chase I built RAG that raised grounded-answer accuracy from 78% to 93%, fraud models that cut false positives 19%, and monitoring that reduced production ML incidents 38%. Strong in Python and SQL, and comfortable with the statistics underneath the work, from evaluation design and threshold tuning to hypothesis testing and causal inference.",
    location: "Seattle, WA 98109, United States",
    socials: {
      github: "https://github.com/saitejabatta",
      linkedin: "https://www.linkedin.com/in/sai-teja-batta/",
      email: "saiitejabatta25@gmail.com",
      phone: "+1 (940) 290-2547",
      cal: "",
    },
    systemPrompt:
      "You are the Vouchfolio assistant. You answer questions about Sai Teja Batta's work for recruiters and engineers: specific, plain, and honest about what the sources do not say.",
    site: {
      tagline: "Every claim comes with a source",
      subtitle: "Ask about my work. You get an answer, the passages it came from, and nothing the sources don't say.",
      suggestedPrompts: [
        "What did Sai build at JPMorgan Chase?",
        "How did Sai reduce hallucinations?",
        "Which projects show statistics work?",
        "What has Sai deployed to production?",
      ],
      education: [
        { degree: "Master of Science in Data Science", school: "University of North Texas", period: "Aug 2024 – May 2026", detail: "GPA 3.83/4.0" },
      ],
    },
  },

  projects: [
    {
      slug: "demand-forecasting-backtesting",
      title: "Demand Forecasting with Backtesting",
      summary:
        "Compared LightGBM against seasonal-naive and ETS baselines with rolling-origin backtesting, and served point forecasts with prediction intervals in a Streamlit app.",
      repoUrl: "https://github.com/saitejabatta/demand-forecasting-backtesting",
      techStack: ["Python", "LightGBM", "statsmodels", "Streamlit"],
      category: "data", status: "wip", complexity: 4, enabled: true, sortOrder: 1,
    },
    {
      slug: "experiment-causal-impact",
      title: "Experimentation & Causal Impact Toolkit",
      summary:
        "Built A/B test readouts with power analysis, confidence intervals and guardrail metrics, plus difference-in-differences and synthetic control for cases where randomization is not possible.",
      repoUrl: "https://github.com/saitejabatta/experiment-causal-impact",
      techStack: ["Python", "SciPy", "statsmodels"],
      category: "data", status: "wip", complexity: 4, enabled: true, sortOrder: 2,
    },
    {
      slug: "atlasai-enterprise-knowledge-engine",
      title: "AtlasAI, Enterprise Knowledge Engine",
      summary:
        "Built an LLM system that turns natural-language business questions into explainable SQL over governed data, with every generated query traceable to source tables and reviewable before results are trusted.",
      repoUrl: "https://github.com/saitejabatta/AtlasAI-Enterprise-Knowledge-Engine",
      techStack: ["Python", "LLMs", "SQL"],
      category: "ai", status: "wip", complexity: 4, enabled: true, sortOrder: 3,
    },
    {
      slug: "nexus-portfolio",
      title: "Vouchfolio, Conversational AI Portfolio",
      summary:
        "Engineered an 8-stage retrieval pipeline with live stage visualization over Server-Sent Events on pgvector. It is the site you are reading.",
      descriptionMd:
        "Every generated sentence is checked against the passage it cites before it reaches the page. Sentences that fail are withheld. Formerly called NEXUS.",
      liveUrl: "https://battasaiteja.dev",
      repoUrl: "https://github.com/saitejabatta/nexus-portfolio",
      techStack: ["Python", "FastAPI", "Supabase", "pgvector", "Gemini", "Next.js", "TypeScript"],
      category: "ai", status: "production", complexity: 5, enabled: true, sortOrder: 4,
    },
    {
      slug: "meeting-health-dashboard",
      title: "Meeting Health Dashboard",
      summary: "A meeting-intelligence pipeline: transcription, topic clustering, and sentiment analysis surfaced in a Streamlit dashboard.",
      repoUrl: "https://github.com/saitejabatta/Meeting_Health_Dashboard",
      techStack: ["Python", "Whisper", "LangChain", "FAISS", "BERTopic", "Streamlit", "OpenAI"],
      category: "ai", status: "wip", complexity: 4, enabled: true, sortOrder: 5,
    },
    {
      slug: "vichat",
      title: "VisionVideoChat (VIchat)",
      summary: "A vision-language assistant that answers questions about images and short videos, with timestamp evidence.",
      repoUrl: "https://github.com/saitejabatta/VIchat",
      techStack: ["Python", "FastAPI", "PyTorch", "Transformers", "OpenCV", "Streamlit"],
      category: "ai", status: "wip", complexity: 4, enabled: true, sortOrder: 6,
    },
    {
      slug: "snowflake-ecommerce-warehouse",
      title: "Snowflake E-commerce Data Warehouse",
      summary: "A raw, stage, mart Snowflake warehouse over real e-commerce data, with dimensional modeling and KPI queries.",
      repoUrl: "https://github.com/saitejabatta/snowflake-ecommerce-warehouse",
      techStack: ["Snowflake", "SQL", "Data Modeling", "ETL"],
      category: "data", status: "wip", complexity: 3, enabled: true, sortOrder: 7,
    },
  ],

  skills: (
    [
      ["Data Foundations", "Python, SQL, Pandas, NumPy, Exploratory data analysis, Statistical profiling, Data validation, Data-quality checks, Leakage checks, Class imbalance handling"],
      ["Statistics & Experimentation", "Hypothesis testing, A/B testing, Power analysis, Confidence intervals, Difference-in-differences, Synthetic control, Time-series forecasting, Backtesting, Prediction intervals"],
      ["Machine Learning", "Scikit-learn, XGBoost, LightGBM, PyTorch, Logistic Regression, Random Forest, SVM, Naive Bayes, K-Means, Feature engineering, Cross-validation, Threshold tuning, Error analysis, SHAP"],
      ["Model Evaluation", "Precision, Recall, F1, Macro-F1, ROC-AUC, Confusion-matrix analysis, LLM evaluation (factual accuracy, retrieval relevance, hallucination rate, latency), Evaluation set design"],
      ["LLMs & Agents", "LLMs, RAG, LangChain, LangGraph, Multi-agent workflows, Prompt engineering, Guardrails, Human-in-the-loop review, Context optimization, Token-budget management"],
      ["Retrieval & NLP", "Embeddings, Vector search, Hybrid retrieval, Reranking, Metadata filtering, FAISS, pgvector, Elasticsearch, TF-IDF"],
      ["Data Engineering", "Snowflake, Databricks, SQL ETL and ELT, Dimensional modeling, Data ingestion, Power BI, Streamlit"],
      ["Production Engineering", "FastAPI, REST APIs, Docker, Kubernetes, Terraform, GitHub Actions, CI/CD, Model monitoring, Drift detection, Automated retraining, AWS (SageMaker, S3, Lambda), Google Cloud (Vertex AI, Cloud Run), Azure, TypeScript, Next.js"],
    ] as const
  ).flatMap(([category, names]) =>
    names.split(/, (?![^(]*\))/).map((name) => ({ name, category, proficiency: 3, enabled: true })),
  ),

  experience: [
    {
      org: "JPMorgan Chase & Co., Austin, TX",
      role: "Machine Learning Engineer",
      startDate: "2025-05-01",
      type: "job",
      highlights: [
        "Own the ML layer of a document intelligence platform handling 1M+ contracts, financial reports and regulatory filings a year, from data preparation and training through serving and monitoring.",
        "Built document classification and entity extraction pipelines with Scikit-learn baselines and transformer models, raising macro-F1 from 0.82 to 0.91 and cutting routing errors 34% on a 500K+ document evaluation set, with per-class tracking so minority classes could not regress unseen.",
        "Built and deployed real-time fraud detection models (XGBoost, LightGBM) on AWS SageMaker scoring millions of Consumer Banking transactions daily, and set score thresholds with fraud strategy teams, reducing false positives 19%.",
        "Built RAG pipelines (LangChain, Elasticsearch) over 2M+ internal documents with embeddings, metadata filtering and reranking, raising grounded-answer accuracy from 78% to 93% across 5,000+ evaluated business questions.",
        "Wrote an automated LLM evaluation harness scoring factual accuracy, retrieval relevance, hallucination rate and latency against an SME-built evaluation set, cutting manual evaluation effort 70%.",
        "Tuned prompts, reranking and guardrails to bring hallucination rate under 3%, and cut prompt size 48% and inference cost 31% through chunking, hierarchical retrieval and token budgets while holding task accuracy above 90%.",
        "Shipped a multi-agent research workflow (LangChain, FastAPI) with human-in-the-loop review alongside product and compliance, turning a multi-hour analyst task into minutes.",
        "Set up monitoring for input drift, schema changes, extraction confidence and prediction anomalies, reducing production ML incidents 38%.",
        "Wrote SR 11-7 model risk documentation with SHAP-based explainability and earned first-pass approval from Model Risk and compliance reviewers.",
        "Deployed Python and FastAPI inference services handling 10K+ daily requests at sub-800ms median latency, with CI/CD (GitHub Actions, Terraform, Docker, Kubernetes) and automated retraining.",
      ],
      sortOrder: 1,
    },
    {
      org: "NTT Data, India",
      role: "Data Scientist",
      startDate: "2022-01-01",
      endDate: "2024-07-31",
      type: "job",
      highlights: [
        "Profiled 500K+ structured and unstructured records with SQL, Pandas and statistical checks to catch missing values, outliers, duplicates, label noise and distribution shift, cutting recurring data defects 40% before training.",
        "Built demand and churn models with client stakeholders, improving churn prediction accuracy 17% over the client's existing approach.",
        "Engineered text and tabular features (TF-IDF, entity extraction, categorical encoding, statistical transforms), improving classification performance 13 points across iterations.",
        "Shipped an XGBoost document routing model that took F1 from 0.76 to 0.89 and cut manual review 30% across 500K+ records.",
        "Built data pipelines on Snowflake and Databricks plus SQL ETL and ELT jobs merging multiple source systems into standardized datasets, reducing manual reconciliation 45%.",
        "Built reusable Python preprocessing pipelines for 15+ document formats, reducing manual data preparation 74%.",
        "Added automated checks for schema changes, nulls, duplicates and abnormal distributions at each pipeline stage, reducing recurring pipeline failures 30%.",
        "Built an MLOps framework for automated training and deployment that cut time-to-production for new models from weeks to days.",
      ],
      sortOrder: 2,
    },
  ],
};
