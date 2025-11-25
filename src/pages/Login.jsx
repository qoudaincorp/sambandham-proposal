import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function Login () {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const update = (key) => (event) => setForm(prev => ({ ...prev, [key]: event.target.value }))

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      setBusy(true)
      await login({ email: form.email, password: form.password })
      navigate('/submit', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to login')
    } finally {
      setBusy(false)
    }
  }

  if (user) {
    return (
      <section className="container" style={{ maxWidth: 480 }}>
        <div className="card" style={{ marginTop: '2rem' }}>
          <h2 style={{ marginTop: 0 }}>You are signed in</h2>
          <p>You can now submit a proposal or browse the listings.</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
            <Link className="button" to="/submit">Submit a Proposal</Link>
            <Link className="button" to="/browse">Browse Proposals</Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="container" style={{ maxWidth: 480 }}>
      <form className="card" style={{ marginTop: '2rem' }} onSubmit={onSubmit}>
        <h2 style={{ marginTop: 0 }}>Login</h2>
        <p>Sign in with the email and password you registered with.</p>
        {error && <p style={{ color: '#b91c1c', background: '#fee2e2', padding: '.5rem', borderRadius: '8px' }}>{error}</p>}
        <label>Email</label>
        <input type="email" required value={form.email} onChange={update('email')} placeholder="you@example.com" />
        <label style={{ marginTop: '1rem' }}>Password</label>
        <input type="password" required value={form.password} onChange={update('password')} placeholder="Enter your password" />
        <button className="button" style={{ marginTop: '1.5rem' }} disabled={busy}>
          {busy ? 'Signing in...' : 'Login'}
        </button>
        <p className="help" style={{ marginTop: 16 }}>
          Don't have an account? <Link to="/register">Register here</Link>.
        </p>
      </form>
    </section>
  )
}
