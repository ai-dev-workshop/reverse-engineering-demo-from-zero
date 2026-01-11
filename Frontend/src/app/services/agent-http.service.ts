import { Injectable } from '@angular/core';
import { BaseHttpService } from './base-http.service';
import { Agent } from '../models/agent.model';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class AgentHttpService extends BaseHttpService<Agent> {
  constructor(http: HttpClient) {
    super(http, 'agents');
  }
}
