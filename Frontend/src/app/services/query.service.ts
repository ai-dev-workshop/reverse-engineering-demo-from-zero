import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class QueryService {
  queryStr: string = '';

  constructor() {}

  queryBuilder(
    formValues: any,
    priceAscendingSort: boolean,
    priceDescendingSort: boolean,
    sqrAscendingSort: boolean,
    sqrDescendingSort: boolean
  ) {
    this.queryStr = '';
    this.queryStr += '?';
    if (formValues.type) {
      this.queryStr += 'type=' + formValues.type + '&';
    }
    if (formValues.county) {
      this.queryStr += 'county=' + formValues.county + '&';
    }
    if (formValues.city) {
      this.queryStr += 'city=' + formValues.city + '&';
    }
    if (formValues.garage || formValues.garage === 0) {
      this.queryStr += 'garage[gte]=' + formValues.garage + '&';
    }
    if (formValues.rooms || formValues.rooms === 0) {
      this.queryStr += 'rooms[gte]=' + formValues.rooms + '&';
    }
    if (formValues.priceFrom || formValues.priceFrom === 0) {
      this.queryStr += 'price[gte]=' + formValues.priceFrom + '&';
    }
    if (formValues.priceTo || formValues.priceTo === 0) {
      this.queryStr += 'price[lte]=' + formValues.priceTo + '&';
    }
    if (priceAscendingSort) {
      this.queryStr += 'sort=-price';
    }
    if (priceDescendingSort) {
      this.queryStr += 'sort=price';
    }
    if (sqrAscendingSort) {
      this.queryStr.includes('sort')
        ? (this.queryStr += ',-squaremeter')
        : (this.queryStr += 'sort=-squaremeter');
    }
    if (sqrDescendingSort) {
      this.queryStr.includes('sort')
        ? (this.queryStr += ',squaremeter')
        : (this.queryStr += 'sort=squaremeter');
    }
    this.queryStr[this.queryStr.length - 1] !== '&'
      ? (this.queryStr += '&')
      : '';
    return this.queryStr;
  }
}
