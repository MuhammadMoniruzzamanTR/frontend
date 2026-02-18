import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, LoginRequest, LoginResponse } from '../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  showPassword = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    // Check if user is already logged in
    if (this.authService.isAuthenticated()) {
      console.log('User already logged in, redirecting...');
      this.router.navigate(['/']);
    }
  }
  // Form field getters for easier access in template
  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  // Toggle password visibility
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  // Handle form submission
  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const loginData: LoginRequest = {
        email: this.email?.value?.trim(), // Trim whitespace
        password: this.password?.value
      };

      console.log('🔐 Attempting login with:', { email: loginData.email });

      // Use real backend API authentication
      this.authService.login(loginData).subscribe({
        next: (response) => {
          console.log('� API Response:', response);
          if (response.success) {
            this.handleLoginSuccess(response);
          } else {
            this.handleLoginError(response.message || 'Invalid email or password');
          }
        },
        error: (error) => {
          console.error('🚨 Login error:', error);
          this.handleLoginError('Unable to connect to server. Please try again.');
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  // Handle successful login
  private handleLoginSuccess(response: LoginResponse): void {
    console.log('✅ Login successful:', response);
    
    // Store authentication data
    if (response.token) {
      localStorage.setItem('authToken', response.token);
    }
    if (response.user) {
      localStorage.setItem('currentUser', JSON.stringify(response.user));
    }

    this.isLoading = false;
    
    // Redirect to main page
    this.router.navigate(['/']);
  }

  // Handle login error
  private handleLoginError(error: string): void {
    console.error('❌ Login failed:', error);
    this.errorMessage = error;
    this.isLoading = false;
  }

  // Mark all form fields as touched to show validation errors
  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });
  }

  // Get error message for a specific field
  getFieldErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    
    if (field?.hasError('required')) {
      return `${this.capitalizeFirst(fieldName)} is required`;
    }
    
    if (field?.hasError('email')) {
      return 'Please enter a valid email address';
    }
    
    if (field?.hasError('minlength')) {
      const minLength = field.errors?.['minlength']?.requiredLength;
      return `${this.capitalizeFirst(fieldName)} must be at least ${minLength} characters`;
    }
    
    return '';
  }

  // Helper function to capitalize first letter
  private capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Demo credentials helper
  fillDemoCredentials(): void {
    this.loginForm.patchValue({
      email: 'test.user@example.com',
      password: 'TestPassword123!'
    });
  }
}
