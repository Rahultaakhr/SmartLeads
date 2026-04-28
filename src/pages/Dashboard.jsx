// src/pages/Dashboard.jsx
import { useState, useMemo } from 'react'
import { signOut } from 'firebase/auth'
import { Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend, ArcElement
} from 'chart.js'
import { auth } from '../utils/firebase'
import { useAuth } from '../hooks/useAuth'
import { useLeads } from '../hooks/useLeads'
import { showToast } from '../components/Toast'
import Toast from '../components/Toast'
import { GoogleGenAI } from '@google/genai'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement)

const FOLLOWUP_WEBHOOK = import.meta.env.VITE_MAKE_FOLLOWUP_WEBHOOK
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

export default function Dashboard() {
  const { user } = useAuth()
  const { leads, loading, updateLeadStatus } = useLeads()
  const [search, setSearch] = useState('')
  const [activeSection, setActiveSection] = useState('dashboard')
  const [aiModal, setAiModal] = useState({ open: false, name: '', service: '', email: '' })
  const [aiText, setAiText] = useState('')
  const [aiLoading, setAiLoading] = useState(false)

  // ── STATS ─────────────────────────────────────────────
  const stats = useMemo(() => ({
    total: leads.length,
    newLeads: leads.filter(l => l.status === 'New').length,
    contacted: leads.filter(l => l.status === 'Contacted').length,
    converted: leads.filter(l => l.status === 'Converted').length,
  }), [leads])

  // ── SEARCH FILTER ─────────────────────────────────────
  const filtered = useMemo(() => {
    if (!search) return leads
    const q = search.toLowerCase()
    return leads.filter(l =>
      l.name?.toLowerCase().includes(q) ||
      l.phone?.includes(q) ||
      l.email?.toLowerCase().includes(q) ||
      l.service?.toLowerCase().includes(q)
    )
  }, [leads, search])

  // ── CHART DATA ────────────────────────────────────────
  const chartData = useMemo(() => {
    const labels = []
    const counts = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toLocaleDateString('en-IN')
      labels.push(d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }))
      counts.push(leads.filter(l => l.date === dateStr).length)
    }
    return { labels, counts }
  }, [leads])

  // ── STATUS UPDATE ─────────────────────────────────────
  const handleStatusChange = async (leadId, newStatus) => {
    const ok = await updateLeadStatus(leadId, newStatus)
    if (ok) showToast(`✅ Status updated to "${newStatus}"`, 'success')
    else showToast('❌ Update failed', 'error')
  }

  // ── FOLLOW UP ─────────────────────────────────────────
  // const sendFollowUp = async (lead) => {
  //   console.log("hello");

  //   showToast(`📧 Sending follow-up to ${lead.name}...`)
  //   console.log(FOLLOWUP_WEBHOOK);

  //   try {
  //     await fetch(FOLLOWUP_WEBHOOK, {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({ name: lead.name, email: lead.email, service: lead.service }),
  //       // mode: 'no-cors',
  //     })
  //     showToast(`✅ Follow-up sent to ${lead.name}!`, 'success')
  //   } catch {
  //     showToast(`✅ Follow-up sent! (demo mode)`, 'success')
  //   }
  // }
  const sendFollowUp = async (lead) => {
    console.log("Sending follow-up...");
    showToast(`📧 Sending follow-up to ${lead.name}...`);

    try {
      const res = await fetch(FOLLOWUP_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: lead.name,
          email: lead.email,
          service: lead.service
        }),
      });
      console.log(FOLLOWUP_WEBHOOK);
      
      console.log(res);


      if (!res.ok) {
        throw new Error(`HTTP error! Status: ${res.status}`);
      }
      console.log(res);

      const data = await res.text(); // Make webhook may not return JSON
      console.log("Response:", data);

      showToast(`✅ Follow-up sent to ${lead.name}!`, 'success');

    } catch (err) {
      console.error("Follow-up error:", err);
      showToast(`❌ Failed to send follow-up`, 'error');
    }
  };

  // ── AI EMAIL ──────────────────────────────────────────
  const openAIModal = (lead) => {
    setAiModal({ open: true, name: lead.name, service: lead.service, email: lead.email })
    setAiText('')
    generateEmail(lead.name, lead.service)

  }

  const generateEmail = async (name, service) => {
    setAiLoading(true)

    const prompt = `Write a short follow-up email for a local business lead.

STRICT RULES — follow exactly:
- Customer name: ${name}
- Service they enquired about: ${service}
- Keep it under 100 words
- Friendly, warm, professional tone
- Do NOT include any placeholder text like [Insert Link] or [Your Name]
- Do NOT include any booking links — we don't have one
- Do NOT mention any company name — just say "our team"
- End with: "Reply to this email or call us to confirm your appointment."
- Sign off as: "Warm regards, Our Team"
- Start with: "Dear ${name},"

Write only the email body. Nothing else.`

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });


    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      console.log(response.text);


      const data = await response.text
      setAiText(data || fallbackEmail(name, service))
    } catch {
      setAiText(fallbackEmail(name, service))
    } finally {
      setAiLoading(false)
    }
  }

  const fallbackEmail = (name, service) => `Dear ${name},

Thank you for your interest in our ${service} at SmartLeads!

We have received your inquiry and our team would love to help you. We are offering a free consultation — please reply to this email or call us to book your slot at your convenience.

We look forward to hearing from you!

Warm regards,
SmartLeads Team`

  // ── CSV EXPORT ────────────────────────────────────────
  const exportCSV = () => {
    const headers = ['#', 'Name', 'Phone', 'Email', 'Service', 'Message', 'Date', 'Status']
    const rows = leads.map((l, i) => [
      i + 1, l.name, l.phone, l.email, l.service,
      (l.message || '').replace(/,/g, ' '), l.date || '', l.status
    ])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `smartleads_${Date.now()}.csv` })
    a.click()
    showToast('⬇ CSV downloaded!', 'success')
  }

  const handleLogout = async () => { await signOut(auth); window.location.href = '/' }

  // ── RENDER ────────────────────────────────────────────
  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="nav-brand">⚡ SmartLeads</div>
        <div className="nav-links">
          <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>👤 {user?.email}</span>
          <button className="btn btn-danger" style={{ padding: '6px 14px', fontSize: 13 }} onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="dashboard-layout">

        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-logo">⚡ SmartLeads</div>
          <ul className="sidebar-menu">
            {[
              { id: 'dashboard', icon: '📊', label: 'Dashboard' },
              { id: 'leads', icon: '👥', label: 'All Leads' },
              { id: 'analytics', icon: '📈', label: 'Analytics' },
              { id: 'ai', icon: '🤖', label: 'AI Email' },
            ].map(item => (
              <li key={item.id}>
                <a
                  href="#"
                  className={activeSection === item.id ? 'active' : ''}
                  onClick={e => { e.preventDefault(); setActiveSection(item.id) }}
                >
                  <span className="icon">{item.icon}</span> {item.label}
                </a>
              </li>
            ))}
            <li>
              <a href="/" target="_blank">
                <span className="icon">📋</span> Lead Form
              </a>
            </li>
          </ul>
        </aside>

        {/* MAIN */}
        <main className="main-content">
          <div className="page-title">
            {activeSection === 'dashboard' && '📊 Dashboard Overview'}
            {activeSection === 'leads' && '👥 All Leads'}
            {activeSection === 'analytics' && '📈 Analytics'}
            {activeSection === 'ai' && '🤖 AI Email Generator'}
          </div>
          <div className="page-subtitle">SmartLeads Admin Panel | {user?.email}</div>

          {/* STATS */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Leads</div>
              <div className="stat-value">{stats.total}</div>
              <div className="stat-icon">👥</div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Converted</div>
              <div className="stat-value">{stats.converted}</div>
              <div className="stat-icon">✅</div>
            </div>
            <div className="stat-card orange">
              <div className="stat-label">Contacted</div>
              <div className="stat-value">{stats.contacted}</div>
              <div className="stat-icon">📞</div>
            </div>
            <div className="stat-card cyan">
              <div className="stat-label">New Leads</div>
              <div className="stat-value">{stats.newLeads}</div>
              <div className="stat-icon">🆕</div>
            </div>
          </div>

          {/* CHARTS */}
          {(activeSection === 'dashboard' || activeSection === 'analytics') && (
            <div className="charts-grid">
              <div className="chart-card">
                <h3>📈 Leads Per Day (Last 7 Days)</h3>
                <Bar
                  data={{
                    labels: chartData.labels,
                    datasets: [{
                      label: 'Leads',
                      data: chartData.counts,
                      backgroundColor: 'rgba(79,70,229,0.7)',
                      borderColor: '#4f46e5',
                      borderWidth: 2,
                      borderRadius: 6,
                    }]
                  }}
                  options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }}
                />
              </div>
              <div className="chart-card">
                <h3>🎯 Status Breakdown</h3>
                <Doughnut
                  data={{
                    labels: ['New', 'Contacted', 'Converted'],
                    datasets: [{
                      data: [stats.newLeads, stats.contacted, stats.converted],
                      backgroundColor: ['#3b82f6', '#f59e0b', '#10b981'],
                      borderWidth: 0,
                    }]
                  }}
                  options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }}
                />
              </div>
            </div>
          )}

          {/* LEADS TABLE */}
          {(activeSection === 'dashboard' || activeSection === 'leads') && (
            <div className="table-card">
              <div className="table-toolbar">
                <h3>📋 {filtered.length} Leads</h3>
                <div className="table-actions">
                  <input
                    className="search-input"
                    placeholder="🔍 Search leads..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  <button className="btn btn-primary" onClick={exportCSV}>⬇ CSV</button>
                </div>
              </div>
              <div className="table-wrap">
                {loading ? (
                  <div className="spinner" />
                ) : filtered.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <h3>No leads found</h3>
                    <p>{search ? 'Try different search terms' : 'Submit the lead form to see data here'}</p>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>#</th><th>Name</th><th>Phone</th><th>Email</th>
                        <th>Service</th><th>Date</th><th>Status</th><th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((lead, i) => (
                        <tr key={lead.id}>
                          <td><strong>{i + 1}</strong></td>
                          <td><strong>{lead.name}</strong></td>
                          <td>{lead.phone}</td>
                          <td style={{ fontSize: 12 }}>{lead.email}</td>
                          <td>{lead.service}</td>
                          <td style={{ fontSize: 12, color: 'var(--gray-500)' }}>{lead.date || '—'}</td>
                          <td>
                            <select
                              className="status-select"
                              value={lead.status || 'New'}
                              onChange={e => handleStatusChange(lead.id, e.target.value)}
                            >
                              <option>New</option>
                              <option>Contacted</option>
                              <option>Converted</option>
                            </select>
                          </td>
                          <td>
                            <div className="action-btns">
                              <button className="btn btn-success" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => sendFollowUp(lead)}>📧 FollowUp</button>
                              <button className="btn btn-warning" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => openAIModal(lead)}>🤖 openAI</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* AI EMAIL SECTION */}
          {activeSection === 'ai' && (
            <div className="ai-section">
              <h3>🤖 Generate AI Follow-Up Email</h3>
              <p style={{ fontSize: 14, color: 'var(--gray-500)', marginBottom: 20 }}>
                Click 🤖 on any lead in the table, or enter details manually below.
              </p>
              <AIEmailManual />
            </div>
          )}

        </main>
      </div>

      {/* AI EMAIL MODAL */}
      <div className={`modal-overlay ${aiModal.open ? 'open' : ''}`}>
        <div className="modal">
          <div className="modal-header">
            <h3>🤖 AI-Generated Email</h3>
            <button className="modal-close" onClick={() => setAiModal(m => ({ ...m, open: false }))}>✕</button>
          </div>
          <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 12 }}>
            For: <strong>{aiModal.name}</strong> | Service: <strong>{aiModal.service}</strong>
          </p>
          {aiLoading ? (
            <div className="spinner" />
          ) : (
            <textarea
              value={aiText}
              onChange={e => setAiText(e.target.value)}
              rows={8}
              style={{ width: '100%', padding: 12, fontSize: 14, border: '1.5px solid var(--gray-300)', borderRadius: 8, fontFamily: 'inherit', marginBottom: 12 }}
            />
          )}
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setAiModal(m => ({ ...m, open: false }))}>Close</button>
            <button className="btn btn-primary" onClick={() => generateEmail(aiModal.name, aiModal.service)}>🔄 Regenerate</button>
            <button className="btn btn-success" onClick={() => {
              navigator.clipboard.writeText(aiText)
              showToast('📋 Email copied!', 'success')
            }}>📋 Copy</button>
          </div>
        </div>
      </div>

      <Toast />
    </>
  )
}

// ── MANUAL AI EMAIL GENERATOR ────────────────────────────
function AIEmailManual() {
  const [name, setName] = useState('')
  const [service, setService] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const CLAUDE_API_KEY = import.meta.env.VITE_CLAUDE_API_KEY

  const generate = async () => {
    if (!name || !service) { showToast('⚠️ Enter name and service first', 'error'); return }
    setLoading(true)

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const prompt = `Write a professional follow-up email for ${name} who enquired about ${service}. Under 120 words, friendly tone, clear CTA. Start with "Dear ${name},"`
    try {

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      const data = await response.text
      console.log(data);

      setOutput(data || 'Error generating email.')
      showToast('✅ Email generated!', 'success')
    } catch {
      setOutput(`Dear ${name},\n\nThank you for your interest in ${service}!\n\nWe'd love to help you. Please reply to book a free consultation at your convenience.\n\nWarm regards,\nSmartLeads Team`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="ai-grid">
        <div className="form-group">
          <label>Lead Name</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Priya Sharma" />
        </div>
        <div className="form-group">
          <label>Service Interested In</label>
          <input value={service} onChange={e => setService(e.target.value)} placeholder="e.g. Hair Treatment" />
        </div>
      </div>
      <button className="btn btn-primary" onClick={generate} disabled={loading} style={{ marginBottom: 16 }}>
        {loading ? '⏳ Generating...' : '🤖 Generate Email with AI'}
      </button>
      {output && (
        <div className="ai-output">
          <div className="form-group">
            <label>Generated Email Draft</label>
            <textarea value={output} onChange={e => setOutput(e.target.value)} rows={8} />
          </div>
          <div className="ai-actions">
            <button className="btn btn-success" onClick={() => { navigator.clipboard.writeText(output); showToast('📋 Copied!', 'success') }}>📋 Copy Email</button>
            <button className="btn btn-warning" onClick={generate}>🔄 Regenerate</button>
          </div>
        </div>
      )}
    </div>
  )
}
