import { SetMetadata } from '@nestjs/common';
// Létrehozunk egy 'Roles' nevű funkciót (ez lesz a mi dekorátorunk).
// A '...roles: string[]' (rest parameters) azt jelenti, hogy
// a funkció bármennyi, vesszővel elválasztott string argumentumot elfogad
// (pl. Roles('admin', 'user')) és egy 'roles' nevű tömbbe gyűjti őket (pl. ['admin', 'user']).
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
