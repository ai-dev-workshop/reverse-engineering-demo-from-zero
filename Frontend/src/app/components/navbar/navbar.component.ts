import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit, OnDestroy {
  user!: User | null;
  authServiceUserObject?: Subscription;
  authServiceMe?: Subscription;
  authServiceLogout?: Subscription;

  constructor(
    private authService: AuthService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.getMe();
    this.authServiceUserObject = this.authService.userObject.subscribe(
      (user) => {
        this.user = user;
      }
    );
  }

  getMe() {
    if (localStorage.getItem('accessToken')) {
      this.authServiceMe = this.authService.me().subscribe();
    }
  }

  logout() {
    this.authServiceLogout = this.authService.logout().subscribe();
    this.toastr.success('You have successful logged out');
    this.user = null;
    this.router.navigate(['/']);
  }

  ngOnDestroy(): void {
    this.authServiceUserObject?.unsubscribe();
    this.authServiceMe?.unsubscribe();
    this.authServiceLogout?.unsubscribe();
  }
}
