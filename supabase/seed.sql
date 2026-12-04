-- ==============================================================================
-- NUSRL CRADR - Institutional Seed Data (Editable Placeholders)
-- Run after 001_initial_schema.sql in Supabase SQL Editor.
-- ==============================================================================

insert into public.admin_users (email, full_name, role, is_active)
values
  ('cradr-admin@nusrlranchi.ac.in', 'CRADR Super Administrator [Placeholder]', 'super_admin', true),
  ('editorial-cradr@nusrlranchi.ac.in', 'CRADR Editorial Lead [Placeholder]', 'editor', true)
on conflict (email) do nothing;

insert into public.blog_categories (id, name, slug, description, sort_order)
values
  ('11111111-1111-1111-1111-111111111101', 'ADR Experts'' Corner', 'adr-experts-corner', 'Invited perspectives and doctrinal essays from practitioners, arbitrators, mediators, and legal scholars.', 1),
  ('11111111-1111-1111-1111-111111111102', 'Arbitration', 'arbitration', 'Analytical commentary on domestic and international commercial arbitration, institutional rules, and judicial trends.', 2),
  ('11111111-1111-1111-1111-111111111103', 'Mediation', 'mediation', 'Research on India’s Mediation Act framework, court-annexed mediation, cross-border enforceability, and settlement design.', 3),
  ('11111111-1111-1111-1111-111111111104', 'Negotiation', 'negotiation', 'Principled negotiation strategy, commercial deal-making, and dispute prevention frameworks.', 4)
on conflict (slug) do nothing;

insert into public.authors (id, name, slug, designation, affiliation, bio, email)
values
  ('22222222-2222-2222-2222-222222222201', 'Faculty Advisor [Placeholder — Update in Admin]', 'faculty-advisor-placeholder', 'Faculty Advisor, CRADR', 'National University of Study and Research in Law (NUSRL), Ranchi', 'Editable institutional author profile. Replace with verified faculty details via Admin Dashboard.', 'cradr@nusrlranchi.ac.in'),
  ('22222222-2222-2222-2222-222222222202', 'Editorial Research Fellow [Placeholder]', 'editorial-research-fellow-placeholder', 'Senior Editor, CRADR Blog', 'NUSRL, Ranchi', 'Editable student researcher profile.', 'cradr@nusrlranchi.ac.in')
on conflict (slug) do nothing;

insert into public.site_settings (
  id, centre_name, institution_name, tagline, hero_headline, hero_description,
  about_summary, about_full, vision_text, mission_text,
  address, official_email, university_phone, website_url, social_links
)
values (
  'default',
  'CRADR – Centre for Research in Alternative Dispute Resolution',
  'National University of Study and Research in Law (NUSRL), Ranchi',
  'Advancing Scholarship, Dialogue, and Practice in Alternative Dispute Resolution',
  'Advancing Scholarship & Practice in Alternative Dispute Resolution',
  'Established at the National University of Study and Research in Law (NUSRL), Ranchi, CRADR fosters academic research, clinical mediation training, arbitral discourse, and institutional capacity-building across India.',
  'The Centre for Research in Alternative Dispute Resolution (CRADR) at NUSRL, Ranchi is dedicated to bridging legal theory and real-world dispute settlement practice across arbitration, mediation, negotiation, and conciliation.',
  'The Centre for Research in Alternative Dispute Resolution (CRADR) at NUSRL, Ranchi serves as an institutional hub for rigorous legal inquiry and practical capacity-building in consensual and adjudicatory dispute resolution.',
  'To cultivate an authoritative academic ecosystem at NUSRL, Ranchi that shapes contemporary Indian and international ADR scholarship while preparing ethical, solution-oriented dispute resolution practitioners.',
  'To publish high-quality legal commentary and judgement digests; organize rigorous mediation, negotiation, and writing competitions; bridge classroom doctrine with practitioner experience; and foster inclusive national discourse on accessible justice.',
  'National University of Study and Research in Law (NUSRL), At: Nagri, PO: Bukru, PS: Kanke, Kanke-Pithoria Road, Kanke, Ranchi, Jharkhand – 834006, India',
  'cradr@nusrlranchi.ac.in',
  '0651-2902705 / 0651-2902806 (NUSRL University Office)',
  'https://nusrlranchi.ac.in',
  '{"linkedin":"https://www.linkedin.com","instagram":"https://www.instagram.com","twitter":"https://x.com","youtube":"https://www.youtube.com"}'::jsonb
)
on conflict (id) do nothing;

insert into public.events (
  title, slug, event_type, short_description, full_description, rules_regulations,
  important_dates, registration_details, registration_open, proposition_details, prop_drafter,
  event_date_label, event_year, location, status, publish_status, is_featured, poster_url
)
values
  (
    'National Blog Writing Competition (SEMC)',
    'national-blog-writing-competition-semc',
    'competition',
    'Flagship national legal writing initiative examining contemporary issues in Sports, Entertainment, and Mediation law. [Dates & details editable in Admin]',
    'The National Blog Writing Competition (SEMC) hosted under CRADR, NUSRL Ranchi invites law students and researchers to submit original analytical commentary. [Placeholder — Update via Admin]',
    '1. Eligibility: Undergraduate & Postgraduate law students [Placeholder].\n2. Co-authorship up to two authors permitted.\n3. Word Limit: 1,200 - 1,800 words [Placeholder].',
    '[{"label":"Release of Call for Submissions","date":"TBA [Update in Admin]"},{"label":"Submission Deadline","date":"TBA [Update in Admin]"},{"label":"Results Declaration","date":"TBA [Update in Admin]"}]'::jsonb,
    'Participants may register directly through the CRADR event registration form or external portal link.',
    true, '', '',
    'Dates TBA (Editable in Admin)', 2026, 'Online / NUSRL Ranchi', 'upcoming', 'published', true, '/images/placeholders/event-semc.svg'
  ),
  (
    'NUSRL National Mediation Competition',
    'nusrl-national-mediation-competition',
    'competition',
    'CRADR’s premier national mediation tournament fostering collaborative advocacy, client counselling, and neutral facilitation skills. [Dates editable in Admin]',
    'The NUSRL National Mediation Competition brings together mediation teams from universities across India for multi-round simulated mediations. [Placeholder — Update via Admin]',
    '1. Team Composition: Mediating Pair + Mediator [Placeholder].\n2. Preliminary, Quarter-Final, Semi-Final, and Final rounds.',
    '[{"label":"Provisional Registration","date":"TBA [Update in Admin]"},{"label":"Oral Rounds","date":"TBA [Update in Admin]"}]'::jsonb,
    'Submit provisional team registration below or configure an external link in Admin.',
    true, '', '',
    'Dates TBA (Editable in Admin)', 2026, 'NUSRL Campus, Ranchi', 'upcoming', 'published', true, '/images/placeholders/event-mediation.svg'
  ),
  (
    'Intra Mediation Competition',
    'intra-mediation-competition',
    'competition',
    'Annual intra-university selection and training competition at NUSRL Ranchi featuring curated dispute propositions and structured assessment.',
    'The Intra Mediation Competition equips NUSRL students with hands-on exposure to facilitative mediation and interest-based negotiation.',
    '1. Open to NUSRL Ranchi students.\n2. Preliminary and Knockout rounds.',
    '[{"label":"Orientation Workshop","date":"TBA [Update in Admin]"},{"label":"Intra Rounds","date":"TBA [Update in Admin]"}]'::jsonb,
    'NUSRL students may register through the portal.',
    true,
    'Competition Proposition [Placeholder]: Commercial licensing & partnership restructuring dispute. Update full text via Admin.',
    'Proposition Drafter: [Placeholder Name & Credentials — Update via Admin]',
    'Dates TBA (Editable in Admin)', 2026, 'NUSRL Campus, Ranchi', 'upcoming', 'published', true, '/images/placeholders/event-intra.svg'
  )
on conflict (slug) do nothing;
