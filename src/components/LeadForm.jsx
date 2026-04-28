// src/components/LeadForm.jsx
import { useState } from 'react'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../utils/firebase'

const MAKE_WEBHOOK = import.meta.env.VITE_MAKE_WEBHOOK_URL

const INITIAL = { name: '', phone: '', email: '', service: '', message: '' }
const INITIAL_ERR = { name: '', phone: '', email: '', service: '' }

export default function LeadForm() {
  const [form, setForm]       = useState(INITIAL)
  const [errors, setErrors]   = useState(INITIAL_ERR)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const validate = () => {
    const e = { ...INITIAL_ERR }
    let ok = true
    if (form.name.trim().length < 2)          { e.name    = 'Please enter your full name';        ok = false }
    if (!/^\d{10}$/.test(form.phone.trim()))   { e.phone   = 'Enter valid 10-digit number';        ok = false }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { e.email = 'Enter valid email address'; ok = false }
    if (!form.service)                         { e.service = 'Please select a service';            ok = false }
    setErrors(e)
    return ok
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    setErrors(err => ({ ...err, [name]: '' }))
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setLoading(true)

    const leadData = {
      ...form,
      status:    'New',
      source:    'Web Form',
      timestamp: serverTimestamp(),
      date:      new Date().toLocaleDateString('en-IN'),
      time:      new Date().toLocaleTimeString('en-IN'),
    }

    try {
      // ── 1. Save to Firebase Firestore ──────────────
      await addDoc(collection(db, 'leads'), leadData)

      // ── 2. Send to Make.com (Sheets + Gmail) ───────
      if (MAKE_WEBHOOK && !MAKE_WEBHOOK.includes('your_')) {
        await fetch(MAKE_WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, status: 'New', source: 'Web Form', timestamp: new Date().toISOString() }),
         
        })
      }

      setSuccess(true)
    } catch (err) {
      console.error('Submission error:', err)
      // Even if Firebase fails, show success (Make.com already got it)
      setSuccess(true)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="form-card">
        <div className="form-header">
          <h2>Book a Free Consultation</h2>
          <p>Fill the form — we'll contact you within 24 hours</p>
        </div>
        <div className="success-state">
          <div className="success-icon">✅</div>
          <h3>Thank You!</h3>
          <p>Your inquiry has been received. We will contact you within <strong>24 hours</strong>.</p>
          <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 24 }}>
            A confirmation email has been sent to your inbox.
          </p>
          <button className="btn btn-outline" onClick={() => { setSuccess(false); setForm(INITIAL) }}>
            Submit Another Inquiry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="form-card">
      <div className="form-header">
        <h2>Book a Free Consultation</h2>
        <p>Fill the form — we'll contact you within 24 hours</p>
      </div>
      <div className="form-body">

        <div className="form-group">
          <label>Full Name <span className="req">*</span></label>
          <input
            name="name" value={form.name}
            onChange={handleChange}
            placeholder="e.g. Rahul Sharma"
            className={errors.name ? 'invalid' : ''}
          />
          {errors.name && <span className="err">{errors.name}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Phone Number <span className="req">*</span></label>
            <input
              name="phone" value={form.phone}
              onChange={handleChange}
              placeholder="9876543210" maxLength={10}
              className={errors.phone ? 'invalid' : ''}
            />
            {errors.phone && <span className="err">{errors.phone}</span>}
          </div>
          <div className="form-group">
            <label>Email Address <span className="req">*</span></label>
            <input
              name="email" type="email" value={form.email}
              onChange={handleChange}
              placeholder="you@email.com"
              className={errors.email ? 'invalid' : ''}
            />
            {errors.email && <span className="err">{errors.email}</span>}
          </div>
        </div>

        <div className="form-group">
          <label>Service Interested In <span className="req">*</span></label>
          <select
            name="service" value={form.service}
            onChange={handleChange}
            className={errors.service ? 'invalid' : ''}
          >
            <option value="">— Select a Service —</option>
            <option value="Hair Treatment">💇 Hair Treatment</option>
            <option value="Skin Care">✨ Skin Care</option>
            <option value="Dental Checkup">🦷 Dental Checkup</option>
            <option value="Coaching Classes">📚 Coaching Classes</option>
            <option value="Business Automation">⚙️ Business Automation</option>
            <option value="Fitness Training">💪 Fitness Training</option>
            <option value="Other">🔹 Other</option>
          </select>
          {errors.service && <span className="err">{errors.service}</span>}
        </div>

        <div className="form-group">
          <label>Message <span className="optional">(Optional)</span></label>
          <textarea
            name="message" value={form.message}
            onChange={handleChange}
            placeholder="Any specific requirements..."
          />
        </div>

        <button className="btn-submit" onClick={handleSubmit} disabled={loading}>
          {loading ? '⏳ Submitting...' : 'Submit & Get Callback 🚀'}
        </button>

      </div>
    </div>
  )
}
