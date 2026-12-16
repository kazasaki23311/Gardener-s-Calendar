export interface Plant {
  id: string;
  name: string;
  sort: string;
  category: string;
  image: string;
  icon?: string;
  watering: number;
  fertilizing: number;
  ripeningDays: number;
}

export interface UserPlant {
  plantId: string;
  plantedAt: string;
}

export interface DayEvents {
  watered?: string[];
  fertilized?: string[];
}

export interface User {
  id: string;
  login: string;
  name: string;
  role: string;
  email: string;
  plants: UserPlant[];
  events: { [date: string]: DayEvents };
}

export interface CreateUser {
  login: string;
  password: string;
  name: string;
  email: string;
  plants: UserPlant[];
  events: { [date: string]: DayEvents };
}
