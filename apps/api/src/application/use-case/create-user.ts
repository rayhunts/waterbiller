import type { IUserRepository } from "../../domain/port/user-repository";
import { User } from "../../domain/entity/user";
import { Email } from "../../domain/value-object/email";
import type { CreateUserInput, UserResponse } from "../dto/create-user.dto";

export class CreateUserUseCase {
  constructor(private readonly userRepo: IUserRepository) {}

  async execute(input: CreateUserInput): Promise<UserResponse> {
    const email = Email.create(input.email);

    const existing = await this.userRepo.findByEmail(email.value);
    if (existing) {
      throw new Error("User already exists with this email");
    }

    const user = new User({ email, name: input.name, passwordHash: input.passwordHash });
    const saved = await this.userRepo.create(user);

    return {
      id: saved.id,
      email: saved.email.value,
      name: saved.name,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }
}
