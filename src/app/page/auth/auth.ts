import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-auth', // Изменили на app-auth
  imports: [RouterOutlet, RouterLink, RouterLinkActive], // Добавили нужные директивы
  templateUrl: './auth.html',
  styleUrl: './auth.css' // Раскомментируйте или добавьте, если у вас есть файл стилей
})
export class Auth {}
