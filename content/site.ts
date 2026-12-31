// All words and facts on the site live here.
// Facts come from resume/Sanjay_Kumar_Resume.pdf. Lines marked DRAFT are written for Sanjay to check.
// *word* means: show this part in the orange or italic serif accent style.

export type Build = {
  no: string;
  name: string;
  kind: string;
  tags: string[];
  size: "wide" | "tall";
  image: string; // "" = draw the dot picture (see PROMPT.md, section 7.4)
  url: string; // "" = no link
  repo: string; // "" = no link
  problem: string;
  points: string[];
};

export const site = {
  name: "Sanjay.Dev.ai",
  person: "Sanjay Kumar",
  role: "Full Stack and AI Engineer",
  country: "IN",
  timeZone: "Asia/Kolkata",
  status: "Open for work", // DRAFT
  taglines: ["Full stack developer", "AI in your website", "Agents and automation"], // DRAFT
  url: "", // the final web address, for example https://...
  portrait: { alt: "Portrait of Sanjay Kumar" },
};

export const contact = {
  email: "sanjayk.dev.ai@gmail.com",
  whatsapp: "916299387201", // confirmed by Sanjay
  whatsappText: "Hi Sanjay, I want to talk about a project.",
  bookingUrl: "", // "" = the second button opens the email
  linkedin: "https://www.linkedin.com/in/sanjayjaidev",
  github: "https://github.com/fullspectrum-dev",
  leetcode: "https://leetcode.com/u/R0iZzo8hBw/",
  geeksforgeeks: "https://www.geeksforgeeks.org/profile/devjavarid8",
};

export const nav = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "How I work", href: "#process" },
  { label: "Stack", href: "#stack" },
  { label: "Standards", href: "#standards" },
];

export const hero = {
  lines: ["Build. Ship.", "*Automate.*"],
  lead: "Websites, apps and AI agents for local businesses and startups.", // DRAFT
  rotatorLabel: "Built with:",
  rotator: ["Next.js", "React", "TypeScript", "Node.js", "Spring Boot", "PostgreSQL", "MongoDB", "Docker", "LangChain"],
  primary: "Start a project",
  secondary: "See my work",
};

export const about = {
  label: "Intro",
  statement:
    "Hi, I'm Sanjay, an AI full stack engineer from India. I build the whole product, from the screen to the server, and I add *AI That Does Real Work.*", // DRAFT
  badges: [
    { top: "BCA", bottom: "Jagannath University" },
    { top: "122+ solved", bottom: "LeetCode" },
    { top: "103 solved", bottom: "GeeksforGeeks" },
    { top: "Top 30%", bottom: "at my institute" },
  ],
  stats: [
    { label: "Modules in one business platform, about", value: "30", unit: "" },
    { label: "Coding problems solved", value: "225", unit: "+" },
    { label: "Questions in PrepCode", value: "150", unit: "" },
    { label: "Bug practice variants in PrepCode", value: "150", unit: "" },
    { label: "My own products built", value: "02", unit: "" },
  ],
};

export const experience = [
  { company: "Femxo Pvt. Ltd.", role: "Full Stack Developer", dates: "March 2026 – Present", place: "Remote" },
  { company: "SAG Infotech", role: "Jr. Full Stack Developer", dates: "Sept 2025 – Feb 2026", place: "Jaipur, India" },
];

export const work: { title: string; label: string; featured: Build[] } = {
  title: "Work that runs & *Keeps Running*",
  label: "Selected work",
  featured: [
    {
      no: "01",
      name: "PrepCode",
      kind: "Coding interview practice platform",
      tags: ["Next.js 15", "Prisma", "Docker"],
      size: "wide",
      image: "",
      url: "",
      repo: "",
      problem: "Students need one place to practise coding interviews and learn from their weak topics.", // DRAFT
      points: [
        "150 curated questions, sign-in without a password, and a code editor for Python, Java and C.",
        "Runs untrusted code in separate Docker containers with hidden tests, time limits and memory limits.",
        "150 seeded-bug variants for debugging practice.",
        "A complexity analyzer that tests code on generated inputs and fits a Big-O curve.",
        "Paid plans with signature-verified, idempotent Razorpay webhooks.",
        "Shipped with GitHub Actions CI, Docker Compose and nightly backups.",
      ],
    },
    {
      no: "02",
      name: "DriftGuard",
      kind: "AI tool that checks pull requests",
      tags: ["RAG", "LLM APIs", "GitHub App"],
      size: "tall",
      image: "",
      url: "",
      repo: "",
      problem: "Code slowly stops following the team's own rules, and reviewers miss it.", // DRAFT
      points: [
        "Reads a repository and splits it into function-level chunks with AST.",
        "Uses embeddings and a RAG pipeline to find broken conventions in pull requests.",
        "A GitHub App posts review comments and status checks through BullMQ and Redis.",
        "Works with different LLM providers, with caching and cost tracking.",
      ],
    },
    {
      no: "03",
      name: "Commerce and finance platform",
      kind: "Work at Femxo Pvt. Ltd.",
      tags: ["TypeScript", "Express", "Razorpay"],
      size: "tall",
      image: "",
      url: "",
      repo: "",
      problem: "Orders, stock, dealers and money must work together in one system.", // DRAFT
      points: [
        "A TypeScript and Express modular monolith with about 30 domain modules, a Next.js storefront and an admin panel.",
        "Role-based access with territory-scoped permissions, an audit trail and JWT sign-in.",
        "Razorpay checkout, a wallet and a double-entry-style ledger. Money is stored as integer paise.",
        "Outbox pattern and BullMQ workers. Failed jobs go to a dead-letter queue.",
        "Tests written against design targets of 6–10K reads/sec and p95 latency under 300 ms.",
      ],
    },
    {
      no: "04",
      name: "Internal business APIs",
      kind: "Work at SAG Infotech",
      tags: ["Java", "Spring Boot", "MySQL"],
      size: "wide",
      image: "",
      url: "",
      repo: "",
      problem: "Internal business apps need steady APIs and clean data.", // DRAFT
      points: [
        "Helped build and maintain REST APIs with Java and Spring Boot.",
        "Designed MySQL tables and queries for reliable data storage.",
        "Fixed backend issues with senior developers in Agile sprints.",
      ],
    },
  ],
};

// Parts inside the four projects above. `parent` is the project the row opens.
export const parts = {
  label: "Inside the work",
  rows: [
    { no: "05", name: "Safe code runner", tags: ["Docker", "Security tests"], parent: "01" },
    { no: "06", name: "Big-O analyzer", tags: ["Benchmarks", "Curve fit"], parent: "01" },
    { no: "07", name: "Pull request reviewer", tags: ["Embeddings", "RAG"], parent: "02" },
    { no: "08", name: "Wallet and ledger", tags: ["Razorpay", "Integer paise"], parent: "03" },
    { no: "09", name: "Roles and permissions", tags: ["RBAC", "JWT"], parent: "03" },
  ],
  end: "and more on GitHub",
};

export const process = {
  label: "How I work",
  statement: "I start with your problem, not with the code. Then I build in small steps, and you see the work *Every Week.*", // DRAFT
  small: "My workflow",
  steps: [ // DRAFT: tools are from the resume, words are for Sanjay to check
    { title: "Listen & *Plan*", body: "You tell me the problem. I write a short plan with the pages, the data and the price.", tags: ["Goals", "User flow", "Data plan", "Price"], tools: ["REST APIs", "PostgreSQL", "MongoDB"], shape: "helix" },
    { title: "Design & *Screens*", body: "You see simple screens first. We change them before the hard work starts.", tags: ["Layout", "Phone first", "Components"], tools: ["React", "Next.js", "Tailwind CSS"], shape: "layers" },
    { title: "Build", body: "Clean code from the screen to the server. Logins, payments and admin included.", tags: ["Frontend", "Backend", "Payments", "Admin panel"], tools: ["TypeScript", "Node.js", "Spring Boot"], shape: "cube" },
    { title: "Add AI & *Launch*", body: "I connect AI to your own data, test everything, and put it live.", tags: ["AI agents", "Automation", "Testing", "Go live"], tools: ["LangChain", "OpenAI API", "Docker"], shape: "rocket" },
    { title: "Watch & *Improve*", body: "I watch for errors and slow pages. Then we make it better.", tags: ["Error alerts", "Speed", "New features"], tools: ["Sentry", "Prometheus", "GitHub Actions"], shape: "knot" },
  ],
  proof: {
    title: "I plan for heavy use before launch — *Then I Test It.*", // DRAFT
    // These are design targets from the resume. They are NOT results. Keep the word "target".
    items: [
      { label: "Design target: reads per second", value: "6–10", unit: "K" },
      { label: "Design target: p95 latency under", value: "300", unit: "ms" },
    ],
    cta: "Ask about your project",
  },
};

export const stack = {
  title: "The *Toolbox*",
  label: "Stack",
  rows: [
    { name: "Languages", items: ["TypeScript", "JavaScript", "Java", "Python", "C", "SQL"] },
    { name: "Frontend", items: ["React", "Next.js", "Redux", "Tailwind CSS", "SCSS", "HTML", "CSS", "Vite"] },
    { name: "Backend", items: ["Node.js", "Express", "Spring Boot", "REST APIs", "Prisma", "Mongoose", "BullMQ", "NextAuth", "JWT", "Zod", "Razorpay"] },
    { name: "Databases", items: ["MongoDB", "PostgreSQL", "MySQL", "Redis"] },
    { name: "Cloud, DevOps and testing", items: ["AWS S3", "Docker", "GitHub Actions", "CI/CD", "Git", "Turborepo", "Prometheus", "Sentry", "Vitest", "Playwright", "k6"] },
    { name: "Generative AI", items: ["RAG", "Embeddings", "Semantic Search", "Prompt Engineering", "LangChain", "OpenAI API", "Hugging Face", "ChromaDB", "FAISS"] },
  ],
};

// No client reviews yet. This section shows how Sanjay builds.
// When `reviews` has 3 or more real reviews, the section shows them instead.
export const standards = {
  label: "Standards",
  title: "Built *Right*",
  side: "From real projects",
  featured: "Money must never be wrong. So I store every amount in whole paise, and I check every payment message before I *Trust It.*", // DRAFT, facts from the resume
  featuredBy: "Femxo platform and PrepCode",
  cards: [
    { title: "Payments", image: "/images/standards/payments.svg", text: "Razorpay webhooks are signature-verified and idempotent, so one payment is never counted two times.", from: "PrepCode" },
    { title: "Safety", image: "/images/standards/safety.svg", text: "Unknown code runs in its own Docker container, with time and memory limits.", from: "PrepCode" },
    { title: "Access", image: "/images/standards/access.svg", text: "One permission matrix is shared by the API and the admin panel.", from: "Femxo" },
    { title: "Failed jobs", image: "/images/standards/failed-jobs.svg", text: "A failed job goes to a separate queue, where an admin can see it.", from: "Femxo" },
    { title: "AI cost", image: "/images/standards/ai-cost.svg", text: "LLM calls are cached and their cost is tracked.", from: "DriftGuard" },
    { title: "Backups", image: "/images/standards/backups.svg", text: "Docker Compose, CI on GitHub Actions and backups every night.", from: "PrepCode" },
  ],
  reviews: [] as { quote: string; person: string; project: string; year: string; link: string }[],
};

// Tools and the real place each one was used.
export const used = {
  label: "Used in real work",
  items: [
    { name: "Next.js", where: "PrepCode and the Femxo storefront" },
    { name: "React", where: "PrepCode and DriftGuard" },
    { name: "TypeScript", where: "PrepCode and Femxo" },
    { name: "Express", where: "Femxo and DriftGuard" },
    { name: "Spring Boot", where: "SAG Infotech" },
    { name: "Razorpay", where: "PrepCode and Femxo" },
    { name: "Docker", where: "PrepCode code runner" },
    { name: "PostgreSQL", where: "PrepCode" },
    { name: "MongoDB", where: "DriftGuard" },
    { name: "MySQL", where: "SAG Infotech" },
    { name: "Redis", where: "Femxo and DriftGuard" },
    { name: "BullMQ", where: "Femxo and DriftGuard" },
    { name: "Playwright", where: "Femxo" },
    { name: "k6", where: "Femxo" },
  ],
};

export const footer = {
  label: "Contact",
  headline: ["Got an idea?", "Let's *Build It.*"],
  primary: "WhatsApp me",
  secondary: "Book a call",
  credit: "Built in India",
};
