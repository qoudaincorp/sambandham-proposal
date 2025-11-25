const API_URL = import.meta.env.VITE_APPSCRIPT_URL

const LOCAL_ACCOUNTS_KEY = 'sambandham-auth-accounts'

function normalizeEmail(email) {
  return (email || '').trim().toLowerCase()
}

function readLocalAccounts() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(LOCAL_ACCOUNTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeLocalAccounts(accounts) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts))
  } catch {
    // ignore storage errors locally
  }
}

async function postToScript(op, payload) {
  const res = await fetch(API_URL, {
    method: 'POST',
    body: JSON.stringify({ op, payload })
  })
  const text = await res.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    data = null
  }
  if (!res.ok) {
    throw new Error((data && data.error) || 'Request failed')
  }
  if (!data || data.ok === false) {
    throw new Error((data && data.error) || 'Request failed')
  }
  return data
}

export async function registerAccount({ name = '', email, password }) {
  if (!API_URL) {
    const cleanEmail = normalizeEmail(email)
    if (!cleanEmail || !password) throw new Error('Email and password are required')
    const accounts = readLocalAccounts()
    if (accounts.some(acc => acc.email === cleanEmail)) {
      throw new Error('An account with this email already exists')
    }
    const account = { email: cleanEmail, password, name: name.trim() }
    accounts.push(account)
    writeLocalAccounts(accounts)
    return { email: account.email, name: account.name }
  }
  const data = await postToScript('registerAccount', { name, email, password })
  return data.user
}

export async function loginAccount({ email, password }) {
  if (!API_URL) {
    const cleanEmail = normalizeEmail(email)
    if (!cleanEmail || !password) throw new Error('Email and password are required')
    const accounts = readLocalAccounts()
    const account = accounts.find(acc => acc.email === cleanEmail)
    if (!account || account.password !== password) {
      throw new Error('Invalid credentials')
    }
    return { email: account.email, name: account.name }
  }
  const data = await postToScript('loginAccount', { email, password })
  return data.user
}

export async function listProposals() {
  if (!API_URL) {
    const res = await fetch('/mock/proposals.json')
    const data = await res.json()
    return data.proposals
  }
  const url = new URL(API_URL)
  url.searchParams.set('action', 'list')
  const res = await fetch(url.toString(), { method: 'GET' })
  if (!res.ok) throw new Error('Failed to fetch proposals')
  const data = await res.json()
  return data.proposals
}

export async function createProposal(payload) {
  if (!API_URL) {
    return { ok: true, id: 'LOCAL-' + Math.random().toString(36).slice(2, 8) }
  }
  const data = await postToScript('createProposal', payload)
  return data
}

export async function adminListProposals(status = 'pending') {
  if (!API_URL) {
    const res = await fetch('/mock/proposals.json')
    const data = await res.json()
    return data.proposals.filter(p => (status === 'all' ? true : (p.status || 'approved') === status))
  }
  const url = new URL(API_URL)
  url.searchParams.set('action', 'adminList')
  url.searchParams.set('status', status)
  const res = await fetch(url.toString(), { method: 'GET' })
  if (!res.ok) throw new Error('Failed to fetch admin proposals')
  const data = await res.json()
  return data.proposals
}

export async function updateProposalStatus(id, action) {
  if (!API_URL) {
    return { ok: true, id, action }
  }
  const data = await postToScript('updateStatus', { id, action })
  return data
}
