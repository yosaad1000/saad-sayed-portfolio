import { describe, expect, it } from "vitest";
import { validateLetter } from "../src/lib/letter";

describe("validateLetter", () => {
  it("accepts a complete letter", () => {
    expect(
      validateLetter({
        name: "Ada",
        email: "ada@example.com",
        message: "Hello Saad, I enjoyed the notebook.",
      }),
    ).toEqual({});
  });

  it("rejects missing fields and a short message", () => {
    const errors = validateLetter({
      name: " ",
      email: "not-an-email",
      message: "Hi",
    });
    expect(errors.name).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.message).toBeTruthy();
  });
});
