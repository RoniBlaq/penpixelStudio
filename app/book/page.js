"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const services = [
  "Wedding Photography",
  "Portrait Photography",
  "Birthdays & Events",
  "Maternity Photography",
  "Graduation Photography",
  "Commercial Photography",
  "Other",
];

function BookingPageContent() {
  const searchParams = useSearchParams();

  const initialService = searchParams.get("service") || "";
  const inspirationId = searchParams.get("inspiration") || "";

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    service: initialService,
    preferredDate: "",
    preferredTime: "",
    location: "",
    sessionDetails: "",
  });

  const [inspiration, setInspiration] = useState(inspirationId);
  const [submitted, setSubmitted] = useState(false);
  const [verificationStep, setVerificationStep] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

     
async function requestVerificationCode() {
  setErrorMessage("");

  if (!formData.fullName.trim() || !formData.email.trim()) {
    setErrorMessage("Please enter your full name and email address.");
    return;
  }

  setIsLoading(true);

  try {
    const response = await fetch(
      `${API_URL}/email-verification/request`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.fullName.trim(),
          email: formData.email.trim(),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "We could not send your verification code."
      );
    }

    setVerificationStep(true);
  } catch (error) {
    setErrorMessage(
      error.message || "Something went wrong. Please try again."
    );
  } finally {
    setIsLoading(false);
  }
}

  
async function verifyEmailCode() {
  setErrorMessage("");

  if (!/^\d{6}$/.test(verificationCode)) {
    setErrorMessage("Please enter the 6-digit verification code.");
    return;
  }

  setIsLoading(true);

  try {
    const response = await fetch(
      `${API_URL}/email-verification/verify`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          code: verificationCode.trim(),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Email verification failed. Please try again."
      );
    }

    if (!data.verified || !data.token || !data.client) {
      throw new Error("We could not complete email verification.");
    }

    sessionStorage.setItem("penpixel_client_token", data.token);
    sessionStorage.setItem(
      "penpixel_client_user",
      JSON.stringify(data.client)
    ); 
    setIsEmailVerified(true);

    setVerificationStep(false);
    setErrorMessage("");
  } catch (error) {
    setErrorMessage(
      error.message || "Something went wrong. Please try again."
    );
  } finally {
    setIsLoading(false);
  }
}


async function submitBooking() {
  setErrorMessage("");

  const token = sessionStorage.getItem("penpixel_client_token");

  if (!token) {
    setErrorMessage(
      "Your verification session has expired. Please verify your email again."
    );
    setIsEmailVerified(false);
    return;
  }

  setIsLoading(true);

  try {
    const bookingData = {
      phone: formData.phone.trim(),
      service: formData.service,
      preferred_date: formData.preferredDate,
      preferred_time: formData.preferredTime,
      location: formData.location.trim(),
      session_details: formData.sessionDetails.trim(),
    };

    // Only send the inspiration reference when it is a numeric photo ID.
    if (inspiration.trim() !== "") {
      if (!/^\d+$/.test(inspiration.trim())) {
        throw new Error(
          "The inspiration photo reference must be a valid photo ID, or left empty."
        );
      }

      bookingData.inspiration_photo_id = Number(inspiration.trim());
    }

    const response = await fetch(`${API_URL}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(bookingData),
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("penpixel_client_token");
        sessionStorage.removeItem("penpixel_client_user");
        setIsEmailVerified(false);
      }

      throw new Error(
        data.message || "We could not submit your booking. Please try again."
      );
    }

    setSubmitted(true);
    setErrorMessage("");
  } catch (error) {
    setErrorMessage(
      error.message || "Something went wrong. Please try again."
    );
  } finally {
    setIsLoading(false);
  }
}


 function handleSubmit(event) {
  event.preventDefault();
  setErrorMessage("");

  if (isEmailVerified) {
    submitBooking();
  } else {
    requestVerificationCode();
  }
}

  return (
    <main className="min-h-screen bg-[#f8f6f2] text-[#191919]">
      {/* Header */}
      <header className="border-b border-[#e8e1d7] bg-[#f8f6f2] px-5 py-5 sm:px-8 lg:px-16">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link
            href="/"
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            PenPixel<span className="text-[#a87945]">.</span>
          </Link>

          <Link
            href="/portfolio"
            className="text-sm transition hover:text-[#a87945]"
          >
            Explore portfolio <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-[#211f1c] px-5 py-14 text-[#f8f6f2] sm:px-8 sm:py-20 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#e3bc8d]">
            LET&apos;S CREATE SOMETHING BEAUTIFUL
          </p>

          <h1 className="max-w-3xl text-4xl font-light leading-tight sm:text-6xl">
            Tell us about the
            <span className="mt-2 block font-semibold text-[#e3bc8d]">
              moments that matter.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
            Share a few details about your photography session. We&apos;ll
            review your request and get in touch to discuss availability
            and the next steps.
          </p>
        </div>
      </section>

      {/* Booking form */}
      <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          {/* Information panel */}
          <aside>
            <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-[#a87945]">
              YOUR SESSION
            </p>

            <h2 className="text-3xl font-light leading-tight sm:text-4xl">
              Every great photograph begins with a conversation.
            </h2>

            <p className="mt-5 text-sm leading-7 text-[#68635d]">
              Tell us what you&apos;re planning, when you&apos;d like it
              to happen, and what you hope to capture. The more details
              you share, the easier it is for us to understand your vision.
            </p>

            <div className="mt-8 border-t border-[#e3bc8d] pt-6">
                {errorMessage && (
                        <p
                            role="alert"
                            className="mb-4 text-sm leading-6 text-red-700"
                        >
                            {errorMessage}
                        </p>
                        )}
              <h3 className="font-medium">What happens next?</h3>

              <ol className="mt-5 space-y-5">
                {[
                  {
                    number: "01",
                    title: "You send a request",
                    text: "Tell us about your preferred session and date.",
                  },
                  {
                    number: "02",
                    title: "We review the details",
                    text: "We'll check availability and discuss your needs.",
                  },
                  {
                    number: "03",
                    title: "We confirm together",
                    text: "Your session is confirmed only after we've agreed on the details.",
                  },
                ].map((step) => (
                  <li key={step.number} className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#d7c4ad] text-xs text-[#a87945]">
                      {step.number}
                    </span>

                    <div>
                      <h4 className="text-sm font-medium">{step.title}</h4>
                      <p className="mt-1 text-sm leading-6 text-[#68635d]">
                        {step.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>

          {/* Form panel */}
          <div className="border border-[#e8e1d7] bg-white p-5 sm:p-8 lg:p-10">

            
{verificationStep ? (
  <div className="py-10 sm:py-16">
    <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[#a87945]">
      EMAIL VERIFICATION
    </p>

    <h2 className="text-2xl font-medium">
      Check your inbox
    </h2>

    
            <p className="mt-4 text-sm leading-7 text-[#68635d]">
            We&apos;ve sent a six-digit verification code to{" "}
            <strong>{formData.email}</strong>. Enter it below to verify
            your email address before continuing with your booking.

            <span className="mt-3 block">
                Didn&apos;t receive the code? Please wait a few minutes and
                check your Spam or Junk folder. If you still can&apos;t find
                it, you can request a new code.
            </span>
            </p>


    <form
      onSubmit={(event) => {
        event.preventDefault();
        verifyEmailCode();
      }}
      className="mt-8 space-y-5"
    >
      <div>
        <label
          htmlFor="verificationCode"
          className="mb-2 block text-sm font-medium"
        >
          Six-digit verification code
        </label>

        <input
          id="verificationCode"
          name="verificationCode"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          pattern="[0-9]{6}"
          required
          value={verificationCode}
          onChange={(event) =>
            setVerificationCode(
              event.target.value.replace(/\D/g, "").slice(0, 6)
            )
          }
          placeholder="Enter your code"
          className="w-full border border-[#ded8cf] bg-[#fdfcf9] px-4 py-3 text-sm tracking-[0.3em] outline-none transition focus:border-[#a87945]"
        />
      </div>

      {errorMessage && (
        <p role="alert" className="text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="flex min-h-14 w-full items-center justify-center bg-[#211f1c] px-6 py-4 text-sm font-medium text-white transition hover:bg-[#a87945] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Verifying..." : "Verify email"}
      </button>

      <button
        type="button"
        disabled={isLoading}
        onClick={requestVerificationCode}
        className="w-full py-3 text-sm text-[#a87945] transition hover:text-[#211f1c] disabled:opacity-60"
      >
        Didn&apos;t receive a code? Send another
      </button>

      <button
        type="button"
        disabled={isLoading}
        onClick={() => {
          setVerificationStep(false);
          setVerificationCode("");
          setErrorMessage("");
        }}
        className="w-full py-2 text-sm text-[#68635d] transition hover:text-[#a87945]"
      >
        Back to your details
      </button>
    </form>
  </div>
) : null}

           {verificationStep ? null : submitted ? (
              <div className="py-10 text-center sm:py-16">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f2e8d9] text-2xl text-[#a87945]">
                  ✓
                </div>

               <h2 className="mt-6 text-2xl font-medium">
                    Booking request received!
                    </h2>

                <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#68635d]">
                        Thank you for choosing PenPixel Studio. Your booking request has
                        been submitted successfully. We&apos;ll review your preferred date
                        and session details, then contact you to discuss availability and
                        the next steps. Your appointment is not confirmed until we agree
                        on the details together.
                        </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-8 bg-[#211f1c] px-6 py-3 text-sm text-white transition hover:bg-[#a87945]"
                >
                  Return to form
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-7">
                <div>
                  <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-[#a87945]">
                    STEP 01
                  </p>
                  <h2 className="text-2xl font-medium">Your details</h2>
                  <p className="mt-2 text-sm text-[#68635d]">
                    How can we reach you?
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="mb-2 block text-sm font-medium"
                    >
                      Full name *
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="w-full border border-[#ded8cf] bg-[#fdfcf9] px-4 py-3 text-sm outline-none transition focus:border-[#a87945]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-medium"
                    >
                      Email address *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full border border-[#ded8cf] bg-[#fdfcf9] px-4 py-3 text-sm outline-none transition focus:border-[#a87945]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="phone"
                      className="mb-2 block text-sm font-medium"
                    >
                      Phone number *
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g. 08012345678"
                      className="w-full border border-[#ded8cf] bg-[#fdfcf9] px-4 py-3 text-sm outline-none transition focus:border-[#a87945]"
                    />
                  </div>
                </div>

                <div className="border-t border-[#e8e1d7]" />

                <div>
                  <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-[#a87945]">
                    STEP 02
                  </p>
                  <h2 className="text-2xl font-medium">Your session</h2>
                  <p className="mt-2 text-sm text-[#68635d]">
                    Help us understand what you have in mind.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="service"
                    className="mb-2 block text-sm font-medium"
                  >
                    Photography service *
                  </label>
                  <select
                    id="service"
                    name="service"
                    required
                    value={formData.service}
                    onChange={handleChange}
                    className="w-full border border-[#ded8cf] bg-[#fdfcf9] px-4 py-3 text-sm outline-none transition focus:border-[#a87945]"
                  >
                    <option value="">Choose a service</option>
                    {services.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="preferredDate"
                      className="mb-2 block text-sm font-medium"
                    >
                      Preferred date *
                    </label>
                    <input
                      id="preferredDate"
                      name="preferredDate"
                      type="date"
                      min={new Date().toLocaleDateString("en-CA")}
                      required
                      value={formData.preferredDate}
                      onChange={handleChange}
                      className="w-full min-w-0 border border-[#ded8cf] bg-[#fdfcf9] px-3 py-3 text-sm outline-none transition focus:border-[#a87945] sm:px-4"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="preferredTime"
                      className="mb-2 block text-sm font-medium"
                    >
                      Preferred time *
                    </label>
                    <input
                      id="preferredTime"
                      name="preferredTime"
                      type="time"
                      required
                      value={formData.preferredTime}
                      onChange={handleChange}
                      className="w-full min-w-0 border border-[#ded8cf] bg-[#fdfcf9] px-3 py-3 text-sm outline-none transition focus:border-[#a87945] sm:px-4"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="location"
                    className="mb-2 block text-sm font-medium"
                  >
                    Preferred location *
                  </label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    required
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Lekki, Lagos, or a venue"
                    className="w-full border border-[#ded8cf] bg-[#fdfcf9] px-4 py-3 text-sm outline-none transition focus:border-[#a87945]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sessionDetails"
                    className="mb-2 block text-sm font-medium"
                  >
                    Tell us more about your session *
                  </label>
                  <textarea
                    id="sessionDetails"
                    name="sessionDetails"
                    rows={5}
                    required
                    value={formData.sessionDetails}
                    onChange={handleChange}
                    placeholder="What are you celebrating? How many people will be involved? Is there a particular style or idea you have in mind?"
                    className="w-full resize-y border border-[#ded8cf] bg-[#fdfcf9] px-4 py-3 text-sm leading-7 outline-none transition focus:border-[#a87945]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inspiration"
                    className="mb-2 block text-sm font-medium"
                  >
                    Inspiration photo reference (optional)
                  </label>
                  <input
                    id="inspiration"
                    name="inspiration"
                    type="text"
                    value={inspiration}
                    onChange={(event) => setInspiration(event.target.value)}
                    placeholder="Portfolio photo reference, if selected"
                    className="w-full border border-[#ded8cf] bg-[#fdfcf9] px-4 py-3 text-sm outline-none transition focus:border-[#a87945]"
                  />
                  <p className="mt-2 text-xs leading-5 text-[#68635d]">
                    If you selected an inspiration photo from our portfolio,
                    its reference will appear here. We&apos;ll make photo
                    selection and uploads fully connected later.
                  </p>
                </div>

                <div className="border-t border-[#e8e1d7] pt-6">
                  <p className="text-xs leading-6 text-[#68635d]">
                    Submitting this form is a booking request, not a
                    confirmed appointment. We&apos;ll need to review
                    availability and agree on the details with you.
                  </p>

                 <button
                    type="submit"
                    disabled={isLoading}
                    className="mt-6 flex min-h-14 w-full items-center justify-center bg-[#211f1c] px-6 py-4 text-sm font-medium text-white transition hover:bg-[#a87945] focus:outline-none focus:ring-2 focus:ring-[#a87945] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                   {isLoading
                        ? "Please wait..."
                        : isEmailVerified
                            ? "Confirm booking request"
                            : "Verify email to continue"}{" "}
                        {!isLoading && <span className="ml-3">↗</span>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#211f1c] px-5 py-8 text-center text-sm text-white/60 sm:px-8">
        <p>
          © {new Date().getFullYear()} PenPixel Studio. All rights reserved.
        </p>
        <Link
          href="/"
          className="mt-3 inline-block transition hover:text-[#e3bc8d]"
        >
          Back to home
        </Link>
      </footer>
    </main>
  );
}



export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f8f6f2] px-5 py-20 text-center text-[#191919]">
          Loading booking page...
        </main>
      }
    >
      <BookingPageContent />
    </Suspense>
  );
}