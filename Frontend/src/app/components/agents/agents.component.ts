import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { AgentHttpService } from '../../services/agent-http.service';
import { Agent } from '../../models/agent.model';

@Component({
  selector: 'app-agents',
  templateUrl: './agents.component.html',
  styleUrls: ['./agents.component.scss'],
})
export class AgentsComponent implements OnInit {
  queryStr = '';
  list$?: Observable<Agent[]>;
  constructor(private agentService: AgentHttpService) {}

  ngOnInit(): void {
    this.list$ = this.agentService.getAll();
  }
}
