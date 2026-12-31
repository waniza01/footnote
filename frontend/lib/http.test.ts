import { afterEach, expect, it, vi } from "vitest";
import { postJson } from "./http";

const { signal } = new AbortController();

function respondWith(response: Response | Error) {
  const reply = response instanceof Error ? Promise.reject(response) : Promise.resolve(response);
  vi.stubGlobal("fetch", vi.fn(() => reply));
}

afterEach(() => vi.unstubAllGlobals());

it("returns the parsed reply", async () => {
  respondWith(Response.json({ found: true }));
  await expect(postJson("/api", {}, signal)).resolves.toEqual({ found: true });
});

it("passes on the message from the server", async () => {
  respondWith(Response.json({ message: "Please wait a minute." }, { status: 429 }));
  await expect(postJson("/api", {}, signal)).rejects.toThrow("Please wait a minute.");
});

it.each([new TypeError("Failed to fetch"), new Response("<html>", { status: 504 })])(
  "explains connection problems in plain words",
  async (problem) => {
    respondWith(problem);
    await expect(postJson("/api", {}, signal)).rejects.toThrow(/Check your connection/);
  },
);
