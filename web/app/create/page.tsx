"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { useRequireAuth } from "@/hooks/use-require-auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CATEGORIES } from "@/lib/constants"
import { api } from "@/lib/api"
import { uploadImage } from "@/lib/upload"

export default function CreatePage() {
  const router = useRouter()
  const { user, loading } = useRequireAuth()
  const [form, setForm] = useState<{
    title: string
    image: string
    description: string
    category: string
    readtime: string
  }>({
    title: "",
    image: "",
    description: "",
    category: CATEGORIES[0],
    readtime: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)

  if (loading) return null

  return (
    <Card className="mx-auto max-w-3xl">
      <CardHeader>
        <CardTitle>Create Blog</CardTitle>
        <CardDescription>Share a new post with your audience.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault()
            setSubmitting(true)
            try {
              let imageUrl = form.image
              if (selectedFile) {
                imageUrl = await uploadImage(selectedFile)
              }
              await api.post("/addBlog", {
                ...form,
                image: imageUrl,
                authorid: user?._id,
              })
              toast.success("Blog added")
              router.push("/")
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Failed to create blog")
            } finally {
              setSubmitting(false)
            }
          }}
        >
          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Cover Image URL</Label>
            <Input
              value={form.image}
              onChange={(event) => setForm((prev) => ({ ...prev, image: event.target.value }))}
              placeholder="Paste image URL or upload a file below"
            />
            <div
              className={`rounded-md border border-dashed p-4 text-sm ${dragActive ? "bg-muted" : ""}`}
              onDragOver={(event) => {
                event.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragActive(false)
                const file = event.dataTransfer.files?.[0]
                if (file) setSelectedFile(file)
              }}
            >
              <Label htmlFor="image-file">Drop image here or choose file</Label>
              <Input
                id="image-file"
                type="file"
                accept="image/*"
                onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
              />
              {selectedFile ? <p className="text-muted-foreground mt-2">{selectedFile.name}</p> : null}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={8}
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              required
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, category: value ?? prev.category }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Read Time</Label>
              <Input
                placeholder="5 min read"
                value={form.readtime}
                onChange={(event) => setForm((prev) => ({ ...prev, readtime: event.target.value }))}
                required
              />
            </div>
          </div>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Publishing..." : "Publish"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
