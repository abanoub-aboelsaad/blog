"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Heart, Bookmark, PenLine } from "lucide-react"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { appAssets } from "@/lib/assets"
import { api } from "@/lib/api"
import { useAuth } from "@/components/auth-provider"
import { stripHtml } from "@/lib/content"
import type { Blog, CategoryCountResponse } from "@/lib/types"

export default function HomePage() {
  const router = useRouter()
  const { user } = useAuth()
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [counts, setCounts] = useState<CategoryCountResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [allBlogs, categoryCounts] = await Promise.all([
          api.get<Blog[]>("/blogs"),
          api.get<CategoryCountResponse>("/categorycount"),
        ])
        setBlogs(allBlogs)
        setCounts(categoryCounts)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load feed")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const onLike = async (blogId: string) => {
    if (!user?._id) return toast.error("Login first")
    try {
      const response = await api.patch<string>(`/like/${blogId}`, { userId: user._id })
      toast.success(typeof response === "string" ? response : "Updated")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Like failed")
    }
  }

  const onBookmark = async (blogId: string) => {
    if (!user?._id) return toast.error("Login first")
    try {
      const response = await api.patch<string>(`/bookmarks/${blogId}`, { userId: user._id })
      toast.success(typeof response === "string" ? response : "Bookmarked")
    } catch {
      const fallback = await api.patch<string>(`/bookmark/${blogId}`, { userId: user._id })
      toast.success(typeof fallback === "string" ? fallback : "Bookmarked")
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Latest Blogs</CardTitle>
          <CardDescription>Read, like, bookmark and navigate to detailed views.</CardDescription>
        </CardHeader>
        {counts ? (
          <CardContent className="flex flex-wrap gap-2">
            {Object.entries(counts).map(([key, value]) => (
              <Badge key={key} variant="secondary">{`${key}: ${value}`}</Badge>
            ))}
          </CardContent>
        ) : null}
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index}>
              <CardHeader>
                <Skeleton className="h-6 w-2/3" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : blogs.length === 0 ? (
        <Card className="py-10">
          <CardContent className="flex flex-col items-center gap-4">
            <Image src={appAssets.noResults} alt="No blogs" width={160} height={160} className="h-40 w-40" />
            <p className="text-muted-foreground">No blogs found yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {blogs.map((blog) => (
            <Card key={blog._id}>
              <CardHeader>
                <CardTitle className="line-clamp-2">{blog.title}</CardTitle>
                <CardDescription>{`${blog.authorName ?? "Unknown"} • ${blog.publishDate}`}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Image
                  src={blog.image || appAssets.noResults}
                  alt={blog.title}
                  width={600}
                  height={300}
                  className="h-44 w-full rounded-md object-cover"
                />
                <p className="text-muted-foreground line-clamp-3 text-sm">{stripHtml(blog.description)}</p>
                <div className="flex items-center gap-2">
                  <Badge>{blog.category}</Badge>
                  <Badge variant="outline">{blog.readtime}</Badge>
                  <Badge variant="outline">{`Likes: ${blog.likes.length}`}</Badge>
                </div>
              </CardContent>
              <CardFooter className="flex flex-wrap gap-2">
                <Button onClick={() => router.push(`/blogs/${blog._id}`)}>Open</Button>
                {user?._id === blog.authorid ? (
                  <Button variant="outline" onClick={() => router.push(`/edit/${blog._id}`)}>
                    <PenLine />
                    Edit
                  </Button>
                ) : null}
                <Button variant="outline" onClick={() => onLike(blog._id)}>
                  <Heart />
                  Like
                </Button>
                <Button variant="outline" onClick={() => onBookmark(blog._id)}>
                  <Bookmark />
                  Bookmark
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
