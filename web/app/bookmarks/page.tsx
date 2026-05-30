"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useRequireAuth } from "@/hooks/use-require-auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { api } from "@/lib/api"
import { appAssets } from "@/lib/assets"
import type { Blog, User } from "@/lib/types"

export default function BookmarksPage() {
  const router = useRouter()
  const { user, loading } = useRequireAuth()
  const [blogs, setBlogs] = useState<Blog[]>([])

  useEffect(() => {
    const load = async () => {
      if (!user?._id) return
      try {
        const profile = await api.get<{ success: User | null }>(`/userById/${user._id}`)
        const ids = profile.success?.bookmarks ?? []
        const details = await Promise.all(
          ids.map(async (id) => {
            const response = await api.get<{ message: Blog | null }>(`/blog/${id}`)
            return response.message
          })
        )
        setBlogs(details.filter(Boolean) as Blog[])
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load bookmarks")
      }
    }
    if (!loading) load()
  }, [loading, user?._id])

  if (loading) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bookmarks</CardTitle>
        <CardDescription>Your saved posts for quick access.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {blogs.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-8">
            <Image src={appAssets.noResults} alt="No bookmarks" width={128} height={128} className="h-32 w-32" />
            <p className="text-muted-foreground">No bookmarks yet.</p>
          </div>
        ) : (
          blogs.map((blog) => (
            <Card key={blog._id}>
              <CardHeader>
                <CardTitle className="text-base">{blog.title}</CardTitle>
                <CardDescription>{blog.authorName}</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-between">
                <Button onClick={() => router.push(`/blogs/${blog._id}`)}>Open</Button>
                <Button
                  variant="outline"
                  onClick={async () => {
                    if (!user?._id) return
                    await api.patch(`/unbookmark/${blog._id}`, { userId: user._id })
                    setBlogs((prev) => prev.filter((item) => item._id !== blog._id))
                  }}
                >
                  Remove
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </CardContent>
    </Card>
  )
}
