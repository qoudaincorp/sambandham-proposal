import { useEffect, useState } from 'react'

export default function Filters({ value, onChange }) {
  const [local, setLocal] = useState(value)
  useEffect(() => setLocal(value), [value])

  const handle = (k, v) => {
    const next = { ...local, [k]: v }
    setLocal(next)
    onChange(next)
  }

  return (
    <div className="card filters-card" aria-label="Filters">
      <div className="filters-grid">
        <label>
          <span>Looking for</span>
          <select value={local.type} onChange={e => handle('type', e.target.value)}>
            <option value="">Any</option>
            <option>Boy</option>
            <option>Girl</option>
          </select>
        </label>

        <label>
          <span>Country</span>
          <input value={local.country} placeholder="e.g., Canada" onChange={e => handle('country', e.target.value)} />
        </label>

        <label>
          <span>City</span>
          <input value={local.city} placeholder="e.g., Toronto" onChange={e => handle('city', e.target.value)} />
        </label>

        <label>
          <span>Religion</span>
          <input value={local.religion} placeholder="e.g., Hindu" onChange={e => handle('religion', e.target.value)} />
        </label>

        <label>
          <span>Min Birth Year</span>
          <input type="number" value={local.minYob} onChange={e => handle('minYob', e.target.value)} />
        </label>

        <label>
          <span>Max Birth Year</span>
          <input type="number" value={local.maxYob} onChange={e => handle('maxYob', e.target.value)} />
        </label>

        <label>
          <span>Willing to relocate</span>
          <select value={local.relocate} onChange={e => handle('relocate', e.target.value)}>
            <option value="">Any</option>
            <option>Open to relocate</option>
            <option>Prefers current country</option>
          </select>
        </label>

        <div className="filters-actions">
          <button
            type="button"
            onClick={() =>
              onChange({ type: '', country: '', city: '', religion: '', minYob: '', maxYob: '', relocate: '' })
            }
          >
            Clear filters
          </button>
        </div>
      </div>
    </div>
  )
}
