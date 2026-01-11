import { Component, OnInit } from '@angular/core';
import { faPencil, faTrash } from '@fortawesome/free-solid-svg-icons';
import { Agent } from '../../../models/agent.model';
import { Observable } from 'rxjs';
import { AgentHttpService } from '../../../services/agent-http.service';

@Component({
  selector: 'app-manage-agents',
  templateUrl: './manage-agents.component.html',
  styleUrls: ['./manage-agents.component.scss'],
})
export class ManageAgentsComponent implements OnInit {
  constructor(private agentService: AgentHttpService) {}
  list$?: Observable<Agent[]>;
  faPencil = faPencil;
  faTrash = faTrash;

  ngOnInit(): void {
    this.list$ = this.agentService.getAll();
  }

  deleteAgent(id: string | number | undefined) {
    if (id) {
      if (confirm('Are you sure you want to delete this agent?')) {
        this.agentService
          .delete(id)
          .subscribe(() => (this.list$ = this.agentService.getAll()));
      }
    }
  }
}
