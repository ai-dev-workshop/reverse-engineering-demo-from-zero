import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

// --- Authentikációs (Passport) importok ---
// A Passport a fő "motor" az authentikáció kezeléséhez.
import { PassportModule } from '@nestjs/passport';
// A JwtModule segít nekünk JWT tokeneket gyártani (aláírni) és ellenőrizni.
import { JwtModule } from '@nestjs/jwt';

import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';

/**
 * @Module() dekorátor: Ez a "doboz", ami összecsomagolja és szervezi
 * az authentikációval kapcsolatos összes logikát (Controller, Service, stb.).
 * Ez a fájl az 'AuthModule' központi definíciója.
 */
@Module({
  /**
   * imports: Ide kerülnek azok a modulok, amelyekre *ennek* a modulnak
   * (AuthModule) szüksége van a működéséhez.
   */
  imports: [
    /**
     * UsersModule: Importáljuk, hogy az AuthService hozzáférhessen
     * a UsersService-hez (és pl. a User modellhez az adatbázisban).
     * FONTOS: Ahhoz, hogy ez működjön, a UsersModule-nak "exportálnia" kell
     * a UsersService-t! (exports: [UsersService] a users.module.ts-ben)
     */
    UsersModule,

    /**
     * PassportModule: Regisztrálja a Passport-ot a NestJS-ben,
     * ami az authentikációs stratégiák (pl. JwtStrategy) futtatásáért felel.
     */
    PassportModule,

    /**
     * ConfigModule: Biztosítja, hogy az AuthModule is hozzáférjen
     * a .env fájlban definiált környezeti változókhoz.
     */
    ConfigModule,

    /**
     * JwtModule.registerAsync: Itt regisztráljuk a JWT modult.
     * Az "Async" végződésre azért van szükség, mert a beállításai
     * (mint a titkos kulcs) *függnek* egy másik szolgáltatástól
     * (a ConfigService-től), aminek előbb be kell töltődnie.
     */
    JwtModule.registerAsync({
      // imports: Megmondja, hogy ez az "Async" regisztráció
      // melyik másik modultól függ.
      imports: [ConfigModule],

      // useFactory: Ez egy "gyártó" függvény. A NestJS lefuttatja,
      // miután a 'dependencies' (lásd 'inject') elérhetővé váltak.
      // A feladata, hogy visszaadja a JwtModule beállítási objektumát.
      useFactory: (configService: ConfigService) => ({
        // Itt olvassuk ki a .env fájlból a titkos kulcsunkat.
        // Ezzel a kulccsal lesznek a tokenjeink aláírva és ellenőrizve.
        secret: configService.get<string>('ACCESS_TOKEN_SECRET_KEY'),

        // Alapértelmezett beállítások a tokenek aláírásához (sign)
        signOptions: {
          // Itt olvassuk ki a .env-ből a tokenek lejárati idejét
          // (pl. "30m", "1h", "7d").
          expiresIn: configService.get('ACCESS_TOKEN_EXPIRY'),
        },
      }),

      // inject: Megmondja a NestJS-nek, hogy a fenti 'useFactory'
      // függvénynek melyik szolgáltatást (Service) adja át paraméterként.
      // Itt a ConfigService-t kérjük el, hogy használhassuk a .get() metódusát.
      inject: [ConfigService],
    }),
  ],

  /**
   * controllers: Itt regisztráljuk az *összes* kontrollert, ami
   * ehhez a modulhoz tartozik. A kontroller fogadja a HTTP kéréseket.
   */
  controllers: [AuthController],

  /**
   * providers: Itt regisztráljuk az összes "szolgáltatást" (Service)
   * és "stratégiát", amit a modulunk használ.
   * Ezeket tudjuk majd "injektálni" (pl. a constructor-ban elkérni).
   */
  providers: [
    AuthService, // A fő üzleti logikánk
    JwtStrategy, // A Passport stratégiánk, ami a token-ellenőrzést végzi
  ],
})
export class AuthModule {}
