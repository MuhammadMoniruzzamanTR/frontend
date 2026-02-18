import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAuthed = authService.isAuthenticated();
  if (isAuthed) {
    return true;
  }

  // Redirect to login with optional return URL
  router.navigate(['/login'], { queryParams: { redirect: state.url } });
  return false;
};
