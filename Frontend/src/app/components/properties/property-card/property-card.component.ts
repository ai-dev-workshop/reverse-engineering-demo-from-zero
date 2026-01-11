import { Component, Input, OnInit } from '@angular/core';
import { faBathtub } from '@fortawesome/free-solid-svg-icons';
import { faBed } from '@fortawesome/free-solid-svg-icons';
import { faWarehouse } from '@fortawesome/free-solid-svg-icons';
import { faPenSquare } from '@fortawesome/free-solid-svg-icons';
@Component({
  selector: 'app-property-card',
  templateUrl: './property-card.component.html',
  styleUrls: ['./property-card.component.scss'],
})
export class PropertyCardComponent implements OnInit {
  @Input('property') property: any;
  faBathtub = faBathtub;
  faBed = faBed;
  faWarehouse = faWarehouse;
  faPenSquare = faPenSquare;

  constructor() {}

  ngOnInit(): void {}
}
