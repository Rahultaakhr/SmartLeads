// src/pages/Home.jsx
import Navbar   from '../components/Navbar'
import LeadForm from '../components/LeadForm'

export default function Home() {
  return (
    <>
      <Navbar />

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <span className="badge-pill">🚀 AI-Powered Lead Management</span>
          <h1>Never Miss a <span className="highlight">Customer Lead</span> Again</h1>
          <p>SmartLeads automatically captures, saves, and follows up with your potential customers — so you can focus on your business.</p>
          <div className="hero-stats">
            <div className="hero-stat"><span>⚡</span><p>Instant Follow-Up</p></div>
            <div className="hero-stat"><span>🤖</span><p>AI Emails</p></div>
            <div className="hero-stat"><span>📊</span><p>Live Dashboard</p></div>
          </div>
        </div>
        <div className="hero-form">
          <LeadForm />
        </div>
      </section>

      {/* FEATURES */}
      <section className="features">
        <h2>How SmartLeads Works</h2>
        <div className="features-grid">
          {[
            { icon: '📋', title: 'Lead Capture',    desc: 'Customer fills the smart form. All data is instantly captured and validated.' },
            { icon: '⚡', title: 'Auto Save & Email', desc: 'Lead saved to Google Sheets and a thank-you email sent automatically.' },
            { icon: '📊', title: 'Dashboard Tracking', desc: 'View all leads in real-time. Track status, send follow-ups, view analytics.' },
            { icon: '🤖', title: 'AI Follow-Up',    desc: 'Generate personalized follow-up emails using Claude AI instantly.' },
          ].map(f => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <p>⚡ SmartLeads — BCA Major Project | Rahul | Roll No. 233032220051 | CRM Jat College, Haryana | GJU Hisar</p>
      </footer>
    </>
  )
}
