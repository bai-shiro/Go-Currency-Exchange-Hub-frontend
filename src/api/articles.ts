import { apiClient } from './client'
import type { ArticlePayload, ArticleResponse, LikeResponse, LikesResponse, PageResponse } from '../types/api'

export const fetchArticles = async (page = 1, pageSize = 10) => {
  const response = await apiClient.get<PageResponse<ArticleResponse>>('/articles', {
    params: { page, page_size: pageSize },
  })
  return response.data
}

export const fetchArticle = async (id: number) => {
  const response = await apiClient.get<ArticleResponse>(`/articles/${id}`)
  return response.data
}

export const fetchLikes = async (id: number) => {
  const response = await apiClient.get<LikesResponse>(`/articles/${id}/likes`)
  return response.data
}

export const createArticle = async (payload: ArticlePayload) => {
  const response = await apiClient.post<ArticleResponse>('/articles', payload)
  return response.data
}

export const updateArticle = async (id: number, payload: ArticlePayload) => {
  const response = await apiClient.put<ArticleResponse>(`/articles/${id}`, payload)
  return response.data
}

export const deleteArticle = async (id: number) => {
  const response = await apiClient.delete<{ message: string }>(`/articles/${id}`)
  return response.data
}

export const toggleLike = async (id: number) => {
  const response = await apiClient.post<LikeResponse>(`/articles/${id}/like`)
  return response.data
}
