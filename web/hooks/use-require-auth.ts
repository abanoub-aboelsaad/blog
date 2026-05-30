"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"

export function useRequireAuth() {
  const router = useRouter()
  const auth = useAuth()

  useEffect(() => {
    if (!auth.loading && !auth.isAuthenticated) {
      router.replace("/login")
    }
  }, [auth.isAuthenticated, auth.loading, router])

  return auth
}
