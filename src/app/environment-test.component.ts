import { Component } from '@angular/core';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-environment-test',
  template: `
    <div style="background: #f0f8ff; padding: 10px; margin: 10px; border-radius: 5px;">
      <h3>🌍 Environment Configuration</h3>
      <p><strong>App Name:</strong> {{ environment.appName }}</p>
      <p><strong>Production:</strong> {{ environment.production }}</p>
      <p><strong>API URL:</strong> {{ environment.apiUrl }}</p>
      <p><strong>Backend URL:</strong> {{ environment.backendUrl }}</p>
      <p><strong>Logging:</strong> {{ environment.enableLogging }}</p>
    </div>
  `
})
export class EnvironmentTestComponent {
  environment = environment;
}