import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../shared/services/auth.service';
import { CreateUser } from '../../../shared/interfaces/interfaces';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  errorMessage = '';
  isLoading = false;

  registerForm = this.fb.group({
    name: ['', [Validators.required]],
    login: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9_]+$/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/[a-zA-Z]/) // Хотя бы одна латинская буква
    ]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: this.passwordsMatchValidator });

  passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirm = control.get('confirmPassword')?.value;
    return password === confirm ? null : { passwordsMismatch: true };
  }

  // Геттеры для удобной работы в HTML
  get loginControl() { return this.registerForm.get('login'); }
  get passwordControl() { return this.registerForm.get('password'); }
  get nameControl() { return this.registerForm.get('name'); }
  get emailControl() { return this.registerForm.get('email'); }

  onRegister() {
    if (this.registerForm.invalid) {
      this.errorMessage = 'Пожалуйста, заполните форму корректно.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const { login, password, name, email } = this.registerForm.value;

    this.authService.checkLoginExists(login!).subscribe({
      next: (users) => {
        if (users.length > 0) {
          this.errorMessage = 'Пользователь с таким логином уже есть!';
          this.isLoading = false;
          return;
        }

        const newUser: CreateUser = {
          login: login!,
          password: password!,
          name: name!,
          email: email!,
          plants: [],
          events: {}
        };

        this.authService.register(newUser).subscribe({
          next: () => {
            alert('Регистрация успешна!');
            this.router.navigate(['/auth/login']);
          },
          error: () => {
            this.errorMessage = 'Ошибка при регистрации.';
            this.isLoading = false;
          }
        });
      },
      error: () => {
        this.errorMessage = 'Ошибка проверки логина.';
        this.isLoading = false;
      }
    });
  }
}
