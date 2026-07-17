import type { IUserRepository } from "../../domain/port/user-repository";
import type { IAuthRepository } from "../../domain/port/auth-repository";
import { RefreshToken } from "../../domain/entity/refresh-token";
import type { LoginInput, AuthResult } from "../dto/login.dto";

export class LoginUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly authRepo: IAuthRepository,
  ) {}

  async execute(
    input: LoginInput,
    signTokens: (userId: string, email: string) => Promise<{ accessToken: string; refreshToken: string; jti: string }>,
  ): Promise<AuthResult> {
    const user = await this.userRepo.findByEmail(input.email);
    if (!user) {
      throw new Error("Invalid email or password");
    }

    const valid = await Bun.password.verify(input.password, user.passwordHash);
    if (!valid) {
      throw new Error("Invalid email or password");
    }

    const tokens = await signTokens(user.id, user.email.value);

    return {
      user: { id: user.id, email: user.email.value, name: user.name },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      refreshTokenId: tokens.jti,
    };
  }
}
