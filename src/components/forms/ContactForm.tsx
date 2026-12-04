'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, AlertCircle, Loader2, Send } from 'lucide-react';
import { contactEnquirySchema } from '@/lib/validation/schemas';

type FormValues = z.input<typeof contactEnquirySchema>;

export function ContactForm() {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(contactEnquirySchema),
    defaultValues: {
      full_name: '',
      email: '',
      organization: '',
      subject: '',
      message: '',
      website: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not submit your enquiry.');
        return;
      }
      setSuccessMsg(
        data.message ||
          'Thank you. Your enquiry has been received by the CRADR Secretariat.'
      );
      reset();
    } catch {
      setErrorMsg('Network error submitting your enquiry. Please try again.');
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-xl border border-[#dce4ec] bg-white p-6 sm:p-8 shadow-xs"
      noValidate
    >
      {/* Honeypot anti-spam */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Leave empty</label>
        <input id="contact-website" type="text" tabIndex={-1} {...register('website')} />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Full Name *
          </label>
          <input
            id="contact-name"
            type="text"
            {...register('full_name')}
            placeholder="Your full name"
            className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Email Address *
          </label>
          <input
            id="contact-email"
            type="email"
            {...register('email')}
            placeholder="name@institution.edu"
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
            htmlFor="contact-org"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Institution / Organization
          </label>
          <input
            id="contact-org"
            type="text"
            {...register('organization')}
            placeholder="University, law firm, or organization"
            className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
          >
            Subject *
          </label>
          <input
            id="contact-subject"
            type="text"
            {...register('subject')}
            placeholder="Competition query, collaboration, research..."
            className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
          />
          {errors.subject && (
            <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
        >
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={5}
          {...register('message')}
          placeholder="Write your enquiry for CRADR, NUSRL Ranchi..."
          className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 rounded-md bg-[#147DB5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0e6594] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending Enquiry...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send Enquiry
          </>
        )}
      </button>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </form>
  );
}
