"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { useRequireAuth } from "@/hooks/use-require-auth"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import type { CategoryCountResponse, CounterResponse } from "@/lib/types"

export default function DashboardPage() {
  const { loading } = useRequireAuth()
  const [userCount, setUserCount] = useState<number | null>(null)
  const [blogCount, setBlogCount] = useState<number | null>(null)
  const [categoryCount, setCategoryCount] = useState<CategoryCountResponse | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const [users, blogs, categories] = await Promise.all([
          api.get<CounterResponse>("/userscount"),
          api.get<CounterResponse>("/blogscount"),
          api.get<CategoryCountResponse>("/categorycount"),
        ])
        setUserCount(users.count)
        setBlogCount(blogs.count)
        setCategoryCount(categories)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load dashboard")
      }
    }
    if (!loading) load()
  }, [loading])

  if (loading) return null

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Total Users</CardTitle>
          <CardDescription>Current number of registered users.</CardDescription>
        </CardHeader>
        <CardContent>{userCount === null ? <Skeleton className="h-8 w-20" /> : <p className="text-3xl font-bold">{userCount}</p>}</CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Total Blogs</CardTitle>
          <CardDescription>Published posts across the platform.</CardDescription>
        </CardHeader>
        <CardContent>{blogCount === null ? <Skeleton className="h-8 w-20" /> : <p className="text-3xl font-bold">{blogCount}</p>}</CardContent>
      </Card>
      <Card className="md:col-span-3">
        <CardHeader>
          <CardTitle>Category Counts</CardTitle>
          <CardDescription>How posts are distributed by category.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {categoryCount
            ? Object.entries(categoryCount).map(([category, count]) => (
                <Badge key={category} variant="secondary">{`${category}: ${count}`}</Badge>
              ))
            : Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-6 w-20" />)}
        </CardContent>
      </Card>
    </div>
  )
}
