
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

  tagline: "I build fast, accessible web interfaces, from analytics dashboards to visual workflow editors.",

  currentWork: {
    company: "WPP",
    name: "WPP Open Canvas",
    description:
      "Building the node-based canvas and interactions people use to compose AI workflows.",
  },
  summary:
    "My work spans React and TypeScript, with a focus on component architecture, accessibility, and web performance.",

  experience: [
    {
      title: "Senior Software Engineer",
      company: "WPP",
      description: [
        "Engineering WPP Open Canvas — a visual workspace where businesses build agentic AI workflows, create rapid prototypes, and assemble marketing pitches complete with generated assets.",
        "Building the node-based canvas and interaction layer (drag-and-drop editing, pan/zoom, connection routing) in React and TypeScript for composing multi-step agent workflows.",
        "Designing the workflow state model and node architecture so new agent capabilities can be added without touching the canvas core.",
        "Partnering with product and design to translate agentic AI concepts into an approachable experience for non-technical marketing teams.",
      ],
      period: "June 2026 – Present | Gurugram, India",
    },
    {
      title: "Senior Software Engineer",
      company: "SourceFuse Technologies",
      id: "sourcefuse",
      description: [
        "Integrated Keycloak as the identity provider for a legacy web and mobile application, enabled single sign-on (SSO), and migrated more than 400 tenants and 5,000 users to the new provider.",
        "Developed an event-driven inventory prediction module using React and Node.js, integrating generative AI to enhance demand forecasting for a supply chain platform serving 200+ enterprise users.",
        "Built a customizable analytics dashboard using React, Recharts, and DND Kit to visualize 3,000+ monthly transactions.",
        "Optimized frontend performance (code splitting, lazy loading, memoization), reducing initial page load time from 2.4s to 0.8s.",
        "Implemented real-time collaboration features and AI-powered email automation using LangChain.",
      ],
      period: "Feb 2025 – June 2026 | Remote",
    },
    {
      title: "Software Developer - II",
      company: "Kwalee",
      description: [
        "Architected and delivered HitSeeker, a multi-tenant SaaS platform for game publishing with dynamic subdomain routing, custom theming, and brand-specific configurations.",
        "Implemented internationalization (i18n) with RTL support and multi-theme system with WCAG 2.1 AA compliance.",
        "Built Kanban-style project management interface with drag-and-drop using DND Kit, managing 500+ active game submission workflows.",
        "Reduced API response times and server load by 30% by optimizing GraphQL queries and implementing RTK Query caching.",
      ],
      period: "Jan 2024 – Jan 2025 | Remote",
    },
    {
      title: "Senior Software Developer - I",
      company: "Josh Technology Group",
      description: [
        "Developed enterprise parking management dashboard in React and TypeScript, serving 3,000+ concurrent users across 26+ parking facilities with 99.8% uptime.",
        "Migrated authentication to GCP Identity Platform with MFA and reCAPTCHA integration.",
        "Mentored junior developers on React best practices and contributed to engineering documentation.",
      ],
      period: "Oct 2022 – Dec 2023 | Gurugram, India",
    },
    {
      title: "Software Developer",
      company: "Josh Technology Group",
      description: [
        "Created a reusable component library using Material UI, establishing design system patterns that reduced development cycles across multiple teams.",
        "Delivered data visualization dashboards with interactive charts and complex filtering logic.",
        "Redesigned analytics dashboards with improved visual hierarchy, adopted by 4+ internal teams.",
      ],
      period: "Feb 2021 – Sep 2022 | Gurugram, India",
    },
    {
      title: "Web Developer Intern",
      company: "ONS Tech",
      description: [
        "Contributed to full-stack admin panel development using HTML, CSS, JavaScript, and PHP with database integration.",
      ],
      period: "Mar 2019 – Jul 2019 | Chandigarh, India",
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
        "I built a Markdown publishing workflow so I can write and publish without maintaining a CMS. Each article ships as a prerendered page on GitHub Pages.",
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
