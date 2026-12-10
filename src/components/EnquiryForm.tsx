import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Calendar, CheckCircle2, ChevronDown, Send } from 'lucide-react';
import { PROPERTIES, formatUsd } from '../data/properties';
import { ALL_TOWER_APARTMENTS } from '../data/towerData';

interface EnquiryFormProps {
  preselectedResidenceId: string;
}

interface FormValues {
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  residenceId: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  preferredDate?: string;
  residenceId?: string;
  message?: string;
}

const FEATURED_TOWER_APTS = ALL_TOWER_APARTMENTS.filter(
  (a) => a.level === 10 || a.level === 14 || a.level === 6 || a.id === preselectedDefault(),
);

function preselectedDefault(): string {
  return '10A';
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function EnquiryForm({ preselectedResidenceId }: EnquiryFormProps) {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    phone: '',
    preferredDate: '',
    residenceId: preselectedResidenceId || 'tower-10A',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    email: string;
    preferredDate: string;
    residenceLabel: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedResidenceId) {
      setValues((prev) => ({ ...prev, residenceId: preselectedResidenceId }));
    }
  }, [preselectedResidenceId]);

  const resolveResidenceLabel = (id: string): string => {
    if (id.startsWith('tower-')) {
      const unitId = id.replace('tower-', '');
      const apt = ALL_TOWER_APARTMENTS.find((a) => a.id === unitId);
      if (apt) {
        return `Level ${apt.level} · ${apt.unitCode} (${apt.type}, ${apt.tower})`;
      }
    }
    const prop = PROPERTIES.find((p) => p.id === id);
    if (prop) {
      return `${prop.name} (${prop.location})`;
    }
    return 'General Portfolio Advisory';
  };

  const validate = (form: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim() || !emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const digitsOnly = form.phone.replace(/\D/g, '');
    if (!form.phone.trim() || digitsOnly.length < 7) {
      nextErrors.phone = 'Please enter a valid contact phone number (at least 7 digits).';
    }

    if (!form.preferredDate) {
      nextErrors.preferredDate = 'Please select a preferred viewing date.';
    }

    if (!form.residenceId) {
      nextErrors.residenceId = 'Please select a residence or unit.';
    }

    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please include a short note (at least 10 characters).';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const residenceLabel = resolveResidenceLabel(values.residenceId);
    setSubmitting(true);

    try {
      const response = await fetch('/api/book-viewing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          preferredDate: values.preferredDate,
          residenceLabel,
          message: values.message.trim(),
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        configured?: boolean;
      };

      if (!response.ok || !payload.ok) {
        setServerError(
          payload.error ||
            'Unable to dispatch viewing request right now. Please verify server SMTP configuration.',
        );
        return;
      }

      setSubmittedRecord({
        name: values.name.trim(),
        email: values.email.trim(),
        preferredDate: values.preferredDate,
        residenceLabel,
      });
    } catch {
      setServerError(
        'Network error while reaching the booking server. Please ensure the backend server is running.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setServerError(null);
    setErrors({});
    setValues((prev) => ({
      name: '',
      email: '',
      phone: '',
      preferredDate: '',
      residenceId: prev.residenceId,
      message: '',
    }));
  };

  // Ensure any dynamically selected unit appears in the dropdown options
  const extraSelectedTowerApt =
    values.residenceId.startsWith('tower-') &&
    !FEATURED_TOWER_APTS.some((a) => `tower-${a.id}` === values.residenceId)
      ? ALL_TOWER_APARTMENTS.find((a) => `tower-${a.id}` === values.residenceId) || null
      : null;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[#EBE6DC]/55 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Context */}
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium tracking-[0.16em] text-[#755934] uppercase">
              Book a Private Viewing
            </p>
            <h2
              id="contact-heading"
              className="mt-3 font-editorial text-3xl font-normal leading-[1.12] text-[#1C1B19] sm:text-4xl text-balance"
            >
              Arrange a private architectural consultation.
            </h2>
            <p className="mt-5 text-sm leading-[1.75] text-[#5A5750]">
              Choose any residence from the Twin Towers or estate portfolio, pick a preferred
              date, and submit your request. Our backend delivers your inquiry over SMTP and
              sends an automatic confirmation email to your inbox.
            </p>

            <div className="mt-8 border-t border-[#1C1B19]/15 pt-5 text-xs leading-relaxed text-[#5A5750]">
              <p className="font-medium tracking-[0.06em] text-[#1C1B19] uppercase">
                SMTP Mail Delivery
              </p>
              <p className="mt-1.5">
                Backed by <span className="font-mono">POST /api/book-viewing</span> using
                server-side environment credentials (<span className="font-mono">SMTP_USER</span>{' '}
                &amp; <span className="font-mono">SMTP_PASS</span>). No credentials are stored in
                browser code.
              </p>
            </div>
          </div>

          {/* Right Underline-Ruled Editorial Form */}
          <div className="lg:col-span-7">
            {submittedRecord ? (
              <div
                role="status"
                aria-live="polite"
                className="border-t border-[#1C1B19]/20 py-8"
              >
                <div className="flex items-start gap-3.5">
                  <CheckCircle2
                    className="mt-1 h-5 w-5 shrink-0 text-[#755934]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.14em] text-[#755934] uppercase">
                      Viewing Request Confirmed &amp; Emailed
                    </p>
                    <h3 className="mt-2 font-editorial text-3xl text-[#1C1B19]">
                      Thank you, {submittedRecord.name}.
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-[1.75] text-[#5A5750]">
                      Your booking request for{' '}
                      <span className="font-medium text-[#1C1B19]">
                        {submittedRecord.residenceLabel}
                      </span>{' '}
                      on{' '}
                      <span className="font-medium text-[#1C1B19]">
                        {submittedRecord.preferredDate}
                      </span>{' '}
                      has been transmitted via SMTP. An automatic confirmation email has been
                      sent to{' '}
                      <span className="font-medium text-[#1C1B19]">
                        {submittedRecord.email}
                      </span>
                      .
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[44px] items-center justify-center border border-[#1C1B19] px-6 py-2.5 text-[11px] font-medium tracking-[0.14em] text-[#1C1B19] uppercase transition-colors hover:bg-[#1C1B19] hover:text-[#F5F2EB] cursor-pointer"
                  >
                    Schedule Another Viewing
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {serverError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 border border-[#9F2B2B]/40 bg-[#F5F2EB] p-4 text-xs leading-relaxed text-[#9F2B2B]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{serverError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {/* Name */}
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
                    >
                      Full Name <span className="text-[#947449]">*</span>
                    </label>
                    <input
                      id="enquiry-name"
                      name="name"
                      type="text"
                      required
                      value={values.name}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
                      placeholder="Elena Rostova"
                      className={`mt-1 h-11 w-full border-0 border-b bg-transparent px-0 text-sm text-[#1C1B19] placeholder:text-[#8A867D] focus:outline-none ${
                        errors.name
                          ? 'border-[#9F2B2B] focus:border-[#9F2B2B]'
                          : 'border-[#1C1B19]/25 focus:border-[#1C1B19]'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="enquiry-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9F2B2B]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
                    >
                      Email Address <span className="text-[#947449]">*</span>
                    </label>
                    <input
                      id="enquiry-email"
                      name="email"
                      type="email"
                      required
                      value={values.email}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, email: e.target.value }));
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'enquiry-email-error' : undefined}
                      placeholder="elena@example.com"
                      className={`mt-1 h-11 w-full border-0 border-b bg-transparent px-0 text-sm text-[#1C1B19] placeholder:text-[#8A867D] focus:outline-none ${
                        errors.email
                          ? 'border-[#9F2B2B] focus:border-[#9F2B2B]'
                          : 'border-[#1C1B19]/25 focus:border-[#1C1B19]'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="enquiry-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9F2B2B]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
                    >
                      Phone Number <span className="text-[#947449]">*</span>
                    </label>
                    <input
                      id="enquiry-phone"
                      name="phone"
                      type="tel"
                      required
                      value={values.phone}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, phone: e.target.value }));
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
                      placeholder="+1 (310) 555-0148"
                      className={`mt-1 h-11 w-full border-0 border-b bg-transparent px-0 text-sm text-[#1C1B19] placeholder:text-[#8A867D] focus:outline-none ${
                        errors.phone
                          ? 'border-[#9F2B2B] focus:border-[#9F2B2B]'
                          : 'border-[#1C1B19]/25 focus:border-[#1C1B19]'
                      }`}
                    />
                    {errors.phone && (
                      <p
                        id="enquiry-phone-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9F2B2B]"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Preferred Viewing Date */}
                  <div>
                    <label
                      htmlFor="enquiry-date"
                      className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
                    >
                      <Calendar className="h-3 w-3 text-[#947449]" aria-hidden="true" />
                      Preferred Viewing Date <span className="text-[#947449]">*</span>
                    </label>
                    <input
                      id="enquiry-date"
                      name="preferredDate"
                      type="date"
                      min={getTodayIso()}
                      required
                      value={values.preferredDate}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, preferredDate: e.target.value }));
                        if (errors.preferredDate) {
                          setErrors((prev) => ({ ...prev, preferredDate: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.preferredDate)}
                      aria-describedby={
                        errors.preferredDate ? 'enquiry-date-error' : undefined
                      }
                      className={`mt-1 h-11 w-full border-0 border-b bg-transparent px-0 text-sm text-[#1C1B19] focus:outline-none ${
                        errors.preferredDate
                          ? 'border-[#9F2B2B] focus:border-[#9F2B2B]'
                          : 'border-[#1C1B19]/25 focus:border-[#1C1B19]'
                      }`}
                    />
                    {errors.preferredDate && (
                      <p
                        id="enquiry-date-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9F2B2B]"
                      >
                        {errors.preferredDate}
                      </p>
                    )}
                  </div>
                </div>

                {/* Residence / Unit Selection */}
                <div>
                  <label
                    htmlFor="enquiry-property"
                    className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
                  >
                    Residence / Apartment Unit <span className="text-[#947449]">*</span>
                  </label>
                  <div className="relative mt-1">
                    <select
                      id="enquiry-property"
                      name="residenceId"
                      value={values.residenceId}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, residenceId: e.target.value }));
                        if (errors.residenceId) {
                          setErrors((prev) => ({ ...prev, residenceId: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.residenceId)}
                      aria-describedby={
                        errors.residenceId ? 'enquiry-property-error' : undefined
                      }
                      className="h-11 w-full appearance-none border-0 border-b border-[#1C1B19]/25 bg-transparent pr-7 pl-0 text-sm text-[#1C1B19] focus:border-[#1C1B19] focus:outline-none cursor-pointer"
                    >
                      <optgroup label="Aurelia Twin Towers (Pre-Construction Units)">
                        {extraSelectedTowerApt && (
                          <option value={`tower-${extraSelectedTowerApt.id}`}>
                            Level {extraSelectedTowerApt.level} · {extraSelectedTowerApt.unitCode}{' '}
                            — {extraSelectedTowerApt.type} ({formatUsd(extraSelectedTowerApt.priceUsd)})
                          </option>
                        )}
                        {FEATURED_TOWER_APTS.map((apt) => (
                          <option key={apt.id} value={`tower-${apt.id}`}>
                            Level {apt.level} · {apt.unitCode} — {apt.type} ({formatUsd(apt.priceUsd)})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Signature Estate Portfolio">
                        {PROPERTIES.map((prop) => (
                          <option key={prop.id} value={prop.id}>
                            {prop.name} ({prop.location}) — {formatUsd(prop.priceUsd)}
                          </option>
                        ))}
                      </optgroup>
                      <option value="general-advisory">General Private Sales Advisory</option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-[#5A5750]"
                      aria-hidden="true"
                    />
                  </div>
                  {errors.residenceId && (
                    <p
                      id="enquiry-property-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#9F2B2B]"
                    >
                      {errors.residenceId}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="enquiry-message"
                    className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
                  >
                    Message <span className="text-[#947449]">*</span>
                  </label>
                  <textarea
                    id="enquiry-message"
                    name="message"
                    rows={3}
                    required
                    value={values.message}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, message: e.target.value }));
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'enquiry-message-error' : undefined}
                    placeholder="Share your preferred time window, floor preferences, or bespoke finish questions..."
                    className={`mt-1.5 w-full border-0 border-b bg-transparent py-2.5 text-sm text-[#1C1B19] placeholder:text-[#8A867D] focus:outline-none ${
                      errors.message
                        ? 'border-[#9F2B2B] focus:border-[#9F2B2B]'
                        : 'border-[#1C1B19]/25 focus:border-[#1C1B19]'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="enquiry-message-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#9F2B2B]"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                  <p className="text-xs text-[#5A5750]">
                    Sends viewing booking &amp; automatic email confirmation over SMTP.
                  </p>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[#1C1B19] px-8 py-3 text-[11px] font-medium tracking-[0.14em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#947449] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947449]"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    {submitting ? 'Sending Request...' : 'Book a Viewing'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
