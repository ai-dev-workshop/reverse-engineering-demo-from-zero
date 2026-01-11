import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

import {
  faArrowUpWideShort,
  faArrowUpShortWide,
} from '@fortawesome/free-solid-svg-icons';

import { Subscription } from 'rxjs';
import { Property } from '../../models/property.model';
import { PropertyHttpService } from '../../services/property-http.service';
import { QueryService } from '../../services/query.service';

@Component({
  selector: 'app-properties',
  templateUrl: './properties.component.html',
  styleUrls: ['./properties.component.scss'],
})
export class PropertiesComponent implements OnInit, OnDestroy {
  searchForm!: FormGroup;
  queryStr = '';
  queryParams = {};
  allProperties: number = 0;
  pagination: number = 1;
  priceAscendingSort = false;
  priceDescendingSort = false;
  sqrAscendingSort = false;
  sqrDescendingSort = false;
  faArrowUpWideShort = faArrowUpWideShort;
  faArrowUpShortWide = faArrowUpShortWide;
  list: Property[] = [];
  propertyServiceGetAllWithQuery?: Subscription;
  constructor(
    private propertyService: PropertyHttpService,
    private queryService: QueryService
  ) {
    this.queryStr = '';
  }

  ngOnInit(): void {
    this.searchForm = new FormGroup({
      type: new FormControl(''),
      county: new FormControl(''),
      city: new FormControl(''),
      garage: new FormControl(''),
      rooms: new FormControl(''),
      priceFrom: new FormControl(''),
      priceTo: new FormControl(''),
    });
    this.getProperties();
  }

  getProperties() {
    this.propertyServiceGetAllWithQuery = this.propertyService
      .getAllWithQuery(this.queryStr, this.pagination)
      .subscribe({
        next: (response: any) => {
          this.list = response.data || response; // Támogatjuk mindkét formátumot
          this.allProperties = response.total || response.length;
        },
      });
  }

  renderPage(event: number) {
    this.pagination = event;
    this.getProperties();
  }

  priceAscendingOrder() {
    this.priceDescendingSort = false;
    this.priceAscendingSort = !this.priceAscendingSort;
  }

  priceDescendingOrder() {
    this.priceAscendingSort = false;
    this.priceDescendingSort = !this.priceDescendingSort;
  }

  sqrAscendingOrder() {
    this.sqrDescendingSort = false;
    this.sqrAscendingSort = !this.sqrAscendingSort;
  }

  sqrDescendingOrder() {
    this.sqrAscendingSort = false;
    this.sqrDescendingSort = !this.sqrDescendingSort;
  }

  searchProperty() {
    this.queryStr = this.queryService.queryBuilder(
      this.searchForm.value,
      this.priceAscendingSort,
      this.priceDescendingSort,
      this.sqrAscendingSort,
      this.sqrDescendingSort
    );
    this.pagination = 1; // Reset pagination to page 1
    this.getProperties();
  }

  ngOnDestroy(): void {
    this.propertyServiceGetAllWithQuery?.unsubscribe();
  }
}
