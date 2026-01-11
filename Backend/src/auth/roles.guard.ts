import {
  Injectable,
  CanActivate, // Interfész, ami megköveteli a canActivate metódust
  ExecutionContext, // Tartalmazza a bejövő kérés (request) részleteit
  ForbiddenException, // 403-as HTTP hiba
} from '@nestjs/common';
// A Reflector segít "leolvasni" a dekorátorok (@Roles) által beállított metaadatokat.
import { Reflector } from '@nestjs/core';

@Injectable()
// A RolesGuard egy "kidobó", ami ellenőrzi a felhasználói szerepköröket.
export class RolesGuard implements CanActivate {
  // Injektáljuk a Reflector-t, hogy hozzáférjünk a metaadatokhoz.
  constructor(private reflector: Reflector) {}

  // Ez a fő metódus, ami eldönti (true/false), hogy a kérés továbbmehet-e.
  canActivate(context: ExecutionContext): boolean {
    // 1. Leolvassuk a végpontról az @Roles('admin') dekorátorral megadott értékeket.
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(), // Maga a végpont (metódus)
      context.getClass(), // A kontroller osztálya
    ]);

    // 2. Ha a végpontra nincs @Roles dekorátor téve, átengedjük a kérést.
    if (!requiredRoles) {
      return true;
    }

    // 3. Lekérjük a 'user' objektumot a kérésből (request).
    // A JwtAuthGuard-nak ezelőtt le kell futnia, hogy ezt csatolja a kéréshez.
    const { user } = context
      .switchToHttp()
      .getRequest<{ user: { role: string } }>(); // Típus-segítség a TS-nek

    // Biztonsági ellenőrzés, ha a JwtAuthGuard valamiért hiányzott.
    if (!user) {
      throw new ForbiddenException(
        'No user found, ensure JwtAuthGuard runs first.',
      );
    }

    // 4. Ellenőrizzük, hogy a felhasználó szerepköre ('user.role')
    // benne van-e az elvárt szerepkörök listájában ('requiredRoles').
    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      // Ha a felhasználónak nincs megfelelő szerepköre, 403-as hibát dobunk.
      throw new ForbiddenException(
        'You do not have the necessary permissions.',
      );
    }

    // Ha a felhasználónak van joga, átengedjük.
    return true;
  }
}
