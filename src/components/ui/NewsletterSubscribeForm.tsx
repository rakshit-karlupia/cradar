'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Mail, AlertCircle } from 'lucide-react';
import { newsletterSubscribeSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

type FormValues = z.input<typeof newsletterSubscribeSchema>;

export function NewsletterSubscribeForm({
  variant = 'light',
}: {
  variant?: 'light' | 'dark';
}) {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(newsletterSubscribeSchema),
    defaultValues: { email: '', name: '' },
  });

  async function onSubmit(values: FormValues) {
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not subscribe. Please try again.');
        return;
      }
      setStatusMessage(
        data.message || 'Thank you for subscribing to the NUSRL CRADR Newsletter.'
      );
      reset();
    } catch {
      setErrorMessage('Network error while subscribing. Please try again.');
    }
  }

  const isDark = variant === 'dark';

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col sm:flex-row gap-3"
        noValidate
      >
        <div className="flex-1">
          <label htmlFor={`nl-email-${variant}`} className="sr-only">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#718096]" />
            <input
              id={`nl-email-${variant}`}
              type="email"
              placeholder="Enter your email address"
              {...register('email')}
              className={`w-full rounded-md border pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#147DB5] ${
                isDark
                  ? 'border-white/20 bg-white text-[#263442] placeholder:text-[#718096]'
                  : 'border-[#dce4ec] bg-white text-[#263442] placeholder:text-[#718096]'
              }`}
            />
          </div>
          {errors.email && (
            <p
              role="alert"
              className={`mt-1.5 text-xs ${
                isDark ? 'text-amber-300' : 'text-red-600'
              }`}
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#147DB5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0e6594] disabled:opacity-60 transition-colors shrink-0 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Subscribing...
            </>
          ) : (
            'Subscribe'
          )}
        </button>
      </form>

      {statusMessage && (
        <div
          role="status"
          className={`mt-3 flex items-center gap-2 rounded-md px-3.5 py-2.5 text-xs sm:text-sm ${
            isDark
              ? 'bg-emerald-950/60 border border-emerald-400/30 text-emerald-200'
              : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className={`mt-3 flex items-center gap-2 rounded-md px-3.5 py-2.5 text-xs sm:text-sm ${
            isDark
              ? 'bg-red-950/60 border border-red-400/30 text-red-200'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
