import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoose from 'mongoose';
import * as validator from 'validator';
import { Property } from '../../properties/schemas/property.schema'; // <-- Figyelj az elérési útra!

export type AgentDocument = Agent & Document;

@Schema({ timestamps: true }) // A schema options (pl. timestamps) ide kerülnek
export class Agent {
  @Prop({
    type: String,
    required: [true, 'Agent must have a name.'],
  })
  name: string;

  @Prop({
    type: String,
    unique: true,
    lowercase: true,
    required: [true, 'Agent must have an email address.'],
    validate: {
      validator: (value: string) => {
        return validator.isEmail(value);
      },
      message: 'Please provide a valid email address.',
    },
  })
  email: string;

  @Prop({
    type: String,
    required: [true, 'Agent must have a phone number.'],
  })
  phone: string;

  @Prop({
    type: String,
    required: [true, 'Agent must have a photo.'],
  })
  image: string;

  @Prop({
    type: String,
    required: [true, 'Agent must have a description.'],
  })
  about: string;

  // Így definiáljuk a referenciát (relation) NestJS-ben
  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
  })
  properties: Property[]; // TypeScript típus a Property modell/séma alapján
}

export const AgentSchema = SchemaFactory.createForClass(Agent);
