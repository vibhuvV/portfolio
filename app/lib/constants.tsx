
export const SOURCE_URL = "https://github.com/vibhuvV/portfolio";

export interface Project {
  title: string;
  description: string;
  tech: string[];
  link?: string;
  github?: string;
  article?: string;
}

export const MY_DETAILS = {
  name: "Vaibhav Verma",
  designation: "Senior Software Engineer",
  email: "dev.vaibhaverma@gmail.com",

  currentWork: {
    company: "WPP",
  },
  summary:
    "I started with a PHP admin panel and kept coming back to the same question. Whether someone is managing a parking facility or publishing a game, how can the interface make it clear what they can do next?",

  experience: [
    {
      title: "Web Developer Intern",
      company: "ONS Tech",
      description: [
        "I got my start building a PHP admin panel, working across the interface and the database.",
      ],
      years: "2019",
      period: "Mar 2019 – Jul 2019 | Chandigarh, India",
    },
    {
      title: "Software Developer → Senior Software Developer I",
      company: "Josh Technology Group",
      description: [
        "I started with analytics dashboards and a shared component library, then built a React and TypeScript dashboard for parking operators across 26 facilities.",
        "As a Software Developer (Feb 2021 – Sep 2022), I built a shared Material UI component library and redesigned analytics dashboards with clearer charts and filters. At least four internal teams adopted the redesign.",
        "As a Senior Software Developer I (Oct 2022 – Dec 2023), I built a parking dashboard that served more than 3,000 concurrent users with 99.8% uptime.",
        "I moved sign-ins to Google Cloud Identity Platform with multifactor authentication and reCAPTCHA, and mentored junior developers.",
      ],
      years: "2021–23",
      period: "Feb 2021 – Dec 2023 | Gurugram, India",
    },
    {
      title: "Software Developer II",
      company: "Kwalee",
      description: [
        "I built HitSeeker, a game-publishing platform that adapts to different brands, themes, languages, and reading directions.",
        "I built a drag-and-drop board for more than 500 active game submissions and added right-to-left layouts and WCAG 2.1 AA accessibility support.",
        "I reduced API response times and server load by 30% by optimizing GraphQL queries and caching with RTK Query.",
      ],
      years: "2024–25",
      period: "Jan 2024 – Jan 2025 | Remote",
    },
    {
      title: "Senior Software Engineer",
      company: "SourceFuse Technologies",
      id: "sourcefuse",
      description: [
        "I built a customizable analytics dashboard for more than 3,000 monthly transactions and brought initial load time down from 2.4 to 0.8 seconds.",
        "I integrated Keycloak with a legacy web and mobile application and moved more than 400 tenants and 5,000 users to single sign-on.",
        "I built an inventory forecasting module with React and Node.js for a supply chain platform serving more than 200 enterprise users.",
        "I added real-time collaboration and AI-powered email automation using LangChain.",
      ],
      years: "2025–26",
      period: "Feb 2025 – June 2026 | Remote",
    },
    {
      title: "Senior Software Engineer",
      company: "WPP",
      description: [
        "I work across the stack on WPP Open Canvas. Most of my work is on the serverless backend, where I manage multiple microservices that power its workflows.",
        "I manage n8n for the deterministic nodes and workflows in Canvas. Each node gives people a reusable step with defined behavior.",
        "The non-deterministic chat node can generate artifacts directly or decide which deterministic nodes to run and in what order, turning them into a multi-step pipeline.",
      ],
      years: "2026–Now",
      period: "June 2026 – Present | Gurugram, India",
    },
  ],


  skills: [
    {
      category: "Languages & Core",
      items: [
        "TypeScript",
        "JavaScript (ES6+)",
        "HTML",
        "CSS",
        "SCSS",
        "Node.js",
        "Express.js",
      ],
    },
    {
      category: "Frameworks & UI",
      items: [
        "React.js",
        "Next.js",
        "Tailwind CSS",
        "Material UI",
        "Ant Design",
        "Storybook",
      ],
    },
    {
      category: "State & Data",
      items: [
        "Redux Toolkit",
        "TanStack Query",
        "GraphQL",
        "REST APIs",
        "DND Kit",
        "Recharts",
      ],
    },
    {
      category: "Platform & Tooling",
      items: [
        "AWS (Amplify, Cognito, S3, Lambda)",
        "Google Cloud Platform",
        "Vite",
        "Webpack",
        "Docker",
        "Jest",
        "Git",
        "GitHub Actions",
        "CI/CD",
      ],
    },
    {
      category: "Practices",
      items: [
        "WCAG 2.1 AA Accessibility",
        "Internationalization (i18n & RTL)",
      ],
    },
  ],

  projects: [
    {
      title: "Publishing this portfolio",
      description:
        "I wanted publishing an article to be as simple as committing a Markdown file. React Router turns each post into a static page, and GitHub Pages serves it alongside the rest of this site.",
      tech: ["React Router", "Markdown", "GitHub Pages"],
      github: SOURCE_URL,
      article: "/blogs/build-ssg-blog",
    },
  ] satisfies Project[],

  resumeUrl: "https://tinyurl.com/dev-vaibhav-resume",

  get mailTo() {
    return `mailto:${this.email}`;
  },

  social: {
    github: {
      username: "vibhuvV",
      get link() {
        return `https://github.com/${this.username}`;
      },
    },
    linkedIn: {
      username: "vaibha-verma",
      get link() {
        return `https://www.linkedin.com/in/${this.username}`;
      },
    },
  },
};

export const SOCIAL_HANDLE_LIST = [
  { link: MY_DETAILS.mailTo, title: "Email" },
  { link: MY_DETAILS.social.github.link, title: "GitHub" },
  { link: MY_DETAILS.social.linkedIn.link, title: "LinkedIn" },
];
