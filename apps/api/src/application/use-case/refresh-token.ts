import type { IUserRepository } from "../../domain/port/user-repository";
import type { IAuthRepository } from "../../domain/port/auth-repository";
import type { RefreshInput, RefreshResult } from "../dto/refresh-token.dto";

export class RefreshTokenUseCase {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly authRepo: IAuthRepository,
  ) {}

  async execute(
    input: RefreshInput,
    signTokens: (userId: string, email: string) => Promise<{ accessToken: string; refreshToken: string; jti: string }>,
  ): Promise<RefreshResult> {
    const user = await this.userRepo.findById(input.userId);
    if (!user) {
      throw new Error("User not found");
    }

    const storedToken = await this.authRepo.findById(input.refreshTokenId);
    if (!storedToken || !storedToken.isActive) {
      throw new Error("Invalid or expired refresh token");
    }

    await this.authRepo.revokeRefreshToken(storedToken.id);

    const tokens = await signTokens(user.id, user.email.value);

    return {
      user: { id: user.id, email: user.email.value, name: user.name },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      refreshTokenId: tokens.jti,
    };
  }
}
