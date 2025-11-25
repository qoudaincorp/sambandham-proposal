import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <section className="hero hero--wedding">
      <div className="container hero__layout">
        <div className="hero-card">
          <span className="community-card__eyebrow">Our Background</span>
          <p>
            Sambandham Global began as a Community based WhatsApp group for families to share proposals. With the same objective, we have now transitioned to a website that maintains the same warmth while offering easier browsing, guided profile submissions, and strong privacy protections. 
          </p>
          <p>
            Please use the following link to submit the profile.
          </p>
          <div className="hero__actions">
            <Link className="btn btn-secondary" to="/browse">Browse Proposals</Link>
            <Link className="btn btn-primary" to="/submit">Submit a Proposal</Link>
          </div>
          <p>
            Please verify all details and obtain consent before submitting a profile for your child. 
            Full names and phone numbers are never visible to the public. Only email addresses will be posted. 
          </p>
          <div className="banner">
            <strong>Disclaimer:</strong> Sambandham Global does not guarantee the accuracy of any information shared. It is your responsibility to review, verify, and conduct due diligence. 
          </div>
        </div>
        <div className="community-card" aria-labelledby="community-card-title">
          <span className="community-card__eyebrow">Volunteer-led</span>   
          <div className="community-card__statement" role="note">
            <p>
              This is a purely voluntary initiative, and we are not associated with any marriage brokers or external parties. 
            </p>
          </div>
          <div className="community-card__hosts">
            <p className="community-card__host-role">Community hosts</p>
            <p className="community-card__host-names">Suji and Sugi</p>
          </div>
          <p className="community-card__contact">
            To request an edit or deletion of any information on the website, please email:{' '}
            <a className="community-card__email" href="mailto:sambandhamglobal@gmail.com">
              sambandhamglobal@gmail.com
            </a>{' '}
          </p>
        </div>
      </div>
    </section>
  )
}
