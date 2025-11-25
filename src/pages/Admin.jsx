import { useEffect, useState } from 'react'
import { adminListProposals, updateProposalStatus } from '../api/client.js'
import { useAuth } from '../state/AuthContext.jsx'

function useIsAdmin() {
  const { user } = useAuth()
  const admins = (import.meta.env.VITE_ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
  const email = (user?.email || '').toLowerCase()
  return admins.includes(email)
}

export default function AdminPage () {
  const { user } = useAuth()
  const isAdmin = useIsAdmin()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('pending')

  useEffect(() => {
    let cancelled = false
    async function load(){
      setLoading(true)
      setError('')
      try{
        const rows = await adminListProposals(status)
        if(!cancelled) setItems(rows)
      }catch(err){
        if(!cancelled) setError(err.message || 'Failed to load')
      }finally{
        if(!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [status])

  const onAction = async (id, action) => {
    const prev = items.slice()
    setItems(items.map(x => x.id===id ? { ...x, _busy: action } : x))
    try{
      await updateProposalStatus(id, action)
      // after action, reload the list
      const rows = await adminListProposals(status)
      setItems(rows)
    }catch(err){
      alert(err.message || 'Failed to update')
      setItems(prev)
    }
  }

  if(!user){
    return <div className="container"><h2>Admin</h2><p>Please sign in to continue.</p></div>
  }
  if(!isAdmin){
    return <div className="container"><h2>Admin</h2><p>Access denied. Your account is not an admin.</p></div>
  }

  return (
    <div className="container">
      <div className="page-head">
        <h2>Admin – Moderate Proposals</h2>
        <div className="row" style={{gap:12, alignItems:'center'}}>
          <label>Status filter:</label>
          <select value={status} onChange={e=>setStatus(e.target.value)}>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All</option>
          </select>
        </div>
      </div>

      {loading ? <p>Loading…</p> : error ? <p role="alert">{error}</p> : (
        items.length === 0 ? <p>No proposals found.</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Location</th>
                  <th>YOB</th>
                  <th>Education</th>
                  <th>Profession</th>
                  <th>Religion</th>
                  <th>Relocate</th>
                  <th>Contact</th>
                  <th>Posted By</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(row => (
                  <tr key={row.id}>
                    <td>{row.type}</td>
                    <td>{row.city}, {row.country}</td>
                    <td>{row.yob}</td>
                    <td>{row.education}</td>
                    <td>{row.profession}</td>
                    <td>{row.religion}</td>
                    <td>{row.relocate}</td>
                    <td>{row.contact}</td>
                    <td>{row.postedByEmail || '-'}</td>
                    <td>{row.status || (row.isAvailable ? 'approved' : 'pending')}</td>
                    <td>
                      <div style={{display:'flex', gap:8}}>
                        <button disabled={row._busy} onClick={()=>onAction(row.id, 'approve')}>{row._busy==='approve'?'…':'Approve'}</button>
                        <button disabled={row._busy} onClick={()=>onAction(row.id, 'reject')}>{row._busy==='reject'?'…':'Reject'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  )
}
