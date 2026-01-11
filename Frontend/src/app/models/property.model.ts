import { Agent } from './agent.model';
export class Property {
  _id?: string | number = '';
  image: string = '';
  name: string = '';
  county: string = '';
  city: string = '';
  rooms: number = 0;
  garage: number = 0;
  bathrooms: number = 0;
  bedrooms: number = 0;
  squaremeter: number = 0;
  type: string = '';
  price: number = 0;
  description: string = '';
  agent?: Agent = new Agent();
}
