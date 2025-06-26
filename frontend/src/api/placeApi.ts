// src/api/placeApi.ts
import axios, { AxiosResponse } from 'axios';
import { ApiResponse, Place } from '../types/Profile';

const BASE_URL = 'http://localhost:3000/api';

export const getPlaces = (
  token: string, 
  page = 1, 
  limit = 10, 
  search = '', 
  category = ''
): Promise<AxiosResponse<ApiResponse<Place>>> => {
  return axios.get(`${BASE_URL}/places`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      page,
      limit,
      search,
      category
    }
  });
};