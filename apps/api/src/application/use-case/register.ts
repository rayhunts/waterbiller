import type { IUserRepository } from "../../domain/port/user-repository";
import type { IAuthRepository } from "../../domain/port/auth-repository";
import { User } from "../../domain/entity/user";
import { Email } from "../../domain/value-object/email";
import { RefreshToken } from "../../domain/entity/refresh-token";
import type { RegisterInput, AuthResult } from "../dto/login.dto";

export class RegisterUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly authRepo: IAuthRepository,
  ) {}

  async execute(
    input: RegisterInput,
    signTokens: (userId: string, email: string) => Promise<{ accessToken: string; refreshToken: string; jti: string }>,
  ): Promise<AuthResult> {
    const email = Email.create(input.email);

    const existing = await this.userRepo.findByEmail(email.value);
    if (existing) {
      throw new Error("User already exists with this email");
    }

    const passwordHash = await Bun.password.hash(input.password);
    const user = new User({ email, name: input.name, passwordHash });
    const saved = await this.userRepo.create(user);

    const tokens = await signTokens(saved.id, saved.email.value);

    return {
      user: { id: saved.id, email: saved.email.value, name: saved.name },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      refreshTokenId: tokens.jti,
    };
  }
}
