"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const router = useRouter();

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitted(false);
  }

  function handleSubmit(event) {
  event.preventDefault();

  const enquiry = {
    name: formData.name.trim(),
    email: formData.email.trim().toLowerCase(),
    subject: formData.subject,
    message: formData.message.trim(),
  };

  try {
    sessionStorage.setItem(
      "penpixel_pending_contact_enquiry",
      JSON.stringify(enquiry)
    );

    router.push("/messages");
  } catch {
    setSubmitted(true);
  }
}

  return (
    <main className="min-h-screen bg-[#f8f6f2] text-[#191919]">
      {/* Back to Home */}
      <header className="border-b border-[#191919]/10">
        <div className="mx-auto max-w-7xl px-5 py-5 sm:px-8 lg:px-16">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-sm font-medium transition hover:text-[#a87945]"
          >
            <span aria-hidden="true" className="text-xl">
              ←
            </span>
            Back to Home
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="px-5 pb-14 pt-16 sm:px-8 sm:pb-20 sm:pt-20 lg:px-16 lg:pt-24">
        <div className="mx-auto max-w-7xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#a87945]">
            Contact PenPixel Studio
          </p>

          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-7xl">
            Let&apos;s talk about the moments that{" "}
            <span className="font-serif italic text-[#a87945]">
              matter to you.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-[#625e58] sm:text-lg">
            Planning a wedding, celebrating a milestone, updating your
            portraits, or creating images for your business? Tell us what
            you have in mind. We&apos;d love to hear about your photography needs.
          </p>
        </div>
      </section>

      {/* Contact Details and Form */}
      <section className="px-5 pb-20 sm:px-8 lg:px-16 lg:pb-28">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          {/* Contact Information */}
          <aside className="bg-[#211f1c] p-7 text-white sm:p-10 lg:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#e3bc8d]">
              Get in touch
            </p>

            <h2 className="mt-5 text-3xl font-semibold leading-tight sm:text-4xl">
              We&apos;d love to hear from you.
            </h2>

            <p className="mt-5 text-sm leading-7 text-white/65 sm:text-base">
              Have a question or an idea for a photography session? Reach
              out to us, and let&apos;s discuss how we can help you preserve
              your special moments.
            </p>

            <div className="mt-10 space-y-7">
              <div className="border-t border-white/15 pt-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#e3bc8d]">
                  Phone
                </p>
                <p className="mt-2 text-sm leading-6 text-white/70">
                  +2348103203700
                </p>
              </div>

              <div className="border-t border-white/15 pt-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#e3bc8d]">
                  Email
                </p>
                <p className="mt-2 text-sm leading-6 text-white/70">
                 penpixelstudio98@gmail.com
                </p>
              </div>

              <div className="border-t border-white/15 pt-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#e3bc8d]">
                  Location
                </p>
                <p className="mt-2 text-sm leading-6 text-white/70">
                91 Ayo Alabi street Ogba Ikeja
                </p>
                <p className="mt-2 text-sm leading-6 text-white/70">
                 08 Sam LawonStreet, Oba Lipede Estate, Onikoko, Abeokuta.
                 </p>
              </div>
            </div>

            <div className="mt-10 border-t border-white/15 pt-7">
              <p className="text-sm leading-6 text-white/70">
                Prefer WhatsApp? You can message the studio directly.
              </p>

              <a href
                ="https://wa.me/234810323700"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center bg-white/10 px-6 py-3 text-sm font-medium text-white/50"
                title="The studio's WhatsApp number has not been provided yet"
              >
               Chat with us on WhatsApp 
              </a>
            </div>
          </aside>

          {/* Contact Form */}
          <div className="py-2">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a87945]">
              Send us a message
            </p>

            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">
              How can we help?
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#625e58] sm:text-base">
              Fill in the form below with a few details about your enquiry.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium"
                >
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="w-full border border-[#191919]/15 bg-white px-4 py-4 text-sm outline-none transition placeholder:text-[#99928a] focus:border-[#a87945]"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium"
                >
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  className="w-full border border-[#191919]/15 bg-white px-4 py-4 text-sm outline-none transition placeholder:text-[#99928a] focus:border-[#a87945]"
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-medium"
                >
                  What is your enquiry about?
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full border border-[#191919]/15 bg-white px-4 py-4 text-sm outline-none transition focus:border-[#a87945]"
                >
                  <option value="" disabled>
                    Select an enquiry type
                  </option>
                  <option value="Wedding photography">
                    Wedding photography
                  </option>
                  <option value="Portrait photography">
                    Portrait photography
                  </option>
                  <option value="Birthday or event">
                    Birthday or event
                  </option>
                  <option value="Maternity or family">
                    Maternity or family
                  </option>
                  <option value="Graduation photography">
                    Graduation photography
                  </option>
                  <option value="Commercial photography">
                    Commercial photography
                  </option>
                  <option value="Other enquiry">Other enquiry</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-medium"
                >
                  Your message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={6}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us a little about what you need..."
                  required
                  className="w-full resize-y border border-[#191919]/15 bg-white px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-[#99928a] focus:border-[#a87945]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#191919] px-7 py-4 text-sm font-medium text-white transition hover:bg-[#a87945] sm:w-auto"
              >
                Send enquiry
              </button>

              {submitted && (
                <p
                  role="status"
                  className="border border-[#a87945]/40 bg-[#e9dfd1] p-4 text-sm leading-6 text-[#51483f]"
                >
                 We couldn&apos;t continue to secure messaging. Please check your browser settings and try again.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t border-[#191919]/10 px-5 py-16 text-center sm:px-8 sm:py-20">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          Have a moment worth capturing?
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#625e58] sm:text-base">
          If you&apos;re ready to plan your photography session, send us a
          booking request and tell us what you have in mind.
        </p>

        <Link
          href="/book"
          className="mt-7 inline-flex items-center justify-center bg-[#191919] px-7 py-4 text-sm font-medium text-white transition hover:bg-[#a87945]"
        >
          Request a booking
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#191919]/10 px-5 py-8 sm:px-8 lg:px-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-[#625e58] sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="text-lg font-semibold tracking-wide text-[#191919]"
          >
            PenPixel Studio<span className="text-[#a87945]">.</span>
          </Link>

          <p>Photography that preserves your story.</p>

          <p>
            © {new Date().getFullYear()} PenPixel Studio. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
