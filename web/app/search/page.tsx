"use client"

import Image from "next/image"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { api } from "@/lib/api"
import { appAssets } from "@/lib/assets"
import type { Blog, User } from "@/lib/types"

type SearchType = "title" | "category" | "author"

export default function SearchPage() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [type, setType] = useState<SearchType>("title")
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [authors, setAuthors] = useState<User[]>([])

  const runSearch = async () => {
    if (!query.trim()) return
    try {
      if (type === "author") {
        const response = await api.get<unknown>(`/search/author?q=${encodeURIComponent(query)}`)
        setAuthors(Array.isArray(response) ? (response as User[]) : [])
        setBlogs([])
        if (!Array.isArray(response)) {
          toast.error("Author search returned invalid data")
        }
        return
      }
      const response = await api.get<unknown>(`/search/${type}?q=${encodeURIComponent(query)}`)
      setBlogs(Array.isArray(response) ? (response as Blog[]) : [])
      setAuthors([])
      if (!Array.isArray(response)) {
        toast.error("Search returned invalid data")
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Search failed")
    }
  }

  const noResults = type === "author" ? authors.length === 0 : blogs.length === 0

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
          <CardDescription>Search by blog title, category or author username.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[220px_1fr_auto]">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={type}
                onValueChange={(value) => setType((value as SearchType | null) ?? "title")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="title">Title</SelectItem>
                  <SelectItem value="category">Category</SelectItem>
                  <SelectItem value="author">Author</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Query</Label>
              <Input value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <div className="self-end">
              <Button onClick={runSearch}>Search</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {noResults ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-8">
            <Image src={appAssets.noResults} alt="No results" width={128} height={128} className="h-32 w-32" />
            <p className="text-muted-foreground text-sm">No matching records yet.</p>
          </CardContent>
        </Card>
      ) : type === "author" ? (
        <div className="grid gap-3 md:grid-cols-2">
          {authors.map((author) => (
            <Card key={author._id}>
              <CardHeader>
                <CardTitle>{author.username}</CardTitle>
                <CardDescription>{author.email}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => router.push(`/profile/${author._id}`)}>Open Profile</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {blogs.map((blog) => (
            <Card key={blog._id}>
              <CardHeader>
                <CardTitle className="line-clamp-2">{blog.title}</CardTitle>
                <CardDescription>{blog.authorName}</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <Badge>{blog.category}</Badge>
                <Button onClick={() => router.push(`/blogs/${blog._id}`)}>Open</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
