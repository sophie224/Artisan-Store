import { describe, expect, it } from "vitest";
import { authenticate, createUser } from "@/lib/users";

describe("accounts", () => {
  const input = { name: "Nino", email: "Nino@Example.com", password: "password1" };

  it("signs in with the right password only, whatever the case of the email", async () => {
    await createUser(input);

    expect(await authenticate("nino@example.COM", "password1")).toMatchObject({ email: "nino@example.com" });
    expect(await authenticate("nino@example.com", "wrong")).toBeNull();
    expect(await authenticate("nobody@example.com", "password1")).toBeNull();
  });

  it("creates one account when the same email registers twice at the same time", async () => {
    const results = await Promise.all([createUser(input), createUser(input)]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
  });
});
