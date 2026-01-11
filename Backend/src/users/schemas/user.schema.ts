import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import * as validator from 'validator';
import * as bcrypt from 'bcrypt'; // A 'bcryptjs' helyett a natív 'bcrypt'-et használjuk

// A UserDocument típus biztosítja, hogy a Mongoose metódusok (pl. .save())
// és a saját metódusaink (pl. .correctPassword()) elérhetőek legyenek a típusellenőrző számára.
// Ez a sor fogja megoldani a 'correctPassword' does not exist hibát
export type UserDocument = User &
  Document & {
    _id: Types.ObjectId; // <-- JAVÍTÁS: Add hozzá ezt a sort
    correctPassword(password: string): Promise<boolean>;
    changedPasswordAfter(timestamp: number): boolean;
  };

@Schema({ timestamps: true }) // Automatikusan kezeli a 'createdAt' és 'updatedAt' mezőket
export class User {
  @Prop({
    type: String,
    required: [true, 'Please tell us your name!'],
  })
  name: string;

  @Prop({
    type: String,
    unique: true, // Adatbázis-szintű indexet hoz létre (de a hibát a service-ben kell kezelni)
    lowercase: true,
    required: true,
    validate: {
      validator: (value: string) => validator.isEmail(value),
      message: 'Please provide a valid email',
    },
  })
  email: string;

  @Prop({
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  })
  role: string;

  @Prop({
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 8,
    select: false, // Fontos: Ez a mező *nem* jön vissza alapból a lekérdezéseknél
  })
  password: string;

  @Prop({
    type: String,
    required: [true, 'Please confirm your password'],
    validate: {
      // Ez a validátor csak a .save() és .create() műveleteknél fut le!
      // Egy 'update' műveletnél (pl. findByIdAndUpdate) nem fut le automatikusan.
      validator: function (el: string): boolean {
        // 'this' az éppen validált dokumentumra mutat
        return el === (this as User).password;
      },
      message: 'Passwords are not the same!',
    },
  })
  // A '?' jelzi a TypeScript-nek, hogy ez a mező lehet 'undefined'.
  // Erre azért van szükség, mert a 'pre-save' hook-ban 'undefined'-ra állítjuk.
  passwordConfirm?: string;

  @Prop({ type: Date, required: false })
  passwordChangedAt: Date;

  @Prop({ type: String, required: false, select: false })
  passwordResetToken: string;

  @Prop({ type: Date, required: false, select: false })
  passwordResetExpires: Date;

  @Prop({ type: String, required: false, select: false })
  resetToken: string;

  @Prop({ type: String, required: false, select: false })
  refreshToken: string;
}

// -------------------------------------------------------------------
// SÉMA LÉTREHOZÁSA ÉS KIEGÉSZÍTÉSE
// -------------------------------------------------------------------

// 1. Létrehozzuk a sémát a NestJS SchemaFactory segítségével
export const UserSchema = SchemaFactory.createForClass(User);

// -------------------------------------------------------------------
// Mongoose "Middleware" Hook-ok (PRE-SAVE)
// -------------------------------------------------------------------

/**
 * 2. Jelszó Hashelése Mentés Előtt
 * Ez a hook *automatikusan* lefut a .save() hívás előtt (pl. create).
 */
UserSchema.pre<UserDocument>('save', async function (next) {
  // A 'this' az éppen menteni kívánt User dokumentumra mutat.

  // ❓ MI EZ? (this.isModified('password')) ❓
  // Ez ellenőrzi, hogy a 'password' mező módosult-e.
  // Ha nem (pl. csak a nevet frissítjük), akkor ne hasheljük újra.
  if (!this.isModified('password')) {
    return next(); // Lépjünk tovább a mentésre.
  }

  // Ha a jelszó új vagy módosult, hasheljük el (12-es "erősséggel").
  this.password = await bcrypt.hash(this.password, 12);

  // A 'passwordConfirm' mezőt 'undefined'-ra állítjuk,
  // hogy ne kerüljön az adatbázisba mentésre.
  this.passwordConfirm = undefined;

  next(); // Folytatódhat a mentés.
});

/**
 * 3. Jelszóváltozás Dátumának Kezelése
 * Ez a hook szintén a .save() előtt fut le.
 * Célja: Rögzíteni, mikor változott a jelszó (JWT érvénytelenítéshez).
 */
UserSchema.pre<UserDocument>('save', function (next) {
  // ❓ MI EZ? (this.isModified('password') || this.isNew) ❓
  // Ha a jelszó *nem* változott, VAGY ha ez egy *teljesen új* user,
  // akkor nem kell frissíteni a 'passwordChangedAt' dátumot.
  if (!this.isModified('password') || this.isNew) {
    return next();
  }

  // Ha a jelszó megváltozott (és nem új user):
  // Beállítjuk a dátumot (-1 mp-cel korábbra, egy esetleges versenyhelyzet elkerülésére).
  this.passwordChangedAt = new Date(Date.now() - 1000);
  next();
});

/**
 * 4. Jelszó-ellenőrző Metódus
 * Ezt a metódust az AuthService-ből fogjuk *manuálisan* meghívni bejelentkezéskor.
 * Célja: Összehasonlítani a beírt jelszót az adatbázisban lévő hashelt jelszóval.
 */
UserSchema.methods.correctPassword = async function (
  this: UserDocument, // JAVÍTÁS: Explicit 'this' típus az ESLint hiba elkerülésére
  candidatePassword: string, // A "jelölt" jelszó, amit a user beírt
): Promise<boolean> {
  // 'this.password' a DB-ben lévő hashelt jelszó.
  // FONTOS: Ehhez a felhasználót .select('+password') opcióval kell lekérdezni!

  // A 'bcrypt.compare' biztonságosan hasonlítja össze a kettőt.
  return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * 5. Jelszóváltozás-ellenőrző Metódus
 * Ezt a metódust az AuthGuard-ban hívjuk meg minden védett kérésnél.
 * Célja: Ellenőrizni, hogy a JWT token régebbi-e, mint az utolsó jelszóváltás.
 */
UserSchema.methods.changedPasswordAfter = function (
  this: UserDocument, // JAVÍTÁS: Explicit 'this' típus az ESLint hiba elkerülésére
  JWTTimestamp: number, // A JWT token "kiállítási dátuma" (iat)
): boolean {
  if (this.passwordChangedAt) {
    // A dátumot átalakítjuk másodperc alapú Unix időbélyeggé
    const changedTimestamp = parseInt(
      (this.passwordChangedAt.getTime() / 1000).toString(),
      10,
    );

    // Ha a JWT-t *azelőtt* adták ki, hogy a jelszó megváltozott,
    // akkor a token érvénytelen ('true'-t adunk vissza).
    return JWTTimestamp < changedTimestamp;
  }

  // Ha nincs jelszóváltozás, a token érvényes ('false').
  return false;
};
