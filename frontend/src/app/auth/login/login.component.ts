import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.error = '';

    if (!this.email.trim()) {
      this.error = 'Veuillez renseigner votre adresse email.';
      return;
    }

    if (!this.password.trim()) {
      this.error = 'Veuillez renseigner votre mot de passe.';
      return;
    }

    if (!this.isValidEmail(this.email)) {
      this.error = 'Veuillez entrer une adresse email valide.';
      return;
    }

    this.authService.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/jeux']),
      error: (error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.error = 'Email ou mot de passe incorrect.';
        } else if (error.status === 400) {
          this.error = 'Les identifiants envoyés sont incomplets.';
        } else if (error.status === 0) {
          this.error = 'Impossible de contacter le serveur. Vérifiez que Symfony est lancé.';
        } else {
          this.error = 'Une erreur est survenue lors de la connexion.';
        }
      }
    });
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
