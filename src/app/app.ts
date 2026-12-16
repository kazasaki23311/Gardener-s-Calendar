import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router'; // <-- Добавили RouterLink
import { CommonModule } from '@angular/common';
import { AuthService } from './shared/services/auth.service';
import { Button } from './shared/components/button/button'
import { ModalComponent } from './shared/components/modal/modal'

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, CommonModule, Button, ModalComponent], // <-- Добавили CommonModule для async
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  public authService = inject(AuthService);
  private router = inject(Router);
  isModalOpen = false;
  logout() {
    this.authService.logout();
    this.router.navigate(['/calendar']);
  }
  openModal() {
    this.isModalOpen = true;
  }
  closeModal() {
    this.isModalOpen = false;
  }
}
