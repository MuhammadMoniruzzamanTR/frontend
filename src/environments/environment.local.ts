// Development environment configuration (local backend)
export const environment = {
  production: false,
  apiUrl: '/api', // Will be proxied to local backend
  backendUrl: 'https://localhost:7280/',
  appName: 'Product Store (Local)',
  enableLogging: true,
  apiTimeout: 30000
};