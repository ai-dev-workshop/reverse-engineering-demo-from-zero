import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoose from 'mongoose';
import { Agent } from '../../agents/schemas/agent.schema'; // <-- Fontos: Cseréld le a helyes elérési útra!

export type PropertyDocument = Property & Document;

@Schema({ timestamps: true })
export class Property {
  @Prop({
    type: String,
    required: [true, 'Property must have an image.'],
  })
  image: string;

  @Prop({
    type: String,
    required: [true, 'Property must have a name.'],
  })
  name: string;

  @Prop({
    type: String,
    required: [true, 'Property must have a county.'],
  })
  county: string;

  @Prop({
    type: String,
    required: [true, 'Property must have a city.'],
  })
  city: string;

  @Prop({
    type: Number,
    required: [true, 'Property must have at least one room.'],
    min: 1,
  })
  rooms: number;

  @Prop({
    type: Number,
    required: [
      true,
      'Property must have a garage value, if it has no garage, set it to "0".',
    ],
    min: 0,
  })
  garage: number;

  @Prop({
    type: Number,
    required: [true, 'Property must have at least one room.'],
    min: 1,
  })
  bathrooms: number;

  @Prop({
    type: Number,
    required: [
      true,
      'Property must have a bedroom value, if it has no beedroom, set it to "0".',
    ],
    min: 0,
  })
  bedrooms: number;

  @Prop({
    type: Number,
    required: [true, 'Property must have at least one squaremeter.'],
    min: 1,
  })
  squaremeter: number;

  @Prop({
    type: String,
    required: [true, 'Property must have a type.'],
  })
  type: string;

  @Prop({
    type: Number,
    required: [true, 'Please use 1 to 1000000 for price'],
    min: 1,
    max: 1000000,
  })
  price: number;

  @Prop({
    type: String,
    required: [
      true,
      'Property must have a description(minlength 10, maxlength 500 character).',
    ],
    minlength: 10,
    maxlength: 500,
  })
  description: string;

  // Kapcsolat az Agent kollekcióval
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent', // Ennek egyeznie kell az Agent sémánál megadott model névvel
  })
  agent: Agent; // TypeScript típus a 'populate' és a típusellenőrzés miatt
}

export const PropertySchema = SchemaFactory.createForClass(Property);
