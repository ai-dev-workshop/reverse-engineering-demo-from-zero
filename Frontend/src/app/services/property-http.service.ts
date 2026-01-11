import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Property } from '../models/property.model';
import { BaseHttpService } from './base-http.service';

@Injectable({
  providedIn: 'root',
})
export class PropertyHttpService extends BaseHttpService<Property> {
  constructor(http: HttpClient) {
    super(http, 'properties');
  }
}
