export interface Project {
  id: string;
  title: string;
  description: string;
  category: "operations" | "data-science" | "generative-ai" | "admin";
  image_url: string;
  tags: string[];
  project_url?: string;
  date: string;
  created_at?: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  period: string; // e.g. "2024 - Sekarang" or "2022 - 2024"
  description: string;
  location?: string;
  current: boolean;
  tags?: string[];
  created_at?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: "admin-operations" | "data-science" | "generative-ai" | "soft-skills";
  proficiency: number; // 0-100
}

export interface Profile {
  name: string;
  title: string;
  bio: string;
  bio_expanded: string;
  email: string;
  phone: string;
  location: string;
  avatar_url: string;
  linkedin: string;
  github: string;
  resume_url?: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credential_id?: string;
  credential_url?: string;
  created_at?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  period: string; // e.g. "2016 - 2020"
  description?: string;
  created_at?: string;
}


