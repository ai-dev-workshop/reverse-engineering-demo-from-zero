import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm!: FormGroup;
  userEmail: string | null = null;
  authServiceLogin?: Subscription;
  authServiceForgotPassword?: Subscription;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loginForm = new FormGroup({
      email: new FormControl('', [Validators.required]),
      password: new FormControl('', [Validators.required]),
    });
  }

  public get email(): FormControl {
    return this.loginForm.get('email') as FormControl;
  }

  public get password(): FormControl {
    return this.loginForm.get('password') as FormControl;
  }

  login() {
    const personLog = this.loginForm.value;
    this.authServiceLogin = this.authService.login(personLog).subscribe({
      next: (user) => {
        this.router.navigate(['/']);
        this.toastr.success('You have successful logged in');
      },
      error: (err) => {
        this.toastr.error('Invalid email or password');
      },
    });
  }

  forgotPassword() {
    if (
      prompt('Are you really sure you want to reset your password? (y/n)') ===
      'y'
    ) {
      this.userEmail = prompt('Please enter your email:');
      if (this.userEmail) {
        this.authServiceForgotPassword = this.authService
          .forgotPassword(this.userEmail)
          .subscribe({
            next: () => {
              this.toastr.success('Password reset email sent');
            },
            error: (err) => {
              this.toastr.error(`Eror: ${err}`);
            },
          });
      }
    }
  }

  ngOnDestroy(): void {
    this.authServiceForgotPassword?.unsubscribe();
    this.authServiceLogin?.unsubscribe();
  }
}
