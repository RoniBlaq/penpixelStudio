"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const statuses = ["pending", "confirmed", "completed", "cancelled"];

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

function formatDate(date) {
  if (!date) return "Not specified";

  const parsed = new Date(`${date}`.slice(0, 10) + "T12:00:00");

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const loadBookings = useCallback(async (pageNumber = 1) => {
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("penpixel_admin_token");

      if (!token) {
        setError("Your admin session has expired. Please log in again.");
        return;
      }

      const response = await fetch(
        `${API_URL}/admin/bookings?page=${pageNumber}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Your admin session has expired. Please log in again."
            : result.message || "Unable to load bookings."
        );
      }

      const paginator = result.data;

      setBookings(Array.isArray(paginator?.data) ? paginator.data : []);
      setPage(paginator?.current_page || pageNumber);
      setLastPage(paginator?.last_page || 1);
    } catch (err) {
      setError(err.message || "Something went wrong while loading bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

        useEffect(() => {
        const timer = setTimeout(() => {
            loadBookings(1);
        }, 0);

        return () => clearTimeout(timer);
        }, [loadBookings]);

  async function updateStatus(booking, newStatus) {
    if (booking.status === newStatus) return;

    setUpdatingId(booking.id);
    setError("");

    try {
      const token = sessionStorage.getItem("penpixel_admin_token");

      if (!token) {
        throw new Error("Your admin session has expired. Please log in again.");
      }

      const response = await fetch(
        `${API_URL}/admin/bookings/${booking.id}/status`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update booking status.");
      }

      setBookings((current) =>
        current.map((item) =>
          item.id === booking.id
            ? { ...item, status: result.data?.status || newStatus }
            : item
        )
      );

      setSelectedBooking((current) =>
        current?.id === booking.id
          ? { ...current, status: result.data?.status || newStatus }
          : current
      );
    } catch (err) {
      setError(err.message || "Unable to update booking status.");
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredBookings =
    filter === "all"
      ? bookings
      : bookings.filter((booking) => booking.status === filter);

  const counts = {
    all: bookings.length,
    pending: bookings.filter((item) => item.status === "pending").length,
    confirmed: bookings.filter((item) => item.status === "confirmed").length,
    completed: bookings.filter((item) => item.status === "completed").length,
    cancelled: bookings.filter((item) => item.status === "cancelled").length,
  };

  return (
    <main className="min-h-screen bg-[#f8f6f2] px-4 py-8 text-[#211f1c] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <a
          href="/admin/dashboard"
          className="text-sm text-[#8b6845] hover:underline"
        >
          ← Back to dashboard
        </a>

        <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[#e8e1d7] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#a87945]">
              PENPIXEL STUDIO
            </p>
            <h1 className="mt-2 text-3xl font-medium sm:text-4xl">
              Booking requests
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#68635d]">
              Review client requests and manage their booking status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadBookings(page)}
            disabled={loading}
            className="min-h-11 border border-[#d9cbb9] px-5 py-3 text-sm transition hover:bg-white disabled:opacity-60"
          >
            {loading ? "Loading..." : "Refresh bookings"}
          </button>
        </header>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
          >
            {error}
          </div>
        )}

        <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            ["all", "All on this page"],
            ["pending", "Pending"],
            ["confirmed", "Confirmed"],
            ["completed", "Completed"],
            ["cancelled", "Cancelled"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`border p-4 text-left transition ${
                filter === value
                  ? "border-[#a87945] bg-white"
                  : "border-[#e8e1d7] bg-transparent hover:bg-white"
              }`}
            >
              <span className="block text-xs text-[#68635d]">{label}</span>
              <span className="mt-2 block text-2xl font-medium">
                {counts[value]}
              </span>
            </button>
          ))}
        </section>

        <section className="mt-8 overflow-hidden border border-[#e8e1d7] bg-white">
          <div className="flex flex-col gap-2 border-b border-[#e8e1d7] p-5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-medium">Client bookings</h2>
            <p className="text-xs text-[#68635d]">
              Page {page} of {lastPage}
            </p>
          </div>

          {loading ? (
            <p className="p-8 text-sm text-[#68635d]">
              Loading booking requests...
            </p>
          ) : filteredBookings.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <h3 className="text-lg font-medium">No bookings to display</h3>
              <p className="mt-2 text-sm leading-6 text-[#68635d]">
                {filter === "all"
                  ? "Booking requests will appear here when clients submit them."
                  : `There are no ${filter} bookings on this page.`}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#e8e1d7]">
              {filteredBookings.map((booking) => (
                <article key={booking.id} className="p-5 sm:p-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-medium">
                          {booking.client?.name || "Client"}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            statusStyles[booking.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {booking.status || "unknown"}
                        </span>
                      </div>

                      <p className="mt-1 break-all text-sm text-[#68635d]">
                        {booking.client?.email || "No email available"}
                      </p>

                      <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2 xl:grid-cols-3">
                        <div>
                          <p className="text-xs text-[#8a837b]">Service</p>
                          <p className="mt-1 font-medium">{booking.service}</p>
                        </div>
                        <div>
                          <p className="text-xs text-[#8a837b]">Phone</p>
                          <p className="mt-1">{booking.phone || "Not provided"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-[#8a837b]">Preferred date</p>
                          <p className="mt-1">
                            {formatDate(booking.preferred_date)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#8a837b]">Preferred time</p>
                          <p className="mt-1">
                            {booking.preferred_time || "Not specified"}
                          </p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-xs text-[#8a837b]">Location</p>
                          <p className="mt-1 break-words">
                            {booking.location || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedBooking(
                            selectedBooking?.id === booking.id ? null : booking
                          )
                        }
                        className="mt-5 text-sm font-medium text-[#8b6845] hover:underline"
                      >
                        {selectedBooking?.id === booking.id
                          ? "Hide session details"
                          : "View session details"}
                      </button>

                      {selectedBooking?.id === booking.id && (
                        <div className="mt-3 space-y-3 border-l-2 border-[#d9cbb9] pl-4 text-sm leading-6">
                          <div>
                            <p className="font-medium">Session details</p>
                            <p className="mt-1 whitespace-pre-wrap text-[#68635d]">
                              {booking.session_details || "No extra details provided."}
                            </p>
                          </div>
                          {booking.inspiration_photo_id && (
                            <p className="text-[#68635d]">
                              Inspiration photo ID: {booking.inspiration_photo_id}
                            </p>
                          )}
                          {booking.admin_notes && (
                            <div>
                              <p className="font-medium">Admin notes</p>
                              <p className="text-[#68635d]">{booking.admin_notes}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="w-full lg:w-52 lg:shrink-0">
                      <label
                        htmlFor={`status-${booking.id}`}
                        className="mb-2 block text-xs font-medium text-[#68635d]"
                      >
                        Update booking status
                      </label>
                      <select
                        id={`status-${booking.id}`}
                        value={booking.status}
                        disabled={updatingId === booking.id}
                        onChange={(event) =>
                          updateStatus(booking, event.target.value)
                        }
                        className="min-h-11 w-full border border-[#d9cbb9] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#a87945] disabled:opacity-60"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </option>
                        ))}
                      </select>
                      {updatingId === booking.id && (
                        <p className="mt-2 text-xs text-[#68635d]">
                          Saving status...
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 border-t border-[#e8e1d7] p-4">
            <button
              type="button"
              onClick={() => loadBookings(page - 1)}
              disabled={loading || page <= 1}
              className="border border-[#d9cbb9] px-4 py-2 text-sm hover:bg-[#f8f6f2] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs text-[#68635d]">
              Page {page} of {lastPage}
            </span>
            <button
              type="button"
              onClick={() => loadBookings(page + 1)}
              disabled={loading || page >= lastPage}
              className="border border-[#d9cbb9] px-4 py-2 text-sm hover:bg-[#f8f6f2] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
