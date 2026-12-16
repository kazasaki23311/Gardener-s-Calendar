import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Plant, User } from '../interfaces/interfaces';

@Injectable({
  providedIn: 'root'
})
export class GardenService {
  private http = inject(HttpClient);
  private apiUrl = 'https://database-bv37.onrender.com';

  getPlants(): Observable<Plant[]> {
    return this.http.get<Plant[]>(`${this.apiUrl}/plants`);
  }

  createPlant(plant: Omit<Plant, 'id'>): Observable<Plant> {
    return this.http.post<Plant>(`${this.apiUrl}/plants`, plant);
  }

  updatePlant(id: string, patch: Partial<Plant>): Observable<Plant> {
    return this.http.patch<Plant>(`${this.apiUrl}/plants/${id}`, patch);
  }

  deletePlant(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/plants/${id}`);
  }

  getUser(userId: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${userId}`);
  }

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  updateUser(userId: string, patch: Partial<User>): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/users/${userId}`, patch);
  }
}
