import { User } from '../models/user.model';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  BASE_URL = environment.apiUrl + "auth/";

  private _userObject = new BehaviorSubject<User | null>(null);

  constructor(private http: HttpClient) {}

  login(personLog: any): Observable<{
    accessToken: string;
    refreshToken: string;
    user: User;
  }> {
    return this.http
      .post<{ accessToken: string; refreshToken: string; user: User }>(
        `${this.BASE_URL}login`,
        personLog
      )
      .pipe(
        tap((loginData) => {
          if (loginData.accessToken && loginData.refreshToken) {
            localStorage.setItem('accessToken', loginData.accessToken);
            localStorage.setItem('refreshToken', loginData.refreshToken);
          }
          this._userObject.next(loginData.user);
        })
      );
  }

  refresh(): Observable<{ accessToken: string }> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http
      .post<{ accessToken: string }>(`${this.BASE_URL}refresh`, {
        refreshToken,
      })
      .pipe(
        tap((tokenData) => {
          if (tokenData && tokenData.accessToken) {
            localStorage.setItem('accessToken', tokenData.accessToken);
          }
        })
      );
  }

  logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    this._userObject.next(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    return this.http.post(`${this.BASE_URL}logout`, { refreshToken });
  }

  signUp(personLog: User): Observable<any> {
    return this.http.post(`${this.BASE_URL}signup`, personLog);
  }

  get userObject(): BehaviorSubject<User | null> {
    return this._userObject;
  }

  me(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.BASE_URL}me`).pipe(
      tap((user) => {
        this._userObject.next(user.user);
      })
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}forgotPassword`, { email });
  }

  passwordReset(resetToken: string, passwords: any): Observable<any> {
    const email = localStorage.getItem('email');
    return this.http.post(
      `${this.BASE_URL}resetpassword/${resetToken}`,
      passwords
    );
  }

  updatePassword(oldPassword: string, newPassword: string): Observable<any> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post(`${this.BASE_URL}updatepassword`, {
      refreshToken,
      oldPassword,
      newPassword,
    });
  }
}
