import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';

import { ErrorPageComponent } from './components/error-page/error-page.component';
import { LoginComponent } from './components/users/login/login.component';
import { RegisterComponent } from './components/users/register/register.component';
import { PropertyFormComponent } from './components/properties/property-form/property-form.component';
import { ManagePropertiesComponent } from './components/properties/manage-properties/manage-properties.component';
import { PropertyComponent } from './components/properties/property/property.component';
import { AgentFormComponent } from './components/agents/agent-form/agent-form.component';
import { AgentComponent } from './components/agents/agent/agent.component';
import { ManageAgentsComponent } from './components/agents/manage-agents/manage-agents.component';
import { ManageUsersComponent } from './components/users/manage-users/manage-users.component';
import { AuthGuardService } from './guard/auth.guard';
import { ForgotpasswordComponent } from './components/users/forgotpassword/forgotpassword.component';
import { UpdatepasswordComponent } from './components/users/updatepassword/updatepassword.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'login/register', component: RegisterComponent },
  { path: 'property-form', component: PropertyFormComponent },
  { path: 'property-form/:id', component: PropertyFormComponent },
  {
    path: 'manage-properties',
    component: ManagePropertiesComponent,
    canActivate: [AuthGuardService],
  },
  { path: 'property/:id', component: PropertyComponent },
  { path: 'agent-form', component: AgentFormComponent },
  { path: 'agent-form/:id', component: AgentFormComponent },
  { path: 'agent/:id', component: AgentComponent },
  {
    path: 'manage-agents',
    component: ManageAgentsComponent,
    canActivate: [AuthGuardService],
  },
  {
    path: 'manage-users',
    component: ManageUsersComponent,
    canActivate: [AuthGuardService],
  },
  { path: 'resetpassword/:resettoken', component: ForgotpasswordComponent },
  { path: 'updatepassword', component: UpdatepasswordComponent },
  { path: '**', component: ErrorPageComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
