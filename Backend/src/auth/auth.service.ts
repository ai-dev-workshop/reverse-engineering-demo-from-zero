import {
  Injectable,
  UnauthorizedException, // 401-es hiba (pl. rossz jelszó)
  BadRequestException, // 400-as hiba (pl. validációs hiba)
  ConflictException, // 409-es hiba (pl. e-mail már létezik)
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt'; // Tokenek (JWT) aláírására és generálására
import { ConfigService } from '@nestjs/config'; // .env változók olvasására
import { UserDocument } from 'src/users/schemas/user.schema';
import { CreateUserDto } from 'src/users/dto/create-user.dto';

@Injectable()
export class AuthService {
  // Dependency Injection: A NestJS "beadja" a szükséges szervizeket
  constructor(
    private readonly usersService: UsersService, // Hozzáférés a felhasználói adatbázis-műveletekhez
    private readonly jwtService: JwtService, // Hozzáférés a JWT token generáláshoz
    private readonly configService: ConfigService, // Hozzáférés a .env változókhoz
  ) {}

  /**
   * Felhasználó regisztrálása (Signup)
   */
  async signup(createUserDto: CreateUserDto) {
    try {
      // Megpróbáljuk létrehozni a felhasználót a UsersService segítségével
      // (A jelszó hashelése a User séma 'pre-save' hook-jában történik)
      const newUser = await this.usersService.create(createUserDto);

      // Sikeres regisztráció után azonnal be is léptetjük
      return this.login(newUser);
    } catch (error: unknown) {
      // Típus-ellenőrzés a hibára
      if (error && typeof error === 'object') {
        // Hiba: Duplikált kulcs (pl. az e-mail már foglalt)
        if ('code' in error && error.code === 11000) {
          throw new ConflictException('Email already exists.');
        }
        // Hiba: Mongoose validációs hiba (pl. jelszavak nem egyeznek)
        if ('name' in error && error.name === 'ValidationError') {
          const message = (error as Error).message;
          throw new BadRequestException(message);
        }
      }
      // Bármilyen egyéb, nem kezelt hiba
      throw error;
    }
  }

  /**
   * Felhasználó bejelentkeztetése (Login)
   * Ez a metódus egy már validált 'UserDocument'-et kap.
   */
  async login(user: UserDocument) {
    // 1. Összeállítjuk a payload-ot (az adat, amit a tokenbe sütünk)
    const payload = {
      name: user.name,
      email: user.email,
      role: user.role,
      user_id: user._id, // Ez lesz a felhasználó azonosítója a tokenben
    };

    // 2. Legeneráljuk az Access és Refresh tokeneket (párhuzamosan)
    const [accessToken, refreshToken] = await Promise.all([
      // Access Token: Rövid lejáratú, a .env-ből vett fő titkos kulccsal
      this.jwtService.signAsync(payload),
      // Refresh Token: Hosszabb lejáratú (vagy nincs), egy MÁSIK titkos kulccsal
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('REFRESH_TOKEN_SECRET_KEY'),
      }),
    ]);

    // 3. Elmentjük az új Refresh Tokent a felhasználóhoz az adatbázisba
    await this.usersService.saveRefreshToken(user._id.toString(), refreshToken);

    // 4. Visszaküldjük a tokeneket és a felhasználói adatokat a kliensnek
    return {
      accessToken,
      refreshToken,
      user: {
        name: user.name,
        role: user.role,
        email: user.email,
        user_id: user._id,
      },
    };
  }

  /**
   * Segédfüggvény a felhasználó validálására (e-mail + jelszó)
   * Ezt hívja az AuthController a login DTO-ból kapott adatokkal.
   */
  async validateUser(email: string, pass: string): Promise<UserDocument> {
    // 1. Keressük a felhasználót (a jelszavával együtt!)
    const user = await this.usersService.findByEmailWithPassword(email);

    // 2. Ha nincs user, vagy a jelszó-ellenőrzés (a sémában) sikertelen
    if (!user) {
      throw new UnauthorizedException('Incorrect email or password.');
    }

    // 3. Hívjuk a 'user.schema.ts'-ben definiált 'correctPassword' metódust
    const isPasswordMatching = await user.correctPassword(pass);

    if (!isPasswordMatching) {
      // Hiba, ha a jelszavak nem egyeznek
      throw new UnauthorizedException('Incorrect email or password.');
    }

    // Ha minden rendben, visszaadjuk a teljes user dokumentumot
    return user;
  }

  /**
   * Kijelentkezés - törli a refreshToken-t az adatbázisból
   */
  async logout(refreshToken: string) {
    if (!refreshToken) {
      throw new BadRequestException('Refresh token is required.');
    }

    // Töröljük a refreshToken-t az adatbázisból
    await this.usersService.removeRefreshToken(refreshToken);

    return { message: 'Logout successful' };
  }
}
