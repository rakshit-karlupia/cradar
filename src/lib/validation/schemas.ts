import { z } from 'zod';

export const contactEnquirySchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).').max(120),
  email: z.string().trim().email('Please provide a valid email address.').max(160),
  organization: z.string().trim().max(160).optional().default(''),
  subject: z.string().trim().min(4, 'Please enter a subject (at least 4 characters).').max(180),
  message: z.string().trim().min(15, 'Please provide a message of at least 15 characters.').max(4000),
  website: z.string().max(0).optional().default(''), // honeypot field
});

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  name: z.string().trim().max(120).optional().default(''),
});

export const blogSubmissionSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().email('A valid email address is required.').max(160),
  institution: z.string().trim().min(2, 'Institution or affiliation is required.').max(180),
  article_title: z.string().trim().min(8, 'Article title must be at least 8 characters.').max(220),
  category_slug: z.enum(['adr-experts-corner', 'arbitration', 'mediation', 'negotiation'], {
    message: 'Please select an article category.',
  }),
  abstract: z.string().trim().min(40, 'Abstract must be at least 40 characters.').max(2500),
  document_url: z.string().trim().min(1, 'Please upload your manuscript document (.doc, .docx, or .pdf).'),
  document_name: z.string().trim().min(1, 'Document file name is required.'),
  declaration_accepted: z.literal(true, {
    message: 'You must accept the declaration of originality before submitting.',
  }),
  honeypot: z.string().max(0).optional().default(''),
});

export const eventRegistrationSchema = z.object({
  event_id: z.string().trim().min(1, 'Event is required.'),
  participant_name: z.string().trim().min(2, 'Name is required.').max(140),
  email: z.string().trim().email('Valid email is required.').max(160),
  institution: z.string().trim().min(2, 'Institution is required.').max(180),
  phone: z.string().trim().min(7, 'Please enter a valid phone number.').max(24),
  team_members: z.string().trim().max(500).optional().default(''),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const blogPostUpsertSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(5, 'Title must be at least 5 characters.').max(240),
  slug: z.string().trim().min(3, 'Slug is required.').max(200),
  excerpt: z.string().trim().min(20, 'Excerpt must be at least 20 characters.').max(600),
  content: z.string().trim().min(50, 'Article content must be at least 50 characters.'),
  category_id: z.string().trim().min(1, 'Category is required.'),
  author_id: z.string().trim().min(1, 'Author is required.'),
  featured_image_url: z.string().trim().optional().default('/images/placeholders/blog-default.svg'),
  reading_time_minutes: z.coerce.number().int().min(1).max(60).default(5),
  status: z.enum(['draft', 'published']).default('draft'),
  is_featured: z.boolean().default(false),
  published_at: z.string().trim().optional(),
});

export const eventUpsertSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(4).max(220),
  slug: z.string().trim().min(3).max(200),
  event_type: z.enum(['competition', 'conference', 'seminar', 'workshop']),
  short_description: z.string().trim().min(15).max(500),
  full_description: z.string().trim().min(30),
  rules_regulations: z.string().trim().optional().default(''),
  important_dates: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        date: z.string().trim().min(1),
        note: z.string().trim().optional(),
      })
    )
    .default([]),
  registration_details: z.string().trim().optional().default(''),
  registration_link: z.string().trim().optional().default(''),
  registration_open: z.boolean().default(false),
  proposition_details: z.string().trim().optional().default(''),
  prop_drafter: z.string().trim().optional().default(''),
  glimpses: z
    .array(
      z.object({
        edition: z.string().trim().min(1),
        caption: z.string().trim().min(1),
        image_url: z.string().trim().min(1),
      })
    )
    .default([]),
  results_archive: z
    .array(
      z.object({
        edition: z.string().trim().min(1),
        summary: z.string().trim().min(1),
        winner_placeholder: z.string().trim().min(1),
      })
    )
    .default([]),
  event_date_label: z.string().trim().min(2),
  event_year: z.coerce.number().int().min(2010).max(2100),
  location: z.string().trim().min(2),
  status: z.enum(['upcoming', 'ongoing', 'completed', 'archived']),
  publish_status: z.enum(['draft', 'published']).default('published'),
  is_featured: z.boolean().default(false),
  poster_url: z.string().trim().optional().default('/images/placeholders/event-default.svg'),
});

export const newsletterUpsertSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3).max(220),
  slug: z.string().trim().min(3).max(200),
  volume_issue: z.string().trim().min(2).max(80),
  publication_date_label: z.string().trim().min(2).max(80),
  publication_year: z.coerce.number().int().min(2010).max(2100),
  summary: z.string().trim().min(15).max(1200),
  pdf_url: z.string().trim().min(1, 'PDF document URL is required.'),
  cover_image_url: z.string().trim().optional().default('/images/placeholders/newsletter-cover.svg'),
  is_latest: z.boolean().default(false),
  publish_status: z.enum(['draft', 'published']).default('published'),
});

export const judgementDigestUpsertSchema = z.object({
  id: z.string().optional(),
  case_title: z.string().trim().min(4).max(260),
  slug: z.string().trim().min(3).max(200),
  court: z.string().trim().min(2).max(180),
  case_citation: z.string().trim().min(2).max(180),
  judgement_date_label: z.string().trim().min(2).max(80),
  year: z.coerce.number().int().min(1950).max(2100),
  legal_subject: z.string().trim().min(2).max(120),
  case_summary: z.string().trim().min(20),
  legal_analysis: z.string().trim().min(30),
  pdf_url: z.string().trim().optional().default(''),
  is_featured: z.boolean().default(false),
  publish_status: z.enum(['draft', 'published']).default('published'),
});

export const archiveUpsertSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3).max(220),
  slug: z.string().trim().min(3).max(200),
  archive_category: z.enum(['event', 'competition', 'workshop', 'newsletter', 'blog']),
  year: z.coerce.number().int().min(2010).max(2100),
  date_label: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(15).max(800),
  details: z.string().trim().optional().default(''),
  reference_url: z.string().trim().optional().default(''),
  document_url: z.string().trim().optional().default(''),
  image_url: z.string().trim().optional().default(''),
  publish_status: z.enum(['draft', 'published']).default('published'),
});

export const personUpsertSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(140),
  designation: z.string().trim().min(2).max(160),
  bio: z.string().trim().min(10).max(1500),
  photo_url: z.string().trim().optional().default('/images/placeholders/avatar-default.svg'),
  sort_order: z.coerce.number().int().min(0).max(999).default(1),
  is_active: z.boolean().default(true),
  // role-specific fields
  role_group: z.enum(['faculty', 'student_executive', 'member']).optional(),
  email: z.string().trim().optional().default(''),
  linkedin_url: z.string().trim().optional().default(''),
  board_role: z.string().trim().optional().default(''),
  affiliation: z.string().trim().optional().default(''),
  batch_year: z.string().trim().optional().default(''),
  former_role: z.string().trim().optional().default(''),
  current_position: z.string().trim().optional().default(''),
});

export const submissionUpdateSchema = z.object({
  status: z.enum([
    'submitted',
    'under_review',
    'accepted',
    'revisions_required',
    'rejected',
    'published',
  ]),
  reviewer_notes: z.string().trim().max(2000).optional().default(''),
});

export const siteSettingsSchema = z.object({
  centre_name: z.string().trim().min(3),
  institution_name: z.string().trim().min(3),
  tagline: z.string().trim().min(3),
  hero_headline: z.string().trim().min(5),
  hero_description: z.string().trim().min(10),
  about_summary: z.string().trim().min(20),
  about_full: z.string().trim().min(20),
  vision_text: z.string().trim().min(10),
  mission_text: z.string().trim().min(10),
  address: z.string().trim().min(5),
  official_email: z.string().trim().email(),
  university_phone: z.string().trim().min(5),
  website_url: z.string().trim().url(),
  social_links: z.object({
    linkedin: z.string().trim().optional().default(''),
    instagram: z.string().trim().optional().default(''),
    twitter: z.string().trim().optional().default(''),
    youtube: z.string().trim().optional().default(''),
  }),
});
