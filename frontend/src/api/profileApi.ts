import axios from 'axios';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000/api';

export const getProfile = (token: string) => {
  return axios.get(`${BASE_URL}/users/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const updateProfile = (profileData: any, token: string) => {
  return axios.put(`${BASE_URL}/users/profile`, profileData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

