import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Agent, AgentDocument } from './schemas/agent.schema';
import { CreateAgentDto } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';

@Injectable()
export class AgentsService {
  constructor(
    @InjectModel(Agent.name) private agentModel: Model<AgentDocument>,
  ) {}

  /**
   * Új ügynök létrehozása.
   * Ellenőrzi, hogy az e-mail cím foglalt-e.
   */
  async create(createAgentDto: CreateAgentDto): Promise<Agent> {
    const { email } = createAgentDto;

    // 1. Ellenőrizzük, hogy létezik-e már ilyen e-mail
    const existingAgent = await this.agentModel.findOne({ email }).exec();
    if (existingAgent) {
      throw new ConflictException(`Agent with email ${email} already exists.`);
    }

    // 2. Ha nem, létrehozzuk az új ügynököt
    const createdAgent = new this.agentModel(createAgentDto);
    return createdAgent.save();
  }

  /**
   * Visszaadja az összes ügynököt a kapcsolódó ingatlanokkal együtt.
   */
  async findAll(): Promise<Agent[]> {
    return this.agentModel.find().populate('properties').exec();
  }

  /**
   * Egy ügynök keresése ID alapján (string).
   * A .populate('properties') betölti az ügynökhöz kapcsolódó ingatlanokat.
   */
  async findOne(id: string): Promise<Agent> {
    const agent = await this.agentModel
      .findById(id)
      .populate('properties')
      .exec();

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found.`);
    }
    return agent;
  }

  /**
   * Ügynök frissítése ID alapján (string).
   * Visszaadja a frissített dokumentumot.
   */
  async update(id: string, updateAgentDto: UpdateAgentDto): Promise<Agent> {
    // Megjegyzés: Ha az e-mailt is frissíteni lehet,
    // itt is érdemes duplikáció-ellenőrzést végezni.
    const updatedAgent = await this.agentModel
      .findByIdAndUpdate(id, updateAgentDto, { new: true })
      .exec();

    if (!updatedAgent) {
      throw new NotFoundException(`Agent with ID ${id} not found.`);
    }
    return updatedAgent;
  }

  /**
   * Ügynök törlése ID alapján (string).
   * Visszaadja a törölt dokumentumot.
   */
  async remove(id: string): Promise<Agent> {
    const deletedAgent = await this.agentModel.findByIdAndDelete(id).exec();

    if (!deletedAgent) {
      throw new NotFoundException(`Agent with ID ${id} not found.`);
    }
    return deletedAgent;
  }
}
