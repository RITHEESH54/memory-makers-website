"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  CalendarDays,
  MapPin,
  Phone,
  Mail,
  ChevronDown,
  Check,
  Clock,
  MessageSquare,
  Loader2,
} from "lucide-react";

type Enquiry = {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  eventType: string | null;
  eventDate: string | null;
  location: string | null;
  venue: string | null;
  address?: string | null;
  selectedServices: string[];
  message: string | null;
  status: string;
  createdAt: string;
};

const statuses = [
  { value: "PENDING", label: "Pending" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function formatDate(value: string | null) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/* CUSTOM STATUS SELECTOR */

function StatusPicker({
  status,
  disabled,
  saving,
  onChange,
}: {
  status: string;
  disabled: boolean;
  saving: boolean;
  onChange: (status: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const currentStatus =
    statuses.find((item) => item.value === status)?.label ||
    status;

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div className="mm-status-picker" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className="mm-status-trigger"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
      >
        {saving ? (
          <Loader2 size={15} className="mm-spinner" />
        ) : (
          <span className="mm-status-dot" />
        )}

        {saving ? "Updating..." : currentStatus}

        <ChevronDown size={15} />
      </button>

      {open && !disabled && (
        <div
          id={menuId}
          className="mm-status-menu"
          role="group"
          aria-label="Choose enquiry status"
        >
          {statuses.map((item) => (
            <button
              type="button"
              key={item.value}
              data-status={item.value}
              className="mm-status-option"
              aria-pressed={status === item.value}
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();

                if (status !== item.value) {
                  onChange(item.value);
                }
              }}
            >
              <span className="mm-status-dot" />

              {item.label}

              {status === item.value && (
                <Check size={15} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ENQUIRIES PAGE */

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const [updateError, setUpdateError] = useState<{
    id: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    async function loadEnquiries() {
      try {
        const response = await fetch("/api/enquiries", {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.status === 401) {
          window.location.href = "/admin/login";
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to load enquiries."
          );
        }

        setEnquiries(data.enquiries || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadEnquiries();
  }, []);

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    setUpdateError(null);

    try {
      const response = await fetch("/api/enquiries", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to update status."
        );
      }

      setEnquiries((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, status: data.enquiry.status }
            : item
        )
      );
    } catch (err) {
      setUpdateError({
        id,
        message:
          err instanceof Error
            ? err.message
            : "Unable to update status.",
      });
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div className="mm-enquiries">

      {/* PAGE HEADER */}

      <header className="mm-enquiries-header">
        <div>
          <h2>Customer Enquiries</h2>

          <p>
            Manage customer requests and upcoming events.
          </p>
        </div>

        <div className="mm-enquiry-count">
          <strong>{enquiries.length}</strong>
          <span>Total Enquiries</span>
        </div>
      </header>

      {loading && (
        <div className="mm-enquiry-empty">
          <Loader2 size={25} className="mm-spinner" />
          <p>Loading enquiries...</p>
        </div>
      )}

      {error && (
        <p role="alert" className="mm-enquiry-error">
          {error}
        </p>
      )}

      {!loading && !error && enquiries.length === 0 && (
        <div className="mm-enquiry-empty">
          <MessageSquare size={32} />
          <h3>No enquiries yet</h3>
        </div>
      )}

      {/* ENQUIRY CARDS */}

      <div className="mm-enquiry-list">
        {!loading && enquiries.map((item) => (
          <article
            key={item.id}
            className="mm-enquiry-card"
            data-status={item.status}
          >
            <div className="mm-enquiry-head">

              {/* CUSTOMER INFORMATION */}

              <div className="mm-customer-info">

                <p className="mm-event-type">
                  {item.eventType || "Event enquiry"}
                </p>

                <h3>{item.name}</h3>

                <StatusPicker
                  status={item.status}
                  disabled={Boolean(updatingId)}
                  saving={updatingId === item.id}
                  onChange={(status) =>
                    updateStatus(item.id, status)
                  }
                />

                <div className="mm-contact-details">
                  <a href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}>
                    <Phone size={16} />
                    {item.phone}
                  </a>

                  {item.email && (
                    <a href={`mailto:${item.email}`}>
                      <Mail size={16} />
                      {item.email}
                    </a>
                  )}
                </div>

                {updateError?.id === item.id && (
                  <p
                    role="alert"
                    className="mm-enquiry-error"
                  >
                    {updateError.message}
                  </p>
                )}
              </div>

              {/* HIGHLIGHTED DATE AND VENUE */}

              <div className="mm-event-panel">

                <div className="mm-event-detail">
                  <CalendarDays size={22} />

                  <div>
                    <span>EVENT DATE</span>
                    <strong>
                      {formatDate(item.eventDate)}
                    </strong>
                  </div>
                </div>

                <div className="mm-event-divider" />

                <div className="mm-event-detail">
                  <MapPin size={22} />

                  <div>
                    <span>VENUE</span>

                    <strong>
                      {item.venue || "Not specified"}
                    </strong>

                    {item.location && (
                      <p>{item.location}</p>
                    )}

                    {item.address && (
                      <p>{item.address}</p>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* SELECTED SERVICES */}

            <div className="mm-enquiry-services">
              <h4>Selected Services</h4>

              <div className="mm-service-tags">
                {item.selectedServices?.length ? (
                  item.selectedServices.map((service, index) => (
                    <span key={`${service}-${index}`}>
                      {service}
                    </span>
                  ))
                ) : (
                  <p>No services selected.</p>
                )}
              </div>
            </div>

            {/* CUSTOMER MESSAGE */}

            {item.message && (
              <div className="mm-enquiry-message">
                <h4>
                  <MessageSquare size={15} />
                  Customer Message
                </h4>

                <p>{item.message}</p>
              </div>
            )}

            {/* RECEIVED DATE */}

            <footer className="mm-enquiry-footer">
              <Clock size={14} />

              <span>
                Received:{" "}
                {new Date(item.createdAt).toLocaleString(
                  "en-IN",
                  {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }
                )}
              </span>
            </footer>

          </article>
        ))}
      </div>
    </div>
  );
}