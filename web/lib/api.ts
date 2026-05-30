import { getStoredToken } from "@/lib/auth"
import type { ApiErrorLike } from "@/lib/types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: unknown
  auth?: boolean
  signal?: AbortSignal
}

function normalizeMessage(payload: unknown, fallback: string): string {
  if (!payload) return fallback
  if (typeof payload === "string") return payload
  if (Array.isArray(payload)) return fallback
  const record = payload as ApiErrorLike
  return record.error || record.message || fallback
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }

  if (options.auth) {
    const token = getStoredToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    credentials: "include",
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
    cache: "no-store",
  })

  const text = await response.text()
  let payload: unknown = null
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = text
    }
  }

  if (!response.ok) {
    throw new Error(normalizeMessage(payload, `Request failed (${response.status})`))
  }

  if (payload && typeof payload === "object") {
    const candidate = payload as ApiErrorLike
    if (candidate.error) {
      throw new Error(candidate.error)
    }
  }

  return payload as T
}

export const api = {
  get: <T>(path: string, signal?: AbortSignal, auth = false) => request<T>(path, { signal, auth }),
  post: <T>(path: string, body?: unknown, auth = false) =>
    request<T>(path, { method: "POST", body, auth }),
  patch: <T>(path: string, body?: unknown, auth = false) =>
    request<T>(path, { method: "PATCH", body, auth }),
  delete: <T>(path: string, body?: unknown, auth = false) =>
    request<T>(path, { method: "DELETE", body, auth }),
  message: normalizeMessage,
}
