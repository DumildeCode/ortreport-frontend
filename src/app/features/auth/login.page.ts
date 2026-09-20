import { Component } from '@angular/core';
import { AuthLayoutComponent } from '../../layout/auth-layout/auth-layout.component';
import { LoginFormComponent } from './components/login-form.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [AuthLayoutComponent, LoginFormComponent],
  template: `
    <app-auth-layout image="login.png">
      <app-login-form />
    </app-auth-layout>
  `,
})
export class LoginPage {}
