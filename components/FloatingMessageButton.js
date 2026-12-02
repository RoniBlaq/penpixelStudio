"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function FloatingMessageButton() {
    const router = useRouter();
     const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);


  const hiddenRoutes = [
  "/messages",
  "/contact",
];

if (
  hiddenRoutes.includes(pathname) ||
  pathname === "/admin" ||
  pathname.startsWith("/admin/")
) {
  return null;
}

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <div className="mb-4 w-[calc(100vw-2.5rem)] max-w-sm overflow-hidden rounded-2xl border border-[#a87945]/20 bg-[#f8f6f2] shadow-2xl">
          <div className="flex items-center justify-between bg-[#191919] px-5 py-4 text-white">
            <div>
              <h2 className="text-base font-semibold">
                PenPixel Studio
              </h2>
              <p className="mt-1 text-xs text-white/70">
                We&apos;d love to hear from you.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close messaging window"
              className="rounded-full px-3 py-1 text-xl transition hover:bg-white/10"
            >
              ×
            </button>
          </div>

          <div className="px-5 py-6">
            <div className="rounded-xl bg-white p-4 text-sm leading-6 text-[#191919]">
              Hello! 👋 Welcome to PenPixel Studio.
              <br />
              <br />
              Have a question about our photography services or an upcoming
              session? We&apos;d be happy to help.
            </div>

            <button
                type="button"
                onClick={() => {
                    setIsOpen(false);
                    router.push("/messages");
                }}
                className="mt-5 w-full rounded-full bg-[#a87945] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8e6439]"
                >
                Continue to messages →
                </button>

            <p className="mt-3 text-center text-xs text-[#191919]/50">
              Private and secure messaging.
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close messages" : "Open messages"}
        aria-expanded={isOpen}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#a87945] text-white shadow-xl transition duration-300 hover:scale-105 hover:bg-[#8e6439] focus:outline-none focus:ring-4 focus:ring-[#a87945]/30"
      >
        {isOpen ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-6 w-6"
          >
            <path
              d="m6 6 12 12M18 6 6 18"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-6 w-6"
          >
            <path
              d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    </div>
  );
}