import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Phone,
  RotateCcw,
} from 'lucide-react';
import {
  SERVICES,
  APPOINTMENT_TIME_SLOTS,
  CALL_LINK,
  BUSINESS_INFO,
  getAppointmentWhatsAppUrl,
} from '../config/salonData';

interface AppointmentSectionProps {
  preselectedService?: string;
}

interface FormValues {
  fullName: string;
  phone: string;
  email: string;
  service: string;
  date: string;
  time: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const AppointmentSection: React.FC<AppointmentSectionProps> = ({
  preselectedService,
}) => {
  const todayStr = getTodayDateString();

  const [values, setValues] = useState<FormValues>({
    fullName: '',
    phone: '',
    email: '',
    service: preselectedService || '',
    date: '',
    time: '',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedRequest, setSubmittedRequest] = useState<FormValues | null>(
    null
  );

  useEffect(() => {
    if (preselectedService) {
      setValues((prev) => ({ ...prev, service: preselectedService }));
      setSubmittedRequest(null);
    }
  }, [preselectedService]);

  const validate = (form: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const digitsOnly = form.phone.replace(/\D/g, '');
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.';
    }

    if (form.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.email.trim())) {
        nextErrors.email = 'Please enter a valid email address.';
      }
    }

    if (!form.service) {
      nextErrors.service = 'Please select a beauty service.';
    }

    if (!form.date) {
      nextErrors.date = 'Please choose your preferred date.';
    } else if (form.date < todayStr) {
      nextErrors.date = 'Past dates cannot be selected. Choose today or later.';
    }

    if (!form.time) {
      nextErrors.time = 'Please choose a preferred time slot.';
    }

    return nextErrors;
  };

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const cleanPayload: FormValues = {
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      service: values.service,
      date: values.date,
      time: values.time,
      message: values.message.trim(),
    };

    setSubmittedRequest(cleanPayload);
    setErrors({});
  };

  const handleReset = () => {
    setSubmittedRequest(null);
    setValues({
      fullName: '',
      phone: '',
      email: '',
      service: '',
      date: '',
      time: '',
      message: '',
    });
    setErrors({});
  };

  const inputBaseClass =
    'w-full min-h-[46px] bg-[#080808] border px-4 py-3 font-sans text-sm text-[#FFFFFF] placeholder:text-[#FFFFFF]/40 focus:outline-none focus:border-[#D4AF37] transition-colors';

  return (
    <section
      id="appointment"
      className="bg-[#080808] py-20 lg:py-28 border-b border-[#D4AF37]/20"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="font-sans text-xs font-semibold tracking-[0.25em] uppercase text-[#D4AF37] mb-3">
            Reserve Your Visit
          </p>
          <h2
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#FFFFFF] leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Book Your Beauty Appointment
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#FFFFFF]/75 mt-4 leading-relaxed">
            Submit your preferred service, date, and time below to generate an
            appointment request and send it directly to our studio via WhatsApp
            for slot confirmation.
          </p>
        </div>

        <div className="border border-[#D4AF37]/35 bg-[#080808] p-6 sm:p-10 lg:p-12">
          {submittedRequest ? (
            <div role="status" aria-live="polite" className="space-y-6">
              <div className="flex items-start gap-4 pb-6 border-b border-[#D4AF37]/25">
                <CheckCircle2
                  className="w-7 h-7 text-[#D4AF37] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-sans text-xs font-semibold tracking-[0.2em] uppercase text-[#D4AF37]">
                    Appointment Request Prepared
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#FFFFFF] mt-1">
                    Send Your Request via WhatsApp to Confirm Availability
                  </h3>
                  <p className="font-sans text-sm text-[#FFFFFF]/80 mt-2 leading-relaxed">
                    Your appointment request is not automatically confirmed yet.
                    Please tap below to send these pre-filled details to{' '}
                    <strong className="text-[#FFFFFF]">
                      {BUSINESS_INFO.fullName}
                    </strong>{' '}
                    on WhatsApp, or call us directly so our team can confirm your
                    time slot.
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-sans p-5 border border-[#D4AF37]/20">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#D4AF37]">
                    Full Name
                  </dt>
                  <dd className="text-[#FFFFFF] mt-1 font-medium">
                    {submittedRequest.fullName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#D4AF37]">
                    Phone Number
                  </dt>
                  <dd className="text-[#FFFFFF] mt-1 font-medium tabular-nums">
                    {submittedRequest.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#D4AF37]">
                    Requested Service
                  </dt>
                  <dd className="text-[#FFFFFF] mt-1 font-medium">
                    {submittedRequest.service}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#D4AF37]">
                    Preferred Date &amp; Time
                  </dt>
                  <dd className="text-[#FFFFFF] mt-1 font-medium tabular-nums">
                    {submittedRequest.date} · {submittedRequest.time}
                  </dd>
                </div>
                {submittedRequest.email && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs uppercase tracking-wider text-[#D4AF37]">
                      Email Address
                    </dt>
                    <dd className="text-[#FFFFFF] mt-1">
                      {submittedRequest.email}
                    </dd>
                  </div>
                )}
                {submittedRequest.message && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs uppercase tracking-wider text-[#D4AF37]">
                      Additional Message
                    </dt>
                    <dd className="text-[#FFFFFF]/85 mt-1">
                      {submittedRequest.message}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href={getAppointmentWhatsAppUrl(submittedRequest)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-gradient-bg min-h-[48px] px-7 py-3.5 inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#080808] whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Send Request on WhatsApp</span>
                </a>
                <a
                  href={CALL_LINK}
                  className="min-h-[48px] px-6 py-3.5 border border-[#D4AF37] text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>Call {BUSINESS_INFO.phoneDisplay}</span>
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[48px] px-5 py-3.5 border border-[#FFFFFF]/25 text-xs font-medium tracking-[0.1em] uppercase text-[#FFFFFF]/80 hover:border-[#FFFFFF] hover:text-[#FFFFFF] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Edit Request</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {Object.keys(errors).length > 0 && (
                <div
                  role="alert"
                  className="flex items-start gap-3 p-4 border border-[#D4AF37] bg-[#080808] text-xs sm:text-sm text-[#FFFFFF]"
                >
                  <AlertCircle
                    className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    Please review the highlighted fields below before submitting
                    your appointment request.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Full Name */}
                <div>
                  <label
                    htmlFor="booking-full-name"
                    className="block font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#FFFFFF] mb-2"
                  >
                    Full Name <span className="text-[#D4AF37]">*</span>
                  </label>
                  <input
                    id="booking-full-name"
                    name="fullName"
                    type="text"
                    required
                    value={values.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    placeholder="Enter your full name"
                    aria-invalid={Boolean(errors.fullName)}
                    className={`${inputBaseClass} ${
                      errors.fullName ? 'border-[#D4AF37]' : 'border-[#FFFFFF]/25'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D4AF37]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                {/* 2. Phone Number */}
                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#FFFFFF] mb-2"
                  >
                    Phone Number <span className="text-[#D4AF37]">*</span>
                  </label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    required
                    value={values.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    aria-invalid={Boolean(errors.phone)}
                    className={`${inputBaseClass} tabular-nums ${
                      errors.phone ? 'border-[#D4AF37]' : 'border-[#FFFFFF]/25'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D4AF37]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>

                {/* 3. Email Address (Optional) */}
                <div>
                  <label
                    htmlFor="booking-email"
                    className="block font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#FFFFFF] mb-2"
                  >
                    Email Address{' '}
                    <span className="text-[#FFFFFF]/50 font-normal normal-case tracking-normal">
                      (Optional)
                    </span>
                  </label>
                  <input
                    id="booking-email"
                    name="email"
                    type="email"
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className={`${inputBaseClass} ${
                      errors.email ? 'border-[#D4AF37]' : 'border-[#FFFFFF]/25'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D4AF37]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* 4. Select Service */}
                <div>
                  <label
                    htmlFor="booking-service"
                    className="block font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#FFFFFF] mb-2"
                  >
                    Select Service <span className="text-[#D4AF37]">*</span>
                  </label>
                  <select
                    id="booking-service"
                    name="service"
                    required
                    value={values.service}
                    onChange={(e) => handleChange('service', e.target.value)}
                    aria-invalid={Boolean(errors.service)}
                    className={`${inputBaseClass} ${
                      errors.service ? 'border-[#D4AF37]' : 'border-[#FFFFFF]/25'
                    }`}
                  >
                    <option value="">Choose a service</option>
                    {SERVICES.map((service) => (
                      <option key={service.id} value={service.name}>
                        {service.name}
                      </option>
                    ))}
                    <option value="General Beauty Consultation">
                      General Beauty Consultation
                    </option>
                  </select>
                  {errors.service && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D4AF37]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.service}</span>
                    </p>
                  )}
                </div>

                {/* 5. Preferred Appointment Date */}
                <div>
                  <label
                    htmlFor="booking-date"
                    className="block font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#FFFFFF] mb-2"
                  >
                    Preferred Appointment Date{' '}
                    <span className="text-[#D4AF37]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="booking-date"
                      name="date"
                      type="date"
                      required
                      min={todayStr}
                      value={values.date}
                      onChange={(e) => handleChange('date', e.target.value)}
                      aria-invalid={Boolean(errors.date)}
                      className={`${inputBaseClass} tabular-nums [color-scheme:dark] ${
                        errors.date ? 'border-[#D4AF37]' : 'border-[#FFFFFF]/25'
                      }`}
                    />
                    <Calendar
                      className="w-4 h-4 text-[#D4AF37] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                  {errors.date && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D4AF37]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.date}</span>
                    </p>
                  )}
                </div>

                {/* 6. Preferred Appointment Time */}
                <div>
                  <label
                    htmlFor="booking-time"
                    className="block font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#FFFFFF] mb-2"
                  >
                    Preferred Appointment Time{' '}
                    <span className="text-[#D4AF37]">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="booking-time"
                      name="time"
                      required
                      value={values.time}
                      onChange={(e) => handleChange('time', e.target.value)}
                      aria-invalid={Boolean(errors.time)}
                      className={`${inputBaseClass} tabular-nums ${
                        errors.time ? 'border-[#D4AF37]' : 'border-[#FFFFFF]/25'
                      }`}
                    >
                      <option value="">Choose a time slot</option>
                      {APPOINTMENT_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                    <Clock
                      className="w-4 h-4 text-[#D4AF37] pointer-events-none absolute right-9 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                  {errors.time && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#D4AF37]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.time}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* 7. Additional Message */}
              <div>
                <label
                  htmlFor="booking-message"
                  className="block font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[#FFFFFF] mb-2"
                >
                  Additional Message{' '}
                  <span className="text-[#FFFFFF]/50 font-normal normal-case tracking-normal">
                    (Optional)
                  </span>
                </label>
                <textarea
                  id="booking-message"
                  name="message"
                  rows={3}
                  value={values.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  placeholder="Share preferred styling notes, bridal event dates, or any skin sensitivities..."
                  className={`${inputBaseClass} border-[#FFFFFF]/25 min-h-[100px] resize-y`}
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="font-sans text-xs text-[#FFFFFF]/65 leading-relaxed">
                  Submitting prepares an appointment request to verify slot
                  availability via WhatsApp or phone.
                </p>
                <button
                  type="submit"
                  className="gold-gradient-bg min-h-[50px] px-8 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#080808] transition-transform duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  SUBMIT APPOINTMENT REQUEST
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
