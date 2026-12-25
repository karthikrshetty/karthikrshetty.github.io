// Every fact on the site and in the resume PDF comes from this file.
export const profile = {
  name: 'Karthik R Shetty',
  role: 'AI engineer',
  place: 'Bengaluru, India',
  line: 'I build AI agents that can show their sources.',
  summary:
    'About three years at IBM, first moving enterprise data on Azure, now building production LLM systems: retrieval, multi-agent workflows and the Python services that run them.',
  // Fill any of these in to show them on the site and in the PDF.
  contact: { email: '', linkedin: '', github: '' },
};

export const projects = [
  {
    id: 'research-agent',
    title: 'Marketing research agent',
    summary: 'Turns a plain-language brief into market requirement documents and campaign briefs.',
    points: [
      'MCP is the standard tool layer, so new tools can be registered without rewriting the agent logic.',
      'Session and workflow state is persisted, so long runs survive a service restart and resume mid-workflow.',
    ],
    flow: [
      'A brief comes in as plain language',
      'LangGraph runs a stateful, multi-step workflow',
      'MCP tools and Tavily gather live web research',
      'Redis and PostgreSQL save progress',
      'FastAPI streams the output and tool steps to the UI',
    ],
  },
  {
    id: 'compliance-copilot',
    title: 'Ad compliance copilot',
    summary: 'Scores AI-generated advertising copy against FTC advertising rules and brand guidelines.',
    points: [
      'Every judgement is tied to a retrieved guideline passage, so a reviewer can audit each score back to its source.',
      'It returns a fix for each clause instead of a bare pass or fail.',
    ],
    flow: [
      'Ad copy is submitted for review',
      'RAG retrieves the relevant guideline passages',
      'CrewAI agents score the copy against them',
      'The reviewer gets clause-level fixes with sources',
    ],
  },
  {
    id: 'next-best-action',
    title: 'Next Best Action recommendations',
    summary: 'Recommends events, activities and articles to each user from their activity history.',
    points: ['An asynchronous batch layer runs the agent across every user record.'],
    flow: [
      'User records are read from IBM Db2',
      'An agent on IBM watsonx Orchestrate picks recommendations',
      'Batch results are written to IBM Cloud Object Storage',
      'FastAPI and React deliver them to users',
    ],
  },
  {
    id: 'enterprise-rag',
    title: 'RAG over enterprise knowledge',
    summary: 'Retrieval-augmented services over proprietary enterprise data, built with LlamaIndex.',
    points: [
      'Tuning the index structure and prompts kept answers grounded in source passages and improved their quality and consistency.',
    ],
    flow: ['Ingest', 'Chunk', 'Embed', 'Retrieve', 'Answer from the source passages'],
  },
];

export const skills = [
  {
    title: 'LLM applications',
    items: ['RAG', 'Embeddings', 'Hybrid retrieval', 'Chunking and indexing', 'Multi-agent orchestration', 'Tool calling', 'Model Context Protocol (MCP)', 'Agent memory', 'LangGraph', 'LangChain', 'LlamaIndex', 'CrewAI', 'FastMCP', 'IBM watsonx Orchestrate', 'Hugging Face'],
  },
  {
    title: 'Evaluation and safety',
    items: ['Evaluation harnesses', 'Prompt evaluation', 'Prompt and version management', 'LangSmith', 'Run tracing', 'Responsible-AI guardrails', 'Human-in-the-loop review', 'Role-based access control', 'Row-level security'],
  },
  {
    title: 'Software engineering',
    items: ['Python', 'SQL', 'Java', 'JavaScript', 'FastAPI', 'REST API design', 'Microservices', 'Async and streaming endpoints', 'pytest', 'Git', 'Code review'],
  },
  {
    title: 'Production and data',
    items: ['Docker', 'Kubernetes', 'CI/CD', 'Azure', 'IBM Cloud', 'Monitoring', 'Latency and token-cost optimisation', 'PySpark', 'Azure Databricks', 'Azure Data Factory', 'Milvus', 'Qdrant', 'PostgreSQL', 'Redis', 'IBM Db2', 'MS SQL'],
  },
];

export const roles = [
  {
    id: 'ai-role',
    title: 'Data Scientist, Artificial Intelligence',
    org: 'IBM, Bengaluru',
    dates: 'Mar 2025 to present',
    points: [
      'Build agent runtimes, multi-agent systems, RAG and batch inference for enterprise LLM products.',
      'Designed FastAPI interfaces that let application teams reuse agents, retrieval and recommendations as building blocks.',
      'Ship services in Docker under peer code review, working with Product and QA to release milestones.',
    ],
  },
  {
    id: 'data-role',
    title: 'Data Engineer, Azure Platform',
    org: 'IBM, Bengaluru',
    dates: 'Jan 2024 to Feb 2025',
    points: [
      'Built and optimised ingestion and transformation pipelines in Azure Data Factory and Azure Databricks with PySpark, publishing curated data for Power BI.',
      'Implemented row-level security and role-based access control from Microsoft Entra ID groups, with a sync pipeline that kept permissions current.',
      'Automated failure reporting and log retrieval with Python, which cut manual triage, and served as an escalation point during outages.',
    ],
  },
];

export const education = [
  { title: 'Master of Computer Applications', org: 'Srinivas Institute of Technology, Mangalore', dates: '2021 to 2023', note: 'CGPA 8.34' },
  { title: 'Bachelor of Computer Applications', org: 'Srinivas University, Mangalore', dates: '2018 to 2021', note: 'CGPA 8.98' },
];
