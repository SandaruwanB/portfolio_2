export const SYSTEM_PLATFORMS = [
  "Backend & Systems",
  "ERP & Enterprise",
  "Web App",
  "Android App",
  "iOS App",
  "Mobile App",
  "Desktop App",
  "Games",
  "IoT & Hardware",
  "CLI & Dev Tools",
] as const;

export interface Product {
  id: string;
  tag: string;
  title: string;
  category: string;
  summary: string;
  features: string[];
  metrics: { label: string; value: string }[];
  stack: string[];
  imageUrl?: string;
  platform?: string;
  pricingType?: string;   // e.g. "Open Source" | "Paid" | "Enterprise"
  priceLabel?: string;    // e.g. "MIT License" | "$49" | "Custom Quote"
  status?: string;        // e.g. "Production" | "v2.4" | "Beta"
  content?: string;       // Markdown documentation & architecture case study
  userGuide?: string;     // Markdown user guide / guidelines
  privacyPolicy?: string; // Markdown privacy policy
  termsAndConditions?: string; // Markdown terms and conditions
  demoUrl?: string;
  repoUrl?: string;
  order?: number;
  createdAt?: number;
  updatedAt?: number;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  category: string;
  readTime: string;
  date: string;
  tags: string[];
  imageUrl?: string;
  published?: boolean;
  createdAt?: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  read: boolean;
  createdAt: number;
}

export interface DailyAnalytics {
  date: string; // YYYY-MM-DD
  views: number;
  uniqueVisitors: number;
}

export interface PageStat {
  id: string;
  path: string;
  views: number;
  updatedAt: number;
}
