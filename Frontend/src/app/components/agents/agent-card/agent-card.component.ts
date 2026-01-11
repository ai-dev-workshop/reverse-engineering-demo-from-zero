import { Component, Input, OnInit } from '@angular/core';
import { faMailBulk, faPhone } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-agent-card',
  templateUrl: './agent-card.component.html',
  styleUrls: ['./agent-card.component.scss'],
})
export class AgentCardComponent implements OnInit {
  @Input('agent') agent: any;

  faMailBulk = faMailBulk;
  faPhone = faPhone;
  constructor() {}

  ngOnInit(): void {}
}
