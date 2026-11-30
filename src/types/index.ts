export type ModalType =
  | null
  | 'login'
  | 'get-started'
  | 'contact'
  | 'resume'
  | 'about'
  | 'privacy'
  | 'terms';

export type PortfolioTheme = 'navy' | 'porcelain' | 'carbon';

export type UniversityGroup = 'UAAP' | 'U-Belt' | 'Other PH Universities';

export interface UniversityInfo {
  id: string;
  name: string;
  shortName: string;
  group: UniversityGroup;
  city: string;
  accentHex: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  badge: string;
  iconName:
    | 'nfc'
    | 'user'
    | 'layers'
    | 'share'
    | 'file-down'
    | 'palette';
  previewHint: string;
}

export interface WorkflowStep {
  stepNumber: string;
  title: string;
  description: string;
  detail: string;
  iconName: 'layout' | 'nfc' | 'sparkles';
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  outcome: string;
  image: string;
  tags: string[];
}

export interface PricingTier {
  id: 'free' | 'student-card' | 'signature-card';
  name: string;
  tagline: string;
  price: string;
  priceLabel: string;
  featured?: boolean;
  badge?: string;
  ctaLabel: string;
  features: string[];
}

// Cloud database records (Supabase PostgreSQL)
export interface SocialLinkItem {
  name: string;
  url: string;
}

export interface EducationItem {
  school: string;
  degree: string;
  period: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  summary: string;
}

export interface OrganizationItem {
  name: string;
  role: string;
  period: string;
}

export interface ProfileRecord {
  id: string;
  username: string;
  full_name: string;
  professional_title: string;
  university?: string;
  university_group?: string;
  course?: string;
  year_level?: string;
  location: string;
  bio: string;
  contact_email: string;
  avatar_url: string | null;
  resume_url: string | null;
  theme: PortfolioTheme;
  skills: string[];
  interests?: string[];
  achievements?: string[];
  organizations?: OrganizationItem[];
  social_links: SocialLinkItem[];
  education?: EducationItem[];
  experience?: ExperienceItem[];
  profile_views?: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectRecord {
  id: string;
  user_id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  outcome: string;
  project_url: string;
  image_url: string | null;
  tags: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CardRecord {
  id: string;
  card_code: string;
  owner_id: string | null;
  is_active: boolean;
  claimed_at: string | null;
}

export interface NfcCardRecord {
  id: string;
  card_uid: string;
  user_id: string | null;
  card_edition: 'student' | 'signature';
  label: string;
  status: 'unassigned' | 'active' | 'disabled';
  tap_count: number;
  paired_at: string | null;
  last_tapped_at: string | null;
  created_at: string;
}

// Direct chat message between two users
export interface MessageRecord {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}
  id: string;
  card_uid: string;
  user_id: string | null;
  card_edition: 'student' | 'signature';
  label: string;
  status: 'unassigned' | 'active' | 'disabled';
  tap_count: number;
  paired_at: string | null;
  last_tapped_at: string | null;
  created_at: string;
}
