import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent {
  isLoginMode = true;
  authForm: FormGroup;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.authForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: [''] // Solo para registro
    });
  }

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
    this.errorMessage = null;
    this.successMessage = null;
    this.authForm.reset();
    
    // Ajustar validadores según el modo
    const confirmPasswordControl = this.authForm.get('confirmPassword');
    if (!this.isLoginMode) {
      confirmPasswordControl?.setValidators([Validators.required]);
    } else {
      confirmPasswordControl?.clearValidators();
    }
    confirmPasswordControl?.updateValueAndValidity();
  }

  onSubmit() {
    if (this.authForm.invalid) return;

    const { email, password, confirmPassword } = this.authForm.value;

    if (!this.isLoginMode && password !== confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    this.errorMessage = null;
    this.successMessage = null;

    if (this.isLoginMode) {
      this.authService.login({ email, password }).subscribe({
        next: () => {
          // La redirección la maneja el servicio
        },
        error: (err) => {
          this.errorMessage = 'Error en login: ' + (err.error?.message || 'Credenciales inválidas');
        }
      });
    } else {
      this.authService.register({ email, password }).subscribe({
        next: () => {
          this.successMessage = 'Registro exitoso. Por favor inicia sesión.';
          this.toggleMode(); // Volver a login
        },
        error: (err) => {
          this.errorMessage = 'Error en registro: ' + (err.error?.error || 'Intente nuevamente');
        }
      });
    }
  }
}
