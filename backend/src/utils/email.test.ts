import { afterEach, describe, expect, it, vi } from "vitest";
import { emailService } from "./email";

const sendMock = vi.fn();
vi.mock("resend", () => ({
  Resend: vi.fn(function () {
    return { emails: { send: sendMock } };
  }),
}));

const message = { to: "a@example.test", subject: "s", text: "t" };

describe("emailService", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    sendMock.mockReset();
  });

  it.each([["", false], ["placeholder", false], ["re_abc", true]])(
    "key %j means configured: %s",
    (key, expected) => {
      vi.stubEnv("RESEND_API_KEY", key);
      expect(emailService.isConfigured()).toBe(expected);
    },
  );

  it("throws when Resend reports an error instead of treating it as sent", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_abc");
    sendMock.mockResolvedValue({ data: null, error: { message: "domain not verified" } });
    await expect(emailService.sendEmail(message)).rejects.toThrow();
  });
});
