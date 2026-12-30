import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "../src/app/api/letter/route";
import { resetRateLimit } from "../src/lib/rateLimit";

function request(body: unknown, ip = "203.0.113.10") {
  return new Request("http://localhost/api/letter", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "I would like to talk about a project.",
};

afterEach(() => {
  resetRateLimit();
  vi.unstubAllGlobals();
  delete process.env.RESEND_API_KEY;
});

describe("POST /api/letter", () => {
  it("returns 400 for invalid letters", async () => {
    const response = await POST(request({ name: "", email: "x", message: "no" }));
    expect(response.status).toBe(400);
  });

  it("returns 503 when the mail key is missing", async () => {
    const response = await POST(request(valid));
    expect(response.status).toBe(503);
    const data = (await response.json()) as { error: string };
    expect(data.error).toMatch(/could not be sent/i);
  });

  it("sends through Resend when the key is set", async () => {
    process.env.RESEND_API_KEY = "re_test";
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(request(valid, "203.0.113.11"));
    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(String(init.body)).toContain("yosaad1000@gmail.com");
    expect(String(init.body)).not.toContain("re_test");
  });
});
