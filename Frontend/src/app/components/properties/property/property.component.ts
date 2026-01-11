import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { faMailBulk, faPhone } from '@fortawesome/free-solid-svg-icons';
import { Subscription } from 'rxjs';
import { Property } from '../../../models/property.model';
import { PropertyHttpService } from '../../../services/property-http.service';

@Component({
  selector: 'app-property',
  templateUrl: './property.component.html',
  styleUrls: ['./property.component.scss'],
})
export class PropertyComponent implements OnInit, OnDestroy {
  id?: string | null;
  property?: Property;
  faMailBulk = faMailBulk;
  faPhone = faPhone;
  propertyServiceGet?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private propertyService: PropertyHttpService
  ) {
    this.id = this.route.snapshot.params['id'];
    if (this.id) {
      this.propertyServiceGet = this.propertyService
        .get(this.id)
        .subscribe((property) => {
          this.property = property;
        });
    }
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.propertyServiceGet?.unsubscribe();
  }
}
