import { useState } from 'react'
import { createProposal } from '../api/client.js'

const ROLE_OPTIONS = ['Boy', 'Girl']

const HEIGHT_OPTIONS = [
  "4'6\"","4'7\"","4'8\"","4'9\"","4'10\"","4'11\"",
  "5'0\"","5'1\"","5'2\"","5'3\"","5'4\"","5'5\"","5'6\"","5'7\"","5'8\"","5'9\"","5'10\"","5'11\"",
  "6'0\"","6'1\"","6'2\"","6'3\"","6'4\"","6'5\"","6'6\""
]

const RELIGION_OPTIONS = [
  'Hindu',
  'Christian',
  'Muslim',
  'Jain',
  'Sikh',
  'Buddhist',
  'Spiritual',
  'Other'
]

const RELOCATE_OPTIONS = ['Yes', 'No']

const COUNTRY_OPTIONS = [
  'Afghanistan','Albania','Algeria','Andorra','Angola','Antigua and Barbuda','Argentina','Armenia','Australia','Austria',
  'Azerbaijan','Bahamas','Bahrain','Bangladesh','Barbados','Belarus','Belgium','Belize','Benin','Bhutan','Bolivia','Bosnia and Herzegovina','Botswana','Brazil',
  'Brunei','Bulgaria','Burkina Faso','Burundi','Cambodia','Cameroon','Canada','Cape Verde','Central African Republic','Chad','Chile','China','Colombia','Comoros','Congo',
  'Costa Rica','Croatia','Cuba','Cyprus','Czech Republic','Democratic Republic of the Congo','Denmark','Djibouti','Dominica','Dominican Republic','Ecuador','Egypt','El Salvador',
  'Equatorial Guinea','Eritrea','Estonia','Eswatini','Ethiopia','Fiji','Finland','France','Gabon','Gambia','Georgia','Germany','Ghana','Greece','Grenada','Guatemala',
  'Guinea','Guinea-Bissau','Guyana','Haiti','Honduras','Hungary','Iceland','India','Indonesia','Iran','Iraq','Ireland','Israel','Italy','Jamaica','Japan','Jordan','Kazakhstan',
  'Kenya','Kiribati','Kuwait','Kyrgyzstan','Laos','Latvia','Lebanon','Lesotho','Liberia','Libya','Liechtenstein','Lithuania','Luxembourg','Madagascar','Malawi','Malaysia',
  'Maldives','Mali','Malta','Marshall Islands','Mauritania','Mauritius','Mexico','Micronesia','Moldova','Monaco','Mongolia','Montenegro','Morocco','Mozambique','Myanmar','Namibia',
  'Nauru','Nepal','Netherlands','New Zealand','Nicaragua','Niger','Nigeria','North Korea','North Macedonia','Norway','Oman','Pakistan','Palau','Panama','Papua New Guinea',
  'Paraguay','Peru','Philippines','Poland','Portugal','Qatar','Romania','Russia','Rwanda','Saint Kitts and Nevis','Saint Lucia','Saint Vincent and the Grenadines',
  'Samoa','San Marino','Sao Tome and Principe','Saudi Arabia','Senegal','Serbia','Seychelles','Sierra Leone','Singapore','Slovakia','Slovenia','Solomon Islands',
  'Somalia','South Africa','South Korea','South Sudan','Spain','Sri Lanka','Sudan','Suriname','Sweden','Switzerland','Syria','Taiwan','Tajikistan','Tanzania','Thailand',
  'Timor-Leste','Togo','Tonga','Trinidad and Tobago','Tunisia','Turkey','Turkmenistan','Tuvalu','Uganda','Ukraine','United Arab Emirates','United Kingdom','United States',
  'Uruguay','Uzbekistan','Vanuatu','Vatican City','Venezuela','Vietnam','Yemen','Zambia','Zimbabwe'
]

const initial = {
  role: '',
  country: '',
  city: '',
  fullName: '',
  email: '',
  yearOfBirth: '',
  height: '',
  education: '',
  university: '',
  profession: '',
  religion: '',
  willingToRelocate: '',
  preferredCountries: '',
  contactNumber: ''
}

export default function ProposalForm() {
  const [form, setForm] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [errors, setErrors] = useState({})

  const update = (key) => (event) => {
    const { value } = event.target
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
    setSubmitError('')
  }

  const validateForm = () => {
    const next = {}
    if (!ROLE_OPTIONS.includes(form.role)) {
      next.role = 'Select a gender to continue.'
    }
    if (!COUNTRY_OPTIONS.includes(form.country)) {
      next.country = 'Select the country of residence.'
    }
    const city = form.city.trim()
    if (!city) {
      next.city = 'City is required.'
    } else if (city.length < 2) {
      next.city = 'City must be at least 2 characters.'
    }
    const fullName = form.fullName.trim()
    if (!fullName) {
      next.fullName = 'Full name is required.'
    } else if (fullName.length < 2) {
      next.fullName = 'Full name should be at least 2 characters.'
    }
    const email = form.email.trim()
    if (!email) {
      next.email = 'Email is required.'
    } else {
      const emailPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
      if (!emailPattern.test(email)) {
        next.email = 'Enter a valid email address.'
      }
    }
    const year = Number(form.yearOfBirth)
    const currentYear = new Date().getFullYear()
    if (!form.yearOfBirth) {
      next.yearOfBirth = 'Year of birth is required.'
    } else if (Number.isNaN(year)) {
      next.yearOfBirth = 'Year of birth must be a number.'
    } else {
      const minYear = currentYear - 100
      const maxYear = currentYear - 16
      if (year < minYear || year > maxYear) {
        next.yearOfBirth = `Year must be between ${minYear} and ${maxYear}.`
      }
    }
    if (!form.height) {
      next.height = 'Height is required.'
    } else if (!HEIGHT_OPTIONS.includes(form.height)) {
      next.height = 'Choose a height from the list.'
    }
    const education = form.education.trim()
    if (!education) {
      next.education = 'Education is required.'
    } else if (education.length < 5) {
      next.education = 'Provide more detail for education.'
    }
    const university = form.university.trim()
    if (!university) {
      next.university = 'University or college name is required.'
    } else if (university.length < 2) {
      next.university = 'Provide the full university or college name.'
    }
    const profession = form.profession.trim()
    if (!profession) {
      next.profession = 'Profession is required.'
    } else if (profession.length < 2) {
      next.profession = 'Profession must be at least 2 characters.'
    }
    if (!RELIGION_OPTIONS.includes(form.religion)) {
      next.religion = 'Select a religion.'
    }
    if (!RELOCATE_OPTIONS.includes(form.willingToRelocate)) {
      next.willingToRelocate = 'Select a relocation preference.'
    }
    const preferred = form.preferredCountries.trim()
    if (preferred && preferred.length < 3) {
      next.preferredCountries = 'Preferred countries must be at least 3 characters.'
    }
    const contactRaw = form.contactNumber.trim()
    if (!contactRaw) {
      next.contactNumber = 'Contact number is required.'
    } else {
      const digits = contactRaw.replace(/[^0-9]/g, '')
      if (digits.length < 8) {
        next.contactNumber = 'Contact number must include at least 8 digits.'
      }
    }
    return next
  }

  async function onSubmit(event) {
    event.preventDefault()
    setSubmitError('')
    const validation = validateForm()
    if (Object.keys(validation).length > 0) {
      setErrors(validation)
      setSubmitError('Please correct the highlighted fields and try again.')
      return
    }

    const email = form.email.trim()
    const city = form.city.trim()
    const fullName = form.fullName.trim()
    const education = form.education.trim()
    const university = form.university.trim()
    const profession = form.profession.trim()
    const preferred = form.preferredCountries.trim()
    const contact = form.contactNumber.trim().replace(/\s+/g, ' ')
    const year = Number(form.yearOfBirth)

    const payload = {
      type: form.role,
      country: form.country,
      city,
      fullName,
      postedByEmail: email,
      yob: year,
      height: form.height,
      education,
      university,
      profession,
      religion: form.religion,
      relocate: form.willingToRelocate,
      contact,
      preferredCountries: preferred || undefined
    }

    try {
      setBusy(true)
      await createProposal(payload)
      setDone(true)
      setForm(() => ({ ...initial }))
      setErrors({})
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong while submitting the proposal.')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="card" role="status" aria-live="polite">
        <h3>Submitted!</h3>
        <p>Your proposal has been received. An admin may review it before publishing.</p>
        <div className="hero__actions hero__actions--end">
          <button className="btn btn-secondary" onClick={() => { setDone(false); setSubmitError(''); setErrors({}) }}>Submit another</button>
        </div>
      </div>
    )
  }

  const fieldClass = (field) => errors[field] ? 'invalid-control' : undefined

  return (
    <form className="card" onSubmit={onSubmit} noValidate>
      <div>
        <h2 className="card__title">Proposal details</h2>
        <p className="meta">Fields marked with an asterisk are required. Contact Number and Full Name are kept private (admin-only).</p>
      </div>

      {submitError && <p className="alert" role="alert">{submitError}</p>}

      <div className="grid" data-columns="split">
        <div>
          <label>Gender *</label>
          <select className={fieldClass('role')} value={form.role} onChange={update('role')} required>
            <option value="">Select...</option>
            {ROLE_OPTIONS.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          {errors.role && <p className="error-text">{errors.role}</p>}
        </div>

        <div>
          <label>Country of Residence *</label>
          <select className={fieldClass('country')} value={form.country} onChange={update('country')} required>
            <option value="">Select...</option>
            {COUNTRY_OPTIONS.map(country => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
          {errors.country && <p className="error-text">{errors.country}</p>}
        </div>

        <div>
          <label>City *</label>
          <input className={fieldClass('city')} value={form.city} onChange={update('city')} required placeholder="e.g., Toronto" />
          {errors.city && <p className="error-text">{errors.city}</p>}
        </div>

        <div>
          <label>Full Name * (Not Disclosed /Private)</label>
          <input className={fieldClass('fullName')} value={form.fullName} onChange={update('fullName')} required placeholder="e.g., John Doe" />
          <small className="help">For admin reference only; never shown on the website.</small>
          {errors.fullName && <p className="error-text">{errors.fullName}</p>}
        </div>

        <div>
          <label>Your Email *</label>
          <input type="email" className={fieldClass('email')} value={form.email} onChange={update('email')} required placeholder="you@example.com" />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>

        <div>
          <label>Year of Birth *</label>
          <input className={fieldClass('yearOfBirth')} value={form.yearOfBirth} onChange={update('yearOfBirth')} required placeholder="e.g., 1995" inputMode="numeric" />
          {errors.yearOfBirth && <p className="error-text">{errors.yearOfBirth}</p>}
        </div>

        <div>
          <label>Height *</label>
          <select className={fieldClass('height')} value={form.height} onChange={update('height')} required>
            <option value="">Select...</option>
            {HEIGHT_OPTIONS.map(height => (
              <option key={height} value={height}>{height}</option>
            ))}
          </select>
          {errors.height && <p className="error-text">{errors.height}</p>}
        </div>

        <div className="grid-full">
          <label>Education *</label>
          <textarea className={fieldClass('education')} value={form.education} onChange={update('education')} required placeholder="e.g., BSc Computer Science"></textarea>
          {errors.education && <p className="error-text">{errors.education}</p>}
        </div>

        <div className="grid-full">
          <label>University / College *</label>
          <input className={fieldClass('university')} value={form.university} onChange={update('university')} required placeholder="e.g., University of Toronto" />
          {errors.university && <p className="error-text">{errors.university}</p>}
        </div>

        <div>
          <label>Profession *</label>
          <input className={fieldClass('profession')} value={form.profession} onChange={update('profession')} required placeholder="e.g., Software Engineer" />
          {errors.profession && <p className="error-text">{errors.profession}</p>}
        </div>

        <div>
          <label>Religion *</label>
          <select className={fieldClass('religion')} value={form.religion} onChange={update('religion')} required>
            <option value="">Select...</option>
            {RELIGION_OPTIONS.map(religion => (
              <option key={religion} value={religion}>{religion}</option>
            ))}
          </select>
          {errors.religion && <p className="error-text">{errors.religion}</p>}
        </div>

        <div>
          <label>Willing to Relocate *</label>
          <select className={fieldClass('willingToRelocate')} value={form.willingToRelocate} onChange={update('willingToRelocate')} required>
            <option value="">Select...</option>
            {RELOCATE_OPTIONS.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          {errors.willingToRelocate && <p className="error-text">{errors.willingToRelocate}</p>}
        </div>

        <div className="grid-full">
          <label>Looking in a country / Preferred countries</label>
          <input className={fieldClass('preferredCountries')} value={form.preferredCountries} onChange={update('preferredCountries')} placeholder="e.g., USA, Canada, UK" />
          {errors.preferredCountries && <p className="error-text">{errors.preferredCountries}</p>}
        </div>

        <div className="grid-full">
          <label>Contact number * (Not Disclosed /Private)</label>
          <input className={fieldClass('contactNumber')} value={form.contactNumber} onChange={update('contactNumber')} required placeholder="e.g., +1 647 555 1234" />
          <small className="help">For admin reference only; never shown on the website.</small>
          {errors.contactNumber && <p className="error-text">{errors.contactNumber}</p>}
        </div>
      </div>

      <div className="hero__actions hero__actions--end">
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Submitting…' : 'Submit proposal'}
        </button>
      </div>
    </form>
  )
}
