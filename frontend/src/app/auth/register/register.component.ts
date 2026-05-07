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
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  email = '';
  password = '';
  role = 'ROLE_USER';
  error = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.error = '';

    if (!this.email.trim()) {
      this.error = 'Veuillez renseigner votre adresse email.';
      return;
    }

    if (!this.isValidEmail(this.email)) {
      this.error = 'Veuillez entrer une adresse email valide.';
      return;
    }

    if (!this.password.trim()) {
      this.error = 'Veuillez renseigner un mot de passe.';
      return;
    }

    if (this.password.length < 6) {
      this.error = 'Le mot de passe doit contenir au moins 6 caractères.';
      return;
    }

    if (!this.role) {
      this.error = 'Veuillez choisir un rôle.';
      return;
    }

    this.authService.register(this.email, this.password, [this.role]).subscribe({
      next: () => this.router.navigate(['/login']),
      error: (error: HttpErrorResponse) => {
        if (error.status === 409 || error.status === 422) {
          this.error = 'Cette adresse email est déjà utilisée.';
        } else if (error.status === 400) {
          this.error = 'Les informations envoyées sont invalides.';
        } else if (error.status === 0) {
          this.error = 'Impossible de contacter le serveur. Vérifiez que Symfony est lancé.';
        } else {
          this.error = 'Erreur lors de l’inscription.';
        }
      }
    });
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
