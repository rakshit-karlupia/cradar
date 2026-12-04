'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, AlertCircle, Loader2, ExternalLink } from 'lucide-react';
import { eventRegistrationSchema } from '@/lib/validation/schemas';

type FormValues = z.input<typeof eventRegistrationSchema>;

export function EventRegistrationForm({
  eventId,
  eventTitle,
  registrationOpen,
  externalLink,
}: {
  eventId: string;
  eventTitle: string;
  registrationOpen: boolean;
  externalLink?: string;
}) {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(eventRegistrationSchema),
    defaultValues: {
      event_id: eventId,
      participant_name: '',
      email: '',
      institution: '',
      phone: '',
      team_members: '',
      notes: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/events/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not submit registration.');
        return;
      }
      setSuccessMsg(
        data.message || `Registration recorded for ${eventTitle}.`
      );
      reset({
        event_id: eventId,
        participant_name: '',
        email: '',
        institution: '',
        phone: '',
        team_members: '',
        notes: '',
      });
    } catch {
      setErrorMsg('Network error submitting registration. Please try again.');
    }
  }

  return (
    <div className="space-y-5">
      {externalLink && (
        <div className="rounded-lg border border-[#147DB5]/30 bg-[#EAF4FA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#102C46]">
              External Registration Portal Available
            </p>
            <p className="text-xs text-[#263442]">
              Complete institutional registration via the designated portal link.
            </p>
          </div>
          <a
            href={externalLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#147DB5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0e6594] transition-colors shrink-0"
          >
            Open Registration Link <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {!registrationOpen ? (
        <div className="rounded-lg border border-[#dce4ec] bg-[#F5F7FA] p-5 text-sm text-[#718096]">
          Registrations for this event are currently closed or archived. Please check
          back for upcoming editions or contact{' '}
          <a
            href="mailto:cradr@nusrlranchi.ac.in"
            className="text-[#147DB5] font-medium hover:underline"
          >
            cradr@nusrlranchi.ac.in
          </a>
          .
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-lg border border-[#dce4ec] bg-white p-6"
          noValidate
        >
          <input type="hidden" {...register('event_id')} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
              >
                Participant / Team Lead Name *
              </label>
              <input
                id="reg-name"
                type="text"
                {...register('participant_name')}
                placeholder="Full name"
                className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
              />
              {errors.participant_name && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.participant_name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
              >
                Email Address *
              </label>
              <input
                id="reg-email"
                type="email"
                {...register('email')}
                placeholder="you@university.edu"
                className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-inst"
                className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
              >
                University / Institution *
              </label>
              <input
                id="reg-inst"
                type="text"
                {...register('institution')}
                placeholder="Institution name"
                className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
              />
              {errors.institution && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.institution.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
              >
                Contact Number *
              </label>
              <input
                id="reg-phone"
                type="tel"
                {...register('phone')}
                placeholder="+91 ..."
                className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-members"
              className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
            >
              Co-Authors / Team Members (if applicable)
            </label>
            <input
              id="reg-members"
              type="text"
              {...register('team_members')}
              placeholder="Names of team members or co-author"
              className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2.5 text-sm focus:border-[#147DB5] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-notes"
              className="block text-xs font-semibold uppercase tracking-wider text-[#102C46] mb-1.5"
            >
              Additional Notes
            </label>
            <textarea
              id="reg-notes"
              rows={2}
              {...register('notes')}
              placeholder="Any queries or institutional details"
              className="w-full rounded-md border border-[#dce4ec] px-3.5 py-2 text-sm focus:border-[#147DB5] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-md bg-[#102C46] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#147DB5] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
              </>
            ) : (
              'Submit Registration'
            )}
          </button>

          {successMsg && (
            <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
