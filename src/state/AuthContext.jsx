import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { loginAccount, registerAccount } from '../api/client.js'

const AuthContext = createContext(null)

const STORAGE_USER = 'sambandham-auth-user'

function loadStoredUser () {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_USER)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function storeUser (user) {
  if (typeof window === 'undefined') return
  try {
    if (!user) {
      window.localStorage.removeItem(STORAGE_USER)
    } else {
      window.localStorage.setItem(STORAGE_USER, JSON.stringify(user))
    }
  } catch {
    // ignore storage issues
  }
}

export function AuthProvider ({ children }) {
  const [user, setUser] = useState(() => loadStoredUser())

  useEffect(() => {
    storeUser(user)
  }, [user])

  const register = useCallback(async ({ name, email, password }) => {
    const created = await registerAccount({ name, email, password })
    setUser(created)
    return created
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const loggedIn = await loginAccount({ email, password })
    setUser(loggedIn)
    return loggedIn
  }, [])

  const signOut = useCallback(() => {
    setUser(null)
  }, [])

  const value = useMemo(() => ({
    user,
    setUser,
    signOut,
    register,
    login,
    isAuthenticated: Boolean(user)
  }), [user, signOut, register, login])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth () {
  return useContext(AuthContext)
}
