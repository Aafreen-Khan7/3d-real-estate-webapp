import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, ChevronDown, Send } from 'lucide-react';
import { PROPERTIES, formatUsd } from '../data/properties';

interface EnquiryFormProps {
  preselectedPropertyId: string;
}

interface FormValues {
  name: string;
  email: string;
  phone: string;
  propertyId: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  propertyId?: string;
  message?: string;
}

export default function EnquiryForm({ preselectedPropertyId }: EnquiryFormProps) {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    phone: '',
    propertyId: preselectedPropertyId || PROPERTIES[0].id,
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedRecord, setSubmittedRecord] = useState<{
    name: string;
    email: string;
    propertyName: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedPropertyId) {
      setValues((prev) => ({ ...prev, propertyId: preselectedPropertyId }));
    }
  }, [preselectedPropertyId]);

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

    if (!form.propertyId) {
      nextErrors.propertyId = 'Please select a residence or advisory option.';
    }

    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please include a short note (at least 10 characters).';
    }

    return nextErrors;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const matchedProperty = PROPERTIES.find((p) => p.id === values.propertyId);
    const propertyName = matchedProperty
      ? `${matchedProperty.name} (${matchedProperty.location})`
      : 'General Portfolio Advisory';

    setSubmittedRecord({
      name: values.name.trim(),
      email: values.email.trim(),
      propertyName,
    });
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setErrors({});
    setValues((prev) => ({
      name: '',
      email: '',
      phone: '',
      propertyId: prev.propertyId,
      message: '',
    }));
  };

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
              Private Viewing &amp; Dossier Request
            </p>
            <h2
              id="contact-heading"
              className="mt-3 font-editorial text-3xl font-normal leading-[1.12] text-[#1C1B19] sm:text-4xl text-balance"
            >
              Arrange a private architectural consultation.
            </h2>
            <p className="mt-5 text-sm leading-[1.75] text-[#5A5750]">
              Select any residence from the collection to request archival floorplans, material
              dossiers, or a private guided viewing.
            </p>

            {/* Quiet Demonstration Notice */}
            <div className="mt-8 border-t border-[#1C1B19]/15 pt-5 text-xs leading-relaxed text-[#5A5750]">
              <p className="font-medium tracking-[0.06em] text-[#1C1B19] uppercase">
                Demonstration Form Notice
              </p>
              <p className="mt-1.5">
                This enquiry form validates inputs locally in your browser and provides immediate
                confirmation feedback for demonstration purposes. It does not transmit data to an
                external backend server.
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
                      Demonstration Submission Recorded
                    </p>
                    <h3 className="mt-2 font-editorial text-3xl text-[#1C1B19]">
                      Thank you, {submittedRecord.name}.
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-[1.75] text-[#5A5750]">
                      Your demonstration enquiry regarding{' '}
                      <span className="font-medium text-[#1C1B19]">
                        {submittedRecord.propertyName}
                      </span>{' '}
                      has been validated locally. In a live deployment, an architectural dossier
                      confirmation would be sent to{' '}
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
                    Submit Another Demonstration Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-7">
                <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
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

                <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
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

                  {/* Property Selection */}
                  <div>
                    <label
                      htmlFor="enquiry-property"
                      className="block text-[10px] font-medium tracking-[0.14em] text-[#5A5750] uppercase"
                    >
                      Residence of Interest <span className="text-[#947449]">*</span>
                    </label>
                    <div className="relative mt-1">
                      <select
                        id="enquiry-property"
                        name="propertyId"
                        value={values.propertyId}
                        onChange={(e) => {
                          setValues((prev) => ({ ...prev, propertyId: e.target.value }));
                          if (errors.propertyId) {
                            setErrors((prev) => ({ ...prev, propertyId: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.propertyId)}
                        aria-describedby={
                          errors.propertyId ? 'enquiry-property-error' : undefined
                        }
                        className="h-11 w-full appearance-none border-0 border-b border-[#1C1B19]/25 bg-transparent pr-7 pl-0 text-sm text-[#1C1B19] focus:border-[#1C1B19] focus:outline-none cursor-pointer"
                      >
                        {PROPERTIES.map((prop) => (
                          <option key={prop.id} value={prop.id}>
                            {prop.name} — {formatUsd(prop.priceUsd)}
                          </option>
                        ))}
                        <option value="general-advisory">General Portfolio Advisory</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute top-1/2 right-0 h-4 w-4 -translate-y-1/2 text-[#5A5750]"
                        aria-hidden="true"
                      />
                    </div>
                    {errors.propertyId && (
                      <p
                        id="enquiry-property-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9F2B2B]"
                      >
                        {errors.propertyId}
                      </p>
                    )}
                  </div>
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
                    placeholder="Share your preferred viewing dates or architectural questions..."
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
                    Client-side demonstration only — no external submission.
                  </p>

                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[#1C1B19] px-8 py-3 text-[11px] font-medium tracking-[0.14em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#947449] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#947449]"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Submit Enquiry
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
