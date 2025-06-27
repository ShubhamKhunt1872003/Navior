// src/types/Place.ts
export interface Place {
  _id: string;
  name: string;
  type: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  location: {
    street?: string;
    house_number?: string;
    postcode?: string;
    city?: string;
  };
  contact?: {
    phone?: string;
    website?: string;
  };
  opening_hours?: string;
  features?: {
    cuisine?: string;
    diet?: {
      vegetarian?: string;
      vegan?: string;
    };
    takeaway?: string;
    wheelchair_accessible?: string;
    internet_access?: string;
    outdoor_seating?: string;
  };
  payment_methods?: {
    cash?: string;
    credit_cards?: string;
  };
  artwork_details?: {
    artist_name?: string;
  };
  createdAt?: string;
  updatedAt?: string;
  isFavorite?: boolean; // This is added client-side
}

export interface ApiResponse<T> {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: T[];
}