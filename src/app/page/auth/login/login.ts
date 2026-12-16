import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../shared/services/auth.service';
import { catchError, throwError, timeout } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  errorMessage = '';
  isLoading = false;

  loginForm = this.fb.group({
    login: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  // Геттеры для удобной работы в HTML
  get loginControl() { return this.loginForm.get('login'); }
  get passwordControl() { return this.loginForm.get('password'); }

  onLogin() {
    if (this.loginForm.invalid) {
      this.errorMessage = 'Пожалуйста, заполните поля корректно.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { login, password } = this.loginForm.value;

    this.authService.login(login!, password!).pipe(
      // Даем серверу 5 секунд на ответ
      timeout(5000),
      catchError((err) => {
        this.isLoading = false;
        // Если это таймаут или другая ошибка
        this.errorMessage = 'Сервер не отвечает. Попробуйте позже.';
        return throwError(() => err);
      })
    ).subscribe({
      next: (users) => {
        this.isLoading = false;
        if (users && users.length > 0) {
          this.router.navigate(['/calendar']);
        } else {
          this.errorMessage = 'Неверный логин или пароль!';
        }
      },
      error: (err) => {
        // Мы уже обработали ошибку в catchError выше
        console.error(err);
      }
    });
  }
}
