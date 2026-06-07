export type ApiBody<T> = {
  code: number
  message: string
  data?: T
}

export type AuthResponse = {
  accessToken: string
  refreshToken: string
  accessTokenExpiresIn: number
  refreshTokenExpiresIn: number
}

export type LatestRateResponse = {
  base: string
  quote: string
  rate: string | number
  date: string
}

export type ConvertResponse = {
  base: string
  quote: string
  amount: string | number
  rate: string | number
  convertedAmount: string | number
  date: string
}

export type RateResponse = {
  fromCurrency: string
  toCurrency: string
  rate: string
  rateDate: string
  fetchedAt: string
}

export type ArticleResponse = {
  id: number
  title: string
  content: string
  preview: string
}

export type PageResponse<T> = {
  page: number
  page_size: number
  total: number
  list: T[]
}

export type LikeResponse = {
  liked: boolean
  likes: number
}

export type LikesResponse = {
  likes: number
}

export type AuthPayload = {
  username: string
  password: string
}

export type ArticlePayload = {
  title: string
  preview: string
  content: string
}

export type CreateRatePayload = {
  fromCurrency: string
  toCurrency: string
  rate: string
  rateDate: string
}
