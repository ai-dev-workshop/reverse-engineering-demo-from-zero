import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { faMailBulk, faPhone } from '@fortawesome/free-solid-svg-icons';
import { Agent } from '../../../models/agent.model';
import { AgentHttpService } from '../../../services/agent-http.service';
@Component({
  selector: 'app-agent',
  templateUrl: './agent.component.html',
  styleUrls: ['./agent.component.scss'],
})
export class AgentComponent implements OnInit, OnDestroy {
  id?: string | null;
  agent?: Agent;
  faMailBulk = faMailBulk;
  faPhone = faPhone;
  agentServiceGet?: Subscription;
  constructor(
    private route: ActivatedRoute,
    private agentService: AgentHttpService
  ) {
    this.id = this.route.snapshot.params['id'];
    if (this.id) {
      this.agentServiceGet = this.agentService
        .get(this.id)
        .subscribe((agent) => {
          this.agent = agent;
        });
    }
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.agentServiceGet?.unsubscribe();
  }
}
