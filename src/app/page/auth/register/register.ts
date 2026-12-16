import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../shared/services/auth.service';
import { CreateUser } from '../../../shared/interfaces/interfaces';
import { MainInput } from '../../../shared/components/main-input/main-input';
import { Button } from '../../../shared/components/button/button';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink, MainInput, Button],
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
      Validators.pattern(/[a-zA-Z]/)
    ]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: this.passwordsMatchValidator });

  passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirm = control.get('confirmPassword')?.value;
    return password === confirm ? null : { passwordsMismatch: true };
  }

  get nameControl(): FormControl<string> {
    return this.registerForm.get('name') as FormControl<string>;
  }
  get loginControl(): FormControl<string> {
    return this.registerForm.get('login') as FormControl<string>;
  }
  get emailControl(): FormControl<string> {
    return this.registerForm.get('email') as FormControl<string>;
  }
  get passwordControl(): FormControl<string> {
    return this.registerForm.get('password') as FormControl<string>;
  }
  get confirmPasswordControl(): FormControl<string> {
    return this.registerForm.get('confirmPassword') as FormControl<string>;
  }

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
            this.isLoading = false;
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
