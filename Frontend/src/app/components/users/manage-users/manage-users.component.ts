import { Component, OnDestroy, OnInit } from '@angular/core';
import { faPencil, faTrash } from '@fortawesome/free-solid-svg-icons';
import { Observable, Subscription } from 'rxjs';
import { User } from '../../../models/user.model';
import { UserHttpService } from '../../../services/user-http.service';

@Component({
  selector: 'app-manage-users',
  templateUrl: './manage-users.component.html',
  styleUrls: ['./manage-users.component.scss'],
})
export class ManageUsersComponent implements OnInit, OnDestroy {
  list$?: Observable<User[]>;
  faPencil = faPencil;
  faTrash = faTrash;
  userServiceDelete?: Subscription;
  constructor(private userService: UserHttpService) {}

  ngOnInit(): void {
    this.list$ = this.userService.getAll();
  }

  deleteAgent(id: string | number | undefined) {
    if (id) {
      if (confirm('Are you sure you want to delete this agent?')) {
        this.userServiceDelete = this.userService
          .delete(id)
          .subscribe(() => (this.list$ = this.userService.getAll()));
      }
    }
  }

  ngOnDestroy(): void {
    this.userServiceDelete?.unsubscribe();
  }
}
