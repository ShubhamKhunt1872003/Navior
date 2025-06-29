// src/api/authApi.ts
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000/api';

export const registerUser = (data: any) => {
  return axios.post(`${BASE_URL}/users/register`, data);
};

export const loginUser = (data: any) => {
  return axios.post(`${BASE_URL}/users/login`, data);
};
