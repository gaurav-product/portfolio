import { describe, expect, it } from "vitest";
import { drawnBySoftware, makePace } from "~/system/pace";

const run = (ms: number, frames: number) => {
  const pace = makePace(1, 0.75);
  for (let i = 0; i < frames; i++) if (pace.frame(ms) === "stop") return { stopped: i + 1, sharp: pace.sharp };
  return { stopped: 0, sharp: pace.sharp };
};

describe("a device that is too slow for the solar system", () => {
  it("knows drawing without a graphics card", () => {
    for (const r of ["ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)", "llvmpipe (LLVM 15.0.7, 256 bits)", "ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11)", "Apple Software Renderer"]) expect(drawnBySoftware(r), r).toBe(true);
    for (const r of ["ANGLE (Apple, ANGLE Metal Renderer: Apple M2)", "Adreno (TM) 610", "Mali-G52", "ANGLE (Intel, Intel(R) UHD Graphics 620)", "Apple GPU"]) expect(drawnBySoftware(r), r).toBe(false);
  });
  it("a fast device keeps every pixel", () => { expect(run(16.7, 2000)).toEqual({ stopped: 0, sharp: 1 }); });
  it("a slower one draws fewer pixels and carries on", () => { expect(run(33, 2000)).toEqual({ stopped: 0, sharp: 0.75 }); });
  it("one that can't do it stops within a few seconds, and sooner the slower it is", () => {
    const slow = run(100, 2000), frozen = run(1500, 2000);
    expect(slow.stopped * 100).toBeLessThan(5000);
    expect(frozen.stopped).toBeGreaterThan(0); expect(frozen.stopped).toBeLessThan(12);
  });
  it("a single long frame changes nothing", () => { const p = makePace(1, 0.75); expect(p.frame(600)).toBe("fine"); for (let i = 0; i < 20; i++) p.frame(16); expect(p.sharp).toBe(1); });
});
