import axios, { AxiosResponse } from 'axios';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000/api';

export interface RouteData {
  directRoute: {
    distance: {
      meters: number;
      kilometers: string;
    };
    walkingTime: number;
    drivingTime: number;
  };
}

export const getDistanceAndTime = (
  token: string,
  startingLat: number,
  startingLng: number,
  destinationLat: number,
  destinationLng: number
): Promise<AxiosResponse<{ status: boolean; code: number; message: string; data: RouteData }>> => {
  return axios.get(`${BASE_URL}/places/distance`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      startingLat,
      startingLng,
      destinationLat,
      destinationLng
    }
  });
};