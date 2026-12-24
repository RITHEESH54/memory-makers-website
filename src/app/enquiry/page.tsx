"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft, ArrowRight, Check, CalendarDays, MapPin, Heart, Cake,
  BriefcaseBusiness, GraduationCap, PartyPopper, Sparkles, Gamepad2,
  Camera, Gift, Search, X, ShieldCheck, Loader2, CircleCheck,
} from "lucide-react";

type PublicService = { id: string; name: string; category: string };
type Details = {
  name: string; phone: string; email: string; eventType: string;
  eventDate: string; location: string; venue: string; address: string; message: string;
};

const emptyDetails: Details = {
  name: "", phone: "", email: "", eventType: "", eventDate: "",
  location: "", venue: "", address: "", message: "",
};

const eventTypes = [
  { label: "Wedding", icon: Heart },
  { label: "Birthday", icon: Cake },
  { label: "Corporate Event", icon: BriefcaseBusiness },
  { label: "College Event", icon: GraduationCap },
  { label: "Private Party", icon: PartyPopper },
  { label: "Other", icon: Sparkles },
];

const categories = [
  { key: "games", label: "Games", icon: Gamepad2 },
  { key: "photos", label: "Photos", icon: Camera },
  { key: "gifts", label: "Gifts", icon: Gift },
];

function formatEventDate(value: string) {
  if (!value) return "Not selected";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}

export default function EnquiryPage() {
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [services, setServices] = useState<PublicService[]>([]);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadServices(signal?: AbortSignal) {
    setServicesLoading(true);
    setServicesError("");
    try {
      const response = await fetch("/api/public/services", {
        cache: "no-store", signal,
      });
      if (!response.ok) throw new Error("Unable to load available experiences.");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("The services response is invalid.");
      if (!signal?.aborted) setServices(data as PublicService[]);
    } catch (error) {
      if (!signal?.aborted) {
        setServicesError(error instanceof Error ? error.message : "Unable to load experiences.");
      }
    } finally {
      if (!signal?.aborted) setServicesLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void loadServices(controller.signal);
    return () => controller.abort();
  }, []);

  function updateField(field: keyof Details, value: string) {
    setDetails((current) => ({ ...current, [field]: value }));
  }

  function toggleService(name: string) {
    setSelectedServices((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name]
    );
  }

  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    (categoryFilter === "all" || service.category.toLowerCase() === categoryFilter)
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, selectedServices }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Enquiry submission failed.");
      }
      setDetails(emptyDetails);
      setSelectedServices([]);
      setSearch("");
      setCategoryFilter("all");
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mm-plan">
      <style>{pageStyles}</style>
      <div className="mm-plan-wave-background" aria-hidden="true">
  <div className="mm-plan-wave-side mm-plan-wave-left">
    <span />
    <span />
    <span />
  </div>

  <div className="mm-plan-wave-side mm-plan-wave-right">
    <span />
    <span />
    <span />
  </div>
</div>

      <header className="mm-plan-header">
        <div className="mm-plan-header-inner">
          <Link href="/" className="mm-plan-brand">
            <span className="mm-plan-monogram">MM</span>
            <span><strong>MEMORY MAKERS</strong><small>Crafting Experiences</small></span>
          </Link>
          <Link href="/" className="mm-plan-back">
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </div>
      </header>

      <section className="mm-plan-hero">
        <div className="mm-plan-wrap">
          <h1>Let's plan your <em>celebration.</em></h1>
          <p>Tell us about your occasion, choose the experiences you love, and we'll prepare a personalised quotation.</p>
        </div>
      </section>

      {submitted ? (
        <section className="mm-plan-success mm-plan-wrap" role="status">
          <CircleCheck size={46} />
          <h2>Your enquiry has been received!</h2>
          <p>Thank you for choosing Memory Makers. Our team will contact you to discuss your event.</p>
          <div className="mm-plan-success-actions">
            <Link href="/" className="mm-plan-secondary">Back to Home</Link>
            <button type="button" className="mm-plan-primary" onClick={() => setSubmitted(false)}>
              Send another enquiry <ArrowRight size={17} />
            </button>
          </div>
        </section>
      ) : (
        <div className="mm-plan-layout mm-plan-wrap">
          <form id="mm-plan-form" className="mm-plan-form" onSubmit={handleSubmit}>
            <fieldset disabled={submitting} className="mm-plan-form-content">

              <section className="mm-plan-card">
                <div className="mm-plan-section-head">
                  <h2>Contact details</h2>
                  <p>How can we reach you?</p>
                </div>

                <div className="mm-plan-fields">
                  <label className="mm-plan-field">
                    <span>Full name <b>*</b></span>
                    <input name="name" autoComplete="name" required placeholder="Enter your full name" value={details.name} onChange={(e) => updateField("name", e.target.value)} />
                  </label>
                  <label className="mm-plan-field">
                    <span>Mobile number <b>*</b></span>
                    <input name="phone" type="tel" autoComplete="tel" required placeholder="+91 XXXXX XXXXX" value={details.phone} onChange={(e) => updateField("phone", e.target.value)} />
                  </label>
                  <label className="mm-plan-field mm-plan-full">
                    <span>Email address <small>Optional</small></span>
                    <input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={details.email} onChange={(e) => updateField("email", e.target.value)} />
                  </label>
                </div>
              </section>

              <section className="mm-plan-card">
                <div className="mm-plan-section-head">
                  <h2>Event details</h2>
                  <p>Tell us what you're celebrating and where it's happening.</p>
                </div>

                <fieldset className="mm-plan-event-fieldset">
                  <legend>Event type <b>*</b></legend>
                  <div className="mm-plan-event-options">
                    {eventTypes.map(({ label, icon: Icon }) => (
                      <label key={label} className={`mm-plan-event-option ${details.eventType === label ? "is-selected" : ""}`}>
                        <input
                          type="radio" name="eventType" value={label} required
                          checked={details.eventType === label}
                          onChange={() => updateField("eventType", label)}
                        />
                        <Icon size={22} />
                        <span>{label}</span>
                        <span className="mm-plan-radio-mark">{details.eventType === label && <Check size={12} />}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="mm-plan-fields">
                  <label className="mm-plan-field">
                    <span>Event date <b>*</b></span>
                    <input type="date" name="eventDate" required value={details.eventDate} onChange={(e) => updateField("eventDate", e.target.value)} />
                  </label>
                  <label className="mm-plan-field">
                    <span>City / Area <b>*</b></span>
                    <input name="location" required placeholder="Event location" value={details.location} onChange={(e) => updateField("location", e.target.value)} />
                  </label>
                  <label className="mm-plan-field mm-plan-full">
                    <span>Venue name <small>Optional</small></span>
                    <input name="venue" placeholder="Name of the venue" value={details.venue} onChange={(e) => updateField("venue", e.target.value)} />
                  </label>
                  <label className="mm-plan-field mm-plan-full">
                    <span>Venue address <small>Optional</small></span>
                    <textarea name="address" rows={3} placeholder="Complete venue address" value={details.address} onChange={(e) => updateField("address", e.target.value)} />
                  </label>
                </div>
              </section>

              <section className="mm-plan-card" id="choose-experiences">
                <div className="mm-plan-selection-heading">
                  <div className="mm-plan-section-head">
                    <h2>Choose your experiences</h2>
                    <p>Select as many services as you like.</p>
                  </div>
                  <div className="mm-plan-count" aria-live="polite">
                    <Check size={16} /> {selectedServices.length} selected
                  </div>
                </div>

                <div className="mm-plan-search">
                  <Search size={18} />
                  <input type="search" aria-label="Search experiences" placeholder="Find an experience..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>

                <div className="mm-plan-tabs" role="group" aria-label="Filter experiences by category">
                  {[{ key: "all", label: "All" }, ...categories].map((category) => (
                    <button
                      key={category.key} type="button"
                      aria-pressed={categoryFilter === category.key}
                      className={categoryFilter === category.key ? "is-selected" : ""}
                      onClick={() => setCategoryFilter(category.key)}
                    >{category.label}</button>
                  ))}
                </div>

                {servicesLoading ? (
                  <div className="mm-plan-state" role="status"><Loader2 size={23} className="mm-plan-spin" /> Loading experiences...</div>
                ) : servicesError ? (
                  <div className="mm-plan-error" role="alert">
                    <p>{servicesError} You can still send a general enquiry.</p>
                    <button type="button" className="mm-plan-secondary" onClick={() => void loadServices()}>Try again</button>
                  </div>
                ) : services.length === 0 ? (
                  <div className="mm-plan-state">No experiences are currently listed. Tell us what you need in Additional requests.</div>
                ) : filteredServices.length === 0 ? (
                  <div className="mm-plan-state">
                    No matching experiences.
                    <button type="button" className="mm-plan-secondary" onClick={() => { setSearch(""); setCategoryFilter("all"); }}>Clear filters</button>
                  </div>
                ) : (
                  categories.map(({ key, label, icon: Icon }) => {
                    const items = filteredServices.filter((item) => item.category.toLowerCase() === key);
                    if (!items.length) return null;
                    return (
                      <div className="mm-plan-service-group" key={key}>
                        <h3><Icon size={19} /> {label}</h3>
                        <div className="mm-plan-service-grid">
                          {items.map((item) => {
                            const selected = selectedServices.includes(item.name);
                            return (
                              <button
                                type="button" key={item.id}
                                aria-pressed={selected}
                                className={`mm-plan-service-option ${selected ? "is-selected" : ""}`}
                                onClick={() => toggleService(item.name)}
                              >
                                <span>{item.name}</span>
                                <span className="mm-plan-checkbox">{selected && <Check size={16} />}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </section>

              <section className="mm-plan-card">
                <div className="mm-plan-section-head">
                  <h2>Additional requests</h2>
                </div>
                <label className="mm-plan-field">
                  <span>Anything else we should know? <small>Optional</small></span>
                  <textarea name="message" rows={4} placeholder="Tell us about your ideas, requirements or special requests..." value={details.message} onChange={(e) => updateField("message", e.target.value)} />
                </label>

                {errorMessage && <p className="mm-plan-error" role="alert">{errorMessage}</p>}

                <button type="submit" className="mm-plan-primary mm-plan-submit" disabled={submitting}>
                  {submitting ? <><Loader2 size={18} className="mm-plan-spin" /> Sending enquiry...</> : <>Submit Enquiry <ArrowRight size={19} /></>}
                </button>
                <p className="mm-plan-disclaimer"><ShieldCheck size={17} /> Submitting an enquiry does not confirm a booking. Our team will contact you to discuss availability and pricing.</p>
              </section>

            </fieldset>
          </form>
        </div>
      )}

      <footer className="mm-plan-footer">
        <span>MEMORY MAKERS</span>
        <span>© {new Date().getFullYear()} Memory Makers. All rights reserved.</span>
      </footer>
    </main>
  );
}

const pageStyles = `
.mm-plan {min-height:100vh;background:#ddd0bb;color:#382329}
.mm-plan *, .mm-plan *::before, .mm-plan *::after {box-sizing:border-box}
.mm-plan-wrap {width:min(1180px, calc(100% - 48px));margin-inline:auto}
.mm-plan-header {background:#29111c;color:#e8dcc7;border-bottom:1px solid rgba(232,220,199,.18)}
.mm-plan-header-inner {width:min(1180px,calc(100% - 48px));min-height:76px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:18px}
.mm-plan-brand {display:flex;align-items:center;gap:12px;color:#e8dcc7}
.mm-plan-monogram {width:44px;height:44px;display:grid;place-items:center;border:1px solid #c6a68d;font-family:"Playfair Display",serif;font-size:22px;flex-shrink:0}
.mm-plan-brand strong,.mm-plan-brand small {display:block}
.mm-plan-brand strong {font-size:13px;letter-spacing:2px}
.mm-plan-brand small {font-size:10px;margin-top:4px;color:#d4bcb3}
.mm-plan-back {display:inline-flex;align-items:center;gap:8px;color:#e8dcc7;font-size:13px;white-space:nowrap}
.mm-plan-hero {background:linear-gradient(115deg,#29111c,#481b2b);color:#f5e8d7;padding:44px 0 49px}
.mm-plan-hero h1 {font-family:"Playfair Display",serif;font-size:clamp(36px,5vw,60px);line-height:1.12;font-weight:500;margin:0 0 12px}
.mm-plan-hero h1 em {color:#d1ae95;font-weight:500}
.mm-plan-hero p {max-width:660px;font-size:14px;color:#e0c9c1;line-height:1.8;margin:0}
.mm-plan-layout {
  display: block;
  width: min(900px, calc(100% - 48px));
  margin: 0 auto;
  padding: 32px 0 55px;
}.mm-plan-form,.mm-plan-form-content {min-width:0;margin:0;border:0;padding:0}
.mm-plan-form-content {display:grid;gap:18px}
.mm-plan-card {background:#f1e6d5;border:1px solid #cdbda6;border-radius:14px;padding:clamp(20px,3vw,32px)}
.mm-plan-section-head {margin-bottom:21px}
.mm-plan-section-head h2,.mm-plan-summary h2,.mm-plan-success h2 {font-family:"Playfair Display",serif;font-weight:500;line-height:1.25;font-size:27px;color:#481b2b}
.mm-plan-section-head p {font-size:13px;color:#735e55;line-height:1.65;margin-top:6px}
.mm-plan-fields {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.mm-plan-field {display:flex;flex-direction:column;gap:8px;min-width:0}
.mm-plan-field > span,.mm-plan-event-fieldset legend {font-size:13px;font-weight:600;color:#481b2b}
.mm-plan-field b,.mm-plan-event-fieldset b {color:#a12d3a}
.mm-plan-field small {font-size:11px;font-weight:400;color:#806b60;margin-left:5px}
.mm-plan-full {grid-column:1/-1}
.mm-plan-field input,.mm-plan-field textarea,.mm-plan-search input {font:inherit;font-size:14px;color:#382329;min-width:0}
.mm-plan-field input,.mm-plan-field textarea {width:100%;border:1px solid #cbb99f;border-radius:9px;background:#fbf4e8;padding:13px 14px;min-height:48px;outline:none}
.mm-plan-field input[type=date] {color-scheme:light}
.mm-plan-field textarea {resize:vertical;line-height:1.5}
.mm-plan-field input::placeholder,.mm-plan-field textarea::placeholder,.mm-plan-search input::placeholder {color:#8b7568}
.mm-plan-field input:focus,.mm-plan-field textarea:focus,.mm-plan-search:focus-within {border-color:#713b4d;box-shadow:0 0 0 3px rgba(113,59,77,.12)}
.mm-plan-event-fieldset {border:0;margin:0 0 22px;padding:0;min-width:0}
.mm-plan-event-fieldset legend {margin-bottom:11px}
.mm-plan-event-options {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.mm-plan-event-option {position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:10px;min-height:100px;padding:15px 30px 15px 14px;border:1px solid #cbb99f;border-radius:10px;background:#fbf4e8;color:#713b4d;cursor:pointer;transition:background .2s,border-color .2s}
.mm-plan-event-option input {position:absolute;opacity:0;width:1px;height:1px}
.mm-plan-event-option > span:not(.mm-plan-radio-mark) {font-size:13px;font-weight:600;overflow-wrap:anywhere}
.mm-plan-event-option:hover,.mm-plan-service-option:hover {border-color:#713b4d;background:#f5e7d7}
.mm-plan-event-option.is-selected,.mm-plan-service-option.is-selected {border-color:#713b4d;background:#ead6d5;color:#481b2b;box-shadow:inset 0 0 0 1px #713b4d}
.mm-plan-event-option:focus-within {outline:2px solid #713b4d;outline-offset:3px}
.mm-plan-radio-mark {display:grid;place-items:center;position:absolute;top:12px;right:12px;width:17px;height:17px;border:1px solid #b29a92;border-radius:50%}
.mm-plan-event-option.is-selected .mm-plan-radio-mark,.mm-plan-service-option.is-selected .mm-plan-checkbox {background:#481b2b;color:#fff;border-color:#481b2b}
.mm-plan-selection-heading {display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.mm-plan-count {display:flex;align-items:center;gap:6px;border-radius:20px;background:#e0c8ca;color:#481b2b;font-size:12px;font-weight:600;padding:8px 12px}
.mm-plan-search {display:flex;align-items:center;gap:10px;padding:12px 14px;min-height:48px;border:1px solid #cbb99f;background:#fbf4e8;border-radius:9px;color:#806b60}
.mm-plan-search input {width:100%;border:0;background:none;outline:none;flex:1}
.mm-plan-tabs {display:flex;flex-wrap:wrap;gap:8px;margin-block:15px 23px}
.mm-plan-tabs button {border:1px solid #cbb99f;border-radius:30px;background:transparent;color:#713b4d;padding:9px 15px;font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.mm-plan-tabs button:hover {background:#e8dcc7}
.mm-plan-tabs button.is-selected {background:#481b2b;color:#f1e6d5;border-color:#481b2b}
.mm-plan-service-group + .mm-plan-service-group {margin-top:23px}
.mm-plan-service-group h3 {display:flex;align-items:center;gap:9px;font-size:15px;color:#481b2b;margin-bottom:12px}
.mm-plan-service-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mm-plan-service-option {width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px;text-align:left;border:1px solid #cbb99f;border-radius:10px;background:#fbf4e8;color:#4f382f;padding:13px 15px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;transition:background .2s,border-color .2s}
.mm-plan-service-option > span:first-child {min-width:0;overflow-wrap:anywhere}
.mm-plan-checkbox {width:22px;height:22px;border:1.5px solid #b29a92;display:grid;place-items:center;border-radius:6px;flex-shrink:0}
.mm-plan-primary,.mm-plan-secondary {display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:46px;padding:12px 18px;border:1px solid #481b2b;border-radius:9px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;text-align:center;transition:background .2s}
.mm-plan-primary {background:#481b2b;color:#f1e6d5}
.mm-plan-primary:hover:not(:disabled) {background:#713b4d}
.mm-plan-secondary {background:transparent;color:#481b2b;min-height:40px}
.mm-plan-secondary:hover {background:#e8dcc7}
.mm-plan button:disabled {opacity:.65;cursor:not-allowed}
.mm-plan button:focus-visible,.mm-plan a:focus-visible {outline:2px solid #a46d78;outline-offset:3px}
.mm-plan-submit {width:100%;margin-top:22px;min-height:53px;font-size:14px}
.mm-plan-disclaimer {display:flex;align-items:flex-start;gap:8px;color:#735e55;font-size:11px;line-height:1.65;margin-top:13px}
.mm-plan-disclaimer svg {flex-shrink:0;color:#713b4d;margin-top:1px}
.mm-plan-summary {position:sticky;top:24px;background:#481b2b;color:#f1e6d5;padding:25px;border-radius:14px;min-width:0}
.mm-plan-summary h2 {color:#f1e6d5;margin-bottom:23px}
.mm-plan-summary-event {display:flex;align-items:flex-start;gap:12px;padding:14px 0;border-bottom:1px solid rgba(232,220,199,.22)}
.mm-plan-summary-event svg {color:#d4b69c;flex-shrink:0}
.mm-plan-summary-event > div {min-width:0}
.mm-plan-summary-event span {display:block;color:#d1b6ab;font-size:11px;margin-bottom:5px}
.mm-plan-summary-event strong {font-size:14px;line-height:1.4;overflow-wrap:anywhere}
.mm-plan-summary-event p {color:#e4cfc4;font-size:12px;line-height:1.6;margin-top:4px;overflow-wrap:anywhere}
.mm-plan-summary-service-head {display:flex;justify-content:space-between;align-items:center;gap:10px;margin-block:22px 12px}
.mm-plan-summary-service-head h3 {font-size:13px;font-weight:600}
.mm-plan-summary-service-head > span {background:#e8dcc7;color:#481b2b;padding:4px 9px;border-radius:15px;font-size:11px;font-weight:700}
.mm-plan-summary-list {display:grid;gap:5px;max-height:180px;overflow-y:auto;overscroll-behavior:contain}
.mm-plan-summary-list > div {display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px;background:rgba(232,220,199,.1);border-radius:6px;font-size:12px;overflow-wrap:anywhere}
.mm-plan-summary-list > div > span {min-width:0}
.mm-plan-summary-list button {display:grid;place-items:center;flex-shrink:0;width:26px;height:26px;border:0;background:transparent;color:#f1e6d5;cursor:pointer}
.mm-plan-summary-empty,.mm-plan-summary-note {font-size:12px;color:#dec8bf;line-height:1.7}
.mm-plan-side-submit {width:100%;margin-top:21px;background:#e8dcc7;color:#481b2b;border-color:#e8dcc7}
.mm-plan-side-submit:hover:not(:disabled) {background:#f4e9d8}
.mm-plan-summary-note {margin-top:15px}
.mm-plan-help {display:flex;align-items:center;gap:8px;color:#f1e6d5;border-top:1px solid rgba(232,220,199,.22);padding-top:16px;margin-top:17px;font-size:12px}
.mm-plan-state {display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;min-height:100px;text-align:center;color:#735e55;font-size:13px;line-height:1.6}
.mm-plan-error {background:#f3dada;color:#943535;border-radius:8px;padding:13px;margin-top:15px;font-size:13px;line-height:1.6}
.mm-plan-error p + button {margin-top:10px}
.mm-plan-success {min-height:320px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:48px 20px;gap:18px}
.mm-plan-success > svg {color:#28804e}
.mm-plan-success p {max-width:520px;color:#735e55;line-height:1.7}
.mm-plan-success-actions {display:flex;justify-content:center;flex-wrap:wrap;gap:12px}
.mm-plan-footer {display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:#29111c;color:#d8c1b5;padding:25px max(24px,calc((100% - 1180px)/2));font-size:11px}
.mm-plan-footer span:first-child {letter-spacing:1.5px;color:#e8dcc7}
.mm-plan-spin {animation:mmPlanSpin .9s linear infinite}
@keyframes mmPlanSpin {to {transform:rotate(360deg)}}
@media(max-width:950px) {
  .mm-plan-layout {grid-template-columns:minmax(0,1fr)}
  .mm-plan-summary {position:static}
  .mm-plan-side-submit {display:none}
}
@media(max-width:550px) {
  .mm-plan-wrap,.mm-plan-header-inner {width:calc(100% - 28px)}
  .mm-plan-header-inner {min-height:65px;gap:10px}
  .mm-plan-monogram {width:36px;height:36px;font-size:18px}
  .mm-plan-brand {gap:8px}
  .mm-plan-brand strong {font-size:10px;letter-spacing:1px}
  .mm-plan-brand small {font-size:8px}
  .mm-plan-back {font-size:11px;gap:4px}
  .mm-plan-hero {padding:32px 0 35px}
  .mm-plan-hero h1 {font-size:36px}
  .mm-plan-hero p {font-size:13px}
  .mm-plan-layout {gap:18px;padding-block:18px 36px}
  .mm-plan-card {padding:19px}
  .mm-plan-section-head h2,.mm-plan-summary h2 {font-size:23px}
  .mm-plan-fields,.mm-plan-service-grid {grid-template-columns:minmax(0,1fr)}
  .mm-plan-event-options {grid-template-columns:repeat(2,minmax(0,1fr))}
  .mm-plan-summary {padding:21px}
}
@media(prefers-reduced-motion:reduce) {
  .mm-plan-spin {animation:none}
  .mm-plan-event-option,.mm-plan-service-option,.mm-plan-primary {transition:none}
}
  .mm-plan-hero .mm-plan-wrap {
  text-align: center;
}

.mm-plan-hero p {
  margin: 0 auto;
}

@media (max-width: 550px) {
  .mm-plan-layout {
    width: calc(100% - 28px);
    padding: 18px 0 36px;
  }
}
  /* ENQUIRY BACKGROUND WAVES */

.mm-plan {
  position: relative;
  isolation: isolate;
}

.mm-plan-wave-background {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
}

.mm-plan-wave-side {
  position: absolute;
  top: 0;
  bottom: 0;
  width: clamp(0px, calc((100% - 900px) / 2), 500px);
  overflow: hidden;
}

.mm-plan-wave-left {
  left: 0;
}

.mm-plan-wave-right {
  right: 0;
}

.mm-plan-wave-side span {
  position: absolute;
  width: 700px;
  height: 350px;
  border: 1.5px solid rgba(113, 59, 77, 0.24);
  border-radius: 50%;
  animation: mmPlanWaveFlow 12s ease-in-out
    infinite alternate;
}

.mm-plan-wave-left span {
  left: -490px;
  top: 30%;
}

.mm-plan-wave-right span {
  right: -490px;
  top: 45%;
  animation-direction: alternate-reverse;
}

.mm-plan-wave-side span:nth-child(2) {
  margin-top: 22px;
  animation-delay: -4s;
}

.mm-plan-wave-side span:nth-child(3) {
  margin-top: 44px;
  animation-delay: -8s;
}

@keyframes mmPlanWaveFlow {
  0% {
    transform: translate(0, 0) rotate(-20deg);
  }

  50% {
    transform: translate(15px, -25px) rotate(-15deg);
  }

  100% {
    transform: translate(-10px, 12px) rotate(-25deg);
  }
}

/* KEEP WAVES AWAY FROM MOBILE CONTENT */

@media (max-width: 1000px) {
  .mm-plan-wave-background {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mm-plan-wave-side span {
    animation: none;
  }
}
`;
