import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { AgentHttpService } from '../../../services/agent-http.service';

@Component({
  selector: 'app-agent-form',
  templateUrl: './agent-form.component.html',
  styleUrls: ['./agent-form.component.scss'],
})
export class AgentFormComponent implements OnInit, OnDestroy {
  agentForm!: FormGroup;
  imagePreview: string = '';
  id: string | number;
  update: boolean = false;
  agentServiceGet?: Subscription;
  agentServiceCreate?: Subscription;
  agentServiceUpdate?: Subscription;
  constructor(
    private agentService: AgentHttpService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService
  ) {
    this.id = this.route.snapshot.params['id'];
    if (this.id) {
      this.update = true;
      this.agentServiceGet = this.agentService
        .get(this.id)
        .subscribe((agent) => {
          this.agentForm.patchValue(agent);
          this.imagePreview = agent.image;
        });
    }
  }

  ngOnInit(): void {
    this.agentForm = new FormGroup({
      image: new FormControl('', [Validators.required]),
      name: new FormControl('', [Validators.required, Validators.minLength(3)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      phone: new FormControl('', [
        Validators.required,
        Validators.minLength(10),
      ]),
      about: new FormControl('', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(500),
      ]),
    });
  }

  saveAgent() {
    if (this.agentForm.valid) {
      this.update
        ? (this.agentServiceUpdate = this.agentService
            .update(this.agentForm.value, this.id.toString())
            .subscribe({
              next: (savedAgent) => {
                this.router.navigate(['/agent', savedAgent._id]);
                this.toastr.success('Agent updated successfully');
              },
            }))
        : (this.agentServiceCreate = this.agentService
            .create(this.agentForm.value)
            .subscribe({
              next: (savedAgent) => {
                this.toastr.success('Agent saved successfully');
                this.router.navigate(['/agent', savedAgent._id]);
              },
            }));
    }
  }

  onImageChange() {
    this.imagePreview = this.agentForm.value.image;
  }

  public get image(): FormControl {
    return this.agentForm.get('image') as FormControl;
  }

  public get name(): FormControl {
    return this.agentForm.get('name') as FormControl;
  }

  public get email(): FormControl {
    return this.agentForm.get('email') as FormControl;
  }

  public get phone(): FormControl {
    return this.agentForm.get('phone') as FormControl;
  }

  public get about(): FormControl {
    return this.agentForm.get('about') as FormControl;
  }

  ngOnDestroy(): void {
    this.agentServiceGet?.unsubscribe();
    this.agentServiceUpdate?.unsubscribe();
    this.agentServiceCreate?.unsubscribe();
  }
}
