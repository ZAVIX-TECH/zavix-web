import planitPreview from "@/assets/project-planit.png";

export interface PortfolioProject {
  id: string;
  name: string;
  tagline: string;
  category: string;
  url: string;
  displayUrl: string;
  image: string;
  summary: string;
  highlights: string[];
  tags: string[];
  featured: boolean;
}

export const portfolioProjects: PortfolioProject[] = [
  {
    id: "planit-ai",
    name: "PlanIT AI",
    tagline: "KICD CBC & CBE AI Planning Platform for Kenyan Educators",
    category: "EdTech · AI SaaS Platform",
    url: "https://planit.co.ke",
    displayUrl: "planit.co.ke",
    image: planitPreview,
    summary:
      "An AI-powered curriculum planning SaaS platform enabling Kenyan teachers across PP1–Grade 12 to generate official KICD-aligned Schemes of Work, Lesson Plans, Assessments, and TSC Records of Work in seconds.",
    highlights: [
      "Full KICD CBC & CBE coverage from PP1 through Senior School (Grade 12)",
      "One-click export to print-ready PDF and editable Word (.docx) documents",
      "Native Kiswahili support including Azimio la Kazi and Andalio la Somo",
      "Installable Progressive Web App (PWA) backed by a dedicated scalable API",
    ],
    tags: ["AI Workflows", "SaaS Platform", "React & TypeScript", "PWA", "PDF & DOCX Export"],
    featured: true,
  },
];
