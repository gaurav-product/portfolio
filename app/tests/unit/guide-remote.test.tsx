/** Oz with the optional AI endpoint configured: checked answers first, the AI only after consent, and the site's own reply when the AI fails. */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";

vi.hoisted(() => { vi.stubEnv("VITE_GUIDE_API_URL", "https://guide.example/ask"); });

import { remoteBrain, parseRemote } from "~/guide/brain/remote";
import { GuideRoot } from "~/guide/GuideRoot";
import { Conversation } from "~/guide/Conversation";

const URL = "https://guide.example/ask";
const NO_CHECKED_ANSWER = "How does he decide what to build next?";
const AI_TEXT = "He starts from research: at LYBL he ran 30+ structured user interviews.";
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
let fetchMock: ReturnType<typeof vi.fn<(...a: Parameters<typeof fetch>) => Promise<Response>>>;

beforeEach(() => {
  fetchMock = vi.fn(async () => reply({ text: AI_TEXT, kind: "answer", links: [{ label: "Experience", to: "/experience" }, { label: "x", to: "https://evil.example" }] }));
  vi.stubGlobal("fetch", fetchMock);
  // jsdom has no matchMedia; Oz reads reduced motion and screen size with it
  vi.stubGlobal("matchMedia", (media: string) => ({ media, matches: false, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }));
  localStorage.clear();
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("remote brain", () => {
  const ask = (brain: ReturnType<typeof remoteBrain>, text: string, ai?: "ask" | "on" | "off") =>
    brain.answer({ text, reply: "en", history: [], ai });

  it("answers checked questions, refusals and page openings itself, even when the AI is on", async () => {
    const b = remoteBrain(URL);
    expect((await ask(b, "When can he join?", "on")).kind).toBe("answer");
    expect((await ask(b, "What is his expected salary?", "on")).kind).toBe("refused");
    expect((await ask(b, "Open his CV", "on")).navigate).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("offers the AI before using it, and never uses it after 'Checked answers only'", async () => {
    const b = remoteBrain(URL);
    const offered = await ask(b, NO_CHECKED_ANSWER);
    expect(offered).toMatchObject({ kind: "none", aiOffer: true });
    const off = await ask(b, NO_CHECKED_ANSWER, "off");
    expect(off.kind).toBe("none");
    expect(off.aiOffer).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("asks the endpoint once the visitor agrees, and keeps only internal links", async () => {
    const r = await remoteBrain(URL).answer({ text: NO_CHECKED_ANSWER, reply: "en", ai: "on", history: [{ role: "visitor", text: "Earlier?" }, { role: "guide", text: "Earlier answer." }] });
    expect(r).toMatchObject({ text: AI_TEXT, kind: "answer", source: "remote", links: [{ label: "Experience", to: "/experience" }] });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(URL);
    expect(JSON.parse(String(init?.body))).toEqual({ message: NO_CHECKED_ANSWER, lang: "en", history: [{ role: "user", text: "Earlier?" }, { role: "guide", text: "Earlier answer." }] });
  });

  it("gives the site's own honest reply when the AI has nothing it can check", async () => {
    fetchMock.mockResolvedValueOnce(reply({ text: "I don't have checked information on that yet.", kind: "refused", links: [] }));
    const r = await ask(remoteBrain(URL), NO_CHECKED_ANSWER, "on");
    expect(r).toMatchObject({ kind: "none", source: "local" });
    expect(r.text).toMatch(/^I don't have checked information/);
  });

  it.each([
    ["a server error", () => reply({ error: "x" }, 502)],
    ["a reply of the wrong shape", () => reply({ nope: true })],
    ["a network failure", () => { throw new Error("offline"); }],
  ])("falls back to the site's reply on %s", async (_, make) => {
    fetchMock.mockImplementationOnce(async () => make());
    expect(await ask(remoteBrain(URL), NO_CHECKED_ANSWER, "on")).toMatchObject({ kind: "none", source: "local", fellBack: true });
  });

  it("stops asking the AI for 10 minutes after it reaches its limit", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-25T10:00:00Z"));
    const b = remoteBrain(URL);
    fetchMock.mockResolvedValueOnce(reply({ error: "limit" }, 429));
    expect(await ask(b, NO_CHECKED_ANSWER, "on")).toMatchObject({ fellBack: true });
    expect(await ask(b, NO_CHECKED_ANSWER, "on")).toMatchObject({ fellBack: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.setSystemTime(new Date("2026-12-25T10:10:01Z"));
    expect(await ask(b, NO_CHECKED_ANSWER, "on")).toMatchObject({ source: "remote" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("stops when the visitor asks something else", async () => {
    fetchMock.mockImplementationOnce((_, init) => new Promise((_, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("aborted")))));
    const ctl = new AbortController();
    const pending = remoteBrain(URL).answer({ text: NO_CHECKED_ANSWER, reply: "en", history: [], ai: "on" }, ctl.signal);
    ctl.abort();
    await expect(pending).rejects.toThrow();
  });

  it("accepts only bounded replies", () => {
    expect(parseRemote({ text: "x".repeat(4001) }, "en")).toBeNull();
    expect(parseRemote({ text: " " }, "en")).toBeNull();
    expect(parseRemote(null, "en")).toBeNull();
    expect(parseRemote({ text: "x", kind: "answer", links: [{ label: "Experience", to: "/experience", action: true }] }, "en")?.links).toEqual([{ label: "Experience", to: "/experience" }]);
  });
});

describe("Oz conversation with the AI configured", () => {
  const mount = () => {
    const Stub = createRoutesStub([{ path: "/", Component: () => <GuideRoot><Conversation variant="page" /></GuideRoot> }]);
    return render(<Stub initialEntries={["/"]} />);
  };
  const askQuestion = (text: string) => {
    fireEvent.change(screen.getByPlaceholderText("Ask me anything"), { target: { value: text } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
  };

  it("shows the notice, then asks Google's AI only after the visitor agrees", async () => {
    mount();
    askQuestion(NO_CHECKED_ANSWER);
    const offer = await screen.findByTestId("oz-ai-offer", {}, { timeout: 3000 });
    expect(offer.textContent).toContain("This answer uses Google's AI. Don't type personal details.");
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(within(offer).getByRole("button", { name: "Ask Google's AI" }));
    expect(await screen.findByText(AI_TEXT, {}, { timeout: 3000 })).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({ message: NO_CHECKED_ANSWER, history: [] });
    expect(screen.getAllByText(NO_CHECKED_ANSWER)).toHaveLength(1); // asked once, not shown twice
    expect(localStorage.getItem("oz-ai")).toBe("on");
    expect(screen.queryByTestId("oz-ai-offer")).toBeNull();
    expect(screen.getByText("Some answers use Google's AI. Don't type personal details.")).toBeTruthy();
    expect(screen.getAllByTestId("oz-tag").map((t) => t.textContent)).toEqual(["AI answer"]); // no label under "I don't have checked information"
  });

  it("'Checked answers only' keeps every question on the site, and is remembered", async () => {
    mount();
    askQuestion(NO_CHECKED_ANSWER);
    const offer = await screen.findByTestId("oz-ai-offer", {}, { timeout: 3000 });
    fireEvent.click(within(offer).getByRole("button", { name: "Checked answers only" }));
    expect(screen.queryByTestId("oz-ai-offer")).toBeNull();
    expect(localStorage.getItem("oz-ai")).toBe("off");
    expect((screen.getByRole("checkbox", { name: "Checked answers only" }) as HTMLInputElement).checked).toBe(true);

    askQuestion("Kya unhe cricket pasand hai?");
    expect(await screen.findByText(/^Iski checked jaankari mere paas nahi hai/, {}, { timeout: 3000 })).toBeTruthy();
    expect(screen.queryByTestId("oz-ai-offer")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("Ask page text with the AI endpoint set", () => {
  it("describes Google's AI and the consent step, not 'no language model'", async () => {
    const { ASK_COPY, askCopy } = await import("~/guide/askCopy");
    expect(ASK_COPY).toEqual(askCopy(true));
  });
});
