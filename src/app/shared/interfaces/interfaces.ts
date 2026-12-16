// ---------- Общая база растений ----------
export interface Plant {
  id: string;
  name: string;
  sort: string;
  category: string;
  image: string;
  watering: number;      // <-- как в базе
  fertilizing: number;   // <-- как в базе
  ripeningDays: number;
}

// ---------- Растение у конкретного юзера ----------
export interface UserPlant {
  plantId: string;      // ссылка на Plant.id
  plantedAt: string;    // "2026-12-03" — единственное место, где хранится дата посадки
}

// ---------- События за день ----------
export interface DayEvents {
  watered?: string[];
  fertilized?: string[];
}

// ---------- Пользователь ----------
// То, что хранится и возвращается (без пароля)
export interface User {
  id: string;
  login: string;
  name: string;
  role: string;
  email: string;
  plants: UserPlant[];
  events: { [date: string]: DayEvents };
}

// 2. Данные для регистрации (С паролем, без id)
export interface CreateUser {
  login: string;
  password: string; // <-- вот он, тут
  name: string;
  email: string;
  plants: UserPlant[];
  events: { [date: string]: DayEvents };
}
