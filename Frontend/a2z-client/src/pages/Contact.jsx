import { useState } from "react";
import "./Contact.css";

const STORE_PHONE = "918651567040";

function Contact() {
  const [form, setForm] = useState({ name: "", mobile: "", subject: "", message: "" });

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = [
      "Hello A2Z Cosmetic & Bangle Store,",
      `Name: ${form.name}`,
      `Mobile: ${form.mobile}`,
      `Subject: ${form.subject || "General enquiry"}`,
      `Message: ${form.message}`,
    ].join("\n");
    window.open(`https://wa.me/${STORE_PHONE}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="a2z-contact-page">
      <section className="a2z-contact-hero">
        <span className="a2z-contact-eyebrow">WE ARE HERE TO HELP</span>
        <h1>Contact <span>A2Z</span></h1>
        <p>Have a question about our cosmetics, bangles or jewellery? Send us a message. We would love to help.</p>
      </section>

      <section className="a2z-contact-wrap container">
        <div className="a2z-contact-info">
          <span className="a2z-contact-eyebrow">GET IN TOUCH</span>
          <h2>Let's talk about what you need.</h2>
          <p className="a2z-contact-muted">Reach out to our store using the details below.</p>

          <a className="a2z-contact-info-card" href="tel:+918651567040">
            <span className="a2z-contact-icon">☎</span>
            <span><small>Call us</small><strong>8651567040</strong></span>
          </a>
          <a className="a2z-contact-info-card" href="tel:+918002006337">
            <span className="a2z-contact-icon">☎</span>
            <span><small>Alternate number</small><strong>8002006337</strong></span>
          </a>
          <a className="a2z-contact-info-card" href="https://wa.me/918651567040" target="_blank" rel="noreferrer">
            <span className="a2z-contact-icon">◉</span>
            <span><small>WhatsApp</small><strong>Chat with us</strong></span>
          </a>
          <div className="a2z-contact-info-card">
            <span className="a2z-contact-icon">⌖</span>
            <span><small>Visit our store</small><strong>Jankinagar Bazar, Sikandar Market, Siwan, Bihar</strong></span>
          </div>
        </div>

        <form className="a2z-contact-form" onSubmit={handleSubmit}>
          <h2>Send us a message</h2>
          <p className="a2z-contact-muted">Fill in the details and continue on WhatsApp.</p>

          <label htmlFor="contact-name">Your name</label>
          <input id="contact-name" name="name" value={form.name} onChange={updateField} placeholder="Enter your name" required />

          <label htmlFor="contact-mobile">Mobile number</label>
          <input id="contact-mobile" name="mobile" type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength="10" value={form.mobile} onChange={updateField} placeholder="10-digit mobile number" required />

          <label htmlFor="contact-subject">Subject</label>
          <select id="contact-subject" name="subject" value={form.subject} onChange={updateField}>
            <option value="">Select a subject</option>
            <option>Product enquiry</option>
            <option>Order status</option>
            <option>Return or exchange</option>
            <option>Other</option>
          </select>

          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows="5" value={form.message} onChange={updateField} placeholder="Write your message..." required />

          <button type="submit">Send Message on WhatsApp <span>↗</span></button>
          <small className="a2z-contact-note">Your message will open in WhatsApp. It will not be sent until you press Send there.</small>
        </form>
      </section>

      <section className="a2z-contact-map container">
        <div className="a2z-contact-map-heading">
          <span className="a2z-contact-eyebrow">FIND US</span>
          <h2>Visit Our Store</h2>
          <p>Jankinagar Bazar, Sikandar Market, Siwan, Bihar</p>
        </div>
        <div className="a2z-contact-map-frame">
          <iframe
            title="A2Z Cosmetic & Bangle Store location map"
            src="https://www.google.com/maps?q=Jankinagar%20Bazar%2C%20Sikandar%20Market%2C%20Siwan%2C%20Bihar&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
        <a
          className="a2z-contact-directions"
          href="https://www.google.com/maps/search/?api=1&query=26.205238, 84.646035"
          target="_blank"
          rel="noreferrer"
        >Get Directions ↗</a>
      </section>
    </main>
  );
}

export default Contact;
