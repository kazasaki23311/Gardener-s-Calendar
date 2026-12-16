import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Button } from '../button/button';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [Button, RouterLink],
  templateUrl: './modal.html',
  styleUrl: './modal.css'
})
export class ModalComponent {
  @Input() title: string = 'Требуется вход';
  @Input() message: string = 'Для этого действия нужно войти в аккаунт.';
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }
}
