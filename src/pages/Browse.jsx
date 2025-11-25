import { useEffect, useMemo, useState } from 'react'
import { listProposals } from '../api/client.js'

export default function Browse() {
  const [all, setAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [filters, setFilters] = useState({
    type: '',
    country: '',
    city: '',
    religion: '',
    minYob: '',
    maxYob: '',
    relocate: ''
  })

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const data = await listProposals()
        setAll(data)
      } catch (err) {
        setError(err.message || 'Failed to load')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const onChange = (key, value) => setFilters(prev => ({ ...prev, [key]: value }))
  const clearAll = () =>
    setFilters({ type: '', country: '', city: '', religion: '', minYob: '', maxYob: '', relocate: '' })

  const view = useMemo(() => {
    return all.filter(p => {
      if (filters.type && p.type !== filters.type) return false
      if (filters.country && !p.country.toLowerCase().includes(filters.country.toLowerCase())) return false
      if (filters.city && !p.city.toLowerCase().includes(filters.city.toLowerCase())) return false
      if (filters.religion && !p.religion.toLowerCase().includes(filters.religion.toLowerCase())) return false
      if (filters.relocate && p.relocate !== filters.relocate) return false
      if (filters.minYob && Number(p.yob) < Number(filters.minYob)) return false
      if (filters.maxYob && Number(p.yob) > Number(filters.maxYob)) return false
      return true
    })
  }, [all, filters])

  const formatRelocate = (value) => {
    if (value === 'Yes') return 'Open to relocate'
    if (value === 'No') return 'Prefers current location'
    return value || '-'
  }

  if (loading) return <div className="section"><div className="container"><p>Loading proposals…</p></div></div>
  if (error) return <div className="section"><div className="container"><p className="banner">Error: {error}</p></div></div>

  return (
    <section className="section section--browse">
      <div className="container stack-lg">
        <header className="section-head">
          <h2>Browse Proposals</h2>
          <p className="meta">Use filters to narrow down results. Full names are hidden for privacy.</p>
        </header>

        <form className="filters" onSubmit={(e) => e.preventDefault()} aria-label="Filters">
          <div className="filters__header">
            <span className="filters__title">Filters</span>
            <span className="meta">Adjust and the list updates instantly</span>
          </div>

          <div className="filters__grid">
            <Field label="Gender">
              <select value={filters.type} onChange={e => onChange('type', e.target.value)}>
                <option value="">Choose gender</option>
                <option value="Boy">Boy</option>
                <option value="Girl">Girl</option>
              </select>
            </Field>

            <Field label="Country of Residence">
              <input value={filters.country} placeholder="e.g., Canada"
                onChange={e => onChange('country', e.target.value)} />
            </Field>

            <Field label="City">
              <input value={filters.city} placeholder="e.g., Toronto"
                onChange={e => onChange('city', e.target.value)} />
            </Field>

            <Field label="Religion">
              <input value={filters.religion} placeholder="e.g., Hindu"
                onChange={e => onChange('religion', e.target.value)} />
            </Field>

            <Field label="Min Birth Year">
              <input type="number" value={filters.minYob}
                onChange={e => onChange('minYob', e.target.value)} />
            </Field>

            <Field label="Max Birth Year">
              <input type="number" value={filters.maxYob}
                onChange={e => onChange('maxYob', e.target.value)} />
            </Field>

            <Field label="Willing to relocate">
              <select value={filters.relocate} onChange={e => onChange('relocate', e.target.value)}>
                <option value="">Any</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </Field>

            <div className="filters__actions">
              <button type="button" className="btn btn-secondary" onClick={clearAll}>Clear filters</button>
            </div>
          </div>
        </form>

        <div className="table-wrap table-wrap--scroll">
          <table className="table" aria-label="Proposals">
            <thead>
              <tr>
                <th>Type</th>
                <th>Location</th>
                <th>Birth Year</th>
                <th>Height</th>
                <th>Education</th>
                <th>Profession</th>
                <th>Religion</th>
                <th>Relocation</th>
                <th>Contact Email</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {view.length === 0 ? (
                <tr>
                  <td colSpan="10" className="table-empty">No matches. Try adjusting filters.</td>
                </tr>
              ) : (
                view.map(p => (
                  <tr key={p.id}>
                    <td>{p.type}</td>
                    <td>{p.city}, {p.country}</td>
                    <td>{p.yob}</td>
                    <td>{p.height || '-'}</td>
                    <td>{p.education}</td>
                    <td>{p.profession}</td>
                    <td>{p.religion}</td>
                    <td>{formatRelocate(p.relocate)}</td>
                    <td>{p.postedByEmail || '-'}</td>
                    <td>{p.isAvailable === false || p.status === 'rejected' ? 'Not available' : 'Available'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

function Field({ label, children }) {
  return (
    <label className="filters__field">
      <span className="filters__label">{label}</span>
      {children}
    </label>
  )
}
