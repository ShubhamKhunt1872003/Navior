import axios, { AxiosResponse } from 'axios';
import { ApiResponse, Place } from '../types/Place';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000/api';

export const getPlacesByMood = (
  token: string,
  mood: string,
  page = 1,
  limit = 10
): Promise<AxiosResponse<ApiResponse<Place>>> => {
  return axios.get(`${BASE_URL}/mood`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      mood,
      page,
      limit
    }
  });
};