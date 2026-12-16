import { Component, inject } from '@angular/core';
import { FormControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Button } from '../../../shared/components/button/button';
import { MainInput } from '../../../shared/components/main-input/main-input';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../shared/services/auth.service';
import { catchError, throwError, timeout } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, Button, MainInput],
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

  get loginControl(): FormControl<string> {
    return this.loginForm.get('login') as FormControl<string>;
  }

  get passwordControl(): FormControl<string> {
    return this.loginForm.get('password') as FormControl<string>;
  }
  onLogin() {
    if (this.loginForm.invalid) {
      this.errorMessage = 'Пожалуйста, заполните поля корректно.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { login, password } = this.loginForm.value;

    this.authService.login(login!, password!).pipe(
      timeout(5000),
      catchError((err) => {
        this.isLoading = false;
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
        console.error(err);
      }
    });
  }
}
