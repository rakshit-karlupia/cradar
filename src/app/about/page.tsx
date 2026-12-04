import { Suspense } from 'react';
import { connection } from 'next/server';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Compass, Target, Users, BookOpen, GraduationCap, Mail } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { MarkdownProse } from '@/components/ui/MarkdownProse';
import {
  getAlumni,
  getEditorialBoard,
  getSiteSettings,
  getTeamMembers,
} from '@/lib/data/repository';

export const metadata: Metadata = {
  title: 'About Us — Vision, Mission, Team CRADR, Editorial Board & Alumni',
  description:
    'Learn about the Centre for Research in Alternative Dispute Resolution (CRADR) at NUSRL Ranchi, its vision and mission, faculty & student team, editorial board, and alumni.',
};

async function AboutContent() {
  await connection();
  const [settings, team, editorialBoard, alumni] = await Promise.all([
    getSiteSettings(),
    getTeamMembers(),
    getEditorialBoard(),
    getAlumni(),
  ]);

  const faculty = team.filter((m) => m.role_group === 'faculty');
  const studentExecs = team.filter((m) => m.role_group === 'student_executive');
  const members = team.filter((m) => m.role_group === 'member');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      <div>
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        {/* Section Nav */}
        <div className="flex flex-wrap gap-2 border-b border-[#dce4ec] pb-6">
          <a
            href="#about-cradr"
            className="rounded-md bg-[#EAF4FA] px-3.5 py-1.5 text-xs font-semibold text-[#102C46] hover:bg-[#147DB5] hover:text-white transition-colors"
          >
            About CRADR
          </a>
          <a
            href="#vision-mission"
            className="rounded-md bg-[#F5F7FA] px-3.5 py-1.5 text-xs font-semibold text-[#263442] hover:bg-[#147DB5] hover:text-white transition-colors"
          >
            Vision &amp; Mission
          </a>
          <a
            href="#team"
            className="rounded-md bg-[#F5F7FA] px-3.5 py-1.5 text-xs font-semibold text-[#263442] hover:bg-[#147DB5] hover:text-white transition-colors"
          >
            Team CRADR
          </a>
          <a
            href="#editorial-board"
            className="rounded-md bg-[#F5F7FA] px-3.5 py-1.5 text-xs font-semibold text-[#263442] hover:bg-[#147DB5] hover:text-white transition-colors"
          >
            Editorial Board
          </a>
          <a
            href="#alumni"
            className="rounded-md bg-[#F5F7FA] px-3.5 py-1.5 text-xs font-semibold text-[#263442] hover:bg-[#147DB5] hover:text-white transition-colors"
          >
            Alumni
          </a>
        </div>
      </div>

      {/* 1. About CRADR */}
      <section id="about-cradr" className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5]">
            {settings.institution_name}
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[#102C46] leading-tight">
            {settings.centre_name}
          </h1>
          <div className="mt-5 rounded-xl border border-[#dce4ec] bg-[#102C46] p-6 text-white flex items-center gap-4">
            <Image
              src="/images/cradr-logo.svg"
              alt="CRADR Emblem"
              width={64}
              height={64}
              className="h-16 w-16 shrink-0"
            />
            <p className="text-sm text-[#EAF4FA]/90 leading-relaxed">
              {settings.tagline}
            </p>
          </div>
        </div>
        <div className="lg:col-span-7 rounded-xl border border-[#dce4ec] bg-white p-7 sm:p-8">
          <MarkdownProse content={settings.about_full} />
        </div>
      </section>

      {/* 2. Vision & Mission */}
      <section id="vision-mission" className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#dce4ec] bg-[#F5F7FA] p-8">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#102C46] text-white mb-4">
            <Compass className="h-5 w-5 text-[#147DB5]" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#102C46]">Our Vision</h2>
          <p className="mt-3 text-base leading-relaxed text-[#263442]">
            {settings.vision_text}
          </p>
        </div>

        <div className="rounded-xl border border-[#dce4ec] bg-[#EAF4FA] p-8">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#147DB5] text-white mb-4">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#102C46]">Our Mission</h2>
          <p className="mt-3 text-base leading-relaxed text-[#263442]">
            {settings.mission_text}
          </p>
        </div>
      </section>

      {/* 3. Team CRADR */}
      <section id="team" className="space-y-8 border-t border-[#dce4ec] pt-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5] inline-flex items-center gap-1.5">
            <Users className="h-4 w-4" /> Leadership &amp; Researchers
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-[#102C46]">
            Team CRADR
          </h2>
          <p className="mt-2 text-sm text-[#718096]">
            Faculty guidance and student office bearers steering CRADR’s research,
            competitions, and training programs. All profiles are editable via the Admin Dashboard.
          </p>
        </div>

        {[
          { title: 'Faculty Leadership', list: faculty },
          { title: 'Student Office Bearers', list: studentExecs },
          { title: 'Centre Members & Researchers', list: members },
        ]
          .filter((group) => group.list.length > 0)
          .map((group) => (
            <div key={group.title} className="space-y-4">
              <h3 className="font-serif text-xl font-bold text-[#102C46] border-l-4 border-[#147DB5] pl-3">
                {group.title}
              </h3>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {group.list.map((member) => (
                  <article
                    key={member.id}
                    className="rounded-lg border border-[#dce4ec] bg-white p-6 flex flex-col gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#dce4ec] bg-[#EAF4FA]">
                        <Image
                          src={member.photo_url || '/images/placeholders/avatar-default.svg'}
                          alt={member.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-serif text-lg font-bold text-[#102C46] leading-snug">
                          {member.name}
                        </h4>
                        <p className="text-xs font-semibold text-[#147DB5] mt-0.5">
                          {member.designation}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-[#263442] leading-relaxed flex-1">
                      {member.bio}
                    </p>
                    {(member.email || member.linkedin_url) && (
                      <div className="flex items-center gap-3 pt-2 border-t border-[#F5F7FA] text-xs">
                        {member.email && (
                          <a
                            href={`mailto:${member.email}`}
                            className="inline-flex items-center gap-1 text-[#147DB5] hover:underline"
                          >
                            <Mail className="h-3.5 w-3.5" /> Email
                          </a>
                        )}
                        {member.linkedin_url && (
                          <a
                            href={member.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#102C46] font-medium hover:underline"
                          >
                            LinkedIn
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          ))}
      </section>

      {/* 4. Editorial Board */}
      <section id="editorial-board" className="space-y-6 border-t border-[#dce4ec] pt-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5] inline-flex items-center gap-1.5">
            <BookOpen className="h-4 w-4" /> Academic Review &amp; Publications
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-[#102C46]">
            Editorial Board
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {editorialBoard.map((editor) => (
            <article
              key={editor.id}
              className="rounded-lg border border-[#dce4ec] bg-[#F5F7FA] p-6 space-y-4"
            >
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#dce4ec] bg-white">
                  <Image
                    src={editor.photo_url || '/images/placeholders/avatar-default.svg'}
                    alt={editor.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#102C46]">
                    {editor.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#147DB5]">
                    {editor.designation}
                  </p>
                  {editor.board_role && (
                    <p className="text-xs text-[#718096]">
                      {editor.board_role} · {editor.affiliation}
                    </p>
                  )}
                </div>
              </div>
              <p className="text-sm text-[#263442] leading-relaxed">{editor.bio}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Alumni */}
      <section id="alumni" className="space-y-6 border-t border-[#dce4ec] pt-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#147DB5] inline-flex items-center gap-1.5">
            <GraduationCap className="h-4 w-4" /> Past Torchbearers
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-[#102C46]">
            CRADR Alumni
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {alumni.map((alum) => (
            <article
              key={alum.id}
              className="rounded-lg border border-[#dce4ec] bg-white p-6 flex items-start gap-4"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#dce4ec] bg-[#EAF4FA]">
                <Image
                  src={alum.photo_url || '/images/placeholders/avatar-default.svg'}
                  alt={alum.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-lg font-bold text-[#102C46]">
                    {alum.name}
                  </h3>
                  <span className="rounded bg-[#EAF4FA] px-2 py-0.5 text-[11px] font-semibold text-[#147DB5]">
                    {alum.batch_year}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#102C46]">
                  {alum.former_role}
                </p>
                <p className="text-xs text-[#718096]">
                  Current: {alum.current_position}
                </p>
                <p className="text-sm text-[#263442] leading-relaxed pt-1">
                  {alum.bio}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function AboutPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16">Loading About CRADR...</div>}>
        <AboutContent />
      </Suspense>
    </PublicShell>
  );
}
