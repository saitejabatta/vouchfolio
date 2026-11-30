-- ============================================================
-- Vouchfolio: content from the owner's master resume, and the rename.
-- Generated from src/lib/data/seed.ts. Safe to run twice. Deletes nothing:
-- earlier skills are disabled, and can be re-enabled in the admin.
-- ============================================================
begin;

update profile set
  name = 'Sai Teja Batta',
  headline = 'Machine Learning Engineer · LLMs, RAG and MLOps on AWS and Google Cloud',
  bio = 'Machine Learning Engineer with 4 years of experience taking models from raw data to production in banking and enterprise consulting. At JPMorgan Chase I built RAG that raised grounded-answer accuracy from 78% to 93%, fraud models that cut false positives 19%, and monitoring that reduced production ML incidents 38%. Strong in Python and SQL, and comfortable with the statistics underneath the work, from evaluation design and threshold tuning to hypothesis testing and causal inference.',
  location = 'Seattle, WA 98109, United States',
  resume_url = null, -- an older file; it stays in storage. /resume is generated from this data.
  socials = socials || '{"github":"https://github.com/saitejabatta","linkedin":"https://www.linkedin.com/in/sai-teja-batta/","email":"saiitejabatta25@gmail.com","phone":"+1 (940) 290-2547","cal":""}'::jsonb,
  system_prompt = 'You are the Vouchfolio assistant. You answer questions about Sai Teja Batta''s work for recruiters and engineers: specific, plain, and honest about what the sources do not say.',
  site = coalesce(site, '{}'::jsonb) || '{"tagline":"Every claim comes with a source","subtitle":"Ask about my work. You get an answer, the passages it came from, and nothing the sources don''t say.","suggestedPrompts":["What did Sai build at JPMorgan Chase?","How did Sai reduce hallucinations?","Which projects show statistics work?","What has Sai deployed to production?"],"education":[{"degree":"Master of Science in Data Science","school":"University of North Texas","period":"Aug 2024 – May 2026","detail":"GPA 3.83/4.0"}]}'::jsonb;

insert into experience (org, role, start_date, type, sort_order, highlights)
select 'JPMorgan Chase & Co., Austin, TX', 'Machine Learning Engineer', '2025-05-01'::date, 'job', 1, array['Own the ML layer of a document intelligence platform handling 1M+ contracts, financial reports and regulatory filings a year, from data preparation and training through serving and monitoring.', 'Built document classification and entity extraction pipelines with Scikit-learn baselines and transformer models, raising macro-F1 from 0.82 to 0.91 and cutting routing errors 34% on a 500K+ document evaluation set, with per-class tracking so minority classes could not regress unseen.', 'Built and deployed real-time fraud detection models (XGBoost, LightGBM) on AWS SageMaker scoring millions of Consumer Banking transactions daily, and set score thresholds with fraud strategy teams, reducing false positives 19%.', 'Built RAG pipelines (LangChain, Elasticsearch) over 2M+ internal documents with embeddings, metadata filtering and reranking, raising grounded-answer accuracy from 78% to 93% across 5,000+ evaluated business questions.', 'Wrote an automated LLM evaluation harness scoring factual accuracy, retrieval relevance, hallucination rate and latency against an SME-built evaluation set, cutting manual evaluation effort 70%.', 'Tuned prompts, reranking and guardrails to bring hallucination rate under 3%, and cut prompt size 48% and inference cost 31% through chunking, hierarchical retrieval and token budgets while holding task accuracy above 90%.', 'Shipped a multi-agent research workflow (LangChain, FastAPI) with human-in-the-loop review alongside product and compliance, turning a multi-hour analyst task into minutes.', 'Set up monitoring for input drift, schema changes, extraction confidence and prediction anomalies, reducing production ML incidents 38%.', 'Wrote SR 11-7 model risk documentation with SHAP-based explainability and earned first-pass approval from Model Risk and compliance reviewers.', 'Deployed Python and FastAPI inference services handling 10K+ daily requests at sub-800ms median latency, with CI/CD (GitHub Actions, Terraform, Docker, Kubernetes) and automated retraining.']::text[]
where not exists (select 1 from experience where org = 'JPMorgan Chase & Co., Austin, TX');

insert into experience (org, role, start_date, end_date, type, sort_order, highlights)
select 'NTT Data, India', 'Data Scientist', '2022-01-01'::date, '2024-07-31'::date, 'job', 2, array['Profiled 500K+ structured and unstructured records with SQL, Pandas and statistical checks to catch missing values, outliers, duplicates, label noise and distribution shift, cutting recurring data defects 40% before training.', 'Built demand and churn models with client stakeholders, improving churn prediction accuracy 17% over the client''s existing approach.', 'Engineered text and tabular features (TF-IDF, entity extraction, categorical encoding, statistical transforms), improving classification performance 13 points across iterations.', 'Shipped an XGBoost document routing model that took F1 from 0.76 to 0.89 and cut manual review 30% across 500K+ records.', 'Built data pipelines on Snowflake and Databricks plus SQL ETL and ELT jobs merging multiple source systems into standardized datasets, reducing manual reconciliation 45%.', 'Built reusable Python preprocessing pipelines for 15+ document formats, reducing manual data preparation 74%.', 'Added automated checks for schema changes, nulls, duplicates and abnormal distributions at each pipeline stage, reducing recurring pipeline failures 30%.', 'Built an MLOps framework for automated training and deployment that cut time-to-production for new models from weeks to days.']::text[]
where not exists (select 1 from experience where org = 'NTT Data, India');

insert into projects (slug, title, summary, description_md, live_url, repo_url, tech_stack, category, status, complexity, enabled, sort_order)
values ('demand-forecasting-backtesting', 'Demand Forecasting with Backtesting', 'Compared LightGBM against seasonal-naive and ETS baselines with rolling-origin backtesting, and served point forecasts with prediction intervals in a Streamlit app.', null, null, 'https://github.com/saitejabatta/demand-forecasting-backtesting', array['Python', 'LightGBM', 'statsmodels', 'Streamlit']::text[], 'data', 'wip', 4, true, 1)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, tech_stack = excluded.tech_stack, sort_order = excluded.sort_order;

insert into projects (slug, title, summary, description_md, live_url, repo_url, tech_stack, category, status, complexity, enabled, sort_order)
values ('experiment-causal-impact', 'Experimentation & Causal Impact Toolkit', 'Built A/B test readouts with power analysis, confidence intervals and guardrail metrics, plus difference-in-differences and synthetic control for cases where randomization is not possible.', null, null, 'https://github.com/saitejabatta/experiment-causal-impact', array['Python', 'SciPy', 'statsmodels']::text[], 'data', 'wip', 4, true, 2)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, tech_stack = excluded.tech_stack, sort_order = excluded.sort_order;

insert into projects (slug, title, summary, description_md, live_url, repo_url, tech_stack, category, status, complexity, enabled, sort_order)
values ('atlasai-enterprise-knowledge-engine', 'AtlasAI, Enterprise Knowledge Engine', 'Built an LLM system that turns natural-language business questions into explainable SQL over governed data, with every generated query traceable to source tables and reviewable before results are trusted.', null, null, 'https://github.com/saitejabatta/AtlasAI-Enterprise-Knowledge-Engine', array['Python', 'LLMs', 'SQL']::text[], 'ai', 'wip', 4, true, 3)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, tech_stack = excluded.tech_stack, sort_order = excluded.sort_order;

insert into projects (slug, title, summary, description_md, live_url, repo_url, tech_stack, category, status, complexity, enabled, sort_order)
values ('nexus-portfolio', 'Vouchfolio, Conversational AI Portfolio', 'Engineered an 8-stage retrieval pipeline with live stage visualization over Server-Sent Events on pgvector. It is the site you are reading.', 'Every generated sentence is checked against the passage it cites before it reaches the page. Sentences that fail are withheld. Formerly called NEXUS.', 'https://battasaiteja.dev', 'https://github.com/saitejabatta/nexus-portfolio', array['Python', 'FastAPI', 'Supabase', 'pgvector', 'Gemini', 'Next.js', 'TypeScript']::text[], 'ai', 'production', 5, true, 4)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, tech_stack = excluded.tech_stack, sort_order = excluded.sort_order, description_md = excluded.description_md, features = null, challenges_md = null, learnings_md = null;

insert into projects (slug, title, summary, description_md, live_url, repo_url, tech_stack, category, status, complexity, enabled, sort_order)
values ('meeting-health-dashboard', 'Meeting Health Dashboard', 'A meeting-intelligence pipeline: transcription, topic clustering, and sentiment analysis surfaced in a Streamlit dashboard.', null, null, 'https://github.com/saitejabatta/Meeting_Health_Dashboard', array['Python', 'Whisper', 'LangChain', 'FAISS', 'BERTopic', 'Streamlit', 'OpenAI']::text[], 'ai', 'wip', 4, true, 5)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, tech_stack = excluded.tech_stack, sort_order = excluded.sort_order;

insert into projects (slug, title, summary, description_md, live_url, repo_url, tech_stack, category, status, complexity, enabled, sort_order)
values ('vichat', 'VisionVideoChat (VIchat)', 'A vision-language assistant that answers questions about images and short videos, with timestamp evidence.', null, null, 'https://github.com/saitejabatta/VIchat', array['Python', 'FastAPI', 'PyTorch', 'Transformers', 'OpenCV', 'Streamlit']::text[], 'ai', 'wip', 4, true, 6)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, tech_stack = excluded.tech_stack, sort_order = excluded.sort_order;

insert into projects (slug, title, summary, description_md, live_url, repo_url, tech_stack, category, status, complexity, enabled, sort_order)
values ('snowflake-ecommerce-warehouse', 'Snowflake E-commerce Data Warehouse', 'A raw, stage, mart Snowflake warehouse over real e-commerce data, with dimensional modeling and KPI queries.', null, null, 'https://github.com/saitejabatta/snowflake-ecommerce-warehouse', array['Snowflake', 'SQL', 'Data Modeling', 'ETL']::text[], 'data', 'wip', 3, true, 7)
on conflict (slug) do update set title = excluded.title, summary = excluded.summary, tech_stack = excluded.tech_stack, sort_order = excluded.sort_order;

update skills set enabled = false where category not in ('Data Foundations', 'Statistics & Experimentation', 'Machine Learning', 'Model Evaluation', 'LLMs & Agents', 'Retrieval & NLP', 'Data Engineering', 'Production Engineering');

insert into skills (name, category, proficiency, enabled, sort_order)
select v.name, v.category, 3, true, v.ord from (values
  ('Python', 'Data Foundations', 1),
  ('SQL', 'Data Foundations', 2),
  ('Pandas', 'Data Foundations', 3),
  ('NumPy', 'Data Foundations', 4),
  ('Exploratory data analysis', 'Data Foundations', 5),
  ('Statistical profiling', 'Data Foundations', 6),
  ('Data validation', 'Data Foundations', 7),
  ('Data-quality checks', 'Data Foundations', 8),
  ('Leakage checks', 'Data Foundations', 9),
  ('Class imbalance handling', 'Data Foundations', 10),
  ('Hypothesis testing', 'Statistics & Experimentation', 11),
  ('A/B testing', 'Statistics & Experimentation', 12),
  ('Power analysis', 'Statistics & Experimentation', 13),
  ('Confidence intervals', 'Statistics & Experimentation', 14),
  ('Difference-in-differences', 'Statistics & Experimentation', 15),
  ('Synthetic control', 'Statistics & Experimentation', 16),
  ('Time-series forecasting', 'Statistics & Experimentation', 17),
  ('Backtesting', 'Statistics & Experimentation', 18),
  ('Prediction intervals', 'Statistics & Experimentation', 19),
  ('Scikit-learn', 'Machine Learning', 20),
  ('XGBoost', 'Machine Learning', 21),
  ('LightGBM', 'Machine Learning', 22),
  ('PyTorch', 'Machine Learning', 23),
  ('Logistic Regression', 'Machine Learning', 24),
  ('Random Forest', 'Machine Learning', 25),
  ('SVM', 'Machine Learning', 26),
  ('Naive Bayes', 'Machine Learning', 27),
  ('K-Means', 'Machine Learning', 28),
  ('Feature engineering', 'Machine Learning', 29),
  ('Cross-validation', 'Machine Learning', 30),
  ('Threshold tuning', 'Machine Learning', 31),
  ('Error analysis', 'Machine Learning', 32),
  ('SHAP', 'Machine Learning', 33),
  ('Precision', 'Model Evaluation', 34),
  ('Recall', 'Model Evaluation', 35),
  ('F1', 'Model Evaluation', 36),
  ('Macro-F1', 'Model Evaluation', 37),
  ('ROC-AUC', 'Model Evaluation', 38),
  ('Confusion-matrix analysis', 'Model Evaluation', 39),
  ('LLM evaluation (factual accuracy, retrieval relevance, hallucination rate, latency)', 'Model Evaluation', 40),
  ('Evaluation set design', 'Model Evaluation', 41),
  ('LLMs', 'LLMs & Agents', 42),
  ('RAG', 'LLMs & Agents', 43),
  ('LangChain', 'LLMs & Agents', 44),
  ('LangGraph', 'LLMs & Agents', 45),
  ('Multi-agent workflows', 'LLMs & Agents', 46),
  ('Prompt engineering', 'LLMs & Agents', 47),
  ('Guardrails', 'LLMs & Agents', 48),
  ('Human-in-the-loop review', 'LLMs & Agents', 49),
  ('Context optimization', 'LLMs & Agents', 50),
  ('Token-budget management', 'LLMs & Agents', 51),
  ('Embeddings', 'Retrieval & NLP', 52),
  ('Vector search', 'Retrieval & NLP', 53),
  ('Hybrid retrieval', 'Retrieval & NLP', 54),
  ('Reranking', 'Retrieval & NLP', 55),
  ('Metadata filtering', 'Retrieval & NLP', 56),
  ('FAISS', 'Retrieval & NLP', 57),
  ('pgvector', 'Retrieval & NLP', 58),
  ('Elasticsearch', 'Retrieval & NLP', 59),
  ('TF-IDF', 'Retrieval & NLP', 60),
  ('Snowflake', 'Data Engineering', 61),
  ('Databricks', 'Data Engineering', 62),
  ('SQL ETL and ELT', 'Data Engineering', 63),
  ('Dimensional modeling', 'Data Engineering', 64),
  ('Data ingestion', 'Data Engineering', 65),
  ('Power BI', 'Data Engineering', 66),
  ('Streamlit', 'Data Engineering', 67),
  ('FastAPI', 'Production Engineering', 68),
  ('REST APIs', 'Production Engineering', 69),
  ('Docker', 'Production Engineering', 70),
  ('Kubernetes', 'Production Engineering', 71),
  ('Terraform', 'Production Engineering', 72),
  ('GitHub Actions', 'Production Engineering', 73),
  ('CI/CD', 'Production Engineering', 74),
  ('Model monitoring', 'Production Engineering', 75),
  ('Drift detection', 'Production Engineering', 76),
  ('Automated retraining', 'Production Engineering', 77),
  ('AWS (SageMaker, S3, Lambda)', 'Production Engineering', 78),
  ('Google Cloud (Vertex AI, Cloud Run)', 'Production Engineering', 79),
  ('Azure', 'Production Engineering', 80),
  ('TypeScript', 'Production Engineering', 81),
  ('Next.js', 'Production Engineering', 82)
) as v(name, category, ord)
where not exists (select 1 from skills s where s.name = v.name and s.category = v.category);

commit;
