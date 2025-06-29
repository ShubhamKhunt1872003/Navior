// src/api/placeApi.ts
import axios, { AxiosResponse } from 'axios';
import { ApiResponse, Place } from '../types/Place';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000/api';

export const getPlaces = (
  token: string, 
  page = 1, 
  limit = 10, 
  search = '', 
  category = '',
  favorites = false
): Promise<AxiosResponse<ApiResponse<Place>>> => {
  const params: Record<string, any> = {
    page,
    limit,
    search,
    category
  };
  
  if (favorites) {
    params.favorites = true;
  }

  return axios.get(`${BASE_URL}/places`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params
  });
};

export const addFavorite = (
  token: string,
  placeId: string
): Promise<AxiosResponse<{ status: boolean; data: Place }>> => {
  return axios.post(`${BASE_URL}/favorites`, { placeId }, {
    headers: {
      Authorization: `Bearer ${token}`,
    }
  });
};

export const removeFavorite = (
  token: string,
  placeId: string
): Promise<AxiosResponse<{ status: boolean }>> => {
  return axios.delete(`${BASE_URL}/favorites/${placeId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    }
  });
};