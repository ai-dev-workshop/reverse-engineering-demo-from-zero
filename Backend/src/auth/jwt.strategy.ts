import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
// ExtractJwt: segít kinyerni a tokent a requestből (pl. 'Bearer ...' fejlécből)
// Strategy: A 'passport-jwt' alap stratégiája, amit kiterjesztünk
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

/**
 * Ez írja le, hogy néz ki a JWT tokenünk *belső* tartalma (a payload),
 * miután a JwtService dekódolta.
 */
interface JwtPayload {
  name: string;
  email: string;
  role: string;
  user_id: string; // Ezt adtuk meg az AuthService-ben
  iat: number; // 'issued at' (automatikusan generálja a jwt)
  exp: number; // 'expires' (automatikusan generálja a jwt)
}

/**
 * JAVÍTÁS az 'any' helyett:
 * Ez írja le azt az objektumot, amit a 'validate' metódus visszaad,
 * és amit a NestJS a 'req.user'-hez fog csatolni.
 */
interface AuthenticatedUser {
  userId: string;
  email: string;
  role: string;
}

@Injectable()
// Ez az osztály a "JWT Stratégiánk". A Passport ezt fogja használni,
// hogy "értelmezze" a bejövő JWT tokeneket.
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    // A 'super()' hívás konfigurálja a Passport stratégiát.
    super({
      // 1. Honnan olvassa a tokent? -> A "Bearer" típusú Authorization fejlécből.
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // 2. Figyeljen-e a lejáratra? -> Igen (ha 'true' lenne, a lejárt tokent is elfogadná).
      ignoreExpiration: false,
      // 3. Mi a titkos kulcs? -> Olvassa ki a .env-ből.
      // A 'getOrThrow' biztosítja, hogy el se induljon az app, ha hiányzik a kulcs.
      secretOrKey: configService.getOrThrow<string>('ACCESS_TOKEN_SECRET_KEY'),
    });
  }

  /**
   * Ez a metódus fut le AUTOMATIKUSAN minden @UseGuards(JwtAuthGuard) hívásnál,
   * MIUTÁN a Passport sikeresen validálta a token aláírását és lejáratát.
   *
   * A feladata, hogy a dekódolt 'payload'-ból "felépítse" a 'req.user' objektumot.
   */
  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    // A 'payload' a dekódolt token (a JwtPayload interfész alapján).

    // 1. Plusz ellenőrzés: Létezik még egyáltalán ez a felhasználó az adatbázisban?
    const user = await this.usersService.findOne(payload.user_id);

    if (!user) {
      // Ha a usert közben törölték, a token (hiába érvényes) már nem használható.
      throw new UnauthorizedException('User not found.');
    }

    // 2. Kritikus biztonsági ellenőrzés: Váltott jelszót a token kiadása óta?
    // (A 'user' itt UserDocument, ami ismeri a sémában definiált metódusainkat).
    if (user.changedPasswordAfter(payload.iat)) {
      // Ha igen, a régi token (hiába érvényes) már nem használható.
      throw new UnauthorizedException('Password changed, please log in again.');
    }

    // 3. Ha minden rendben, ezt az objektumot adjuk vissza.
    // Ezt fogja a NestJS a 'req.user'-hez csatolni.
    return {
      userId: payload.user_id,
      email: payload.email,
      role: payload.role,
    };
  }
}
