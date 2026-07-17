import { Elysia, t } from "elysia";
import { CreateUserUseCase } from "../../application/use-case/create-user";
import type { IUserRepository } from "../../domain/port/user-repository";
import { db } from "../../infrastructure/database/model";

export function userController(userRepo: IUserRepository) {
  const createUserUseCase = new CreateUserUseCase(userRepo);

  return new Elysia({ prefix: "/users" })
    .post(
      "/",
      async (ctx: any) => {
        return await createUserUseCase.execute({
          email: ctx.body.email,
          name: ctx.body.name,
          passwordHash: await Bun.password.hash(ctx.body.password),
        });
      },
      {
        body: t.Object({
          email: db.insert.user.email,
          name: db.insert.user.name,
          password: t.String({ minLength: 8 }),
        }),
      },
    )
    .get(
      "/:id",
      async ({ params }) => {
        const user = await userRepo.findById(params.id);
        if (!user) {
          throw new Error("User not found");
        }
        return {
          id: user.id,
          email: user.email.value,
          name: user.name,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        };
      },
      { params: t.Object({ id: t.String() }) },
    )
    .get("/", async () => {
      const users = await userRepo.list();
      return users.map((u) => ({
        id: u.id,
        email: u.email.value,
        name: u.name,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      }));
    });
}
