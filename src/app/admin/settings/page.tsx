
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  Globe,
  Mail,
  Phone,
  MapPin,
  Save,
  Loader2,
  CheckCircle2,
  Settings2,
} from "lucide-react";

type SettingsData = {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  websiteTitle: string;
  websiteDescription: string;
};

const initialSettings: SettingsData = {
  businessName: "MEMORY MAKERS",
  businessEmail: "",
  businessPhone: "",
  businessAddress: "",
  websiteTitle: "MEMORY MAKERS",
  websiteDescription: "",
};

export default function SettingsPage() {
  const [settings, setSettings] =
    useState<SettingsData>(initialSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch("/api/admin/settings", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load settings.");
        }

        setSettings({
          businessName: data.businessName || "",
          businessEmail: data.businessEmail || "",
          businessPhone: data.businessPhone || "",
          businessAddress: data.businessAddress || "",
          websiteTitle: data.websiteTitle || "",
          websiteDescription: data.websiteDescription || "",
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load settings."
        );
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  function updateField(
    field: keyof SettingsData,
    value: string
  ) {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));

    setMessage("");
    setError("");
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save settings.");
      }

      setMessage("Your settings have been saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="settings-page">
      <style jsx>{`
        .settings-page {
          color: #392723;
          padding-bottom: 45px;
        }

        .settings-intro {
          margin-bottom: 28px;
        }

        .settings-eyebrow {
          color: #927366;
          letter-spacing: 2.5px;
          font-size: 10px;
          font-weight: 600;
          margin-bottom: 10px;
        }

        .settings-intro h1 {
          font-family: Georgia, serif;
          color: #542633;
          font-size: clamp(29px, 4vw, 38px);
          font-weight: 400;
          margin: 0 0 9px;
        }

        .settings-intro p:last-child {
          color: #887970;
          font-size: 13px;
          line-height: 1.7;
          margin: 0;
        }

        .settings-card {
          background: #fff;
          border: 1px solid #eee5dc;
          border-radius: 13px;
          padding: 26px;
          margin-bottom: 22px;
        }

        .settings-card-heading {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 24px;
        }

        .settings-icon {
          height: 42px;
          width: 42px;
          flex-shrink: 0;
          background: #f4ece6;
          color: #754553;
          border-radius: 10px;
          display: grid;
          place-items: center;
        }

        .settings-card-heading h2 {
          color: #542633;
          font-family: Georgia, serif;
          font-size: 21px;
          font-weight: 400;
          margin: 0 0 5px;
        }

        .settings-card-heading p {
          color: #988579;
          font-size: 11px;
          margin: 0;
        }

        .settings-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .settings-field {
          min-width: 0;
        }

        .settings-field.full {
          grid-column: 1 / -1;
        }

        .settings-field label {
          display: block;
          color: #69574e;
          font-size: 11px;
          font-weight: 600;
          margin-bottom: 9px;
        }

        .settings-input {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #e8ddd4;
          border-radius: 8px;
          background: #fffdfa;
          color: #392723;
          padding: 13px 14px;
          font-size: 12px;
          outline: none;
          transition: border-color .2s;
        }

        .settings-input:focus {
          border-color: #9b7580;
        }

        textarea.settings-input {
          resize: vertical;
          min-height: 100px;
          line-height: 1.6;
        }

        .settings-save {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-top: 28px;
        }

        .settings-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 14px 23px;
          border: 1px solid #542633;
          border-radius: 7px;
          background: #542633;
          color: #fff;
          font-size: 12px;
          cursor: pointer;
          transition: background .2s;
        }

        .settings-button:hover {
          background: #70404d;
        }

        .settings-button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .settings-notice {
          padding: 13px 15px;
          border-radius: 8px;
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 20px;
        }

        .settings-success {
          color: #346644;
          background: #edf5ee;
        }

        .settings-error {
          color: #a13d35;
          background: #fff0ed;
        }

        .settings-loading {
          background: #fff;
          border: 1px solid #eee5dc;
          border-radius: 13px;
          padding: 55px 20px;
          text-align: center;
          color: #927d72;
        }

        @media (max-width: 650px) {
          .settings-card {
            padding: 19px;
          }

          .settings-grid {
            grid-template-columns: 1fr;
          }

          .settings-field.full {
            grid-column: auto;
          }

          .settings-save {
            justify-content: stretch;
          }

          .settings-button {
            width: 100%;
          }
        }
      `}</style>

      <section className="settings-intro">
        <p className="settings-eyebrow">CONTROL YOUR BUSINESS</p>
        <h1>Settings</h1>
        <p>
          Manage your business information and website details
          from one place.
        </p>
      </section>

      {loading ? (
        <div className="settings-loading">
          <Loader2 size={25} />
          <p>Loading your settings...</p>
        </div>
      ) : (
        <form onSubmit={saveSettings}>
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <Building2 size={20} />
              </div>
              <div>
                <h2>Business Information</h2>
                <p>Your official business contact details</p>
              </div>
            </div>

            <div className="settings-grid">
              <div className="settings-field full">
                <label>BUSINESS NAME</label>
                <input
                  className="settings-input"
                  type="text"
                  value={settings.businessName}
                  onChange={(event) =>
                    updateField("businessName", event.target.value)
                  }
                  required
                  maxLength={150}
                />
              </div>

              <div className="settings-field">
                <label>BUSINESS EMAIL</label>
                <input
                  className="settings-input"
                  type="email"
                  placeholder="your@email.com"
                  value={settings.businessEmail}
                  onChange={(event) =>
                    updateField("businessEmail", event.target.value)
                  }
                />
              </div>

              <div className="settings-field">
                <label>BUSINESS PHONE</label>
                <input
                  className="settings-input"
                  type="tel"
                  placeholder="Enter phone number"
                  value={settings.businessPhone}
                  onChange={(event) =>
                    updateField("businessPhone", event.target.value)
                  }
                />
              </div>

              <div className="settings-field full">
                <label>BUSINESS ADDRESS</label>
                <textarea
                  className="settings-input"
                  placeholder="Enter your business address"
                  value={settings.businessAddress}
                  onChange={(event) =>
                    updateField("businessAddress", event.target.value)
                  }
                />
              </div>
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <Globe size={20} />
              </div>
              <div>
                <h2>Website Information</h2>
                <p>Manage your website title and description</p>
              </div>
            </div>

            <div className="settings-grid">
              <div className="settings-field full">
                <label>WEBSITE TITLE</label>
                <input
                  className="settings-input"
                  type="text"
                  value={settings.websiteTitle}
                  onChange={(event) =>
                    updateField("websiteTitle", event.target.value)
                  }
                  required
                  maxLength={150}
                />
              </div>

              <div className="settings-field full">
                <label>WEBSITE DESCRIPTION</label>
                <textarea
                  className="settings-input"
                  placeholder="Describe your business and experiences..."
                  value={settings.websiteDescription}
                  onChange={(event) =>
                    updateField(
                      "websiteDescription",
                      event.target.value
                    )
                  }
                  maxLength={1000}
                />
              </div>
            </div>
          </section>

          {message && (
            <div className="settings-notice settings-success">
              <CheckCircle2 size={17} />
              {message}
            </div>
          )}

          {error && (
            <div className="settings-notice settings-error">
              {error}
            </div>
          )}

          <div className="settings-save">
            <button
              type="submit"
              className="settings-button"
              disabled={saving}
            >
              {saving ? (
                <Loader2 size={16} />
              ) : (
                <Save size={16} />
              )}
              {saving ? "Saving Settings..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
