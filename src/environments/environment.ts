// Development environment configuration
export const environment = {
  production: false,
  apiUrl: '/api', // Will be proxied in development
  backendUrl: 'https://localhost:7280', // Direct backend URL for reference
  appName: 'Product Store',
  enableLogging: true,
  apiTimeout: 30000 // 30 seconds
};