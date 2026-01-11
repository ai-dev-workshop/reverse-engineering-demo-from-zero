import { Component, OnInit } from '@angular/core';
import {
  faVideo,
  faMailBulk,
  faFileText,
  faEarth,
  faCalendar,
  faGlobe,
  faPhone,
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent implements OnInit {
  faVideo = faVideo;
  faMailBulk = faMailBulk;
  faFileText = faFileText;
  faEarth = faEarth;
  faCalendar = faCalendar;
  faGlobe = faGlobe;
  faPhone = faPhone;
  constructor() {}

  ngOnInit(): void {}
}
