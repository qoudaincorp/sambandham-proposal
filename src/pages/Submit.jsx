import { useEffect } from 'react'
import ProposalForm from '../components/ProposalForm.jsx'

export default function Submit() {
  useEffect(() => {
    document.body.classList.add('page--submit')
    return () => document.body.classList.remove('page--submit')
  }, [])

  return (
    <section className="section">
      <div className="container stack-lg">
        <header className="section-head">
          <h2>Submit a Proposal</h2>
          <p className="meta">Share the details below—no sign-in required. Please be accurate so admins can review quickly.</p>
        </header>

        <ProposalForm />

        <div className="card">
          <h3>Posting Guidelines</h3>
          <ul>
            <li>If posting on behalf of your child, please obtain their permission first.</li>
            <li>Full Name is for admin reference only and will never be shared publicly.</li>
            <li>Please verify all information and keep contact details up to date.</li>
          </ul>
        </div>

        <p className="section-note"><strong>Need updates or removal?</strong> Email <a href="mailto:sambandhamglobal@gmail.com">sambandhamglobal@gmail.com</a> with the details.</p>
      </div>
    </section>
  )
}


