"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL;

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const statusStyles = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  completed: "bg-blue-100 text-blue-800 border-blue-200",
  cancelled: "bg-rose-100 text-rose-800 border-rose-200",
  scheduled: "bg-violet-100 text-violet-800 border-violet-200",
};

const inputStyle =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100";

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(value) {
  if (!value) return "Time not specified";

  const match = String(value).match(/^(\d{1,2}):(\d{2})/);

  if (!match) return value;

  const date = new Date();
  date.setHours(Number(match[1]), Number(match[2]), 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function toWhatsAppNumber(phone) {
  let number = String(phone || "").replace(/\D/g, "");

  if (!number) return "";

  // Convert Nigerian local numbers to international format.
  if (number.startsWith("0") && number.length === 11) {
    number = `234${number.slice(1)}`;
  }

  return number;
}

function toLocalInputValue(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return localDate.toISOString().slice(0, 16);
}

export default function AdminCalendarPage() {
  const router = useRouter();

  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));

  const [bookings, setBookings] = useState([]);
  const [personalEvents, setPersonalEvents] = useState([]);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const [form, setForm] = useState({
    title: "",
    description: "",
    start_at: "",
    end_at: "",
    location: "",
  });

  const token =
    typeof window !== "undefined"
      ? sessionStorage.getItem("penpixel_admin_token")
      : null;

  const requestHeaders = {
    Accept: "application/json",
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    const savedToken = sessionStorage.getItem("penpixel_admin_token");
    const savedAdmin = sessionStorage.getItem("penpixel_admin_user");

    if (!savedToken || !savedAdmin) {
      router.replace("/admin/login");
      return;
    }

    try {
      const parsedAdmin = JSON.parse(savedAdmin);

      // Defer the state update until after the current effect.
      queueMicrotask(() => {
        setAdmin(parsedAdmin);
        setChecking(false);
      });
    } catch {
      sessionStorage.removeItem("penpixel_admin_token");
      sessionStorage.removeItem("penpixel_admin_user");
      router.replace("/admin/login");
    }
  }, [router]);

  const loadCalendar = useCallback(async () => {
    const savedToken = sessionStorage.getItem("penpixel_admin_token");

    if (!savedToken) return;

    setLoading(true);
    setError("");

    const firstDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1,
    );

    const lastDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0,
    );

    const start = dateKey(firstDay);
    const end = dateKey(lastDay);

    try {
      const response = await fetch(
        `${API}/admin/calendar?start=${start}&end=${end}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${savedToken}`,
          },
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load calendar.");
      }

      setBookings(result.data?.bookings || []);
      setPersonalEvents(result.data?.personal_events || []);
    } catch (err) {
      setError(err.message || "Something went wrong loading the calendar.");
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    if (checking || !admin) return;

    const timeoutId = setTimeout(() => {
      loadCalendar();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [checking, admin, loadCalendar]);

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    return Array.from({ length: totalCells }, (_, index) => {
      const dayNumber = index - firstWeekday + 1;
      const date = new Date(year, month, dayNumber);

      return {
        date,
        key: dateKey(date),
        currentMonth: date.getMonth() === month,
      };
    });
  }, [currentDate]);

  const eventsByDate = useMemo(() => {
    const grouped = {};

    [...bookings, ...personalEvents].forEach((event) => {
      const key =
        event.type === "booking" ? event.date : dateKey(new Date(event.start));

      if (!grouped[key]) grouped[key] = [];

      grouped[key].push(event);
    });

    Object.values(grouped).forEach((events) => {
      events.sort((a, b) =>
        String(a.start || "").localeCompare(String(b.start || "")),
      );
    });

    return grouped;
  }, [bookings, personalEvents]);

  const selectedEvents = useMemo(() => {
    const events = eventsByDate[selectedDate] || [];

    if (statusFilter === "all") return events;

    return events.filter((event) => event.status === statusFilter);
  }, [eventsByDate, selectedDate, statusFilter]);

  const today = dateKey(new Date());

  const stats = useMemo(
    () => ({
      total: bookings.length,
      pending: bookings.filter((item) => item.status === "pending").length,
      confirmed: bookings.filter((item) => item.status === "confirmed").length,
      personal: personalEvents.length,
    }),
    [bookings, personalEvents],
  );

  function changeMonth(direction) {
    setCurrentDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + direction, 1),
    );
  }

  function openNewEvent() {
    const defaultDate = selectedDate || today;

    setEditingEvent(null);
    setForm({
      title: "",
      description: "",
      start_at: `${defaultDate}T09:00`,
      end_at: `${defaultDate}T10:00`,
      location: "",
    });
    setShowForm(true);
  }

  function openEditEvent(event) {
    setEditingEvent(event);
    setForm({
      title: event.title || "",
      description: event.description || "",
      start_at: toLocalInputValue(event.start),
      end_at: toLocalInputValue(event.end),
      location: event.location || "",
    });
    setSelectedEvent(null);
    setShowForm(true);
  }

  async function saveEvent(event) {
    event.preventDefault();

    if (new Date(form.end_at) <= new Date(form.start_at)) {
      setError("The event end time must be after its start time.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const editing = Boolean(editingEvent);

      const response = await fetch(
        editing
          ? `${API}/admin/calendar/events/${editingEvent.id}`
          : `${API}/admin/calendar/events`,
        {
          method: editing ? "PATCH" : "POST",
          headers: requestHeaders,
          body: JSON.stringify(form),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save your event.");
      }

      setShowForm(false);
      setEditingEvent(null);
      await loadCalendar();
    } catch (err) {
      setError(err.message || "Unable to save event.");
    } finally {
      setSaving(false);
    }
  }

  async function updateBookingStatus(booking, status) {
    const action = status === "confirmed" ? "confirm" : "cancel";

    if (!window.confirm(`Are you sure you want to ${action} this booking?`)) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/admin/bookings/${booking.id}/status`,
        {
          method: "PATCH",
          headers: requestHeaders,
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update booking.");
      }

      setSelectedEvent(null);
      await loadCalendar();
    } catch (err) {
      setError(err.message || "Unable to update booking.");
    } finally {
      setSaving(false);
    }
  }

  async function updatePersonalStatus(event, status) {
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`${API}/admin/calendar/events/${event.id}`, {
        method: "PATCH",
        headers: requestHeaders,
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update event.");
      }

      setSelectedEvent(null);
      await loadCalendar();
    } catch (err) {
      setError(err.message || "Unable to update event.");
    } finally {
      setSaving(false);
    }
  }

  async function deletePersonalEvent(event) {
    if (!window.confirm("Delete this personal event permanently?")) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`${API}/admin/calendar/events/${event.id}`, {
        method: "DELETE",
        headers: requestHeaders,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete event.");
      }

      setSelectedEvent(null);
      await loadCalendar();
    } catch (err) {
      setError(err.message || "Unable to delete event.");
    } finally {
      setSaving(false);
    }
  }

  function openWhatsApp(phone, name, bookingId) {
    const number = toWhatsAppNumber(phone);

    if (!number) {
      setError("This booking does not have a valid phone number.");
      return;
    }

    const message = `Hello ${name || "there"}, this is PenPixel Studio regarding your photography booking #${bookingId}.`;

    window.open(
      `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  if (checking || !admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f5f2]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
          <p className="text-sm text-slate-500">Preparing your calendar...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f5f2] text-slate-800">
      <div className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-7 lg:p-10">
        {/* Page heading */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-600">
              <span>PenPixel Studio</span>
              <span className="text-slate-300">/</span>
              <span>Workspace</span>
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#20243a] sm:text-4xl">
              Studio Calendar
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Every session, every appointment, beautifully organised.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => router.push("/admin/dashboard")}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              ← Dashboard
            </button>

            <button
              onClick={openNewEvent}
              className="rounded-xl bg-[#29234a] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-800"
            >
              ＋ New Event
            </button>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[
            {
              label: "Total bookings",
              value: stats.total,
              icon: "▦",
              color: "bg-violet-100 text-violet-700",
            },
            {
              label: "Awaiting response",
              value: stats.pending,
              icon: "◷",
              color: "bg-amber-100 text-amber-700",
            },
            {
              label: "Confirmed sessions",
              value: stats.confirmed,
              icon: "✓",
              color: "bg-emerald-100 text-emerald-700",
            },
            {
              label: "Personal events",
              value: stats.personal,
              icon: "✦",
              color: "bg-rose-100 text-rose-700",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-[22px] border border-slate-200/70 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 sm:text-sm">
                  {item.label}
                </p>
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${item.color}`}
                >
                  {item.icon}
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold text-[#25243a]">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </p>
            </div>
          ))}
        </section>

        {error && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <p>{error}</p>
            <button onClick={() => setError("")} aria-label="Dismiss error">
              ✕
            </button>
          </div>
        )}

        {/* Calendar and agenda */}
        <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
          {/* Calendar */}
          <div className="overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h2 className="text-xl font-bold text-[#25243a]">
                  {monthNames[currentDate.getMonth()]}{" "}
                  {currentDate.getFullYear()}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Select a date to explore your schedule.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentDate(new Date())}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Today
                </button>

                <button
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-lg text-slate-600 hover:bg-slate-50"
                >
                  ‹
                </button>

                <button
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-lg text-slate-600 hover:bg-slate-50"
                >
                  ›
                </button>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-slate-100 px-5 py-4 sm:px-6">
              {[
                ["bg-amber-400", "Pending"],
                ["bg-emerald-500", "Confirmed"],
                ["bg-blue-500", "Completed"],
                ["bg-rose-500", "Cancelled"],
                ["bg-violet-500", "Personal event"],
              ].map(([color, label]) => (
                <span
                  key={label}
                  className="flex items-center gap-2 text-[11px] text-slate-500"
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                  {label}
                </span>
              ))}
            </div>

            <div className="p-3 sm:p-5">
              <div className="grid grid-cols-7 border-b border-slate-100 pb-3">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day) => (
                    <div
                      key={day}
                      className="py-2 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:text-xs"
                    >
                      {day}
                    </div>
                  ),
                )}
              </div>

              {loading && (
                <div className="flex items-center justify-center gap-2 py-3 text-xs text-violet-600">
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-violet-200 border-t-violet-600" />
                  Updating schedule...
                </div>
              )}

              <div className="grid grid-cols-7">
                {calendarDays.map((day) => {
                  const dayEvents = eventsByDate[day.key] || [];
                  const isSelected = selectedDate === day.key;
                  const isToday = today === day.key;

                  return (
                    <button
                      key={day.key}
                      onClick={() => setSelectedDate(day.key)}
                      className={`group min-h-[88px] border-b border-r border-slate-100 p-1.5 text-left transition sm:min-h-[120px] sm:p-2 ${
                        !day.currentMonth
                          ? "bg-slate-50/60"
                          : "bg-white hover:bg-violet-50/40"
                      } ${isSelected ? "bg-violet-50 ring-2 ring-inset ring-violet-300" : ""}`}
                    >
                      <div className="flex justify-center sm:justify-start">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                            isToday
                              ? "bg-[#29234a] text-white"
                              : isSelected
                                ? "bg-violet-200 text-violet-900"
                                : day.currentMonth
                                  ? "text-slate-700"
                                  : "text-slate-300"
                          }`}
                        >
                          {day.date.getDate()}
                        </span>
                      </div>

                      <div className="mt-1 space-y-1">
                        {dayEvents.slice(0, 3).map((event) => {
                          const color =
                            event.type === "personal"
                              ? "bg-violet-500"
                              : event.status === "pending"
                                ? "bg-amber-400"
                                : event.status === "confirmed"
                                  ? "bg-emerald-500"
                                  : event.status === "completed"
                                    ? "bg-blue-500"
                                    : "bg-rose-500";

                          return (
                            <div
                              key={`${event.type}-${event.id}`}
                              className={`flex items-center gap-1 rounded-md px-1 py-1 text-[9px] leading-tight text-white sm:px-1.5 sm:text-[10px] ${color}`}
                            >
                              <span className="hidden shrink-0 sm:inline">
                                {event.type === "booking"
                                  ? formatTime(event.time)
                                  : formatTime(
                                      new Date(event.start).toTimeString(),
                                    )}
                              </span>
                              <span className="truncate">{event.title}</span>
                            </div>
                          );
                        })}

                        {dayEvents.length > 3 && (
                          <p className="pl-1 text-[9px] font-semibold text-violet-600">
                            +{dayEvents.length - 3} more
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
              <span>
                Showing {bookings.length + personalEvents.length} events
              </span>
              <button
                onClick={loadCalendar}
                disabled={loading}
                className="font-semibold text-violet-700 hover:text-violet-900 disabled:opacity-50"
              >
                ↻ Refresh calendar
              </button>
            </div>
          </div>

          {/* Selected date agenda */}
          <aside className="space-y-5">
            <div className="overflow-hidden rounded-[24px] bg-[#29234a] p-6 text-white shadow-lg shadow-violet-200/60">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-200">
                Selected day
              </p>
              <h2 className="mt-3 text-2xl font-bold">
                {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                  "en-US",
                  {
                    day: "numeric",
                  },
                )}
                <span className="ml-2 text-base font-medium text-violet-200">
                  {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                    "en-US",
                    {
                      month: "long",
                      year: "numeric",
                    },
                  )}
                </span>
              </h2>
              <p className="mt-2 text-sm text-violet-200">
                {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                  "en-US",
                  {
                    weekday: "long",
                  },
                )}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                <span className="text-sm text-violet-200">
                  Scheduled activities
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-sm font-bold">
                  {(eventsByDate[selectedDate] || []).length}
                </span>
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#25243a]">Daily agenda</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(selectedDate)}
                  </p>
                </div>
                <button
                  onClick={openNewEvent}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-xl font-medium text-violet-700 transition hover:bg-violet-200"
                  aria-label="Add event"
                >
                  +
                </button>
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className={`${inputStyle} mt-5 py-2.5 text-xs`}
              >
                <option value="all">All activities</option>
                <option value="pending">Pending bookings</option>
                <option value="confirmed">Confirmed bookings</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="scheduled">Personal events</option>
              </select>

              <div className="mt-5 space-y-3">
                {selectedEvents.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 px-4 py-8 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-2xl text-violet-700">
                      ◷
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      Nothing scheduled yet
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      Your bookings and personal activities will appear here.
                    </p>
                    <button
                      onClick={openNewEvent}
                      className="mt-4 text-xs font-bold text-violet-700 hover:underline"
                    >
                      + Create an event
                    </button>
                  </div>
                ) : (
                  selectedEvents.map((event) => (
                    <button
                      key={`${event.type}-${event.id}`}
                      onClick={() => setSelectedEvent(event)}
                      className="w-full rounded-2xl border border-slate-100 bg-white p-4 text-left transition hover:border-violet-200 hover:bg-violet-50/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={`mt-1 h-9 w-1 shrink-0 rounded-full ${
                              event.type === "personal"
                                ? "bg-violet-500"
                                : event.status === "pending"
                                  ? "bg-amber-400"
                                  : event.status === "confirmed"
                                    ? "bg-emerald-500"
                                    : event.status === "completed"
                                      ? "bg-blue-500"
                                      : "bg-rose-500"
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {event.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {event.type === "booking"
                                ? formatTime(event.time)
                                : formatTime(
                                    new Date(event.start).toTimeString(),
                                  )}
                            </p>
                          </div>
                        </div>
                        <span className="text-slate-300">→</span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${
                            statusStyles[event.status] || statusStyles.scheduled
                          }`}
                        >
                          {event.status}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {event.type === "booking"
                            ? "Client booking"
                            : "Personal event"}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </aside>
        </section>

        {/* Upcoming bookings */}
        <section className="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-violet-600">
                YOUR SCHEDULE
              </p>
              <h2 className="mt-1.5 text-xl font-bold text-[#25243a]">
                Bookings this month
              </h2>
            </div>
            <button
              onClick={() => router.push("/admin/bookings")}
              className="text-xs font-bold text-violet-700 hover:underline"
            >
              Manage all bookings →
            </button>
          </div>

          {bookings.length === 0 ? (
            <div className="mt-5 rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              No client bookings found for this month.
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="px-3 py-3 font-semibold">Client</th>
                    <th className="px-3 py-3 font-semibold">Service</th>
                    <th className="px-3 py-3 font-semibold">Date & time</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70"
                    >
                      <td className="px-3 py-4">
                        <p className="text-sm font-semibold text-slate-700">
                          {booking.client?.name || "Client"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Booking #{booking.id}
                        </p>
                      </td>
                      <td className="px-3 py-4 text-sm text-slate-600">
                        {booking.title}
                      </td>
                      <td className="px-3 py-4">
                        <p className="text-sm text-slate-700">
                          {formatDate(booking.date)}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatTime(booking.time)}
                        </p>
                      </td>
                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${
                            statusStyles[booking.status] || ""
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <button
                          onClick={() => setSelectedEvent(booking)}
                          className="text-xs font-bold text-violet-700 hover:underline"
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Event details modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[26px] bg-white p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-flex rounded-full border px-3 py-1 text-[10px] font-bold capitalize ${
                    statusStyles[selectedEvent.status] || statusStyles.scheduled
                  }`}
                >
                  {selectedEvent.status}
                </span>
                <h2 className="mt-3 text-2xl font-bold text-[#25243a]">
                  {selectedEvent.title}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {selectedEvent.type === "booking"
                    ? `Client booking #${selectedEvent.id}`
                    : "Personal studio event"}
                </p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {selectedEvent.type === "booking" && (
                <>
                  <Detail
                    label="Client"
                    value={selectedEvent.client?.name || "Not available"}
                  />
                  <Detail
                    label="Email"
                    value={selectedEvent.client?.email || "Not available"}
                  />
                  <Detail
                    label="Phone"
                    value={selectedEvent.phone || "Not available"}
                  />
                  <Detail label="Service" value={selectedEvent.title} />
                  <Detail label="Date" value={formatDate(selectedEvent.date)} />
                  <Detail
                    label="Preferred time"
                    value={formatTime(selectedEvent.time)}
                  />
                  <Detail
                    label="Location"
                    value={selectedEvent.location || "Not specified"}
                  />
                  <Detail
                    label="Session details"
                    value={selectedEvent.description || "No additional details"}
                  />
                </>
              )}

              {selectedEvent.type === "personal" && (
                <>
                  <Detail
                    label="Date"
                    value={formatDate(dateKey(new Date(selectedEvent.start)))}
                  />
                  <Detail
                    label="Start"
                    value={new Date(selectedEvent.start).toLocaleString()}
                  />
                  <Detail
                    label="End"
                    value={new Date(selectedEvent.end).toLocaleString()}
                  />
                  <Detail
                    label="Location"
                    value={selectedEvent.location || "Not specified"}
                  />
                  <Detail
                    label="Description"
                    value={selectedEvent.description || "No description"}
                  />
                </>
              )}
            </div>

            {selectedEvent.type === "booking" ? (
              <div className="mt-7 space-y-3">
                {selectedEvent.phone && (
                  <button
                    onClick={() =>
                      openWhatsApp(
                        selectedEvent.phone,
                        selectedEvent.client?.name,
                        selectedEvent.id,
                      )
                    }
                    className="w-full rounded-xl bg-[#15803d] px-4 py-3 text-sm font-bold text-white transition hover:bg-green-800"
                  >
                    ☎ Contact client on WhatsApp
                  </button>
                )}

                {selectedEvent.status === "pending" && (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      disabled={saving}
                      onClick={() =>
                        updateBookingStatus(selectedEvent, "confirmed")
                      }
                      className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Confirm booking
                    </button>
                    <button
                      disabled={saving}
                      onClick={() =>
                        updateBookingStatus(selectedEvent, "cancelled")
                      }
                      className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                    >
                      Decline booking
                    </button>
                  </div>
                )}

                {selectedEvent.status === "confirmed" && (
                  <button
                    disabled={saving}
                    onClick={() =>
                      updateBookingStatus(selectedEvent, "cancelled")
                    }
                    className="w-full rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    Cancel booking
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-7 space-y-3">
                <button
                  onClick={() => openEditEvent(selectedEvent)}
                  className="w-full rounded-xl bg-[#29234a] px-4 py-3 text-sm font-bold text-white hover:bg-violet-800"
                >
                  Edit event
                </button>

                {selectedEvent.status === "scheduled" && (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      disabled={saving}
                      onClick={() =>
                        updatePersonalStatus(selectedEvent, "completed")
                      }
                      className="rounded-xl bg-emerald-600 px-3 py-3 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                      Mark completed
                    </button>
                    <button
                      disabled={saving}
                      onClick={() =>
                        updatePersonalStatus(selectedEvent, "cancelled")
                      }
                      className="rounded-xl bg-rose-50 px-3 py-3 text-sm font-bold text-rose-700 hover:bg-rose-100"
                    >
                      Cancel event
                    </button>
                  </div>
                )}

                <button
                  disabled={saving}
                  onClick={() => deletePersonalEvent(selectedEvent)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-500 hover:border-rose-200 hover:text-rose-600"
                >
                  Delete personal event
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create/edit personal event form */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setShowForm(false)}
        >
          <form
            onSubmit={saveEvent}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-5 overflow-y-auto rounded-[26px] bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.17em] text-violet-600">
                  STUDIO PLANNER
                </p>
                <h2 className="mt-2 text-2xl font-bold text-[#25243a]">
                  {editingEvent ? "Edit event" : "Create an event"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Add an activity to your studio calendar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Event title *
              </label>
              <input
                required
                maxLength={255}
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="e.g. Client consultation"
                className={inputStyle}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Add a few details about this activity..."
                className={inputStyle}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Start date & time *
                </label>
                <input
                  required
                  type="datetime-local"
                  value={form.start_at}
                  onChange={(event) =>
                    setForm({ ...form, start_at: event.target.value })
                  }
                  className={inputStyle}
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  End date & time *
                </label>
                <input
                  required
                  type="datetime-local"
                  value={form.end_at}
                  onChange={(event) =>
                    setForm({ ...form, end_at: event.target.value })
                  }
                  className={inputStyle}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Location
              </label>
              <input
                value={form.location}
                onChange={(event) =>
                  setForm({ ...form, location: event.target.value })
                }
                placeholder="Studio or meeting location"
                className={inputStyle}
              />
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-[#29234a] px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-800 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingEvent
                    ? "Save changes"
                    : "Create event"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1.5 break-words text-sm font-medium leading-6 text-slate-700">
        {value}
      </p>
    </div>
  );
}
