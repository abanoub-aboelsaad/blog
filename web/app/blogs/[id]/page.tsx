"use client"

import Image from "next/image"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Bookmark, BookmarkX, Heart, HeartCrack } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/components/auth-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import { appAssets } from "@/lib/assets"
import { stripHtml } from "@/lib/content"
import type { Blog } from "@/lib/types"

export default function BlogDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()
  const [blog, setBlog] = useState<Blog | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get<{ message: Blog | null }>(`/blog/${id}`)
        setBlog(response.message)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load blog")
      } finally {
        setLoading(false)
      }
    }
    if (id) load()
  }, [id])

  const mutate = async (path: string) => {
    if (!user?._id) {
      toast.error("Login first")
      return
    }
    try {
      const response = await api.patch<string>(path, { userId: user._id })
      toast.success(typeof response === "string" ? response : "Done")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed")
    }
  }

  if (loading) return <Skeleton className="h-96 w-full" />
  if (!blog) return <p className="text-muted-foreground">Blog not found.</p>

  return (
    <Card>
      <CardHeader>
        <CardTitle>{blog.title}</CardTitle>
        <CardDescription>{`${blog.authorName ?? "Unknown"} • ${blog.publishDate}`}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Image
          src={blog.image || appAssets.noResults}
          alt={blog.title}
          width={1200}
          height={500}
          className="h-72 w-full rounded-md object-cover"
        />
        <div className="flex flex-wrap gap-2">
          <Badge>{blog.category}</Badge>
          <Badge variant="outline">{blog.readtime}</Badge>
          <Badge variant="outline">{`Likes: ${blog.likes.length}`}</Badge>
        </div>
        <p className="whitespace-pre-wrap text-sm leading-7">{stripHtml(blog.description)}</p>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => mutate(`/like/${blog._id}`)}>
          <Heart />
          Like
        </Button>
        <Button variant="outline" onClick={() => mutate(`/unlike/${blog._id}`)}>
          <HeartCrack />
          Unlike
        </Button>
        <Button variant="outline" onClick={() => mutate(`/bookmarks/${blog._id}`)}>
          <Bookmark />
          Bookmark
        </Button>
        <Button variant="outline" onClick={() => mutate(`/unbookmark/${blog._id}`)}>
          <BookmarkX />
          Unbookmark
        </Button>
        <Button onClick={() => router.push(`/profile/${blog.authorid}`)}>Author Profile</Button>
      </CardFooter>
    </Card>
  )
}
