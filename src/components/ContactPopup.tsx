
"use client";

import { useState } from "react";
import {
  X,
  Mail,
  Phone,
  MapPin,
  Building2,
  Loader2,
} from "lucide-react";

type BusinessInfo = {
  businessName: string;
  businessEmail: string | null;
  businessPhone: string | null;
  businessAddress: string | null;
};

export default function ContactPopup() {
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState<BusinessInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleOpen() {
    setOpen(true);
    setError("");

    if (info) return;

    try {
      setLoading(true);

      const response = await fetch("/api/site-settings", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load contact information.");
      }

      const data = await response.json();

      setInfo(data || {
        businessName: "MEMORY MAKERS",
        businessEmail: null,
        businessPhone: null,
        businessAddress: null,
      });
    } catch {
      setError("Unable to load contact information. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="contact-popup-trigger"
        onClick={handleOpen}
      >
        Contact Us
      </button>

      {open && (
        <div
          className="contact-popup-overlay"
          onClick={() => setOpen(false)}
        >
          <section
            className="contact-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-popup-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="contact-popup-close"
              onClick={() => setOpen(false)}
              aria-label="Close contact information"
            >
              <X size={20} />
            </button>

            <p className="contact-popup-eyebrow">
              WE WOULD LOVE TO HEAR FROM YOU
            </p>

            <h2 id="contact-popup-title">
              Get in Touch
            </h2>

            <div className="contact-popup-divider" />

            {loading ? (
              <div className="contact-popup-loading">
                <Loader2 size={25} />
                <p>Loading contact information...</p>
              </div>
            ) : error ? (
              <div className="contact-popup-error">
                <p>{error}</p>
                <button type="button" onClick={handleOpen}>
                  Try Again
                </button>
              </div>
            ) : info ? (
              <div className="contact-popup-details">
                <div className="contact-popup-business">
                  <Building2 size={21} />
                  <div>
                    <span>BUSINESS NAME</span>
                    <strong>{info.businessName}</strong>
                  </div>
                </div>

                {info.businessEmail && (
                  <a href={`mailto:${info.businessEmail}`}>
                    <Mail size={19} />
                    <div>
                      <span>EMAIL ADDRESS</span>
                      <strong>{info.businessEmail}</strong>
                    </div>
                  </a>
                )}

                {info.businessPhone && (
                  <a href={`tel:${info.businessPhone.replace(/[^\d+]/g, "")}`}>
                    <Phone size={19} />
                    <div>
                      <span>PHONE NUMBER</span>
                      <strong>{info.businessPhone}</strong>
                    </div>
                  </a>
                )}

                {info.businessAddress && (
                  <div className="contact-popup-business">
                    <MapPin size={19} />
                    <div>
                      <span>OUR ADDRESS</span>
                      <strong>{info.businessAddress}</strong>
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            <p className="contact-popup-bottom">
              MEMORY MAKERS · CRAFTING EXPERIENCES
            </p>
          </section>
        </div>
      )}

      <style jsx>{`
        .contact-popup-trigger {
          border: none;
          padding: 0;
          background: transparent;
          color: #d2c3bd;
          font-size: 11px;
          cursor: pointer;
          text-align: left;
          transition: color .3s ease;
        }

        .contact-popup-trigger:hover {
          color: white;
        }

        .contact-popup-overlay {
          position: fixed;
          inset: 0;
          z-index: 99999;
          background: rgba(24, 14, 16, .75);
          backdrop-filter: blur(5px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .contact-popup {
          position: relative;
          width: 100%;
          max-width: 490px;
          max-height: 90vh;
          overflow-y: auto;
          background: var(--surface-bg);
          border: 1px solid #e6d9ce;
          border-radius: 14px;
          padding: 42px 35px 28px;
          color: #392723;
          box-shadow: 0 25px 80px rgba(0,0,0,.25);
        }

        .contact-popup-close {
          position: absolute;
          top: 17px;
          right: 17px;
          width: 34px;
          height: 34px;
          border: 1px solid #e5d8ce;
          background: transparent;
          border-radius: 50%;
          color: #542633;
          display: grid;
          place-items: center;
          cursor: pointer;
        }

        .contact-popup-eyebrow {
          font-size: 9px;
          letter-spacing: 2px;
          color: #98745f;
          text-align: center;
          margin: 0 0 12px;
        }

        .contact-popup h2 {
          text-align: center;
          color: #542633;
          font-family: Georgia, serif;
          font-size: 34px;
          font-weight: 400;
          margin: 0;
        }

        .contact-popup-divider {
          width: 48px;
          height: 1px;
          background: #b49382;
          margin: 22px auto 27px;
        }

        .contact-popup-details {
          display: flex;
          flex-direction: column;
          gap: 23px;
        }

        .contact-popup-details > a,
        .contact-popup-business {
          display: flex;
          align-items: flex-start;
          gap: 15px;
          color: #79505a;
          text-decoration: none;
          min-width: 0;
        }

        .contact-popup-details > a svg,
        .contact-popup-business svg {
          flex-shrink: 0;
          margin-top: 3px;
        }

        .contact-popup-details span {
          display: block;
          font-size: 9px;
          letter-spacing: 1.5px;
          color: #987d6e;
          margin-bottom: 6px;
        }

        .contact-popup-details strong {
          display: block;
          color: #49332e;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.65;
          overflow-wrap: anywhere;
        }

        .contact-popup-loading,
        .contact-popup-error {
          text-align: center;
          color: #79505a;
          padding: 20px 0;
          font-size: 12px;
        }

        .contact-popup-error button {
          border: 0;
          background: #542633;
          color: white;
          padding: 9px 15px;
          border-radius: 6px;
          cursor: pointer;
        }

        .contact-popup-bottom {
          color: #a18b7e;
          font-size: 9px;
          letter-spacing: 1.3px;
          text-align: center;
          border-top: 1px solid #e6d9ce;
          padding-top: 20px;
          margin: 29px 0 0;
        }

        @media (max-width: 480px) {
          .contact-popup {
            padding: 40px 23px 25px;
          }
        }
      `}</style>
    </>
  );
}
