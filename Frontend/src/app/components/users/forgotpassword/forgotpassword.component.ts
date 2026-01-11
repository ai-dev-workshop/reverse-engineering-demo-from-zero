import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-forgotpassword',
  templateUrl: './forgotpassword.component.html',
  styleUrls: ['./forgotpassword.component.scss'],
})
export class ForgotpasswordComponent implements OnInit, OnDestroy {
  passwordResetForm!: FormGroup;
  resetToken: string = '';
  authServiceResetPassword?: Subscription;

  constructor(
    private toastr: ToastrService,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.passwordResetForm = new FormGroup({
      password: new FormControl('', [
        Validators.required,
        Validators.pattern(
          '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[$@$!%*?&])[A-Za-zd$@$!%*?&].{8,}$'
        ),
      ]),
      passwordConfirm: new FormControl('', [Validators.required]),
    });
  }

  public get password(): FormControl {
    return this.passwordResetForm.get('password') as FormControl;
  }

  public get passwordConfirm(): FormControl {
    return this.passwordResetForm.get('passwordConfirm') as FormControl;
  }

  passwordReset() {
    if (
      this.passwordResetForm.value['password'] !==
      this.passwordResetForm.value['passwordConfirm']
    ) {
      this.toastr.error('Passwords do not match');
    }
    this.resetToken = this.route.snapshot.params['resettoken'];
    if (this.passwordResetForm.valid && this.resetToken) {
      this.authServiceResetPassword = this.authService
        .passwordReset(this.resetToken, this.passwordResetForm.value)
        .subscribe({
          next: (data) => {
            this.toastr.success(
              'Password reset successful. Please login with your new password.'
            );
            this.router.navigate(['/login']);
          },
          error: (err) => {
            this.toastr.error(err.error.message);
          },
        });
    }
  }

  ngOnDestroy(): void {
    this.authServiceResetPassword?.unsubscribe();
  }
}
