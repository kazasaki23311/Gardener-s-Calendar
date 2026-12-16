import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { User, CreateUser } from '../interfaces/interfaces';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'https://database-bv37.onrender.com/users';

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      this.currentUserSubject.next(JSON.parse(savedUser));
    }
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  login(login: string, password: string): Observable<User[]> {
    const url = `${this.apiUrl}?login=${login}&password=${password}`;
    return this.http.get<User[]>(url).pipe(
      tap(users => {
        if (users && users.length > 0) {
          this.setUser(users[0]);
        }
      })
    );
  }

  register(newUser: CreateUser): Observable<User> {
    return this.http.post<User>(this.apiUrl, newUser);
  }

  checkLoginExists(login: string): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}?login=${login}`);
  }

  logout() {
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  deleteUser(userId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`);
  }

  private setUser(user: User) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }
}
