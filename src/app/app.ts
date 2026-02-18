import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,      // For <router-outlet>
    RouterLink,        // For routerLink directive
    RouterLinkActive,  // For routerLinkActive directive
    CommonModule       // For *ngIf
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Product Store';
  isAuthenticated = false;
  currentUser: any = null;
  menuOpen = false;
  private authSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check authentication status
    this.isAuthenticated = this.authService.isAuthenticated();
    this.currentUser = this.authService.getCurrentUser();
    
    console.log('🏁 App initialized - Auth state:', {
      isAuthenticated: this.isAuthenticated,
      user: this.currentUser
    });
    
    // Subscribe to authentication changes
    this.authSubscription = this.authService.authStateChanged.subscribe(
      (isAuthenticated: boolean) => {
        this.isAuthenticated = isAuthenticated;
        this.currentUser = isAuthenticated ? this.authService.getCurrentUser() : null;
        console.log('🔄 Auth state changed:', { isAuthenticated, user: this.currentUser });
      }
    );
  }

  ngOnDestroy(): void {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }

  logout(): void {
    console.log('🚪 User logout initiated');
    this.authService.logout().subscribe({
      next: (response) => {
        console.log('✅ Logout successful:', response);
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('❌ Logout error:', error);
        // Even if logout fails, clear local session
        this.authService.clearAuthData();
        this.router.navigate(['/login']);
      }
    });
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    if (this.menuOpen) this.menuOpen = false;
  }

  getUserDisplayName(): string {
    if (this.currentUser) {
      if (this.currentUser.firstName && this.currentUser.lastName) {
        return `${this.currentUser.firstName} ${this.currentUser.lastName}`;
      } else if (this.currentUser.username) {
        return this.currentUser.username;
      } else if (this.currentUser.email) {
        return this.currentUser.email;
      }
    }
    return 'User';
  }
}