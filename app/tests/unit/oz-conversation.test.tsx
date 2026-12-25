/** Oz with checked answers only (no AI endpoint): quick paths, short answers with their evidence, project cards, next questions, the 60-second tour and the answer tags. */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { GuideRoot } from "~/guide/GuideRoot";
import { Conversation } from "~/guide/Conversation";
import { FRAMES } from "~/content/frames";
import { answerLocally } from "~/guide/brain/local";

beforeEach(() => {
  // jsdom has no matchMedia; Oz reads reduced motion and screen size with it
  vi.stubGlobal("matchMedia", (media: string) => ({ media, matches: false, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }));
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
  fireEvent.change(screen.getByPlaceholderText(/Ask in English or Hindi/), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
};
/** the next questions under the newest answer, once it has arrived */
const answered = () => screen.findByTestId("oz-next", {}, { timeout: 3000 });
const last = <T extends HTMLElement>(id: string) => screen.getAllByTestId(id).at(-1) as T;
const first = (q: string) => answerLocally(q, "en").text.split("\n")[0];

describe("Oz conversation: checked answers", () => {
  it("starts with the four quick paths and the 60-second tour", () => {
    mount();
    expect(within(screen.getByTestId("oz-quick")).getAllByRole("button").map((b) => b.textContent))
      .toEqual(["I'm a recruiter", "Give me 60 seconds", "Show me a demo", "Check my fit", "Take the 60-second tour"]);
  });

  it("'Check my fit' opens the existing tool", async () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Check my fit" }));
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
    expect(screen.getByTestId("oz-tag").textContent).toBe("Checked answer");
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

describe("Oz conversation: the 60-second tour", () => {
  const tour = () => screen.getByTestId("oz-tour");
  it("walks through three projects with Next, then finishes with next questions", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Take the 60-second tour" }));
    expect(screen.getByText(/project 1 of 3/)).toBeTruthy();
    expect(last("oz-card").textContent).toContain("CareConnect");
    expect(within(tour()).getByRole("button", { name: "Stop the tour" })).toBeTruthy();
    expect(screen.queryByTestId("oz-next")).toBeNull();

    fireEvent.click(within(tour()).getByRole("button", { name: "Next: SehatBench" }));
    expect(screen.getByText(/project 2 of 3/)).toBeTruthy();
    expect(last("oz-card").textContent).toContain("SehatBench");

    fireEvent.click(within(tour()).getByRole("button", { name: "Next: Aaroh" }));
    expect(screen.getByText(/project 3 of 3/)).toBeTruthy();
    expect(last("oz-card").textContent).toContain("Aaroh");

    fireEvent.click(within(tour()).getByRole("button", { name: "Finish the tour" }));
    expect(screen.getByText(/^That's the tour/)).toBeTruthy();
    expect(screen.queryByTestId("oz-tour")).toBeNull();
    expect(within(screen.getByTestId("oz-next")).getAllByRole("button")).toHaveLength(3);
    expect(screen.getAllByTestId("oz-card")).toHaveLength(3);
  });

  it("stops on 'Stop the tour', and on a question of the visitor's own", async () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Take the 60-second tour" }));
    fireEvent.click(within(tour()).getByRole("button", { name: "Stop the tour" }));
    expect(screen.getByText(/^Tour stopped/)).toBeTruthy();
    expect(screen.queryByTestId("oz-tour")).toBeNull();

    // "Give me 60 seconds" offers the tour again
    ask("Give me 60 seconds");
    fireEvent.click(within(await answered()).getByRole("button", { name: "Take the 60-second tour" }));
    expect(screen.getByTestId("oz-tour")).toBeTruthy();
    ask("Can he join immediately?");
    expect(screen.queryByTestId("oz-tour")).toBeNull();
    await answered();
    expect(screen.queryByTestId("oz-tour")).toBeNull();
  });
});
