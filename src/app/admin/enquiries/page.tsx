
"use client";

import { useEffect, useState } from "react";

type Enquiry = {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  eventType: string | null;
  eventDate: string | null;
  location: string | null;
  venue: string | null;
  selectedServices: string[];
  message: string | null;
  status: string;
  createdAt: string;
};

const statuses = [
  "PENDING",
  "CONTACTED",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
];

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    async function loadEnquiries() {
      try {
        const response = await fetch("/api/enquiries", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            window.location.href = "/admin/login";
            return;
          }

          throw new Error(data.error || "Unable to load enquiries.");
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
    setError("");

    try {
      const response = await fetch("/api/enquiries", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update status.");
      }

      setEnquiries((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, status: data.enquiry.status }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update status."
      );
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <main style={{
      padding: "40px",
      minHeight: "100vh",
      background: "#f8f5f0",
      color: "#382329"
    }}>
      <p style={{
        color: "#98747a",
        letterSpacing: "3px",
        fontSize: "12px"
      }}>
        MEMORY MAKERS
      </p>

      <h1 style={{
        fontSize: "32px",
        marginBottom: "8px"
      }}>
        Customer Enquiries
      </h1>

      <p style={{ color: "#806f70", marginBottom: "30px" }}>
        Manage and review your customer enquiries.
      </p>

      <div style={{
        background: "#ffffff",
        padding: "24px",
        borderRadius: "12px",
        border: "1px solid #eadfe0"
      }}>
        <h2 style={{ fontSize: "20px", marginBottom: "20px" }}>
          All Enquiries ({enquiries.length})
        </h2>

        {loading && <p>Loading enquiries...</p>}

        {error && (
          <p role="alert" style={{ color: "#b42318", marginBottom: "15px" }}>
            {error}
          </p>
        )}

        {!loading && !error && enquiries.length === 0 && (
          <p>No enquiries found.</p>
        )}

        {!loading && enquiries.map((item) => (
          <article
            key={item.id}
            style={{
              padding: "20px 0",
              borderTop: "1px solid #eadfe0"
            }}
          >
            <h3 style={{ fontSize: "18px", marginBottom: "10px" }}>
              {item.name}
            </h3>

            <p>Phone: {item.phone}</p>
            <p>Email: {item.email || "Not provided"}</p>
            <p>Event: {item.eventType || "Not specified"}</p>
            <p>Date: {item.eventDate || "Not specified"}</p>
            <p>Location: {item.location || "Not specified"}</p>
            <p>Venue: {item.venue || "Not specified"}</p>

            <p style={{ marginTop: "10px" }}>
              <strong>Selected Services:</strong>{" "}
              {item.selectedServices?.join(", ") || "None"}
            </p>

            {item.message && (
              <p style={{ marginTop: "10px" }}>
                <strong>Message:</strong> {item.message}
              </p>
            )}

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "15px"
            }}>
              <strong>Status:</strong>

              <select
                value={item.status}
                disabled={updatingId === item.id}
                onChange={(event) =>
                  updateStatus(item.id, event.target.value)
                }
                style={{
                  padding: "9px 12px",
                  border: "1px solid #d8c5c8",
                  borderRadius: "6px",
                  background: "#fff",
                  color: "#382329",
                  cursor: "pointer"
                }}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              {updatingId === item.id && (
                <span style={{ fontSize: "13px", color: "#98747a" }}>
                  Updating...
                </span>
              )}
            </div>

            <p style={{
              color: "#98747a",
              fontSize: "12px",
              marginTop: "12px"
            }}>
              Received: {new Date(item.createdAt).toLocaleString()}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
