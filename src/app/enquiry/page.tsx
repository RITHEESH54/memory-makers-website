
"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Sparkles,
  CalendarDays,
  MapPin,
  PartyPopper,
  ShieldCheck,
  Clock3,
  Mail,
  Star,
} from "lucide-react";

type PublicService = {
  id: string;
  name: string;
  category: string;
};

const serviceCategories = [
  { key: "games", label: "Games" },
  { key: "photos", label: "Photos" },
  { key: "gifts", label: "Gifts" },
];

export default function EnquiryPage() {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [services, setServices] = useState<PublicService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Load active services from PostgreSQL
  useEffect(() => {
    async function loadServices() {
      try {
        setServicesError("");

        const response = await fetch("/api/public/services", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load available experiences.");
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("The services response is invalid.");
        }

        setServices(data as PublicService[]);
      } catch (error) {
        console.error("Enquiry services loading error:", error);

        setServicesError(
          error instanceof Error
            ? error.message
            : "Unable to load available experiences."
        );
      } finally {
        setServicesLoading(false);
      }
    }

    loadServices();
  }, []);

  function toggleService(service: string) {
    setSelectedServices((current) =>
      current.includes(service)
        ? current.filter((item) => item !== service)
        : [...current, service]
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email"),
      eventType: formData.get("eventType"),
      eventDate: formData.get("eventDate"),
      location: formData.get("location"),
      venue: formData.get("venue"),
      address: formData.get("address"),
      selectedServices,
      message: formData.get("message"),
    };

    try {
      setSubmitting(true);
      setErrorMessage("");
      setSubmitted(false);

      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Enquiry submission failed."
        );
      }

      form.reset();
      setSelectedServices([]);
      setSubmitted(true);

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grand-enquiry-page">
      <div className="enquiry-ambient ambient-one" />
      <div className="enquiry-ambient ambient-two" />
      <div className="enquiry-ambient ambient-three" />

      <div className="enquiry-grain" />

      <header className="grand-enquiry-header">
        <Link href="/" className="enquiry-brand">
          <span className="brand-monogram">MM</span>
          <span className="brand-copy">
            <strong>MEMORY MAKERS</strong>
            <small>CRAFTING EXPERIENCES</small>
          </span>
        </Link>

        <Link href="/" className="enquiry-back">
          <ArrowLeft size={15} />
          <span>Back to Home</span>
        </Link>
      </header>

      <section className="grand-enquiry-hero">
        <div className="hero-glow" />

        <div className="hero-content">
          <div className="hero-tag">
            <span className="tag-line" />
            <Sparkles size={13} />
            <span>LET'S CREATE SOMETHING BEAUTIFUL</span>
            <span className="tag-line" />
          </div>

          <h1>
            Every great
            <br />
            celebration begins
            <br />
            with a <span>memory.</span>
          </h1>

          <p>
            Tell us about the moments you want to create.
            Together, let's make your celebration truly unforgettable.
          </p>

          <div className="hero-decoration">
            <span />
            <Star size={13} />
            <span />
          </div>
        </div>

        <div className="hero-floating-note">
          <Sparkles size={16} />
          <div>
            <strong>Made memorable.</strong>
            <small>Designed around you.</small>
          </div>
        </div>
      </section>

      <section className="grand-enquiry-layout">
        <div className="enquiry-main-column">
          {submitted && (
            <div className="enquiry-success">
              <div className="success-icon">
                <Check size={24} />
              </div>

              <div>
                <h3>Your enquiry has been received!</h3>
                <p>
                  Thank you for choosing Memory Makers.
                  Our team will contact you to discuss your celebration.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
                aria-label="Dismiss success message"
              >
                ×
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="enquiry-error">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grand-enquiry-form">
            <div className="form-intro">
              <p className="form-kicker">
                YOUR PERSONAL CELEBRATION PLAN
              </p>

              <h2>Let's plan your experience.</h2>

              <p>
                A few details will help us create something
                special just for you.
              </p>
            </div>

            {/* SECTION 01 */}
            <div className="grand-form-section">
              <div className="section-heading">
                <div className="section-number">01</div>

                <div>
                  <p>FIRST, A LITTLE INTRODUCTION</p>
                  <h2>Let's get to know you.</h2>
                </div>
              </div>

              <div className="grand-form-grid">
                <label className="grand-field">
                  <span>FULL NAME <i>*</i></span>
                  <input
                    name="name"
                    type="text"
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </label>

                <label className="grand-field">
                  <span>MOBILE NUMBER <i>*</i></span>
                  <input
                    name="phone"
                    type="tel"
                    placeholder="+91 XXXXX XXXXX"
                    autoComplete="tel"
                    required
                  />
                </label>

                <label className="grand-field full-field">
                  <span>EMAIL ADDRESS</span>
                  <input
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </label>
              </div>
            </div>

            {/* SECTION 02 */}
            <div className="grand-form-section">
              <div className="section-heading">
                <div className="section-number">02</div>

                <div>
                  <p>THE BIG OCCASION</p>
                  <h2>What's the celebration?</h2>
                </div>
              </div>

              <div className="grand-form-grid">
                <label className="grand-field">
                  <span>EVENT TYPE <i>*</i></span>

                  <select name="eventType" required defaultValue="">
                    <option value="" disabled>
                      Select event type
                    </option>
                    <option>Wedding</option>
                    <option>Birthday</option>
                    <option>Corporate Event</option>
                    <option>College Event</option>
                    <option>Private Party</option>
                    <option>Other</option>
                  </select>
                </label>

                <label className="grand-field">
                  <span>EVENT DATE <i>*</i></span>
                  <input name="eventDate" type="date" required />
                </label>

                <label className="grand-field">
                  <span>EVENT LOCATION <i>*</i></span>

                  <input
                    name="location"
                    type="text"
                    placeholder="City / Area"
                    required
                  />
                </label>

                <label className="grand-field">
                  <span>VENUE NAME</span>

                  <input
                    name="venue"
                    type="text"
                    placeholder="Name of the venue"
                  />
                </label>

                <label className="grand-field full-field">
                  <span>COMPLETE VENUE ADDRESS</span>

                  <textarea
                    name="address"
                    rows={3}
                    placeholder="Enter the complete venue address..."
                  />
                </label>
              </div>
            </div>

            {/* SECTION 03 */}
            <div className="grand-form-section">
              <div className="section-heading">
                <div className="section-number">03</div>

                <div>
                  <p>MAKE IT EXTRAORDINARY</p>
                  <h2>Choose your experiences.</h2>
                </div>
              </div>

              <p className="selection-intro">
                Choose the experiences you'd love to bring
                to your celebration. Select as many as you need.
              </p>

              {servicesLoading ? (
                <p className="selection-intro">
                  Loading available experiences...
                </p>
              ) : servicesError ? (
                <p className="services-load-error" role="alert">
                  {servicesError} Please refresh the page or contact us
                  for assistance.
                </p>
              ) : (
                serviceCategories.map(({ key, label }) => {
                  const options = services.filter(
                    (service) => service.category.toLowerCase() === key
                  );

                  if (options.length === 0) return null;

                  return (
                    <div className="grand-service-group" key={key}>
                      <div className="service-group-heading">
                        <span />
                        <h3>{label}</h3>
                      </div>

                      <div className="grand-selection-grid">
                        {options.map((service) => {
                          const selected = selectedServices.includes(
                            service.name
                          );

                          return (
                            <button
                              type="button"
                              key={service.id}
                              className={`grand-selection-option ${
                                selected ? "selected" : ""
                              }`}
                              onClick={() => toggleService(service.name)}
                              aria-pressed={selected}
                            >
                              <span className="selection-box">
                                {selected && <Check size={12} />}
                              </span>

                              <span>{service.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}

              {!servicesLoading &&
                !servicesError &&
                services.length === 0 && (
                  <p className="selection-intro">
                    No experiences are currently available.
                    Please check back soon.
                  </p>
                )}

              <div className="selection-summary">
                <Sparkles size={15} />
                <span>
                  {selectedServices.length} experience(s) selected
                </span>
              </div>
            </div>

            {/* SECTION 04 */}
            <div className="grand-form-section last-section">
              <div className="section-heading">
                <div className="section-number">04</div>

                <div>
                  <p>THE LITTLE DETAILS</p>
                  <h2>Tell us a little more.</h2>
                </div>
              </div>

              <label className="grand-field">
                <span>ADDITIONAL REQUESTS</span>

                <textarea
                  name="message"
                  rows={5}
                  placeholder="Share your ideas, special requests or anything else you'd like us to know..."
                />
              </label>
            </div>

            <input
              type="hidden"
              name="selectedServices"
              value={selectedServices.join(", ")}
            />

            <button
              type="submit"
              className="grand-submit-button"
              disabled={submitting}
            >
              <span>
                {submitting
                  ? "SENDING YOUR ENQUIRY..."
                  : "SUBMIT YOUR ENQUIRY"}
              </span>

              <ArrowUpRight size={19} />
              <div className="submit-shine" />
            </button>

            <p className="grand-disclaimer">
              <ShieldCheck size={14} />
              Your information is shared securely with our team.
              Submitting an enquiry does not confirm a booking.
            </p>
          </form>
        </div>

        {/* EXPERIENCE SIDEBAR */}
        <aside className="enquiry-side-column">
          <div className="experience-card">
            <div className="experience-card-glow" />

            <p className="side-eyebrow">
              THE MEMORY MAKERS PROMISE
            </p>

            <div className="side-star">
              <Sparkles size={26} />
            </div>

            <h2>
              Not just an event.
              <br />
              A <span>feeling.</span>
            </h2>

            <p className="side-description">
              From exciting experiences to personalised keepsakes,
              we bring the little details together to make
              every celebration special.
            </p>

            <div className="side-divider" />

            <div className="side-feature">
              <CalendarDays size={19} />
              <div>
                <strong>Made for your occasion</strong>
                <small>Every event deserves something special.</small>
              </div>
            </div>

            <div className="side-feature">
              <PartyPopper size={19} />
              <div>
                <strong>Experiences worth sharing</strong>
                <small>Fun, creativity and unforgettable moments.</small>
              </div>
            </div>

            <div className="side-feature">
              <MapPin size={19} />
              <div>
                <strong>Planned around your venue</strong>
                <small>Tell us where your celebration happens.</small>
              </div>
            </div>

            <div className="side-divider" />

            <div className="side-bottom-note">
              <Star size={14} />
              <span>LET'S CREATE BEAUTIFUL MEMORIES</span>
            </div>
          </div>

          <div className="side-help-card">
            <div className="help-icon">
              <Mail size={19} />
            </div>

            <h3>Have a question?</h3>

            <p>
              Our team is ready to help you plan
              your perfect experience.
            </p>

            <Link href="/#contact">
              Get in Touch
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="side-assurance">
            <div>
              <Clock3 size={17} />
              <span>We'll be in touch to discuss your plans.</span>
            </div>

            <div>
              <ShieldCheck size={17} />
              <span>Your enquiry is handled with care.</span>
            </div>
          </div>
        </aside>
      </section>

      <footer className="grand-enquiry-footer">
        <span>MEMORY MAKERS</span>
        <span>CRAFTING EXPERIENCES · CREATING MEMORIES</span>
        <span>© {new Date().getFullYear()}</span>
      </footer>

      <style jsx>{`
        .grand-enquiry-page {
          --burgundy: #542633;
          --burgundy-dark: #210f17;
          --cream: #f7f0e9;
          --gold: #c8a47c;
          --muted: #a18b80;
          min-height: 100vh;
          background:
            radial-gradient(
              ellipse at 50% 5%,
              rgba(115, 65, 76, .19),
              transparent 40%
            ),
            linear-gradient(
              145deg,
              #211117 0%,
              #301722 42%,
              #1e1117 100%
            );
          color: #f8eee6;
          position: relative;
          overflow: hidden;
          isolation: isolate;
        }

        .enquiry-ambient {
          position: absolute;
          width: 480px;
          height: 480px;
          border-radius: 50%;
          filter: blur(110px);
          opacity: .2;
          pointer-events: none;
          z-index: -1;
          animation: ambientMove 13s ease-in-out infinite alternate;
        }

        .ambient-one {
          top: 180px;
          left: -240px;
          background: #a45c72;
        }

        .ambient-two {
          top: 650px;
          right: -260px;
          background: #c69b70;
          animation-delay: -5s;
        }

        .ambient-three {
          bottom: -200px;
          left: 35%;
          background: #713b63;
          animation-delay: -8s;
        }

        .enquiry-grain {
          position: absolute;
          inset: 0;
          opacity: .12;
          pointer-events: none;
          z-index: -1;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.17'/%3E%3C/svg%3E");
        }

        .grand-enquiry-header {
          height: 88px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(220, 188, 156, .15);
          position: relative;
          z-index: 2;
        }

        .enquiry-brand {
          display: flex;
          align-items: center;
          gap: 13px;
          color: #f6e9dd;
          text-decoration: none;
        }

        .brand-monogram {
          width: 42px;
          height: 42px;
          border: 1px solid rgba(210, 178, 142, .65);
          display: grid;
          place-items: center;
          color: #e0c4a8;
          font-family: Georgia, serif;
          font-size: 20px;
        }

        .brand-copy strong,
        .brand-copy small {
          display: block;
        }

        .brand-copy strong {
          font-size: 11px;
          letter-spacing: 2px;
        }

        .brand-copy small {
          color: #b69d8e;
          font-size: 8px;
          letter-spacing: 2px;
          margin-top: 6px;
        }

        .enquiry-back {
          color: #d9c5b7;
          font-size: 11px;
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 9px;
          transition: color .25s ease;
        }

        .enquiry-back:hover {
          color: #fff;
        }

        .grand-enquiry-hero {
          min-height: 440px;
          display: grid;
          place-items: center;
          text-align: center;
          padding: 76px 20px 90px;
          position: relative;
          overflow: hidden;
        }

        .hero-glow {
          width: 520px;
          height: 230px;
          position: absolute;
          left: 50%;
          top: 40%;
          transform: translate(-50%, -50%);
          background: rgba(190, 130, 107, .16);
          filter: blur(100px);
          pointer-events: none;
        }

        .hero-content {
          position: relative;
          z-index: 1;
          max-width: 850px;
        }

        .hero-tag {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 13px;
          color: #d8b795;
          font-size: 9px;
          letter-spacing: 3px;
          margin-bottom: 29px;
        }

        .hero-tag svg {
          color: #ddb989;
          filter: drop-shadow(0 0 7px rgba(224, 187, 139, .8));
          animation: sparklePulse 2s ease-in-out infinite;
        }

        .tag-line {
          width: 35px;
          height: 1px;
          background: linear-gradient(90deg, transparent, #b99678);
        }

        .hero-tag .tag-line:last-child {
          background: linear-gradient(90deg, #b99678, transparent);
        }

        .grand-enquiry-hero h1 {
          font-family: Georgia, 'Times New Roman', serif;
          font-size: clamp(43px, 6.5vw, 76px);
          font-weight: 400;
          line-height: 1.08;
          letter-spacing: -2px;
          color: #fff4eb;
          margin: 0;
          text-shadow: 0 4px 35px rgba(208, 160, 138, .14);
        }

        .grand-enquiry-hero h1 span {
          color: #d7b28e;
          font-style: italic;
          text-shadow: 0 0 28px rgba(209, 167, 124, .4);
        }

        .grand-enquiry-hero > .hero-content > p {
          max-width: 560px;
          margin: 22px auto 0;
          color: #c7b0a5;
          line-height: 1.9;
          font-size: 13px;
          font-weight: 300;
        }

        .hero-decoration {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 13px;
          color: #d4b38d;
          margin-top: 30px;
        }

        .hero-decoration span {
          width: 32px;
          height: 1px;
          background: linear-gradient(90deg, transparent, #c7a17b);
        }

        .hero-decoration span:last-child {
          background: linear-gradient(90deg, #c7a17b, transparent);
        }

        .hero-floating-note {
          position: absolute;
          right: 7%;
          bottom: 65px;
          display: flex;
          gap: 11px;
          align-items: center;
          padding: 12px 17px;
          border: 1px solid rgba(220, 185, 151, .25);
          background: rgba(255,255,255,.035);
          backdrop-filter: blur(12px);
          border-radius: 8px;
          animation: floatNote 5s ease-in-out infinite;
        }

        .hero-floating-note svg {
          color: #d8b28b;
          filter: drop-shadow(0 0 8px rgba(213, 174, 127, .7));
        }

        .hero-floating-note strong,
        .hero-floating-note small {
          display: block;
        }

        .hero-floating-note strong {
          color: #f4e5d8;
          font-size: 10px;
        }

        .hero-floating-note small {
          color: #b99e8f;
          font-size: 9px;
          margin-top: 4px;
        }

        .grand-enquiry-layout {
          width: min(1200px, calc(100% - 60px));
          margin: 0 auto 100px;
          display: grid;
          grid-template-columns: minmax(0, 1fr) 290px;
          align-items: start;
          gap: 32px;
          position: relative;
          z-index: 2;
        }

        .enquiry-main-column,
        .grand-enquiry-form {
          width: 100%;
          min-width: 0;
          box-sizing: border-box;
        }

        .grand-enquiry-form {
          background: linear-gradient(
            145deg,
            rgba(255,255,255,.98),
            rgba(248,239,230,.98)
          );
          border: 1px solid rgba(224, 192, 163, .55);
          border-radius: 15px;
          padding: 42px;
          color: #362421;
          box-shadow:
            0 25px 75px rgba(0,0,0,.23),
            0 0 38px rgba(198,153,118,.08),
            inset 0 1px 0 rgba(255,255,255,.9);
          position: relative;
          overflow: hidden;
        }

        .grand-enquiry-form::before {
          content: "";
          position: absolute;
          top: 0;
          left: 8%;
          right: 8%;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            #cba37c,
            transparent
          );
          box-shadow: 0 0 14px rgba(202,160,120,.55);
        }

        .form-intro {
          padding-bottom: 27px;
          margin-bottom: 28px;
          border-bottom: 1px solid #e9ddd3;
        }

        .form-kicker {
          color: #a17b65;
          letter-spacing: 2.3px;
          font-size: 9px;
          margin: 0 0 11px;
        }

        .form-intro h2 {
          color: #542633;
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: 29px;
          margin: 0 0 10px;
          line-height: 1.3;
        }

        .form-intro > p:last-child {
          color: #89776e;
          font-size: 12px;
          line-height: 1.7;
          margin: 0;
        }

        .grand-form-section {
          width: 100%;
          box-sizing: border-box;
          padding: 7px 0 34px;
          margin-bottom: 28px;
          border-bottom: 1px solid #e9ddd3;
        }

        .section-heading {
          display: flex;
          align-items: center;
          gap: 17px;
          margin-bottom: 27px;
        }

        .section-number {
          width: 44px;
          height: 44px;
          flex: 0 0 44px;
          display: grid;
          place-items: center;
          border: 1px solid #c9ad96;
          border-radius: 50%;
          color: #81505b;
          font-family: Georgia, serif;
          font-size: 15px;
          background: #f7eee7;
          box-shadow: 0 0 15px rgba(175,125,106,.12);
        }

        .section-heading > div:last-child {
          min-width: 0;
        }

        .section-heading p {
          color: #a07b67;
          font-size: 9px;
          letter-spacing: 2px;
          margin: 0 0 7px;
          line-height: 1.5;
        }

        .section-heading h2 {
          font-family: Georgia, serif;
          font-size: 21px;
          font-weight: 400;
          color: #542633;
          line-height: 1.3;
          margin: 0;
        }

        .grand-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          align-items: start;
          column-gap: 24px;
          row-gap: 25px;
        }

        .grand-field {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          justify-content: flex-start;
          gap: 10px;
          width: 100%;
          min-width: 0;
          margin: 0;
          text-align: left;
        }

        .grand-field > span {
          display: flex;
          align-items: center;
          min-height: 16px;
          margin: 0;
          line-height: 1.5;
          color: #66544a;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1.1px;
          text-align: left;
        }

        .grand-field i {
          color: #a04e5f;
          font-style: normal;
        }

        .grand-field input,
        .grand-field select,
        .grand-field textarea {
          display: block;
          width: 100%;
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
          margin: 0;
          background: #fff;
          border: 1px solid #e3d6cb;
          border-radius: 8px;
          padding: 14px 16px;
          color: #3e2b27;
          font-family: inherit;
          font-size: 13px;
          line-height: 1.5;
          outline: none;
          text-align: left;
          transition:
            border-color .3s ease,
            box-shadow .3s ease,
            background .3s ease,
            transform .3s ease;
        }

        .grand-field input,
        .grand-field select {
          height: 52px;
          min-height: 52px;
          padding-top: 0;
          padding-bottom: 0;
        }

        .grand-field select {
          cursor: pointer;
        }

        .grand-field textarea {
          min-height: 125px;
          resize: vertical;
          line-height: 1.7;
        }

        .grand-field input::placeholder,
        .grand-field textarea::placeholder {
          color: #ac9b91;
        }

        .grand-field input:focus,
        .grand-field select:focus,
        .grand-field textarea:focus {
          border-color: #a8797d;
          background: #fff;
          box-shadow:
            0 0 0 3px rgba(130, 73, 89, .10),
            0 0 20px rgba(185, 126, 117, .16);
          transform: translateY(-1px);
        }

        .grand-form-grid .full-field {
          grid-column: 1 / -1;
          width: 100%;
        }

        .selection-intro {
          color: #8b786e;
          font-size: 12px;
          line-height: 1.8;
          margin: -8px 0 22px;
        }

        .services-load-error {
          color: #9f3e35;
          background: #fff0ed;
          border: 1px solid #edcdc6;
          border-radius: 7px;
          padding: 12px 14px;
          font-size: 11px;
          line-height: 1.7;
        }

        .grand-service-group {
          width: 100%;
          margin-bottom: 28px;
        }

        .service-group-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 15px;
        }

        .service-group-heading > span {
          width: 19px;
          height: 1px;
          background: #bd997d;
        }

        .service-group-heading h3 {
          font-family: Georgia, serif;
          color: #82505b;
          font-size: 15px;
          font-weight: 400;
          margin: 0;
        }

        .grand-selection-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          align-items: stretch;
        }

        .grand-selection-option {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          width: 100%;
          min-width: 0;
          min-height: 52px;
          box-sizing: border-box;
          text-align: left;
          padding: 12px 14px;
          border: 1px solid #e6dcd3;
          border-radius: 7px;
          background: #fffdfb;
          color: #69564e;
          font-family: inherit;
          font-size: 11px;
          line-height: 1.5;
          cursor: pointer;
          transition: all .25s ease;
        }

        .grand-selection-option:hover {
          border-color: #bd9b8b;
          box-shadow: 0 0 13px rgba(180,131,113,.12);
          transform: translateY(-1px);
        }

        .grand-selection-option > span:last-child {
          flex: 1;
          min-width: 0;
          text-align: left;
          overflow-wrap: anywhere;
        }

        .selection-box {
          width: 18px;
          height: 18px;
          flex: 0 0 18px;
          display: grid;
          place-items: center;
          border: 1px solid #cdbdb2;
          border-radius: 4px;
          color: white;
          transition: all .25s ease;
        }

        .grand-selection-option.selected {
          border-color: #966775;
          color: #542633;
          background: linear-gradient(115deg, #f9f0e9, #f4e8e1);
          box-shadow:
            0 0 0 1px rgba(135, 76, 91, .08),
            0 0 16px rgba(155, 102, 112, .12);
        }

        .grand-selection-option.selected .selection-box {
          background: #754452;
          border-color: #754452;
          box-shadow: 0 0 10px rgba(117,68,82,.35);
        }

        .selection-summary {
          display: flex;
          align-items: center;
          gap: 9px;
          background: #f5ebe3;
          color: #81505b;
          border: 1px solid #ead9cd;
          border-radius: 7px;
          padding: 12px 15px;
          font-size: 11px;
        }

        .selection-summary svg {
          color: #ac825f;
          filter: drop-shadow(0 0 5px rgba(184,142,98,.35));
        }

        .last-section {
          border-bottom: none;
          padding-bottom: 4px;
          margin-bottom: 20px;
        }

        .last-section > .grand-field {
          width: 100%;
        }

        .grand-submit-button {
          width: 100%;
          min-height: 58px;
          position: relative;
          overflow: hidden;
          border: 1px solid #82505b;
          border-radius: 7px;
          background: linear-gradient(105deg, #47202c, #743e4d, #47202c);
          background-size: 200% 100%;
          color: #fff5eb;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          font-family: inherit;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 2px;
          cursor: pointer;
          box-shadow:
            0 8px 25px rgba(78,34,49,.24),
            0 0 20px rgba(190,142,108,.12);
          transition: transform .3s ease, box-shadow .3s ease;
        }

        .grand-submit-button > span,
        .grand-submit-button > svg {
          position: relative;
          z-index: 2;
        }

        .grand-submit-button:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow:
            0 12px 30px rgba(78,34,49,.34),
            0 0 24px rgba(213,168,119,.34);
          animation: buttonShimmer 2.5s ease infinite;
        }

        .grand-submit-button:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .submit-shine {
          position: absolute;
          top: -40%;
          left: -45%;
          width: 25%;
          height: 180%;
          transform: rotate(25deg);
          background: rgba(255,255,255,.14);
          filter: blur(10px);
          transition: left .7s ease;
        }

        .grand-submit-button:hover .submit-shine {
          left: 125%;
        }

        .grand-disclaimer {
          display: flex;
          justify-content: center;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
          color: #9b897f;
          font-size: 9px;
          text-align: center;
          line-height: 1.8;
          margin: 18px auto 0;
          max-width: 550px;
        }

        .grand-disclaimer svg {
          color: #a47c68;
          flex-shrink: 0;
        }

        .enquiry-success,
        .enquiry-error {
          padding: 17px;
          border-radius: 10px;
          margin-bottom: 20px;
        }

        .enquiry-success {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          color: #2e6441;
          background: #edf5ed;
          border: 1px solid #cbded0;
        }

        .success-icon {
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #d7ead9;
          display: grid;
          place-items: center;
        }

        .enquiry-success h3 {
          font-size: 13px;
          margin: 2px 0 5px;
        }

        .enquiry-success p {
          font-size: 11px;
          line-height: 1.6;
          margin: 0;
        }

        .enquiry-success > button {
          margin-left: auto;
          background: transparent;
          border: none;
          font-size: 21px;
          color: #53745d;
          cursor: pointer;
        }

        .enquiry-error {
          background: #fff0ed;
          border: 1px solid #edcdc6;
          color: #9f3e35;
          font-size: 12px;
        }

        .enquiry-side-column {
          width: 100%;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 18px;
          position: sticky;
          top: 25px;
        }

        .experience-card {
          position: relative;
          overflow: hidden;
          padding: 33px 26px 25px;
          border: 1px solid rgba(207,171,136,.38);
          border-radius: 12px;
          background: linear-gradient(150deg, rgba(103,53,68,.72), rgba(43,23,32,.96));
          box-shadow:
            0 18px 45px rgba(0,0,0,.22),
            inset 0 1px 0 rgba(255,255,255,.07);
        }

        .experience-card-glow {
          position: absolute;
          width: 200px;
          height: 200px;
          right: -80px;
          top: -90px;
          background: rgba(210,163,112,.22);
          filter: blur(55px);
          pointer-events: none;
        }

        .side-eyebrow {
          position: relative;
          color: #d9b895;
          font-size: 8px;
          letter-spacing: 2px;
          line-height: 1.7;
          margin: 0 0 24px;
        }

        .side-star {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          color: #e2c09a;
          border: 1px solid rgba(222,188,149,.43);
          border-radius: 50%;
          background: rgba(255,255,255,.035);
          box-shadow: 0 0 23px rgba(218,172,129,.15);
          margin-bottom: 22px;
          animation: sparklePulse 3s ease-in-out infinite;
        }

        .experience-card h2 {
          position: relative;
          font-family: Georgia, serif;
          font-size: 29px;
          line-height: 1.3;
          font-weight: 400;
          color: #fff1e6;
          margin: 0;
        }

        .experience-card h2 span {
          color: #d9b18b;
          font-style: italic;
        }

        .side-description {
          color: #ccb6aa;
          font-size: 11px;
          line-height: 1.9;
          margin: 15px 0 25px;
        }

        .side-divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(213,179,146,.45), transparent);
          margin: 21px 0;
        }

        .side-feature {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin: 17px 0;
        }

        .side-feature > svg {
          color: #dbb38e;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .side-feature strong,
        .side-feature small {
          display: block;
        }

        .side-feature strong {
          color: #f1ded1;
          font-size: 10px;
          font-weight: 500;
        }

        .side-feature small {
          color: #bca297;
          font-size: 9px;
          line-height: 1.6;
          margin-top: 5px;
        }

        .side-bottom-note {
          color: #dbb894;
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 8px;
          letter-spacing: 1.4px;
        }

        .side-help-card {
          padding: 23px;
          background: linear-gradient(135deg, #f9f0e8, #efdfd2);
          border: 1px solid #d6bba4;
          border-radius: 10px;
          color: #542633;
          box-shadow: 0 0 24px rgba(194,143,109,.1);
        }

        .help-icon {
          width: 37px;
          height: 37px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          color: #744451;
          border: 1px solid #d5b9a4;
        }

        .side-help-card h3 {
          font-family: Georgia, serif;
          font-size: 20px;
          font-weight: 400;
          margin: 15px 0 8px;
        }

        .side-help-card p {
          color: #846c61;
          font-size: 10px;
          line-height: 1.8;
          margin: 0 0 15px;
        }

        .side-help-card a {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #623441;
          text-decoration: none;
          font-size: 10px;
          font-weight: 600;
          border-bottom: 1px solid #b99987;
          padding-bottom: 4px;
        }

        .side-assurance {
          padding: 8px 4px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .side-assurance > div {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #bca89d;
          font-size: 9px;
          line-height: 1.6;
        }

        .side-assurance svg {
          color: #d5af89;
          flex-shrink: 0;
        }

        .grand-enquiry-footer {
          min-height: 72px;
          padding: 20px 7%;
          border-top: 1px solid rgba(220,188,156,.15);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          color: #bba397;
          font-size: 8px;
          letter-spacing: 2px;
        }

        .grand-enquiry-footer span:first-child {
          color: #e5cdb8;
          font-weight: 600;
        }

        @keyframes ambientMove {
          from { transform: translate(0, 0) scale(1); }
          to { transform: translate(45px, 30px) scale(1.17); }
        }

        @keyframes sparklePulse {
          0%, 100% {
            opacity: .8;
            filter: drop-shadow(0 0 3px rgba(224,187,139,.3));
          }
          50% {
            opacity: 1;
            filter: drop-shadow(0 0 11px rgba(224,187,139,.85));
          }
        }

        @keyframes floatNote {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }

        @keyframes buttonShimmer {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        /* TABLET */

        @media (max-width: 1000px) {
          .grand-enquiry-layout {
            width: calc(100% - 44px);
            grid-template-columns: minmax(0, 1fr) 265px;
            gap: 20px;
          }

          .grand-enquiry-form {
            padding: 28px 24px;
          }
        }

        /* MOBILE */

        @media (max-width: 760px) {
          .grand-enquiry-layout {
            width: min(650px, calc(100% - 32px));
            grid-template-columns: minmax(0, 1fr);
            gap: 25px;
          }

          .enquiry-side-column {
            position: static;
            width: 100%;
          }

          .experience-card {
            grid-row: auto;
          }

          .hero-floating-note {
            display: none;
          }

          .grand-enquiry-hero {
            min-height: 390px;
            padding-top: 65px;
          }
        }

        @media (max-width: 550px) {
          .grand-enquiry-header {
            height: 72px;
            padding: 0 5%;
          }

          .brand-monogram {
            width: 35px;
            height: 35px;
            font-size: 17px;
          }

          .brand-copy strong {
            font-size: 9px;
          }

          .brand-copy small {
            font-size: 7px;
          }

          .enquiry-back {
            font-size: 10px;
          }

          .grand-enquiry-hero {
            min-height: 350px;
            padding: 62px 18px 65px;
          }

          .hero-tag {
            gap: 7px;
            font-size: 7px;
            letter-spacing: 1.8px;
          }

          .tag-line {
            width: 19px;
          }

          .grand-enquiry-hero h1 {
            font-size: clamp(39px, 10vw, 54px);
            letter-spacing: -1.2px;
          }

          .grand-enquiry-hero > .hero-content > p {
            font-size: 11px;
          }

          .grand-enquiry-layout {
            width: calc(100% - 26px);
            margin-bottom: 65px;
          }

          .grand-enquiry-form {
            padding: 24px 17px;
            border-radius: 11px;
          }

          .form-intro h2 {
            font-size: 25px;
          }

          .grand-form-grid,
          .grand-selection-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 18px;
          }

          .grand-form-grid .full-field {
            grid-column: auto;
          }

          .section-heading {
            gap: 11px;
          }

          .section-heading h2 {
            font-size: 18px;
          }

          .section-number {
            width: 35px;
            height: 35px;
            flex-basis: 35px;
          }

          .enquiry-side-column {
            display: flex;
          }

          .grand-enquiry-footer {
            justify-content: center;
            text-align: center;
            flex-direction: column;
            gap: 10px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .enquiry-ambient,
          .hero-tag svg,
          .hero-floating-note,
          .side-star {
            animation: none;
          }

          .grand-enquiry-page *,
          .grand-enquiry-page *::before,
          .grand-enquiry-page *::after {
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
