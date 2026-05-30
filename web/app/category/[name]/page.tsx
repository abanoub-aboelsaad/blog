"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { api } from "@/lib/api"
import type { Blog } from "@/lib/types"

export default function CategoryPage() {
  const { name } = useParams<{ name: string }>()
  const router = useRouter()
  const [blogs, setBlogs] = useState<Blog[]>([])

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get<{ blogs?: Blog[]; message?: string }>(`/tag/${decodeURIComponent(name)}`)
        setBlogs(response.blogs ?? [])
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load category")
      }
    }
    if (name) load()
  }, [name])

  return (
    <Card>
      <CardHeader>
        <CardTitle>{decodeURIComponent(name)}</CardTitle>
        <CardDescription>Posts matching this selected category.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {blogs.map((blog) => (
          <Card key={blog._id}>
            <CardHeader>
              <CardTitle className="text-base">{blog.title}</CardTitle>
              <CardDescription>{blog.authorName}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <Badge>{blog.readtime}</Badge>
              <Button onClick={() => router.push(`/blogs/${blog._id}`)}>Read</Button>
            </CardContent>
          </Card>
        ))}
        {blogs.length === 0 ? <p className="text-muted-foreground">No blogs in this category.</p> : null}
      </CardContent>
    </Card>
  )
}
