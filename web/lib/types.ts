export type Nullable<T> = T | null

export type ApiErrorLike = {
  message?: string
  error?: string
  status?: number
}

export type User = {
  _id: string
  username: string
  fullname?: string
  email: string
  password?: string
  followers: string[]
  followings: string[]
  profilePic?: string
  bio?: string
  instagram?: string
  twitter?: string
  facebook?: string
  linkedin?: string
  bookmarks: string[]
  tokens?: Array<{ token: string }>
}

export type Blog = {
  _id: string
  title: string
  authorid: string
  authorImage?: string
  authorName?: string
  image: string
  description: string
  likes: string[]
  comments?: Array<{
    userId: string
    info: string
    blogId: string
  }>
  category: string
  publishDate: string
  readtime: string
}

export type LoginResponse = {
  status: number
  result: {
    validUser: User
    token: string
  }
}

export type ValidUserResponse = {
  status: number
  userValid: User
}

export type CounterResponse = {
  count: number
}

export type CategoryCountResponse = {
  blockchain: number
  fashion: number
  technology: number
  business: number
  health: number
  fitness: number
  javascript: number
}
