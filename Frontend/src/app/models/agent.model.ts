import { Property } from './property.model';

export class Agent {
  _id?: string | number;
  name: string = '';
  email: string = '';
  phone: string = '';
  image: string = '';
  about: string = '';
  properties?: Property[] = [];
}
