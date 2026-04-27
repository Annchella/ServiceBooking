import { useState } from "react";
import Notice from "../components/Notice";

const faqs = [
  {
    question: "How do I book a service?",
    answer: "Simply browse our service providers, select one that fits your needs, and fill out the booking form with your address and preferred time slot."
  },
  {
    question: "Can I choose a specific worker?",
    answer: "Yes! When booking, you can select a specific worker from the available team members if you have a preference."
  },
  {
    question: "How do I cancel a booking?",
    answer: "Go to My Bookings, find the booking you want to cancel, and use the cancel button. Please cancel at least 2 hours before the scheduled time."
  },
  {
    question: "What payment methods are accepted?",
    answer: "Currently, we accept cash on delivery payment after the service is completed. Online payment options are coming soon."
  },
  {
    question: "How do I update my profile?",
    answer: "Click on your profile name in the navigation bar and use the Edit button to update your name, phone number, and location."
  },
  {
    question: "Are the service providers verified?",
    answer: "Yes, all our service providers undergo a strict verification process including background checks and quality assessments."
  }
];

const contactInfo = {
  email: "support@ohoman.com",
  phone: "+1 234 567 890",
  hours: "24/7"
};

export default function HelpPage() {
  const [notice, setNotice] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  function toggleFaq(index) {
    setOpenFaq(openFaq === index ? null : index);
  }

  function updateField(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice({ tone: "success", message: "Message sent! We'll get back to you within 24 hours." });
    setForm({ name: "", email: "", subject: "", message: "" });
  }

  return (
    <section className="help-layout animate-fade">
      <Notice
        tone={notice?.tone || "info"}
        message={notice?.message}
        onDismiss={() => setNotice(null)}
      />

      <div className="section-head" style={{ marginBottom: "60px" }}>
        <h1 style={{ fontSize: "3.5rem" }}>Support Center</h1>
        <p>How can we assist you today?</p>
      </div>

      <div className="provider-split">
        <div className="provider-details-column">
          <article className="panel-card glass animate-slide">
            <div className="panel-head" style={{ marginBottom: "32px" }}>
              <h2>Common Questions</h2>
            </div>

            <div className="faq-list">
              {faqs.map((faq, index) => (
                <div 
                  key={index} 
                  className={`faq-item glass ${openFaq === index ? "open" : ""}`}
                  style={{ marginBottom: "12px", borderRadius: "12px", border: "var(--glass-border)" }}
                >
                  <button 
                    className="faq-question"
                    type="button"
                    onClick={() => toggleFaq(index)}
                    style={{ background: "transparent", padding: "20px" }}
                  >
                    <span style={{ fontWeight: 600 }}>{faq.question}</span>
                    <span className="faq-toggle" style={{ color: "var(--brand)" }}>{openFaq === index ? "−" : "+"}</span>
                  </button>
                  {openFaq === index && (
                    <p className="faq-answer" style={{ padding: "0 20px 20px", color: "var(--ink-muted)", fontSize: "0.95rem" }}>{faq.answer}</p>
                  )}
                </div>
              ))}
            </div>
          </article>
        </div>

        <div className="booking-column">
          <article className="panel-card glass animate-slide">
            <div className="panel-head" style={{ marginBottom: "32px" }}>
              <h2>Get in Touch</h2>
            </div>

            <div className="contact-info" style={{ gap: "12px", marginBottom: "32px" }}>
              {[
                { icon: "📧", label: "Email", value: contactInfo.email },
                { icon: "📞", label: "Phone", value: contactInfo.phone },
                { icon: "🕐", label: "Hours", value: contactInfo.hours }
              ].map(item => (
                <div className="contact-item glass" key={item.label} style={{ padding: "16px", borderRadius: "12px", border: "var(--glass-border)", display: "flex", alignItems: "center", gap: "16px" }}>
                  <span style={{ fontSize: "1.5rem" }}>{item.icon}</span>
                  <div>
                    <strong style={{ fontSize: "0.8rem", display: "block", color: "var(--ink-muted)" }}>{item.label}</strong>
                    <span style={{ fontWeight: 600 }}>{item.value}</span>
                  </div>
                </div>
              ))}
            </div>

            <form className="help-form" onSubmit={handleSubmit}>
              <div style={{ marginBottom: "16px" }}>
                <label className="field-label">Name</label>
                <input
                  className="field-input"
                  value={form.name}
                  onChange={e => updateField("name", e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div style={{ marginBottom: "16px" }}>
                <label className="field-label">Email</label>
                <input
                  className="field-input"
                  type="email"
                  value={form.email}
                  onChange={e => updateField("email", e.target.value)}
                  placeholder="your@email.com"
                />
              </div>
              <div style={{ marginBottom: "24px" }}>
                <label className="field-label">Message</label>
                <textarea
                  className="field-input field-textarea"
                  value={form.message}
                  onChange={e => updateField("message", e.target.value)}
                  placeholder="How can we help?"
                  rows={4}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                Send Request
              </button>
            </form>
          </article>
        </div>
      </div>
    </section>
  );
}