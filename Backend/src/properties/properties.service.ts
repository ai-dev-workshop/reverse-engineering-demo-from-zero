import {
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Query } from 'mongoose';
import { Property, PropertyDocument } from './schemas/property.schema';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { AgentsService } from '../agents/agents.service';

@Injectable()
export class PropertiesService {
  constructor(
    @InjectModel(Property.name)
    private propertyModel: Model<PropertyDocument>,

    @Inject(forwardRef(() => AgentsService))
    private readonly agentsService: AgentsService,
  ) {}

  // ... (a 'create' metódusod változatlan) ...
  async create(createPropertyDto: CreatePropertyDto): Promise<Property> {
    const agentId = createPropertyDto.agent;
    if (agentId) {
      await this.agentsService.findOne(agentId);
    }
    const createdProperty = new this.propertyModel(createPropertyDto);
    return createdProperty.save();
  }

  async findAll(query: Record<string, unknown>): Promise<{
    data: Property[];
    total: number;
    page: number;
    limit: number;
  }> {
    // 1. Létrehozzuk az üres Mongoose filter objektumot
    const filter: FilterQuery<PropertyDocument> = {};

    // 2. DINAMIKUS SZŰRÉS felépítése
    // A QS library már parse-olta a query-t: rooms[gte]=1 -> { rooms: { gte: "1" } }
    for (const key in query) {
      // Kihagyjuk a speciális mezőket (lapozás, rendezés)
      if (['page', 'sort', 'limit', 'fields'].includes(key)) {
        continue;
      }

      const value = query[key];

      // OPERÁTOR KEZELÉS - QS már objektummá alakította (pl. { rooms: { gte: "1" } })
      if (
        typeof value === 'object' &&
        !Array.isArray(value) &&
        value !== null
      ) {
        const operatorFilter: Record<string, number | string> = {};
        for (const opKey in value) {
          if (
            Object.prototype.hasOwnProperty.call(value, opKey) &&
            ['gte', 'gt', 'lte', 'lt'].includes(opKey)
          ) {
            const rawValue = (value as Record<string, string>)[opKey];
            // Numerikus mezők számmá alakítása
            if (['rooms', 'garage', 'price', 'squaremeter'].includes(key)) {
              operatorFilter[`$${opKey}`] = +rawValue;
            } else {
              operatorFilter[`$${opKey}`] = rawValue;
            }
          }
        }
        filter[key] = operatorFilter;
      }
      // EGYSZERŰ SZŰRÉS (pl. ?city=Kecskemét)
      else {
        if (['rooms', 'garage', 'price', 'squaremeter'].includes(key)) {
          filter[key] = +(value as string); // Számmá alakítás
        } else {
          filter[key] = value as string; // String marad
        }
      }
    }

    // --- DEBUG LÉPÉS ---
    console.log('Mongoose Filter:', JSON.stringify(filter, null, 2));

    // Teljes találatok száma (lapozás nélkül)
    const total = await this.propertyModel.countDocuments(filter).exec();

    // 3. Query lánc felépítése A KÉSZ FILTERREL
    let queryChain: Query<PropertyDocument[], PropertyDocument> =
      this.propertyModel
        .find(filter) // <-- A 'filter' objektumot ITT kell átadni!
        .populate('agent')
        .select('-__v') as Query<PropertyDocument[], PropertyDocument>;

    // 4. Rendezés (Sort)
    if (query.sort) {
      const sortBy = (query.sort as string).split(',').join(' ');
      queryChain = queryChain.sort(sortBy);
    } else {
      queryChain = queryChain.sort('-createdAt');
    }

    // 5. Mezők kiválasztása (Field Limiting)
    if (query.fields) {
      const fields = (query.fields as string).split(',').join(' ');
      queryChain = queryChain.select(fields) as Query<
        PropertyDocument[],
        PropertyDocument
      >;
    }

    // 6. Lapozás (Pagination)
    const page = +((query.page as string) || 1);
    const limit = +((query.limit as string) || 10);
    const skip = (page - 1) * limit;

    queryChain = queryChain.skip(skip).limit(limit);

    // 7. Végrehajtjuk a lekérdezést
    const properties = await queryChain.exec();

    return {
      data: properties,
      total,
      page,
      limit,
    };
  }
  // ... (a 'findOne', 'update' és 'remove' metódusok változatlanok) ...
  async findOne(id: string): Promise<Property> {
    const property = await this.propertyModel
      .findById(id)
      .populate('agent')
      .exec();
    if (!property) {
      throw new NotFoundException(`Property with ID ${id} not found.`);
    }
    return property;
  }

  async update(
    id: string,
    updatePropertyDto: UpdatePropertyDto,
  ): Promise<Property> {
    if (updatePropertyDto.agent) {
      await this.agentsService.findOne(updatePropertyDto.agent);
    }
    const updatedProperty = await this.propertyModel
      .findByIdAndUpdate(id, updatePropertyDto, { new: true })
      .exec();
    if (!updatedProperty) {
      throw new NotFoundException(`Property with ID ${id} not found.`);
    }
    return updatedProperty;
  }

  async remove(id: string): Promise<Property> {
    const deletedProperty = await this.propertyModel
      .findByIdAndDelete(id)
      .exec();
    if (!deletedProperty) {
      throw new NotFoundException(`Property with ID ${id} not found.`);
    }
    return deletedProperty;
  }
}
