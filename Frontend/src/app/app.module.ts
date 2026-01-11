import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { HomeComponent } from './components/home/home.component';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { FooterComponent } from './components/footer/footer.component';

import { ErrorPageComponent } from './components/error-page/error-page.component';

import { ReactiveFormsModule } from '@angular/forms';

import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthenticationInterceptor } from '../interceptors/authentication.interceptor';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrModule } from 'ngx-toastr';
import { PropertyCardComponent } from './components/properties/property-card/property-card.component';
import { PropertiesComponent } from './components/properties/properties.component';
import { AgentsComponent } from './components/agents/agents.component';
import { AgentCardComponent } from './components/agents/agent-card/agent-card.component';
import { AgentFormComponent } from './components/agents/agent-form/agent-form.component';
import { AgentComponent } from './components/agents/agent/agent.component';
import { ManageAgentsComponent } from './components/agents/manage-agents/manage-agents.component';
import { ManagePropertiesComponent } from './components/properties/manage-properties/manage-properties.component';
import { PropertyFormComponent } from './components/properties/property-form/property-form.component';
import { PropertyComponent } from './components/properties/property/property.component';
import { LoginComponent } from './components/users/login/login.component';
import { ManageUsersComponent } from './components/users/manage-users/manage-users.component';
import { RegisterComponent } from './components/users/register/register.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { ForgotpasswordComponent } from './components/users/forgotpassword/forgotpassword.component';
import { UpdatepasswordComponent } from './components/users/updatepassword/updatepassword.component';

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    HomeComponent,
    PropertyCardComponent,
    PropertiesComponent,
    AgentsComponent,
    AgentCardComponent,
    FooterComponent,
    LoginComponent,
    ErrorPageComponent,
    PropertyFormComponent,
    ManagePropertiesComponent,
    RegisterComponent,
    PropertyComponent,
    ManageAgentsComponent,
    AgentFormComponent,
    ManageUsersComponent,
    AgentComponent,
    ForgotpasswordComponent,
    UpdatepasswordComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FontAwesomeModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    ToastrModule.forRoot({
      timeOut: 3000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
      progressBar: true,
      closeButton: true,
      newestOnTop: true,
    }),
    NgxPaginationModule,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthenticationInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
