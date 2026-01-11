import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    // A User modell injektálása a Mongoose adatbázisból
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  /**
   * Új felhasználó létrehozása.
   */
  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    // JAVÍTVA (User -> UserDocument)
    // 1. Keresd meg, hogy létezik-e már felhasználó ezzel az e-mail címmel
    const { email } = createUserDto;
    const existingUser = await this.userModel.findOne({ email }).exec();

    // 2. Ha igen, dobj egy 409-es Conflict hibát
    if (existingUser) {
      throw new ConflictException(`User with email ${email} already exists.`);
    }
    const createdUser = new this.userModel(createUserDto);
    return createdUser.save();
  }

  /**
   * Visszaadja az összes felhasználót.
   */
  async findAll(): Promise<User[]> {
    return this.userModel.find().exec();
  }

  /**
   * Egy felhasználó keresése ID alapján (string).
   */
  async findOne(id: string): Promise<UserDocument> {
    // <-- JAVÍTVA
    const user = await this.userModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found.`);
    }
    return user; // Ez most már a helyes UserDocument típussal tér vissza
  }

  /**
   * Felhasználó frissítése ID alapján (string).
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();

    if (!updatedUser) {
      throw new NotFoundException(`User with ID ${id} not found.`);
    }
    return updatedUser;
  }

  /**
   * Felhasználó törlése ID alapján (string).
   */
  async remove(id: string): Promise<User> {
    const deletedUser = await this.userModel.findByIdAndDelete(id).exec();

    if (!deletedUser) {
      throw new NotFoundException(`User with ID ${id} not found.`);
    }
    return deletedUser;
  }

  // --- JAVÍTÁS 1. ITT ---
  /**
   * Keresés e-mail alapján, a jelszóval együtt.
   */
  async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    // <-- | null hozzáadva
    const user = await this.userModel
      .findOne({ email })
      .select('+password')
      .exec();

    return user;
  }

  // --- JAVÍTÁS 2. ITT ---
  /**
   * Elmenti a Refresh Tokent a felhasználóhoz.
   */
  async saveRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<User | null> {
    // <-- | null hozzáadva
    return this.userModel.findByIdAndUpdate(
      userId,
      { refreshToken },
      { new: true },
    );
  }

  /**
   * Törli a Refresh Tokent az adatbázisból.
   */
  async removeRefreshToken(refreshToken: string): Promise<User | null> {
    return this.userModel.findOneAndUpdate(
      { refreshToken },
      { refreshToken: null },
      { new: true },
    );
  }
}
