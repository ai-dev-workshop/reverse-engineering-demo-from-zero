import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-updatepassword',
  templateUrl: './updatepassword.component.html',
  styleUrls: ['./updatepassword.component.scss'],
})
export class UpdatepasswordComponent implements OnInit, OnDestroy {
  passwordUpdateForm!: FormGroup;
  resetToken: string = '';
  authServiceUpdatePassword?: Subscription;
  authServiceLogout?: Subscription;

  constructor(
    private toastr: ToastrService,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.passwordUpdateForm = new FormGroup({
      oldPassword: new FormControl('', [Validators.required]),
      password: new FormControl('', [
        Validators.required,
        Validators.pattern(
          '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[$@$!%*?&])[A-Za-zd$@$!%*?&].{8,}$'
        ),
      ]),
      passwordConfirm: new FormControl('', [Validators.required]),
    });
  }

  public get oldPassword(): FormControl {
    return this.passwordUpdateForm.get('oldPassword') as FormControl;
  }

  public get password(): FormControl {
    return this.passwordUpdateForm.get('password') as FormControl;
  }

  public get passwordConfirm(): FormControl {
    return this.passwordUpdateForm.get('passwordConfirm') as FormControl;
  }

  passwordUpdate() {
    if (
      this.passwordUpdateForm.value['password'] !==
      this.passwordUpdateForm.value['passwordConfirm']
    ) {
      this.toastr.error('Passwords do not match');
      return;
    }
    if (this.passwordUpdateForm.valid) {
      this.authServiceUpdatePassword = this.authService
        .updatePassword(
          this.passwordUpdateForm.value['oldPassword'],
          this.passwordUpdateForm.value['password']
        )
        .subscribe({
          next: (data) => {
            this.toastr.success(
              'Password updated successfully! Please login with your new password'
            );
            this.authServiceLogout = this.authService.logout().subscribe();
            this.router.navigate(['login']);
          },
          error: (error) => {
            this.toastr.error('Error updating password');
          },
        });
    }
  }

  ngOnDestroy(): void {
    this.authServiceLogout?.unsubscribe();
    this.authServiceUpdatePassword?.unsubscribe();
  }
}
