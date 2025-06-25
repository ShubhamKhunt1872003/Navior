// src/api/authApi.ts
import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api'; // change this

export const registerUser = (data: any) => {
  return axios.post(`${BASE_URL}/users/register`, data);
};

export const loginUser = (data: any) => {
  return axios.post(`${BASE_URL}/users/login`, data);
};
