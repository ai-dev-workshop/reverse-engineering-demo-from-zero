import { Injectable } from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';

/**
 * Ez a fájl a mi egyedi "JWT Kidobónk" (Guard).
 *
 * MI A CÉLJA?
 * Ez egy olyan osztály, amit rátehetünk egy kontroller végpontjára (útvonalára),
 * hogy levédjük azt. Mielőtt a kérés elérné a végpont logikáját (ami pl.
 * lekéri a profiladatokat), ez a Guard lefut, és ellenőrzi, hogy a kérés
 * tartalmaz-e érvényes JWT tokent.
 *
 * HOGYAN HASZNÁLJUK?
 * Egy kontrollerben a végpont fölé kell írni: @UseGuards(JwtAuthGuard)
 */

@Injectable()
/**
 * Létrehozunk egy 'JwtAuthGuard' nevű osztályt, ami KITERJESZTI (extends)
 * a beépített AuthGuard-ot.
 *
 * A 'extends AuthGuard('jwt')' a kulcs:
 * 1. 'extends AuthGuard': Örököljük a Passport Guard minden tudását.
 * 2. ('jwt'): Ez a "varázsszó". Megmondja a Passport-nak, hogy
 * pontosan melyik "stratégiát" (strategy) használja az ellenőrzéshez.
 *
 * HOL VAN A 'jwt' STRATÉGIA?
 * A 'jwt.strategy.ts' fájlunkban definiáltuk (amikor azt írtuk, hogy
 * 'extends PassportStrategy(Strategy)'). A 'passport-jwt' Strategy-je
 * alapértelmezetten 'jwt' néven regisztrálja magát.
 *
 * TEHÁT, HA EZT A GUARD-OT HASZNÁLJUK, A NESTJS AUTOMATIKUSAN:
 * 1. Megkeresi a kérésben a Bearer Tokent (ahogy a JwtStrategy-ben beállítottuk).
 * 2. Ellenőrzi az aláírását (a JwtStrategy-ben beállított 'secretOrKey' alapján).
 * 3. Lefuttatja a mi 'jwt.strategy.ts'-ben lévő 'validate' metódusunkat.
 * 4. Ha minden rendben, átengedi a kérést a kontroller metódusához.
 * 5. Ha hiba van (nincs token, lejárt, érvénytelen), automatikusan
 * 401-es Unauthorized (Jogosulatlan) hibát dob vissza.
 */
export class JwtAuthGuard extends AuthGuard('jwt') {
  // Azért üres ez az osztály, mert a 'extends AuthGuard('jwt')'
  // már elvégez minden szükséges munkát helyettünk. Nincs szükségünk
  // további egyedi logikára ebben a konkrét fájlban.
}
