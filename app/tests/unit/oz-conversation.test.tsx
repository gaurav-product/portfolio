/** Oz with checked answers only (no AI endpoint): quick paths, short answers with their evidence, project cards, next questions, the quick tour and the answer tags. */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { GuideRoot } from "~/guide/GuideRoot";
import { Conversation } from "~/guide/Conversation";
import { FRAMES } from "~/content/frames";
import { answerLocally } from "~/guide/brain/local";
import { profile } from "~/content/profile";

beforeEach(() => {
  // jsdom has no matchMedia; Oz reads reduced motion and screen size with it
  vi.stubGlobal("matchMedia", (media: string) => ({ media, matches: false, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }));
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.stubGlobal("scrollTo", () => {});
  localStorage.clear(); sessionStorage.clear();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const mount = () => {
  const Stub = createRoutesStub([
    { path: "/", Component: () => <GuideRoot><Conversation variant="page" /></GuideRoot> },
    { path: "/fit", Component: () => <p>Check my fit tool</p> },
  ]);
  return render(<Stub initialEntries={["/"]} />);
};
const ask = (text: string) => {
  fireEvent.change(screen.getByPlaceholderText("Ask me anything"), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
};
/** the next questions under the newest answer, once it has arrived */
const answered = () => screen.findByTestId("oz-next", {}, { timeout: 3000 });
const last = <T extends HTMLElement>(id: string) => screen.getAllByTestId(id).at(-1) as T;
const first = (q: string) => answerLocally(q, "en").text.split("\n")[0];

describe("Oz conversation: checked answers", () => {
  it("starts with one quick tour and four quick paths", () => {
    mount();
    expect(within(screen.getByTestId("oz-quick")).getAllByRole("button").map((b) => b.textContent))
      .toEqual(["Quick tour", "I'm a recruiter", "Match a job", "Compare two products", "Show me a demo"]);
  });

  it("'Check my fit' opens the existing tool", async () => {
    mount();
    ask("Check my fit");
    expect(await screen.findByText("Check my fit tool", {}, { timeout: 3000 })).toBeTruthy();
  });

  it("a project answer is one line and a card with a real screenshot; the details are the evidence", async () => {
    mount();
    ask("Tell me about CareConnect");
    const next = await answered();
    const card = screen.getByTestId("oz-card");
    expect(within(card).getByRole("img").getAttribute("alt")).toBe(FRAMES.careconnect.alt);
    expect(within(card).getByRole("link", { name: /Open project/ }).getAttribute("href")).toBe("/projects/careconnect");
    expect(within(card).getByRole("link", { name: /Try it|Open CareConnect/ }).getAttribute("href")).toBe("https://gaurav-product.github.io/portfolio/live/careconnect/"); // the live demo
    const evidence = screen.getByTestId("oz-evidence") as HTMLDetailsElement;
    expect(evidence.open).toBe(false);
    expect(evidence.textContent).toContain("Show me the evidence");
    expect(evidence.textContent).not.toContain(first("Tell me about CareConnect")); // the short answer is outside
    expect(evidence.textContent).toMatch(/Problem/);
    expect(within(evidence).getByRole("link", { name: /Repository/ }).getAttribute("href")).toBe("https://github.com/gaurav-product/careconnect");
    expect(within(evidence).queryByRole("link", { name: /^CareConnect/ })).toBeNull(); // already on the card
    expect(within(next).getAllByRole("button")).toHaveLength(3);
    expect(screen.getAllByTestId("oz-tag").map((t) => t.textContent)).toEqual(["Checked answer"]);
  });

  it("'Try it' appears only for a project with a live demo, and a missing screenshot is said plainly", async () => {
    mount();
    ask("What is SehatBench?");
    await answered();
    expect(within(last("oz-card")).getByRole("link", { name: /Try it/ }).getAttribute("href")).toBe("/projects/sehatbench#try");
    ask("Tell me about Aaroh");
    await answered();
    const aaroh = last("oz-card");
    expect(within(aaroh).queryByRole("img")).toBeNull();
    expect(aaroh.textContent).toContain("No public screenshot");
    expect(within(aaroh).queryByRole("link", { name: /Try it/ })).toBeNull();
  });

  it("a short checked answer keeps its links under the evidence", async () => {
    mount();
    ask("Can he join immediately?");
    await answered();
    const evidence = screen.getByTestId("oz-evidence");
    expect(evidence.closest("[data-turn]")!.textContent).toContain(first("Can he join immediately?"));
    expect(within(evidence).getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual(["/recruiter", "/contact"]);
  });

  it("'Show me a demo' shows the live demos as buttons, not under the evidence", async () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Show me a demo" }));
    await answered();
    const turn = screen.getAllByTestId("oz-tag").at(-1)!.closest("[data-turn]") as HTMLElement;
    expect(within(turn).getByRole("link", { name: /Try my products/ }).getAttribute("href")).toMatch(/\/demos$/);
    expect(within(turn).getByRole("link", { name: /Open SehatBench/ }).getAttribute("href")).toMatch(/\/projects\/sehatbench#try$/);
    expect(within(turn).queryByTestId("oz-evidence")?.textContent ?? "").not.toMatch(/Try my products|Open SehatBench/);
  });

  it("a refusal shows its link straight away", async () => {
    mount();
    ask("What is his salary?");
    await answered();
    expect(screen.queryByTestId("oz-evidence")).toBeNull();
    expect(screen.getByRole("link", { name: /Contact/ }).getAttribute("href")).toBe("/contact");
    expect(screen.queryByTestId("oz-tag")).toBeNull(); // a refusal is not an answer
  });

  it("every answer ends with three next questions, and one is asked when clicked", async () => {
    mount();
    ask("Can he join immediately?");
    const q = within(await answered()).getAllByRole("button");
    expect(q.map((b) => b.textContent)).toEqual(["Which roles is he looking for?", "Why should I hire Gaurav?", "How do I contact him?"]);
    fireEvent.click(q[0]);
    expect(screen.queryByTestId("oz-next")).toBeNull(); // hidden while Oz answers
    await answered();
    expect(within(screen.getByTestId("oz-log")).getAllByText("Which roles is he looking for?")).toHaveLength(1);
    expect(screen.getAllByTestId("oz-tag")).toHaveLength(2);
  });
});

describe("OS: small jobs", () => {
  const said = () => [...document.querySelectorAll(".os-answer")].at(-1)!;
  it("changes the light, and says so", async () => {
    document.documentElement.dataset.theme = "light";
    mount(); ask("Dark mode please"); await answered();
    expect(said().textContent).toContain("Done. Dark mode is on.");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(screen.queryByTestId("oz-tag")).toBeNull(); // a job is not a checked fact
  });

  it("copies the email, and says 'Copied' only when the browser did it", async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("no"));
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { clipboard: { writeText } }));
    mount(); ask("Copy his email"); await answered();
    expect(writeText).toHaveBeenCalledWith(profile.contact.email);
    expect(said().textContent).toContain(`Copied: ${profile.contact.email}`);
    ask("Copy his email");
    await vi.waitFor(() => expect(said().textContent).toContain("didn't let me copy it"), 3000);
  });

  it("starts an email that the visitor changes and sends in their own app", async () => {
    mount(); ask("Write to Gaurav"); await answered();
    const form = within(screen.getByTestId("oz-mail"));
    fireEvent.change(form.getByRole("textbox"), { target: { value: "Hi Gaurav, are you free on Monday?" } });
    const href = form.getByRole("link", { name: "Open in my email app" }).getAttribute("href")!;
    expect(href).toContain(`mailto:${profile.contact.email}`);
    expect(decodeURIComponent(href)).toContain("are you free on Monday?");
    expect(said().textContent).toContain("I can't send it");
  });
});

describe("OS: voice", () => {
  it("shows the line about the microphone before its first use, and only then", async () => {
    const start = vi.fn();
    class Rec { start = start; stop() {} abort() {} }
    vi.stubGlobal("SpeechRecognition", Rec);
    mount();
    const mic = await screen.findByRole("button", { name: "Ask with your voice" });
    fireEvent.click(mic);
    expect(screen.getByTestId("oz-mic-line").textContent).toContain("Your browser turns speech into text. Some browsers use their own online service for this.");
    expect(start).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Type instead" }));
    expect(screen.queryByTestId("oz-mic-line")).toBeNull();
    fireEvent.click(mic); fireEvent.click(screen.getByRole("button", { name: "Start listening" }));
    expect(start).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Stop listening" }));
    cleanup(); mount();
    fireEvent.click(await screen.findByRole("button", { name: "Ask with your voice" }));
    expect(start).toHaveBeenCalledTimes(2); // the line was read once: now he listens at once
  });

  it("a browser that can't listen says 'Please type', and typing works", async () => {
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Ask with your voice" }));
    expect(screen.getByRole("alert").textContent).toContain("Please type. This browser can't listen.");
    ask("Can he join immediately?"); await answered();
  });
});

describe("OS: the language of the request, and his voice", () => {
  /** the whole site around the conversation, so that the tour can run */
  const site = () => {
    const Page = () => <GuideRoot><Conversation variant="page" /></GuideRoot>;
    const Stub = createRoutesStub(["/", "/projects/careconnect", "/ai-lab", "/projects/sehatbench", "/experience"].map((path) => ({ path, Component: Page })));
    return render(<Stub initialEntries={["/projects/careconnect"]} />);
  };
  it.each([
    ["Give me a tour", "He starts with research", "Next", "Stop", "1 of 4"],
    ["tour dikhao", "Woh research se shuru", "Aage", "Rokiye", "4 mein se 1"],
    ["टूर दिखाओ", "वे रिसर्च से शुरू", "आगे", "रोकिए", "4 में से 1"],
  ])("%s: the stop, its buttons and its count are in that language", async (q, says, next, stop, count) => {
    site(); ask(q);
    const bar = await screen.findByTestId("oz-tour", {}, { timeout: 3000 });
    expect(bar.textContent).toContain(says);
    expect(bar.textContent).toContain(count);
    expect(within(bar).getByRole("button", { name: next })).toBeTruthy();
    expect(within(bar).getByRole("button", { name: stop })).toBeTruthy();
  });

  it("the first buttons follow the chosen language", () => {
    localStorage.setItem("oz-lang", "hi");
    mount();
    for (const b of within(screen.getByTestId("oz-quick")).getAllByRole("button")) expect(b.textContent).toMatch(/[ऀ-ॿ]/);
  });

  it("'Call Gaurav' offers the email and Contact, and says he can't call", async () => {
    mount(); ask("Call Gaurav"); await answered();
    expect(screen.getByTestId("oz-mail")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Contact/ }).getAttribute("href")).toBe("/contact");
    expect([...document.querySelectorAll(".os-answer")].at(-1)!.textContent).toMatch(/can't call him or book a time/);
  });

  it("'Stop talking' turns his voice off, and he says so without speaking", async () => {
    const speak = vi.fn();
    vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
    vi.stubGlobal("speechSynthesis", { speak, cancel: vi.fn(), getVoices: () => [], addEventListener() {}, removeEventListener() {}, speaking: false, pending: false });
    localStorage.setItem("oz-sound", "on");
    mount(); ask("Stop talking"); await answered();
    expect([...document.querySelectorAll(".os-answer")].at(-1)!.textContent).toContain("My voice is off.");
    expect(localStorage.getItem("oz-sound")).toBe("off");
    expect(speak).not.toHaveBeenCalled();
  });
});
