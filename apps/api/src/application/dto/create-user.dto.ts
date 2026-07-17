export interface CreateUserInput {
  email: string;
  name: string;
  passwordHash: string;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}
