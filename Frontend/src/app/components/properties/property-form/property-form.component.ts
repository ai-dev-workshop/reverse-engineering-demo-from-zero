import { Component, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Observable } from 'rxjs';
import { Agent } from '../../../models/agent.model';
import { AgentHttpService } from '../../../services/agent-http.service';
import { PropertyHttpService } from '../../../services/property-http.service';

@Component({
  selector: 'app-property-form',
  templateUrl: './property-form.component.html',
  styleUrls: ['./property-form.component.scss'],
})
export class PropertyFormComponent implements OnInit {
  queryStr = '';
  propertyForm!: FormGroup;
  agentList$?: Observable<Agent[]>;
  imagePreview: string = '';
  id: string | number;
  update: boolean = false;
  constructor(
    private propertyService: PropertyHttpService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
    private agentService: AgentHttpService
  ) {
    this.id = this.route.snapshot.params['id'];
    if (this.id) {
      this.update = true;
      this.propertyService.get(this.id).subscribe((property) => {
        this.propertyForm.patchValue(property);
        this.imagePreview = property.image;
      });
    }
  }

  ngOnInit(): void {
    this.agentList$ = this.agentService.getAll();
    this.propertyForm = new FormGroup({
      image: new FormControl('', [Validators.required]),
      name: new FormControl('', [Validators.required, Validators.minLength(3)]),
      county: new FormControl('', [Validators.required]),
      city: new FormControl('', [Validators.required, Validators.minLength(2)]),
      rooms: new FormControl('', [Validators.required, Validators.min(1)]),
      garage: new FormControl('', [Validators.required, Validators.min(0)]),
      bathrooms: new FormControl('', [Validators.required, Validators.min(1)]),
      bedrooms: new FormControl('', [Validators.required, Validators.min(0)]),
      squaremeter: new FormControl('', [
        Validators.required,
        Validators.min(1),
      ]),
      type: new FormControl('', [Validators.required]),
      price: new FormControl('', [
        Validators.required,
        Validators.min(1),
        Validators.max(1000000),
      ]),
      description: new FormControl('', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(500),
      ]),
      agent: new FormControl('', [Validators.required]),
    });
  }

  saveProperty() {
    if (this.propertyForm.valid) {
      this.update
        ? this.propertyService
            .update(this.propertyForm.value, this.id.toString())
            .subscribe({
              next: (savedProperty) => {
                this.router.navigate(['/property', savedProperty._id]);
              },
            })
        : this.propertyService.create(this.propertyForm.value).subscribe({
            next: (savedProperty) => {
              this.toastr.success('Property saved successfully');
              this.router.navigate(['/property', savedProperty._id]);
            },
          });
    }
  }

  onImageChange() {
    this.imagePreview = this.propertyForm.value.image;
  }

  public get image(): FormControl {
    return this.propertyForm.get('image') as FormControl;
  }

  public get name(): FormControl {
    return this.propertyForm.get('name') as FormControl;
  }

  public get county(): FormControl {
    return this.propertyForm.get('county') as FormControl;
  }

  public get city(): FormControl {
    return this.propertyForm.get('city') as FormControl;
  }

  public get rooms(): FormControl {
    return this.propertyForm.get('rooms') as FormControl;
  }

  public get garage(): FormControl {
    return this.propertyForm.get('garage') as FormControl;
  }

  public get bathrooms(): FormControl {
    return this.propertyForm.get('bathrooms') as FormControl;
  }

  public get bedrooms(): FormControl {
    return this.propertyForm.get('bedrooms') as FormControl;
  }

  public get squaremeter(): FormControl {
    return this.propertyForm.get('squaremeter') as FormControl;
  }

  public get type(): FormControl {
    return this.propertyForm.get('type') as FormControl;
  }

  public get price(): FormControl {
    return this.propertyForm.get('price') as FormControl;
  }

  public get description(): FormControl {
    return this.propertyForm.get('description') as FormControl;
  }

  public get agent(): FormControl {
    return this.propertyForm.get('agent') as FormControl;
  }
}
