import { Component } from '@angular/core';
import { AuthLayoutComponent } from '../../layout/auth-layout/auth-layout.component';
import { RegisterFormComponent } from './components/register-form.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [AuthLayoutComponent, RegisterFormComponent],
  template: `
    <app-auth-layout image="register.png">
      <app-register-form />
    </app-auth-layout>
  `,
})
export class RegisterPage {}
