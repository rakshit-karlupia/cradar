export type AdminRole = 'super_admin' | 'editor' | 'reviewer';
export type PublishStatus = 'draft' | 'published';
export type EventType = 'competition' | 'conference' | 'seminar' | 'workshop';
export type EventLifecycleStatus = 'upcoming' | 'ongoing' | 'completed' | 'archived';
export type SubmissionStatus =
  | 'submitted'
  | 'under_review'
  | 'accepted'
  | 'revisions_required'
  | 'rejected'
  | 'published';
export type ArchiveCategory =
  | 'event'
  | 'competition'
  | 'workshop'
  | 'newsletter'
  | 'blog';
export type EnquiryStatus = 'new' | 'in_progress' | 'resolved';
export type TeamRoleGroup = 'faculty' | 'student_executive' | 'member';

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
}

export interface Author {
  id: string;
  name: string;
  slug: string;
  designation: string;
  affiliation: string;
  bio: string;
  avatar_url: string;
  email: string;
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category_id: string;
  category_name?: string;
  category_slug?: string;
  author_id: string;
  author_name?: string;
  author_designation?: string;
  author_bio?: string;
  author_avatar_url?: string;
  featured_image_url: string;
  reading_time_minutes: number;
  status: PublishStatus;
  is_featured: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface EventImportantDate {
  label: string;
  date: string;
  note?: string;
}

export interface EventGlimpse {
  edition: string;
  caption: string;
  image_url: string;
}

export interface EventResultEntry {
  edition: string;
  summary: string;
  winner_placeholder: string;
}

export interface CradrEvent {
  id: string;
  title: string;
  slug: string;
  event_type: EventType;
  short_description: string;
  full_description: string;
  rules_regulations: string;
  important_dates: EventImportantDate[];
  registration_details: string;
  registration_link: string;
  registration_open: boolean;
  proposition_details: string;
  prop_drafter: string;
  glimpses: EventGlimpse[];
  results_archive: EventResultEntry[];
  event_date_label: string;
  event_year: number;
  location: string;
  status: EventLifecycleStatus;
  publish_status: PublishStatus;
  is_featured: boolean;
  poster_url: string;
  created_at: string;
  updated_at: string;
}

export interface EventRegistration {
  id: string;
  event_id: string;
  event_title?: string;
  participant_name: string;
  email: string;
  institution: string;
  phone: string;
  team_members: string;
  notes: string;
  status: 'registered' | 'confirmed' | 'cancelled';
  created_at: string;
}

export interface Newsletter {
  id: string;
  title: string;
  slug: string;
  volume_issue: string;
  publication_date_label: string;
  publication_year: number;
  summary: string;
  pdf_url: string;
  cover_image_url: string;
  is_latest: boolean;
  publish_status: PublishStatus;
  created_at: string;
  updated_at: string;
}

export interface JudgementDigest {
  id: string;
  case_title: string;
  slug: string;
  court: string;
  case_citation: string;
  judgement_date_label: string;
  year: number;
  legal_subject: string;
  case_summary: string;
  legal_analysis: string;
  pdf_url: string;
  is_featured: boolean;
  publish_status: PublishStatus;
  created_at: string;
  updated_at: string;
}

export interface ArchiveEntry {
  id: string;
  title: string;
  slug: string;
  archive_category: ArchiveCategory;
  year: number;
  date_label: string;
  summary: string;
  details: string;
  reference_url: string;
  document_url: string;
  image_url: string;
  publish_status: PublishStatus;
  created_at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  role_group: TeamRoleGroup;
  bio: string;
  photo_url: string;
  email: string;
  linkedin_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface EditorialBoardMember {
  id: string;
  name: string;
  designation: string;
  board_role: string;
  affiliation: string;
  bio: string;
  photo_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface AlumniMember {
  id: string;
  name: string;
  batch_year: string;
  former_role: string;
  current_position: string;
  bio: string;
  photo_url: string;
  linkedin_url: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface BlogSubmission {
  id: string;
  full_name: string;
  email: string;
  institution: string;
  article_title: string;
  category_slug: string;
  abstract: string;
  document_url: string;
  document_name: string;
  declaration_accepted: boolean;
  status: SubmissionStatus;
  reviewer_notes: string;
  submitted_at: string;
  updated_at: string;
}

export interface ContactEnquiry {
  id: string;
  full_name: string;
  email: string;
  subject: string;
  organization: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name: string;
  status: 'active' | 'unsubscribed';
  subscribed_at: string;
}

export interface MediaUpload {
  id: string;
  file_name: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  bucket: string;
  public_url: string;
  uploaded_by: string;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  centre_name: string;
  institution_name: string;
  tagline: string;
  hero_headline: string;
  hero_description: string;
  about_summary: string;
  about_full: string;
  vision_text: string;
  mission_text: string;
  address: string;
  official_email: string;
  university_phone: string;
  website_url: string;
  social_links: {
    linkedin: string;
    instagram: string;
    twitter: string;
    youtube: string;
  };
  updated_at: string;
}

export interface CradrDatabase {
  admin_users: AdminUser[];
  blog_categories: BlogCategory[];
  authors: Author[];
  blog_posts: BlogPost[];
  events: CradrEvent[];
  event_registrations: EventRegistration[];
  newsletters: Newsletter[];
  judgement_digests: JudgementDigest[];
  archives: ArchiveEntry[];
  team_members: TeamMember[];
  editorial_board: EditorialBoardMember[];
  alumni: AlumniMember[];
  blog_submissions: BlogSubmission[];
  contact_enquiries: ContactEnquiry[];
  newsletter_subscribers: NewsletterSubscriber[];
  media_uploads: MediaUpload[];
  site_settings: SiteSettings;
}
