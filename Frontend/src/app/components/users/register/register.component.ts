import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent implements OnInit, OnDestroy {
  registerForm!: FormGroup;
  authServiceSignup?: Subscription;

  constructor(
    private toastr: ToastrService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.registerForm = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(5)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [
        Validators.required,
        Validators.pattern(
          '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[$@$!%*?&])[A-Za-zd$@$!%*?&].{8,}$'
        ),
      ]),
      passwordConfirm: new FormControl('', [Validators.required]),
    });
  }

  public get name(): FormControl {
    return this.registerForm.get('name') as FormControl;
  }

  public get email(): FormControl {
    return this.registerForm.get('email') as FormControl;
  }

  public get password(): FormControl {
    return this.registerForm.get('password') as FormControl;
  }

  public get passwordConfirm(): FormControl {
    return this.registerForm.get('passwordConfirm') as FormControl;
  }

  register() {
    if (
      this.registerForm.value['password'] !==
      this.registerForm.value['passwordConfirm']
    ) {
      this.toastr.error('Passwords do not match');
    }
    if (this.registerForm.valid) {
      this.authServiceSignup = this.authService
        .signUp(this.registerForm.value)
        .subscribe({
          next: (data) => {
            if (data['message']) {
              this.toastr.error(data['message']);
            } else {
              this.toastr.success(
                `Dear ${data}! Registration successful, Please login`
              );
              this.router.navigate(['/login']);
            }
          },
        });
    }
  }

  ngOnDestroy(): void {
    this.authServiceSignup?.unsubscribe();
  }
}
