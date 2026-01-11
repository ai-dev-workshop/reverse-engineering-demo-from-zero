import { Injectable } from '@angular/core';
import { BaseHttpService } from './base-http.service';
import { User } from '../models/user.model';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class UserHttpService extends BaseHttpService<User> {
  constructor(http: HttpClient) {
    super(http, 'users');
  }
}
