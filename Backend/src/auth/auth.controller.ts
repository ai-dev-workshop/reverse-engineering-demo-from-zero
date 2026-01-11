import {
  Controller, // Deklarálja, hogy ez egy NestJS kontroller osztály
  Post, // HTTP POST kérések fogadására szolgáló dekorátor
  Body, // Kinyeri a kérés törzsét (body) és a metódus paraméteréhez köti
  Get, // HTTP GET kérések fogadására szolgáló dekorátor
  UseGuards, // Dekorátor, ami "őrszemeket" (Guard) rendel egy végponthoz
  Request, // Kinyeri a teljes HTTP kérés (request) objektumot
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from '../users/dto/create-user.dto'; // Adatátviteli objektum a regisztrációhoz
import { LoginDto } from './dto/login.dto'; // Adatátviteli objektum a bejelentkezéshez
import { JwtAuthGuard } from './jwt-auth.guard'; // A mi egyedi "kidobónk", ami a JWT-t ellenőrzi
import { Roles } from './roles.decorator'; // A mi egyedi @Roles('admin') dekorátorunk
import { RolesGuard } from './roles.guard'; // A "kidobó", ami a szerepköröket ellenőrzi

// A @Controller('auth') beállítja az alap útvonalat ehhez a kontrollerhez.
// Minden végpont (pl. /login) /auth/login néven lesz elérhető.
@Controller('auth')
export class AuthController {
  // Injektáljuk az AuthService-t, hogy a metódusai elérhetőek legyenek
  constructor(private readonly authService: AuthService) {}

  /**
   * Regisztrációs végpont (POST /auth/signup)
   * A @Body() automatikusan validálja a bejövő adatokat a CreateUserDto alapján.
   */
  @Post('signup')
  async signup(@Body() createUserDto: CreateUserDto) {
    // Továbbítjuk a DTO-t az AuthService-nek, ami elvégzi a logikát
    return this.authService.signup(createUserDto);
  }

  /**
   * Bejelentkezési végpont (POST /auth/login)
   * A @Body() validálja a bejövő email/jelszó párost a LoginDto alapján.
   */
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    // 1. Validáljuk a felhasználót (e-mail/jelszó ellenőrzés)
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );
    // 2. Ha a validálás sikeres, generálunk neki tokeneket
    return this.authService.login(user);
  }

  /**
   * Felhasználói profil végpont (GET /auth/me)
   * Ez egy VÉDETT végpont.
   */
  // A @UseGuards() biztosítja, hogy ez a metódus csak akkor fusson le,
  // ha a JwtAuthGuard (és a mögötte lévő JwtStrategy) érvényes tokent talál.
  @Get('me')
  @UseGuards(JwtAuthGuard)
  getProfile(
    // A @Request() dekorátorral kapjuk meg a 'req' objektumot.
    // A 'req.user'-t a JwtStrategy 'validate' metódusa töltötte fel.
    @Request() req: { user: { userId: string; email: string; role: string } },
  ) {
    // A frontend { user: User } formátumot vár!
    return { user: req.user };
  }

  /**
   * Admin-specifikus végpont (GET /auth/admin-stuff)
   * Ez egy DUPLÁN VÉDETT végpont.
   */
  // A @UseGuards() itt sorrendben futtatja le az "őrszemeket":
  // 1. JwtAuthGuard: Be van egyáltalán jelentkezve?
  // 2. RolesGuard: Ha igen, admin-e?
  @Get('admin-stuff')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin') // A mi egyedi dekorátorunk, ami "metaadatot" (címkét) tesz erre a végpontra
  getAdminData(
    @Request() req: { user: { userId: string; email: string; role: string } },
  ) {
    // Ezt a kódot csak az adminisztrátorok érhetik el.
    return { message: 'Welcome Admin!', user: req.user };
  }

  /**
   * Kijelentkezési végpont (POST /auth/logout)
   * Törli a refreshToken-t az adatbázisból.
   */
  @Post('logout')
  async logout(@Body() body: { refreshToken: string }) {
    return await this.authService.logout(body.refreshToken);
  }
}
