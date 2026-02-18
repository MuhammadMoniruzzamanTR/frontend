import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

// Authentication interfaces
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username?: string;
  firstName: string;
  lastName: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: {
    id: number;
    email: string;
    name: string;
    role: string;
  };
  message?: string;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.backendUrl + environment.apiUrl; // Uses environment configuration
  
  private currentUserKey = 'currentUser';
  private authTokenKey = 'authToken';
  
  // Authentication state management
  private authStateSubject!: BehaviorSubject<boolean>;
  public authStateChanged!: Observable<boolean>;

  constructor(private http: HttpClient) {
    console.log('🔐 AuthService initialized');
    console.log('🌍 API URL:', this.apiUrl);
    
    // Initialize auth state after constructor
    this.initializeAuthState();
  }

  private initializeAuthState(): void {
    const initialAuthState = this.checkAuthStatus();
    this.authStateSubject = new BehaviorSubject<boolean>(initialAuthState);
    this.authStateChanged = this.authStateSubject.asObservable();
    console.log('🔄 Initial auth state:', initialAuthState);
  }

  private checkAuthStatus(): boolean {
    const token = localStorage.getItem(this.authTokenKey);
    const userStr = localStorage.getItem(this.currentUserKey);
    return !!(token && userStr);
  }

  // Login method - connects to real backend API
  login(credentials: LoginRequest): Observable<LoginResponse> {
    console.log('🔄 Attempting login for:', credentials.email);
    
    const loginUrl = `${this.apiUrl}/Auth/login`; // Updated to match your backend endpoint
    console.log('🌐 Login URL:', loginUrl);
    
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }),
      responseType: 'text' as const // Handle as text first to avoid parsing issues
    };

    return this.http.post(loginUrl, credentials, httpOptions).pipe(
      map((response: any) => {
        try {
          // Parse the text response as JSON
          let parsedResponse;
          if (typeof response === 'string') {
            parsedResponse = JSON.parse(response);
          } else {
            parsedResponse = response;
          }
          
          console.log('✅ Login response received:', parsedResponse);
          
          if (parsedResponse.success && parsedResponse.token && parsedResponse.user) {
            // Store authentication data
            this.setAuthToken(parsedResponse.token);
            this.setCurrentUser(parsedResponse.user);
            console.log('✅ Authentication data stored');
          }
          
          return parsedResponse as LoginResponse;
        } catch (parseError) {
          console.error('❌ Login response parse error:', parseError);
          console.error('❌ Raw response:', response);
          return {
            success: false,
            message: 'Invalid response format from server'
          } as LoginResponse;
        }
      }),
      catchError((error: any) => {
        console.error('❌ Login API error:', error);
        console.error('❌ Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          url: error.url
        });
        
        // Return a failed response instead of throwing
        const failedResponse: LoginResponse = {
          success: false,
          message: this.getErrorMessage(error)
        };
        
        return of(failedResponse);
      })
    );
  }

  // Register method
  register(userData: RegisterRequest): Observable<LoginResponse> {
    console.log('🔄 Attempting registration for:', userData.email);
    
    const registerUrl = `${this.apiUrl}/auth/register`;
    console.log('🌐 Register URL:', registerUrl);
    
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      })
    };

    return this.http.post<LoginResponse>(registerUrl, userData, httpOptions).pipe(
      tap((response: LoginResponse) => {
        console.log('✅ Registration response received:', response);
      }),
      catchError((error: any) => {
        console.error('❌ Registration API error:', error);
        
        const failedResponse: LoginResponse = {
          success: false,
          message: this.getErrorMessage(error)
        };
        
        return of(failedResponse);
      })
    );
  }

  // Logout method
  logout(): Observable<any> {
    console.log('🔄 Attempting logout...');
    
    const logoutUrl = `${this.apiUrl}/Auth/logout`;
    const token = this.getAuthToken();
    
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      })
    };

    return this.http.post(logoutUrl, {}, httpOptions).pipe(
      tap(() => {
        console.log('✅ Logout successful');
        this.clearAuthData();
      }),
      catchError((error: any) => {
        console.error('❌ Logout API error:', error);
        // Clear local data even if API call fails
        this.clearAuthData();
        return of({ success: true });
      })
    );
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = this.getAuthToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Get current user
  getCurrentUser(): AuthUser | null {
    try {
      const userStr = localStorage.getItem(this.currentUserKey);
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  // Get auth token
  getAuthToken(): string | null {
    return localStorage.getItem(this.authTokenKey);
  }

  // Set auth token
  private setAuthToken(token: string): void {
    localStorage.setItem(this.authTokenKey, token);
    this.authStateSubject.next(true);
  }

  // Set current user
  private setCurrentUser(user: AuthUser): void {
    localStorage.setItem(this.currentUserKey, JSON.stringify(user));
    this.authStateSubject.next(true);
  }

  // Clear authentication data
  clearAuthData(): void {
    localStorage.removeItem(this.authTokenKey);
    localStorage.removeItem(this.currentUserKey);
    console.log('🧹 Authentication data cleared');
    this.authStateSubject.next(false);
  }

  // Get user-friendly error message
  private getErrorMessage(error: any): string {
    if (error.status === 0) {
      return 'Unable to connect to server. Please check your internet connection.';
    }
    
    if (error.status === 401) {
      return 'Invalid email or password.';
    }
    
    if (error.status === 403) {
      return 'Account is locked or disabled.';
    }
    
    if (error.status === 404) {
      return 'Authentication service not found. Please contact support.';
    }
    
    if (error.status >= 500) {
      return 'Server error. Please try again later.';
    }
    
    // Check if error has a message in the response
    if (error.error && error.error.message) {
      return error.error.message;
    }
    
    if (error.message) {
      return error.message;
    }
    
    return 'An unexpected error occurred. Please try again.';
  }

  // Demo login method (fallback)
  demoLogin(credentials: LoginRequest): Observable<LoginResponse> {
    console.log('🔄 Using demo login for:', credentials.email);
    
    return of(null).pipe(
      tap(() => {
        // Simulate network delay
        console.log('⏳ Simulating login process...');
      }),
      map(() => {
        // Check demo credentials
        if (credentials.email.toLowerCase().trim() === 'test.user@example.com' && 
            credentials.password === 'TestPassword123!') {
          
          const mockResponse: LoginResponse = {
            success: true,
            token: 'demo-jwt-token-' + Date.now(),
            user: {
              id: 1,
              email: credentials.email,
              name: 'Demo Admin User',
              role: 'admin'
            },
            message: 'Demo login successful'
          };
          
          // Store demo auth data
          this.setAuthToken(mockResponse.token!);
          this.setCurrentUser(mockResponse.user!);
          
          return mockResponse;
        } else {
          return {
            success: false,
            message: 'Invalid demo credentials. Use admin@example.com / password123'
          };
        }
      })
    );
  }
}