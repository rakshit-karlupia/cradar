'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  UploadCloud,
  FileCheck,
  Send,
} from 'lucide-react';
import { blogSubmissionSchema } from '@/lib/validation/schemas';

type FormValues = z.input<typeof blogSubmissionSchema>;

export function BlogSubmissionForm() {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedFileLabel, setUploadedFileLabel] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    message: string;
    id: string;
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(blogSubmissionSchema),
    defaultValues: {
      full_name: '',
      email: '',
      institution: '',
      article_title: '',
      category_slug: 'arbitration',
      abstract: '',
      document_url: '',
      document_name: '',
      declaration_accepted: undefined,
      honeypot: '',
    },
  });

  const [todayDisplay, setTodayDisplay] = useState('Current Date');

  useEffect(() => {
    setTodayDisplay(
      new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date())
    );
  }, []);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload?kind=submission', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as {
        url?: string;
        fileName?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setUploadError(data.error || 'Could not upload manuscript.');
        return;
      }
      setValue('document_url', data.url, { shouldValidate: true });
      setValue('document_name', data.fileName || file.name, { shouldValidate: true });
      setUploadedFileLabel(data.fileName || file.name);
    } catch {
      setUploadError('Network error uploading manuscript.');
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(values: FormValues) {
    setSubmitError(null);
    setSuccessInfo(null);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as {
        message?: string;
        id?: string;
        error?: string;
      };
      if (!res.ok) {
        setSubmitError(data.error || 'Submission failed.');
        return;
      }
      setSuccessInfo({
        message: data.message || 'Manuscript submitted successfully.',
        id: data.id || '',
      });
      setUploadedFileLabel(null);
      reset();
    } catch {
      setSubmitError('Network error submitting article. Please try again.');
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-xl border border-[#dce4ec] bg-white p-6 sm:p-8 shadow-xs"
      noValidate
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor="sub-hp">Leave blank</label>
        <input id="sub-hp" type="text" tabIndex={-1} {...register('honeypot')} />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sub-fullname"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Full Name *
          </label>
          <input
            id="sub-fullname"
            type="text"
            {...register('full_name')}
            placeholder="Author full name"
            className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="sub-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Email Address *
          </label>
          <input
            id="sub-email"
            type="email"
            {...register('email')}
            placeholder="author@university.edu"
            className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sub-institution"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Institution / Affiliation *
          </label>
          <input
            id="sub-institution"
            type="text"
            {...register('institution')}
            placeholder="University, law school, or organization"
            className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
          />
          {errors.institution && (
            <p className="mt-1 text-xs text-red-600">{errors.institution.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="sub-category"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Article Category *
          </label>
          <select
            id="sub-category"
            {...register('category_slug')}
            className="w-full rounded-md border border-[#dce4ec] bg-white px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
          >
            <option value="arbitration">Arbitration</option>
            <option value="mediation">Mediation</option>
            <option value="negotiation">Negotiation</option>
            <option value="adr-experts-corner">ADR Experts&apos; Corner</option>
          </select>
          {errors.category_slug && (
            <p className="mt-1 text-xs text-red-600">
              {errors.category_slug.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="sub-title"
          className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
        >
          Article Title *
        </label>
        <input
          id="sub-title"
          type="text"
          {...register('article_title')}
          placeholder="Proposed title of your manuscript"
          className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
        />
        {errors.article_title && (
          <p className="mt-1 text-xs text-red-600">{errors.article_title.message}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="sub-abstract"
          className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
        >
          Short Abstract (40–2,500 characters) *
        </label>
        <textarea
          id="sub-abstract"
          rows={4}
          {...register('abstract')}
          placeholder="Provide a concise summary of the legal issue, thesis, and key arguments..."
          className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
        />
        {errors.abstract && (
          <p className="mt-1 text-xs text-red-600">{errors.abstract.message}</p>
        )}
      </div>

      {/* Manuscript File Upload */}
      <div>
        <label
          htmlFor="sub-file"
          className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
        >
          Manuscript Upload (.doc, .docx, or .pdf · max 10 MB) *
        </label>
        <div className="rounded-lg border-2 border-dashed border-[#dce4ec] bg-[#F5F7FA] p-5 text-center">
          <input
            id="sub-file"
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileChange}
            className="hidden"
          />
          <label
            htmlFor="sub-file"
            className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-white border border-[#dce4ec] px-4 py-2 text-xs font-semibold text-[#102C46] hover:border-[#147DB5] transition-colors"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#147DB5]" />
                Uploading Manuscript...
              </>
            ) : (
              <>
                <UploadCloud className="h-4 w-4 text-[#147DB5]" />
                Choose Manuscript File
              </>
            )}
          </label>
          {uploadedFileLabel && (
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 ml-3">
              <FileCheck className="h-4 w-4" />
              Uploaded: {uploadedFileLabel}
            </p>
          )}
          <p className="mt-2 text-xs text-[#718096]">
            Ensure your manuscript contains no identifying author details inside the file
            for blind review.
          </p>
        </div>
        <input type="hidden" {...register('document_url')} />
        <input type="hidden" {...register('document_name')} />
        {uploadError && <p className="mt-1 text-xs text-red-600">{uploadError}</p>}
        {errors.document_url && (
          <p className="mt-1 text-xs text-red-600">{errors.document_url.message}</p>
        )}
      </div>

      {/* Submission Date & Declaration */}
      <div className="rounded-lg border border-[#dce4ec] bg-[#F5F7FA] p-4 space-y-3">
        <p className="text-xs text-[#718096]">
          <strong className="text-[#102C46]">Submission Date:</strong> {todayDisplay}
        </p>
        <label className="flex items-start gap-3 text-sm text-[#263442] cursor-pointer">
          <input
            type="checkbox"
            {...register('declaration_accepted')}
            className="mt-1 h-4 w-4 rounded border-[#dce4ec] text-[#147DB5] focus:ring-[#147DB5]"
          />
          <span className="leading-relaxed text-xs sm:text-sm">
            <strong>Declaration of Originality:</strong> I confirm that this
            manuscript is original, unpublished, and not concurrently under review
            elsewhere, and I agree to the editorial review guidelines of CRADR, NUSRL
            Ranchi. *
          </span>
        </label>
        {errors.declaration_accepted && (
          <p className="text-xs text-red-600">
            {errors.declaration_accepted.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting || uploading}
        className="inline-flex items-center gap-2 rounded-md bg-[#102C46] px-6 py-3 text-sm font-semibold text-white hover:bg-[#147DB5] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Manuscript...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Article for Review
          </>
        )}
      </button>

      {successInfo && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 space-y-1">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successInfo.message}</span>
          </div>
          {successInfo.id && (
            <p className="text-xs text-emerald-800 pl-6">
              Submission Reference ID: <code>{successInfo.id}</code>
            </p>
          )}
        </div>
      )}

      {submitError && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}
    </form>
  );
}
