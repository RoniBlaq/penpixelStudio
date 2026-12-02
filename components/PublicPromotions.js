"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

// Reusable promotion image component
function PromotionImage({ promotion, className = "" }) {
  if (!promotion?.image_url) return null;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={promotion.image_url}
        alt={promotion.alt_text || promotion.title || "Promotion"}
        fill
        sizes="(max-width: 768px) 100vw, 600px"
        className="object-cover"
      />
    </div>
  );
}

export default function PublicPromotions() {
  const router = useRouter();

  const [promotions, setPromotions] = useState([]);
  const [activePromotion, setActivePromotion] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch published promotions
  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;

        const response = await fetch(`${API_URL}/promotions`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch promotions");
        }

        const result = await response.json();

        const data = Array.isArray(result)
          ? result
          : Array.isArray(result.data)
            ? result.data
            : [];

        setPromotions(data);
      } catch (error) {
        console.error("Error fetching promotions:", error);
        setPromotions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPromotions();
  }, []);

  // Select featured promotion for popup
  const popupPromotion =
    promotions.find((promotion) => promotion.is_featured) ||
    promotions[0] ||
    null;

  // Automatically show popup after four seconds
  useEffect(() => {
    if (!popupPromotion) return;

    const promotionId = popupPromotion.id;
    const dismissedKey = `penpixel_promotion_dismissed_${promotionId}`;
    const shownKey = `penpixel_promotion_shown_${promotionId}`;

    try {
      if (
        localStorage.getItem(dismissedKey) ||
        sessionStorage.getItem(shownKey)
      ) {
        return;
      }
    } catch (error) {
      console.error("Unable to check promotion storage:", error);
    }

    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem(shownKey, "true");
      } catch (error) {
        console.error("Unable to save popup session:", error);
      }

      setActivePromotion(popupPromotion);
      setShowPopup(true);
    }, 4000);

    return () => clearTimeout(timer);
  }, [popupPromotion]);

  // Dismiss popup
  const dismissPopup = (promotion) => {
    if (!promotion) return;

    try {
      localStorage.setItem(
        `penpixel_promotion_dismissed_${promotion.id}`,
        "true"
      );
    } catch (error) {
      console.error("Unable to save promotion dismissal:", error);
    }

    setShowPopup(false);
    setActivePromotion(null);
  };

  // Open expanded promotion
  const openModal = (promotion) => {
    setActivePromotion(promotion);
    setShowPopup(false);
    setShowModal(true);
  };

  // Close expanded promotion
  const closeModal = () => {
    setShowModal(false);
    setActivePromotion(null);
  };

  // Handle promotion actions
  const handlePromotionClick = (promotion) => {
    if (!promotion) return;

    const { click_action, destination_url } = promotion;

    if (click_action === "expand") {
      openModal(promotion);
      return;
    }

    if (click_action === "internal") {
      if (
        typeof destination_url === "string" &&
        destination_url.startsWith("/") &&
        !destination_url.startsWith("//")
      ) {
        setShowPopup(false);
        setShowModal(false);
        router.push(destination_url);
      }

      return;
    }

    if (click_action === "external") {
      try {
        const url = new URL(destination_url);

        if (["http:", "https:"].includes(url.protocol)) {
          setShowPopup(false);
          setShowModal(false);
          window.open(url.href, "_blank", "noopener,noreferrer");
        }
      } catch (error) {
        console.error("Invalid promotion destination URL:", error);
      }
    }
  };

  // Handle modal scrolling and Escape key
  useEffect(() => {
    if (!showModal) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showModal]);

  if (loading || promotions.length === 0) {
    return null;
  }

  return (
    <>
      {/* COMPACT PROMOTION CARDS */}
      <section className="w-full px-5 py-12 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7 text-center">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-purple-600">
              What&apos;s Happening
            </p>

            <h2 className="text-2xl font-bold text-gray-900 md:text-3xl">
              Updates &amp; Special Offers
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {promotions.map((promotion) => (
              <button
                key={promotion.id}
                type="button"
                onClick={() => handlePromotionClick(promotion)}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <PromotionImage
                  promotion={promotion}
                  className="aspect-[16/9] w-full"
                />

                <div className="p-5">
                  {promotion.is_featured && (
                    <span className="mb-3 inline-block rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                      Featured
                    </span>
                  )}

                  <h3 className="mb-2 text-lg font-bold text-gray-900">
                    {promotion.title}
                  </h3>

                  {promotion.description && (
                    <p className="mb-4 line-clamp-3 text-sm leading-6 text-gray-600">
                      {promotion.description}
                    </p>
                  )}

                  {promotion.button_text && (
                    <span className="inline-block text-sm font-semibold text-purple-700 transition group-hover:text-purple-900">
                      {promotion.button_text} →
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* AUTOMATIC PROMOTION POPUP */}
      {showPopup && activePromotion && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 px-4 py-6">
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => dismissPopup(activePromotion)}
              aria-label="Close promotion"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-xl text-white transition hover:bg-black"
            >
              &times;
            </button>

            <button
              type="button"
              onClick={() => handlePromotionClick(activePromotion)}
              className="block w-full text-left"
            >
              <PromotionImage
                promotion={activePromotion}
                className="aspect-[16/9] w-full"
              />

              <div className="p-6">
                <h3 className="mb-3 text-2xl font-bold text-gray-900">
                  {activePromotion.title}
                </h3>

                {activePromotion.description && (
                  <p className="mb-3 text-gray-600">
                    {activePromotion.description}
                  </p>
                )}

                {activePromotion.button_text && (
                  <span className="mt-3 inline-block rounded-lg bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-800">
                    {activePromotion.button_text}
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>
      )}

      {/* EXPANDED PROMOTION MODAL */}
      {showModal && activePromotion && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 px-4 py-8"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="promotion-modal-title"
            className="relative my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close promotion details"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-2xl text-white transition hover:bg-black"
            >
              &times;
            </button>

            <PromotionImage
              promotion={activePromotion}
              className="aspect-[16/9] w-full"
            />

            <div className="p-6 md:p-8">
              <h2
                id="promotion-modal-title"
                className="mb-4 text-2xl font-bold text-gray-900 md:text-3xl"
              >
                {activePromotion.title}
              </h2>

              {activePromotion.description && (
                <p className="mb-4 text-gray-600">
                  {activePromotion.description}
                </p>
              )}

              {activePromotion.content && (
                <div className="whitespace-pre-line leading-7 text-gray-700">
                  {activePromotion.content}
                </div>
              )}

              {activePromotion.button_text &&
                activePromotion.click_action !== "expand" && (
                  <button
                    type="button"
                    onClick={() =>
                      handlePromotionClick(activePromotion)
                    }
                    className="mt-6 rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white transition hover:bg-purple-800"
                  >
                    {activePromotion.button_text}
                  </button>
                )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}