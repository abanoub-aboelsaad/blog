"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { useAuth } from "@/components/auth-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { api } from "@/lib/api"
import { appAssets } from "@/lib/assets"
import type { Blog, User } from "@/lib/types"

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user: me, setSession, token } = useAuth()
  const [profile, setProfile] = useState<User | null>(null)
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [followers, setFollowers] = useState<string[]>([])
  const [followings, setFollowings] = useState<string[]>([])
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    fullname: "",
    profilePic: "",
    bio: "",
    instagram: "",
    twitter: "",
    facebook: "",
    linkedin: "",
  })

  const isOwnProfile = me?._id === id

  useEffect(() => {
    const load = async () => {
      try {
        const [userRes, blogsRes, followersRes, followingsRes, usersRes] = await Promise.all([
          api.get<{ success: User | null }>(`/userById/${id}`),
          api.get<{ Blogs: Blog[] }>(`/blogsByAuthorId/${id}`),
          api.get<{ followers: string[] }>(`/${id}/followers`),
          api.get<{ followings: string[] }>(`/${id}/followings`),
          api.get<{ users: User[] }>("/getuser"),
        ])
        const userData = userRes.success
        setProfile(userData)
        setBlogs(blogsRes.Blogs ?? [])
        setFollowers(followersRes.followers ?? [])
        setFollowings(followingsRes.followings ?? [])
        setAllUsers(usersRes.users ?? [])
        if (userData) {
          setForm({
            fullname: userData.fullname ?? "",
            profilePic: userData.profilePic ?? "",
            bio: userData.bio ?? "",
            instagram: userData.instagram ?? "",
            twitter: userData.twitter ?? "",
            facebook: userData.facebook ?? "",
            linkedin: userData.linkedin ?? "",
          })
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to load profile")
      }
    }
    if (id) load()
  }, [id])

  const getUserName = (userId: string) =>
    allUsers.find((item) => item._id === userId)?.username ?? userId.slice(0, 8)

  const followAction = async (action: "follow" | "unfollow") => {
    if (!me?._id) return toast.error("Login first")
    try {
      const response = await api.patch<{ message?: string }>(`/${id}/${action}`, { userId: me._id })
      toast.success(response.message ?? "Done")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed")
    }
  }

  if (!profile) return <p className="text-muted-foreground">Profile not found.</p>

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-14">
              <AvatarImage src={profile.profilePic || appAssets.defaultProfile} />
              <AvatarFallback>{profile.username[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{profile.username}</CardTitle>
              <CardDescription>{profile.email}</CardDescription>
            </div>
          </div>
          {!isOwnProfile ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => followAction("follow")}>
                Follow
              </Button>
              <Button variant="outline" onClick={() => followAction("unfollow")}>
                Unfollow
              </Button>
            </div>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm">{profile.bio}</p>
          <div className="flex flex-wrap gap-2">
            {profile.instagram ? <Badge>Instagram</Badge> : null}
            {profile.twitter ? <Badge>Twitter</Badge> : null}
            {profile.facebook ? <Badge>Facebook</Badge> : null}
            {profile.linkedin ? <Badge>LinkedIn</Badge> : null}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="blogs">
        <TabsList>
          <TabsTrigger value="blogs">Blogs ({blogs.length})</TabsTrigger>
          <TabsTrigger value="followers">Followers ({followers.length})</TabsTrigger>
          <TabsTrigger value="followings">Following ({followings.length})</TabsTrigger>
          {isOwnProfile ? <TabsTrigger value="edit">Edit Profile</TabsTrigger> : null}
        </TabsList>
        <TabsContent value="blogs" className="space-y-2">
          {blogs.map((blog) => (
            <Card key={blog._id}>
              <CardHeader>
                <CardTitle className="text-base">{blog.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <Image src={blog.image || appAssets.noResults} alt={blog.title} width={120} height={72} className="h-18 w-30 rounded object-cover" />
                <Button onClick={() => router.push(`/blogs/${blog._id}`)}>Open</Button>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="followers" className="space-y-2">
          {followers.map((follower) => (
            <Badge key={follower} variant="secondary">
              {getUserName(follower)}
            </Badge>
          ))}
        </TabsContent>
        <TabsContent value="followings" className="space-y-2">
          {followings.map((following) => (
            <Badge key={following} variant="secondary">
              {getUserName(following)}
            </Badge>
          ))}
        </TabsContent>
        {isOwnProfile ? (
          <TabsContent value="edit">
            <Card>
              <CardHeader>
                <CardTitle>Update Profile</CardTitle>
                <CardDescription>Keep your profile details up to date.</CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  className="space-y-4"
                  onSubmit={async (event) => {
                    event.preventDefault()
                    setSaving(true)
                    try {
                      await api.patch(`/updateUser/${id}`, form)
                      const refreshed = await api.get<{ success: User }>(`/userById/${id}`)
                      if (refreshed.success && me) {
                        setSession({ ...me, ...refreshed.success }, token)
                      }
                      toast.success("Profile updated")
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Failed to update profile")
                    } finally {
                      setSaving(false)
                    }
                  }}
                >
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Full Name</Label>
                      <Input
                        value={form.fullname}
                        onChange={(event) => setForm((prev) => ({ ...prev, fullname: event.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Profile Picture URL</Label>
                      <Input
                        value={form.profilePic}
                        onChange={(event) => setForm((prev) => ({ ...prev, profilePic: event.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Bio</Label>
                    <Textarea
                      rows={4}
                      value={form.bio}
                      onChange={(event) => setForm((prev) => ({ ...prev, bio: event.target.value }))}
                    />
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <Input
                      placeholder="Instagram URL"
                      value={form.instagram}
                      onChange={(event) => setForm((prev) => ({ ...prev, instagram: event.target.value }))}
                    />
                    <Input
                      placeholder="Twitter URL"
                      value={form.twitter}
                      onChange={(event) => setForm((prev) => ({ ...prev, twitter: event.target.value }))}
                    />
                    <Input
                      placeholder="Facebook URL"
                      value={form.facebook}
                      onChange={(event) => setForm((prev) => ({ ...prev, facebook: event.target.value }))}
                    />
                    <Input
                      placeholder="LinkedIn URL"
                      value={form.linkedin}
                      onChange={(event) => setForm((prev) => ({ ...prev, linkedin: event.target.value }))}
                    />
                  </div>
                  <Button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        ) : null}
      </Tabs>
    </div>
  )
}
