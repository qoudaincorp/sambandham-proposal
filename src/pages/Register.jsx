import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function Register () {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const update = (key) => (event) => setForm(prev => ({ ...prev, [key]: event.target.value }))

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError('Passwords do not match')
      return
    }
    try {
      setBusy(true)
      await register({ name: form.name, email: form.email, password: form.password })
      navigate('/submit', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to register')
    } finally {
      setBusy(false)
    }
  }

  if (user) {
    return (
      <section className="container" style={{ maxWidth: 520 }}>
        <div className="card" style={{ marginTop: '2rem' }}>
          <h2 style={{ marginTop: 0 }}>You are already registered</h2>
          <p>Feel free to submit a proposal or browse existing ones.</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
            <Link className="button" to="/submit">Submit a Proposal</Link>
            <Link className="button" to="/browse">Browse Proposals</Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="container" style={{ maxWidth: 520 }}>
      <form className="card" style={{ marginTop: '2rem' }} onSubmit={onSubmit}>
        <h2 style={{ marginTop: 0 }}>Register</h2>
        <p>Create an account to submit and manage proposals.</p>
        {error && <p style={{ color: '#b91c1c', background: '#fee2e2', padding: '.5rem', borderRadius: '8px' }}>{error}</p>}
        <label>Full name (optional)</label>
        <input value={form.name} onChange={update('name')} placeholder="Your name" />
        <label style={{ marginTop: '1rem' }}>Email *</label>
        <input type="email" required value={form.email} onChange={update('email')} placeholder="you@example.com" />
        <label style={{ marginTop: '1rem' }}>Password *</label>
        <input type="password" required value={form.password} onChange={update('password')} placeholder="Create a password" />
        <label style={{ marginTop: '1rem' }}>Confirm password *</label>
        <input type="password" required value={form.confirm} onChange={update('confirm')} placeholder="Re-enter password" />
        <button className="button" style={{ marginTop: '1.5rem' }} disabled={busy}>
          {busy ? 'Registering...' : 'Register'}
        </button>
        <p className="help" style={{ marginTop: 16 }}>
          Already have an account? <Link to="/login">Login here</Link>.
        </p>
      </form>
    </section>
  )
}
