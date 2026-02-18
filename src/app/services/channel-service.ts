import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

// Product interface - matches backend model
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  productCategoryId: number;
  productCategory?: ProductCategory;
}

// Product Category interface
export interface ProductCategory {
  id: number;
  name: string;
}

// API response interface
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ChannelService {
  private apiUrl =environment.backendUrl + environment.apiUrl; // Uses environment configuration

  constructor(private http: HttpClient) { 
    console.log('🚀 ChannelService initialized');
    console.log('🌍 Environment:', environment.production ? 'Production' : 'Development');
    console.log('🔗 API URL:', this.apiUrl);
    this.logProxyConfiguration();
  }

  // Log current proxy configuration
  private logProxyConfiguration(): void {
    console.log('🔧 Proxy Configuration:');
    console.log('- App Name:', environment.appName);
    console.log('- Production Mode:', environment.production);
    console.log('- API URL:', environment.apiUrl);
    console.log('- Backend URL:', environment.backendUrl);
    console.log('- Logging Enabled:', environment.enableLogging);
    console.log('- API Timeout:', environment.apiTimeout + 'ms');
    
    if (!environment.production) {
      console.log('- Angular calls: /api/*');
      console.log('- Path rewrite: /api → / (removed)');
      console.log('- Example: /api/Products → ' + environment.backendUrl + '/Products');
    }
  }

  // ==================== DISPLAY FUNCTIONS ====================

  display() {
    return 'Welcome to Immigrant Clinic';
  }
  
  getValue(v: string) {
    console.log(v);
  }

  // ==================== USER API CALLS ====================

  // Get all users
  getUsers(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/users`);
  }

  // Get single user
  getUser(id: number): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/users/${id}`);
  }

  // Create new user
  createUser(user: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/users`, user);
  }

  // Update user
  updateUser(id: number, user: any): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/users/${id}`, user);
  }

  // Delete user
  deleteUser(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/users/${id}`);
  }

  // ==================== PRODUCT API FUNCTIONS ====================

  // Get all products from backend API
  getProducts(): Observable<Product[]> {
    console.log('🔄 Fetching products from API...');
    console.log('🔗 Making API call to:', `${this.apiUrl}/Products`);
    console.log('🔧 Current API URL base:', this.apiUrl);
    
    return this.http.get<any>(`${this.apiUrl}/products`).pipe(
      tap((response: any) => {
        console.log('✅ Raw API Response:', response);
        console.log('✅ Response Type:', typeof response);
        console.log('✅ Is Array:', Array.isArray(response));
        console.log('✅ Has $values:', response?.$values);
        console.log('✅ Response Length:', response?.$values?.length || response?.length);
        if (response && (response.$values || response.length > 0)) {
          const firstProduct = response.$values ? response.$values[0] : response[0];
          console.log('✅ First Product:', firstProduct);
        }
      }),
      map((response: any) => {
        // Handle .NET API response format with $values
        if (response && response.$values && Array.isArray(response.$values)) {
          return response.$values as Product[];
        }
        // Handle direct array response
        if (Array.isArray(response)) {
          return response as Product[];
        }
        // Fallback to empty array
        console.warn('⚠️ Unexpected response format:', response);
        return [] as Product[];
      }),
      catchError((error: any) => {
        console.error('❌ API Error Details:', error);
        console.error('❌ Error Status:', error.status);
        console.error('❌ Error Message:', error.message);
        console.error('❌ Error URL:', error.url);
        
        // Return empty array as fallback
        console.log('🔄 Returning empty array due to API error');
        return of([]);
      })
    );
  }

  // Get products by category ID
  // Get products by category ID (client-side filtering)
  getProductsByCategoryId(categoryId: number): Observable<Product[]> {
    console.log(`🔄 Filtering products for category ID: ${categoryId}`);
    return this.getProducts().pipe(
      tap((allProducts: Product[]) => {
        console.log(`📋 Total products before filtering: ${allProducts.length}`);
        console.log(`📋 All products:`, allProducts.map(p => `ID: ${p.id}, Name: ${p.name}, CategoryID: ${p.productCategoryId}`));
      }),
      map((products: Product[]) => {
        const filtered = products.filter(product => {
          const matches = product.productCategoryId === categoryId;
          if (matches) {
            console.log(`✅ Found matching product: ID: ${product.id}, Name: ${product.name}, CategoryID: ${product.productCategoryId}`);
          }
          return matches;
        });
        console.log(`✅ Found ${filtered.length} products for category ID ${categoryId}`);
        console.log(`✅ Filtered products:`, filtered.map(p => `ID: ${p.id}, Name: ${p.name}`));
        return filtered;
      }),
      catchError((error: any) => {
        console.error('❌ Error filtering products by category:', error);
        return of([]);
      })
    );
  }

  // Get products by category name (requires getting categories first)
  getProductsByCategory(categoryName: string): Observable<Product[]> {
    console.log(`🔄 Fetching products for category: ${categoryName}`);
    return new Observable(observer => {
      // First get all categories to find the ID
      this.getProductCategories().subscribe({
        next: (categories) => {
          console.log(`🔍 Available categories:`, categories.map(c => `${c.id}: ${c.name}`));
          const category = categories.find(cat => 
            cat.name && cat.name.toLowerCase() === categoryName.toLowerCase()
          );
          console.log(`🎯 Found category:`, category);
          
          if (category) {
            this.getProductsByCategoryId(category.id).subscribe({
              next: (products) => {
                console.log(`✅ Products for category '${categoryName}':`, products);
                observer.next(products);
              },
              error: (error) => observer.error(error),
              complete: () => observer.complete()
            });
          } else {
            console.warn(`⚠️ Category '${categoryName}' not found. Available categories:`, categories.map(c => c.name));
            observer.next([]);
            observer.complete();
          }
        },
        error: (error) => {
          console.error('❌ Error loading categories for filtering:', error);
          observer.error(error);
        }
      });
    });
  }

  // Get single product by ID from backend API
  getProduct(id: number): Observable<Product | null> {
    console.log(`🔄 Fetching product ID: ${id}`);
    return this.http.get<Product>(`${this.apiUrl}/Products/${id}`);
  }

  // Search products by name (client-side filtering for now)
  searchProducts(searchTerm: string): Observable<Product[]> {
    console.log(`🔍 Searching products for: ${searchTerm}`);
    return new Observable(observer => {
      this.getProducts().subscribe({
        next: (products) => {
          const results = products.filter(p => 
            (p.name && p.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
          );
          observer.next(results);
        },
        error: (error) => observer.error(error),
        complete: () => observer.complete()
      });
    });
  }

  // Get all product categories from backend API
  getProductCategories(): Observable<ProductCategory[]> {
    console.log('🔄 Fetching product categories from API...');
    console.log('🌐 Using API URL:', `${this.apiUrl}/ProductCategories`);
    
    const options = {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      responseType: 'text' as const
    };
    
    return this.http.get(`${this.apiUrl}/ProductCategories`, options).pipe(
      tap((response: any) => {
        console.log('✅ Raw Categories Response (as text):', response);
        console.log('✅ Response type:', typeof response);
      }),
      map((response: any) => {
        try {
          // Parse the text response as JSON
          let parsedResponse;
          if (typeof response === 'string') {
            parsedResponse = JSON.parse(response);
          } else {
            parsedResponse = response;
          }
          
          console.log('✅ Parsed Categories Response:', parsedResponse);
          console.log('✅ Has $values:', parsedResponse?.$values);
          
          // Handle .NET API response format with $values
          if (parsedResponse && parsedResponse.$values && Array.isArray(parsedResponse.$values)) {
            return parsedResponse.$values as ProductCategory[];
          }
          // Handle direct array response
          if (Array.isArray(parsedResponse)) {
            return parsedResponse as ProductCategory[];
          }
          // Fallback to empty array
          console.warn('⚠️ Unexpected categories response format:', parsedResponse);
          return [] as ProductCategory[];
        } catch (parseError) {
          console.error('❌ Categories JSON Parse Error:', parseError);
          console.error('❌ Raw response that failed to parse:', response);
          return [] as ProductCategory[];
        }
        console.warn('⚠️ Unexpected categories response format:', response);
        return [] as ProductCategory[];
      }),
      catchError((error: any) => {
        console.error('❌ Categories API Error:', error);
        console.error('❌ Error type:', typeof error);
        console.error('❌ Error constructor:', error?.constructor?.name);
        
        // Try to extract useful error information
        const errorInfo = {
          status: error?.status || 'unknown',
          statusText: error?.statusText || 'unknown',
          message: error?.message || 'No message',
          url: error?.url || 'No URL',
          name: error?.name || 'No name'
        };
        console.error('❌ Error details:', errorInfo);
        
        // Check if it's a network error
        if (error?.status === 0) {
          console.error('🌐 Network Error: This usually means CORS or proxy issues');
          console.error('🔍 Check: 1) Backend API is running, 2) Proxy config, 3) CORS settings');
        }
        
        return of([] as ProductCategory[]);
      })
    );
  }

  // Get product categories with their products (includes nested products)
  getCategoriesWithProducts(): Observable<any[]> {
    console.log('🔄 Fetching categories with products from API...');
    console.log('🌐 Using API URL:', `${this.apiUrl}/ProductCategories`);
    
    // Specify response type and headers explicitly
    const options = {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      responseType: 'text' as const  // Changed to text to avoid parsing errors
    };
    
    return this.http.get(`${this.apiUrl}/ProductCategories`, options).pipe(
      tap((response: any) => {
        console.log('✅ Raw Categories with Products Response (as text):', response);
        console.log('✅ Response type:', typeof response);
        console.log('✅ Response length:', response?.length);
      }),
      map((response: any) => {
        try {
          // Parse the text response as JSON
          let parsedResponse;
          if (typeof response === 'string') {
            parsedResponse = JSON.parse(response);
          } else {
            parsedResponse = response;
          }
          
          console.log('✅ Parsed Response:', parsedResponse);
          console.log('✅ Has $values:', parsedResponse?.$values);
          console.log('✅ Is Array:', Array.isArray(parsedResponse));
          
          // Handle .NET API response format with $values
          if (parsedResponse && parsedResponse.$values && Array.isArray(parsedResponse.$values)) {
            console.log('✅ Using $values array with', parsedResponse.$values.length, 'categories');
            return parsedResponse.$values;
          }
          // Handle direct array response
          if (Array.isArray(parsedResponse)) {
            console.log('✅ Using direct array with', parsedResponse.length, 'categories');
            return parsedResponse;
          }
          // Fallback to empty array
          console.warn('⚠️ Unexpected categories with products response format:', parsedResponse);
          return [];
        } catch (parseError) {
          console.error('❌ JSON Parse Error:', parseError);
          console.error('❌ Raw response that failed to parse:', response);
          return [];
        }
      }),
      catchError((error: any) => {
        console.error('❌ Categories with Products API Error:', error);
        console.error('❌ Error type:', error.constructor.name);
        console.error('❌ Error details:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          url: error.url,
          name: error.name
        });
        
        // If parsing error, try to get raw response
        if (error.name === 'HttpErrorResponse' && error.status === 200) {
          console.error('🔍 This is a parsing error - backend returned 200 OK but Angular can\'t parse response');
          console.error('🔍 Possible causes: Content-Type mismatch, invalid JSON, or response format issue');
        }
        
        return of([]);
      })
    );
  }

  // Create new product (requires authentication)
  createProduct(product: Partial<Product>): Observable<Product> {
    console.log('➕ Creating new product:', product);
    return this.http.post<Product>(`${this.apiUrl}/products`, product);
  }

  // Update existing product (requires authentication)
  updateProduct(id: number, product: Partial<Product>): Observable<any> {
    console.log(`✏️ Updating product ID: ${id}`, product);
    return this.http.put(`${this.apiUrl}/products/${id}`, product);
  }

  // Delete product (requires authentication)
  deleteProduct(id: number): Observable<any> {
    console.log(`🗑️ Deleting product ID: ${id}`);
    return this.http.delete(`${this.apiUrl}/products/${id}`);
  }

  // Display products (formatted for console/UI)
  displayProducts(products: Product[]): void {
    console.log('📦 PRODUCT CATALOG 📦');
    console.log('='.repeat(50));
    
    if (products.length === 0) {
      console.log('No products found.');
      return;
    }

    products.forEach(product => {
      console.log(`🏷️  ${product.name}`);
      console.log(`   Description: ${product.description || 'No description'}`);
      console.log(`   Price: $${product.price}`);
      console.log(`   Category: ${product.productCategory?.name || 'No category'}`);
      console.log(`   Category ID: ${product.productCategoryId}`);
      console.log('-'.repeat(30));
    });
    
    console.log(`Total products: ${products.length}`);
  }

  // Get product category names (helper method)
  getProductCategoryNames(): Observable<string[]> {
    return new Observable(observer => {
      this.getProductCategories().subscribe({
        next: (categories) => {
          const categoryNames = categories.map(cat => cat.name).sort();
          observer.next(categoryNames);
        },
        error: (error) => observer.error(error),
        complete: () => observer.complete()
      });
    });
  }

  // ==================== AUTHENTICATION API CALLS ====================

  // Enhanced login user with proper backend integration
  login(email: string, password: string): Observable<any> {
    console.log('🔐 Attempting login via ChannelService for:', email);
    console.log('🌐 Login URL:', `${this.apiUrl}/Auth/login`);
    
    const loginData = {
      email: email.trim(),
      password: password
    };

    const httpOptions = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      },
      responseType: 'text' as const,
      withCredentials: false
    };

    return this.http.post(`${this.apiUrl}/Auth/login`, loginData, httpOptions).pipe(
      tap((response: any) => {
        console.log('✅ Raw login response:', response);
        console.log('✅ Response type:', typeof response);
      }),
      map((response: any) => {
        try {
          // Parse the text response as JSON
          let parsedResponse;
          if (typeof response === 'string') {
            parsedResponse = JSON.parse(response);
          } else {
            parsedResponse = response;
          }
          
          console.log('✅ Parsed login response:', parsedResponse);
          
          // Handle successful login
          if (parsedResponse && parsedResponse.success && parsedResponse.token) {
            console.log('✅ Login successful, storing credentials');
            localStorage.setItem('authToken', parsedResponse.token);
            localStorage.setItem('currentUser', JSON.stringify(parsedResponse.user));
            
            return {
              success: true,
              message: 'Login successful',
              token: parsedResponse.token,
              user: parsedResponse.user
            };
          } else {
            return {
              success: false,
              message: parsedResponse.message || 'Login failed'
            };
          }
        } catch (parseError) {
          console.error('❌ Login response parse error:', parseError);
          console.error('❌ Raw response that failed to parse:', response);
          return {
            success: false,
            message: 'Invalid response format from server'
          };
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
        
        // Return appropriate error message based on status
        let errorMessage = 'Login failed';
        if (error.status === 0) {
          errorMessage = 'Unable to connect to server. Please check your connection.';
        } else if (error.status === 401 || error.status === 400) {
          errorMessage = 'Invalid email or password.';
        } else if (error.status === 404) {
          errorMessage = 'Authentication service not found.';
        } else if (error.status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        }
        
        return of({
          success: false,
          message: errorMessage,
          error: error
        });
      })
    );
  }

  // Enhanced register user with proper backend integration
  register(userData: {
    email: string;
    username?: string;
    firstName: string;
    lastName: string;
    password: string;
  }): Observable<any> {
    console.log('📝 Attempting registration via ChannelService for:', userData.email);
    console.log('🌐 Register URL:', `${this.apiUrl}/Auth/register`);

    const httpOptions = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      responseType: 'text' as const,
      withCredentials: false
    };

    return this.http.post(`${this.apiUrl}/Auth/register`, userData, httpOptions).pipe(
      tap((response: any) => {
        console.log('✅ Raw registration response:', response);
      }),
      map((response: any) => {
        try {
          let parsedResponse;
          if (typeof response === 'string') {
            parsedResponse = JSON.parse(response);
          } else {
            parsedResponse = response;
          }
          
          console.log('✅ Parsed registration response:', parsedResponse);
          return parsedResponse;
        } catch (parseError) {
          console.error('❌ Registration response parse error:', parseError);
          return {
            success: false,
            message: 'Invalid response format from server'
          };
        }
      }),
      catchError((error: any) => {
        console.error('❌ Registration API error:', error);
        return of({
          success: false,
          message: 'Registration failed. Please try again.',
          error: error
        });
      })
    );
  }

  // Logout user
  logout(): Observable<any> {
    console.log('🚪 Attempting logout via ChannelService');
    
    const token = localStorage.getItem('authToken');
    const httpOptions = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      }
    };

    return this.http.post(`${this.apiUrl}/Auth/logout`, {}, httpOptions).pipe(
      tap(() => {
        console.log('✅ Logout successful, clearing local storage');
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
      }),
      catchError((error: any) => {
        console.error('❌ Logout API error:', error);
        // Clear local storage even if API call fails
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        return of({ success: true });
      })
    );
  }

  // Validate token with backend
  validateToken(): Observable<any> {
    console.log('🔍 Validating token with backend');
    
    const token = localStorage.getItem('authToken');
    if (!token) {
      return of({ success: false, message: 'No token found' });
    }

    const httpOptions = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    };

    return this.http.post(`${this.apiUrl}/Auth/validate-token`, {}, httpOptions).pipe(
      tap((response: any) => {
        console.log('✅ Token validation response:', response);
      }),
      catchError((error: any) => {
        console.error('❌ Token validation error:', error);
        // Clear invalid token
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
        return of({ 
          success: false, 
          message: 'Token validation failed' 
        });
      })
    );
  }

  // Get current user from localStorage
  getCurrentUser(): any {
    try {
      const userStr = localStorage.getItem('currentUser');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('currentUser');
      return null;
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = localStorage.getItem('authToken');
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Get authentication token
  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  // Demo login for testing (fallback when backend is not ready)
  demoLogin(email: string, password: string): Observable<any> {
    console.log('🎭 Using demo login for:', email);
    
    return of(null).pipe(
      map(() => {
        // Check demo credentials
        if (email.toLowerCase().trim() === 'admin@example.com' && password === 'password123') {
          const mockResponse = {
            success: true,
            token: 'demo-channel-service-token-' + Date.now(),
            user: {
              id: 1,
              email: email,
              name: 'Demo Admin User (Channel Service)',
              role: 'admin'
            },
            message: 'Demo login successful via Channel Service'
          };
          
          // Store demo auth data
          localStorage.setItem('authToken', mockResponse.token);
          localStorage.setItem('currentUser', JSON.stringify(mockResponse.user));
          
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

  // ==================== API TESTING FUNCTIONS ====================

  // Test your API connection
  testApiConnection(): Observable<any> {
    console.log('🔄 Testing API connection to https://localhost:7280/');
    
    // This will call: /api/products → https://localhost:7280/api/products
    return this.http.get(`${this.apiUrl}/products`);
  }

  // Test common endpoints that might exist on your API
  testCommonEndpoints(): void {
    const endpoints = [
      '/health',
      '/status', 
      '/api/health',
      '/api/status',
      '/api/version'
    ];

    console.log('🧪 Testing common API endpoints:');
    
    endpoints.forEach(endpoint => {
      this.http.get(endpoint).subscribe({
        next: (response) => {
          console.log(`✅ ${endpoint} - Success:`, response);
        },
        error: (error) => {
          console.log(`❌ ${endpoint} - Error:`, error.status, error.message);
        }
      });
    });
  }

  // Make a custom API call to any endpoint
  callApiEndpoint(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', data?: any): Observable<any> {
    this.logApiCall(endpoint, method);
    
    const fullUrl = endpoint.startsWith('/') ? endpoint : `${this.apiUrl}/${endpoint}`;
    
    switch (method) {
      case 'GET':
        return this.http.get(fullUrl);
      case 'POST':
        return this.http.post(fullUrl, data);
      case 'PUT':
        return this.http.put(fullUrl, data);
      case 'DELETE':
        return this.http.delete(fullUrl);
      default:
        return this.http.get(fullUrl);
    }
  }

  // ==================== UTILITY FUNCTIONS ====================

  // Check API health by testing products endpoint
  checkApiHealth(): Observable<any> {
    console.log('🏥 Checking API health...');
    
    // Test the products endpoint (will be proxied to http://localhost:7280/api/products)
    return new Observable(observer => {
      this.http.get(`${this.apiUrl}/products`).subscribe({
        next: (response) => {
          console.log('✅ API health check successful - products endpoint responding');
          observer.next(response);
          observer.complete();
        },
        error: (error) => {
          console.log('❌ API health check failed - products endpoint not responding');
          observer.error(error);
        }
      });
    });
  }

  // Log API call with proxy information
  logApiCall(endpoint: string, method: string = 'GET'): void {
    const fullEndpoint = endpoint.startsWith('/') ? endpoint : `${this.apiUrl}/${endpoint}`;
    const proxiedUrl = fullEndpoint.replace('/api', 'http://localhost:7280');
    
    console.log(`🔗 API Call: ${method} ${fullEndpoint}`);
    console.log(`📡 Proxied to: ${method} ${proxiedUrl}`);
  }

  // Get API information
  getApiInfo(): void {
    console.log('📋 API Configuration Info:');
    console.log('========================');
    console.log(`Base URL: ${this.apiUrl}`);
    console.log('Proxy Target: http://localhost:7280/');
    console.log('Path Rewrite: /api → / (removed)');
    console.log('Security: Disabled (secure: false)');
    console.log('Change Origin: Enabled');
    console.log('Log Level: Debug');
    console.log('========================');
  }
}
