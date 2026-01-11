import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BaseHttpService<T> {
  BASE_URL = environment.apiUrl;
  list$: BehaviorSubject<T[]> = new BehaviorSubject<T[]>([]);

  constructor(public http: HttpClient, entity: String) {
    this.BASE_URL += entity;
  }

  getAll(): Observable<T[]> {
    return this.http.get<T[]>(`${this.BASE_URL}`);
  }

  getAllWithQuery(queryStr: any, page: number): Observable<T[]> {
    return this.http.get<T[]>(
      `${this.BASE_URL}${queryStr}${queryStr ? '' : '?'}page=${page}`
    );
  }

  get(id: string | number): Observable<T> {
    return this.http.get<T>(`${this.BASE_URL}/${id}`);
  }

  create(entity: T): Observable<T> {
    const postObject = { ...entity };
    return this.http.post<T>(`${this.BASE_URL}`, postObject);
  }

  update(entity: T, id: string | number): Observable<T> {
    const patchObject = { ...entity };
    return this.http.patch<T>(`${this.BASE_URL}/${id}`, patchObject);
  }

  delete(id: string | number | undefined): Observable<T> {
    return this.http.delete<T>(`${this.BASE_URL}/${id}`);
  }
}
