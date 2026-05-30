"use client"

import {
  createContext,
  useEffect,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { clearSession, getStoredToken, getStoredUser, persistSession } from "@/lib/auth"
import { api } from "@/lib/api"
import type { LoginResponse, User, ValidUserResponse } from "@/lib/types"

type AuthContextValue = {
  user: User | null
  token: string
  loading: boolean
  isAuthenticated: boolean
  setSession: (nextUser: User, nextToken: string) => void
  refreshUser: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  // Keep server and first client render identical to avoid hydration mismatch.
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState("")
  const [loading, setLoading] = useState(true)

  const setSession = useCallback((nextUser: User, nextToken: string) => {
    persistSession(nextUser, nextToken)
    setUser(nextUser)
    setToken(nextToken)
  }, [])

  const refreshUser = useCallback(async () => {
    const storedToken = getStoredToken()
    if (!storedToken) {
      setUser(null)
      setToken("")
      return
    }
    try {
      const result = await api.get<ValidUserResponse>("/validuser", undefined, true)
      if (result?.userValid) {
        setUser(result.userValid)
        setToken(storedToken)
        persistSession(result.userValid, storedToken)
      }
    } catch {
      clearSession()
      setUser(null)
      setToken("")
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.get("/logout", undefined, true)
    } catch {
      // Cleanup local session even if backend logout fails.
    } finally {
      clearSession()
      setUser(null)
      setToken("")
    }
  }, [])

  useEffect(() => {
    const hydrateSession = async () => {
      const storedUser = getStoredUser()
      const storedToken = getStoredToken()
      if (!storedUser || !storedToken) {
        setLoading(false)
        return
      }
      setUser(storedUser)
      setToken(storedToken)
      await refreshUser()
      setLoading(false)
    }
    void hydrateSession()
  }, [refreshUser])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      setSession,
      refreshUser,
      logout,
    }),
    [loading, logout, refreshUser, setSession, token, user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return context
}

export function extractLogin(response: LoginResponse) {
  return {
    user: response.result.validUser,
    token: response.result.token,
  }
}
