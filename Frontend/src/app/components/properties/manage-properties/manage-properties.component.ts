import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { faPencil, faTrash } from '@fortawesome/free-solid-svg-icons';
import { Property } from '../../../models/property.model';
import { PropertyHttpService } from '../../../services/property-http.service';

@Component({
  selector: 'app-manage-properties',
  templateUrl: './manage-properties.component.html',
  styleUrls: ['./manage-properties.component.scss'],
})
export class ManagePropertiesComponent implements OnInit {
  queryStr = '';
  list: Property[] = [];
  faPencil = faPencil;
  faTrash = faTrash;
  allProperties: number = 0;
  pagination: number = 1;
  propertyServiceGetAll?: Subscription;
  propertyServiceDelete?: Subscription;
  propertyServiceGetAllWithQuery?: Subscription;
  constructor(private propertyService: PropertyHttpService) {}

  ngOnInit(): void {
    this.getProperties();
  }

  getProperties() {
    this.propertyServiceGetAllWithQuery = this.propertyService
      .getAllWithQuery(this.queryStr, this.pagination)
      .subscribe({
        next: (response: any) => {
          this.list = response.data || response;
          this.allProperties = response.total || response.length;
        },
      });
  }

  renderPage(event: number) {
    this.pagination = event;
    this.getProperties();
  }

  deleteProperty(id: string | number | undefined) {
    if (id) {
      if (confirm('Are you sure you want to delete this property?')) {
        this.propertyServiceDelete = this.propertyService.delete(id).subscribe({
          complete: () => {
            this.getProperties();
          },
        });
      }
    }
  }

  ngOnDestroy(): void {
    this.propertyServiceGetAll?.unsubscribe();
    this.propertyServiceDelete?.unsubscribe();
    this.propertyServiceGetAllWithQuery?.unsubscribe();
  }
}
