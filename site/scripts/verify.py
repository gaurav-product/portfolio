import asyncio, pathlib, json
from playwright.async_api import async_playwright

SRC = pathlib.Path(__file__).resolve().parent.parent   # repo root (scripts/ lives under it)
if not (SRC / "index.html").exists():                   # dev checkout layout
    SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC / "_preview"
OUT.mkdir(exist_ok=True)

frag = (SRC / "index.html").read_text()
html = ("<!doctype html><html><head><meta charset='utf-8'>"
        "<meta name='viewport' content='width=device-width,initial-scale=1,viewport-fit=cover'>"
        "<style>:root{color-scheme:light}body{margin:0;font:14px system-ui}"
        "img{max-width:100%}[hidden]{display:none!important}</style>" + frag + "</body></html>")
(OUT / "index.html").write_text(html)
for f in ("content.js", "app.js", "corpus.js", "corpus-ui.js"):
    (OUT / f).write_text((SRC / f).read_text())
import shutil
MEDIA = SRC / "media"
if not (MEDIA / "gaurav-os-intro.mp4").exists():      # binaries live in the build output
    MEDIA = SRC.parent / "docs" / "media"
shutil.copytree(MEDIA, OUT / "media", dirs_exist_ok=True)
# the harness server has no favicon; the artifact platform serves its own.
(OUT / "favicon.ico").write_bytes(b"\x00\x00\x01\x00\x00\x00")

# A short decodable clip. This container's Chrome is Chrome-for-Testing and
# ships without H.264/AAC, so the *player path* is exercised with VP9 while the
# shipped MP4 is verified statically (codec, size, dimensions, faststart).
def _make_fixture():
    f = OUT / "test-clip.webm"
    if f.exists():
        return
    import subprocess
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                    "-f", "lavfi", "-i", "color=c=black:s=640x360:d=5,format=yuv420p",
                    "-f", "lavfi", "-i", "sine=frequency=440:duration=5",
                    "-c:v", "libvpx-vp9", "-b:v", "120k", "-deadline", "realtime",
                    "-cpu-used", "8", "-c:a", "libopus", "-b:a", "24k",
                    "-shortest", str(f)], check=True)
_make_fixture()

# serve over HTTP: Chrome will not range-request media from a file:// URL,
# and HTTP is how the artifact is actually served.
import http.server, threading
class _Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(OUT), **k)
    def log_message(self, *a):
        pass
    def handle_one_request(self):
        try:
            super().handle_one_request()
        except (ConnectionResetError, BrokenPipeError):
            self.close_connection = True
    def copyfile(self, src, dst):
        try:
            super().copyfile(src, dst)
        except (ConnectionResetError, BrokenPipeError):
            pass
class _Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True
_httpd = _Server(("127.0.0.1", 0), _Handler)
_PORT = _httpd.server_address[1]
threading.Thread(target=_httpd.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d/index.html" % _PORT
PROBE = """() => {
  const bad = [];
  document.querySelectorAll('*').forEach(e => {
    const r = e.getBoundingClientRect();
    if (r.width > 0 && r.right > window.innerWidth + 1)
      bad.push((e.tagName + '.' + ((typeof e.className==='string'?e.className:'')||'').split(' ')[0]));
  });
  return [document.documentElement.scrollWidth, window.innerWidth, [...new Set(bad)].slice(0,6)];
}"""

RESULTS = {}
def check(name, ok, detail=""):
    RESULTS[name] = ok
    print(("  PASS  " if ok else "  FAIL  ") + name + ((" — " + str(detail)) if detail else ""))

async def main():
    async with async_playwright() as p:
        # real Chrome: the bundled Chromium has no H.264/AAC, so the film
        # could not be exercised on it. Fall back if Chrome is absent.
        try:
            b = await p.chromium.launch(channel="chrome", args=["--autoplay-policy=no-user-gesture-required"])
            print("browser: Google Chrome channel")
        except Exception:
            b = await p.chromium.launch()
            print("browser: bundled Chromium (no H.264 — film checks will not be meaningful)")
        errs = []

        async def page(w, h, skip_intro=True, reduced=False, film=None, quiet=False):
            ctx = await b.new_context(viewport={"width": w, "height": h},
                                      reduced_motion="reduce" if reduced else "no-preference")
            pg = await ctx.new_page()
            if film:
                # patch the content layer as it is assigned, so the override
                # survives reloads (this Chrome cannot decode H.264)
                await ctx.add_init_script("""(() => { let _c;
                    Object.defineProperty(window, 'GOS_CONTENT', {configurable: true,
                      get: () => _c,
                      set: (v) => { if (v && v.intro) { v.intro.video = '%s'; v.intro.duration = 3; } _c = v; }});
                })();""" % film)
            if not quiet:   # the failure-path page aborts a request on purpose
                pg.on("pageerror", lambda e: errs.append(f"{w}px pageerror: {e}"))
                pg.on("console", lambda m: errs.append(f"{w}px console.error: {m.text}") if m.type == "error" else None)
                pg.on("response", lambda r: errs.append(f"{w}px HTTP {r.status}: {r.url}") if r.status >= 400 else None)
            await pg.goto(URL)
            # file:// shares one localStorage across contexts in Chrome, so the
            # first-visit flag must be set or cleared explicitly per test.
            if skip_intro:
                await pg.evaluate("()=>{try{localStorage.setItem('gos-intro-seen','1')}catch(e){}}")
            else:
                await pg.evaluate("()=>{try{localStorage.removeItem('gos-intro-seen')}catch(e){}}")
            await pg.reload()
            await pg.wait_for_timeout(2500)
            return pg

        print("\n=== DESKTOP 1280 ===")
        d = await page(1280, 1000)
        await d.screenshot(path=str(OUT / "d-home.png"))

        # corpus counts rendered from the repo
        counts = await d.evaluate("() => window.GOS_CORPUS.counts")
        check("corpus counts are internally consistent",
              counts["directories"] == 90 and counts["written"] + counts["empty"] == counts["directories"], counts)
        check("Day 90 present", await d.evaluate("() => window.GOS_CORPUS.studies.some(s=>s.day===90)"))
        empty_days = await d.evaluate("() => window.GOS_CORPUS.studies.filter(s=>s.empty).map(s=>s.day)")
        check("empty studies in the data match the empty count",
              len(empty_days) == counts["empty"], empty_days)
        check("Day 74 (Cipla) is written, not hollow",
              await d.evaluate("() => { const s = window.GOS_CORPUS.studies.find(x=>x.day===74);\n                  return !!s && s.empty === false && s.words > 1000; }"))
        check("the Day 74 / Day 75 numbering anomaly is still surfaced",
              await d.evaluate("() => (window.GOS_CORPUS.anomalies.day_mismatch||[]).some(m=>m.day===74 && m.internal===75)"))

        ov = await d.evaluate(PROBE)
        check("1280 no horizontal overflow", ov[0] <= ov[1], ov)

        # constellation drew
        await d.evaluate("document.getElementById('constellation').scrollIntoView()")
        await d.wait_for_timeout(1200)
        painted = await d.evaluate("""() => { const c=document.getElementById('const-canvas');
            const x=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
            let n=0; for(let i=3;i<x.length;i+=4) if(x[i]>0) n++; return n; }""")
        check("constellation rendered pixels", painted > 4000, painted)
        await d.screenshot(path=str(OUT / "d-constellation.png"))

        # constellation click opens a study with both links
        box = await d.evaluate("""() => { const p=document.getElementById('const-stage').getBoundingClientRect();
            return {x:p.left+p.width/2, y:p.top+p.height/2}; }""")
        # click a known node via the atlas instead (deterministic)
        await d.evaluate("document.getElementById('atlas').scrollIntoView()")
        await d.wait_for_timeout(600)
        await d.evaluate("document.querySelector('.cs-row').click()")
        await d.wait_for_timeout(500)
        links = await d.evaluate("""() => [...document.querySelectorAll('.cs-links a')].map(a=>a.getAttribute('href'))""")
        check("study panel links all resolve to GitHub", len(links) >= 2 and all(l.startswith("https://github.com/") for l in links), len(links))
        await d.screenshot(path=str(OUT / "d-study.png"))
        await d.keyboard.press("Escape")

        # atlas search + filters
        await d.fill("#atlas-q", "PRD")
        await d.wait_for_timeout(400)
        n_prd = await d.evaluate("() => document.querySelectorAll('.cs-row').length")
        cnt = await d.inner_text("#atlas-count")
        check("atlas search returns rows", n_prd > 0, cnt)
        await d.fill("#atlas-q", "")
        await d.evaluate("""() => [...document.querySelectorAll('#f-cat button')].find(b=>b.textContent.startsWith('HEALTHCARE')).click()""")
        await d.wait_for_timeout(400)
        check("sector filter works", "24 OF 90" in await d.inner_text("#atlas-count"), await d.inner_text("#atlas-count"))
        await d.evaluate("""() => [...document.querySelectorAll('#f-cat button')].find(b=>b.textContent==='ALL').click()""")
        await d.evaluate("""() => [...document.querySelectorAll('#f-day button')].find(b=>b.textContent.includes('61')).click()""")
        await d.wait_for_timeout(350)
        check("day-range filter works", "30 OF 90" in await d.inner_text("#atlas-count"), await d.inner_text("#atlas-count"))
        await d.evaluate("""() => [...document.querySelectorAll('#f-day button')].find(b=>b.textContent==='ALL').click()""")
        has_missing = await d.evaluate("""() => !![...document.querySelectorAll('#f-comp button')].find(b=>b.textContent.includes('MISSING'))""")
        if has_missing:
            await d.evaluate("""() => [...document.querySelectorAll('#f-comp button')].find(b=>b.textContent.includes('MISSING')).click()""")
            await d.wait_for_timeout(350)
            check("completeness filter matches the empty count",
                  ("%d OF 90" % counts["empty"]) in await d.inner_text("#atlas-count"), await d.inner_text("#atlas-count"))
        else:
            check("no MISSING filter offered because no study is empty", counts["empty"] == 0, counts["empty"])
        await d.evaluate("""() => [...document.querySelectorAll('#f-comp button')].find(b=>b.textContent==='ALL').click()""")
        await d.screenshot(path=str(OUT / "d-atlas.png"))
        await d.evaluate("""() => [...document.querySelectorAll('#f-cat button')].find(b=>b.textContent==='ALL').click()""")

        # evolution
        await d.evaluate("document.getElementById('evolution').scrollIntoView()")
        await d.wait_for_timeout(600)
        check("evolution charts rendered", await d.evaluate("() => document.querySelectorAll('.viz .brow').length") >= 36)
        await d.screenshot(path=str(OUT / "d-evolution.png"))

        # capability graph
        await d.evaluate("document.getElementById('thinking').scrollIntoView()")
        await d.wait_for_timeout(600)
        check("capability graph rendered", await d.evaluate("() => document.querySelectorAll('.cap').length") == 13)
        check("operating model has 8 stages", await d.evaluate("() => document.querySelectorAll('.mstep').length") == 8)
        check("stage exemplars are distinct",
              await d.evaluate("""() => { const s=window.GOS_CORPUS.stages.map(x=>x.studies.map(y=>y.day).join());
                return new Set(s).size === s.length; }"""))
        check("validation flags computed", await d.evaluate("() => Object.keys(window.GOS_CORPUS.validation_summary).length") >= 5)
        check("completeness counts cover every study",
              await d.evaluate("""() => Object.values(window.GOS_CORPUS.completeness_counts)
                  .reduce((a,b)=>a+b,0) === window.GOS_CORPUS.counts.directories"""),
              await d.evaluate("() => window.GOS_CORPUS.completeness_counts"))
        await d.screenshot(path=str(OUT / "d-method.png"))

        # copilot: must refuse, must not topic-match into a company answer
        await d.evaluate("document.getElementById('ask').scrollIntoView()")
        await d.fill("#ask-input", "what is Stripe's revenue")
        await d.click(".ask-send")
        await d.wait_for_timeout(1900)
        t = await d.inner_text("#thread")
        check("copilot refuses revenue question", "don't have enough portfolio evidence" in t)
        check("copilot did not answer with a company figure", "billion" not in t.lower() and "$" not in t)
        await d.fill("#ask-input", "tell me about the 90 day challenge")
        await d.click(".ask-send")
        await d.wait_for_timeout(1900)
        t2 = await d.inner_text("#thread")
        check("copilot answers corpus question with sources", "SOURCE:" in t2)
        # The figures inside copilot answers are {{tokens}} resolved from the generated
        # corpus at render time. These assertions read the live corpus, so they cannot
        # be satisfied by a hand-typed number that happens to match today.
        live = await d.evaluate("() => window.GOS_CORPUS.counts")
        fmt = lambda v: "{:,}".format(v)
        check("the corpus answer quotes the generated written count",
              fmt(live["written"]) in t2, {"written": fmt(live["written"])})
        check("the corpus answer quotes the generated source count",
              fmt(live["sources"]) in t2, {"sources": fmt(live["sources"])})
        check("the corpus answer quotes the generated empty count",
              fmt(live["empty"]) in t2, {"empty": fmt(live["empty"])})
        check("no copilot answer leaks an unresolved {{token}}",
              "{{" not in t2 and "}}" not in t2)
        check("no knowledge-base answer contains a hand-typed corpus figure",
              await d.evaluate("""() => {
                  const stale = ['89 written','1 empty','1,099,524','1,382'];
                  return GOS_CONTENT.copilot_kb.every(e =>
                      !stale.some(x => String(e.a).includes(x)));
              }"""))
        check("every {{token}} used in the knowledge base resolves",
              await d.evaluate("""() => {
                  const K = window.GOS_CORPUS.counts, ok = ['written','directories','empty',
                      'sources','assumption_files','verified','words_m'];
                  return GOS_CONTENT.copilot_kb.every(e =>
                      (String(e.a).match(/\{\{(\w+)\}\}/g) || []).every(m =>
                          ok.includes(m.slice(2,-2))));
              }"""))
        await d.screenshot(path=str(OUT / "d-ask.png"))

        # day-by-day navigation inside a study
        await d.evaluate("document.querySelector('.cs-row').click()")
        await d.wait_for_timeout(400)
        d1 = await d.inner_text(".cs-inner h3")
        await d.evaluate("document.getElementById('cs-next').click()")
        await d.wait_for_timeout(400)
        d2 = await d.inner_text(".cs-inner h3")
        check("day-by-day navigation moves between studies", d1 != d2, d1 + " -> " + d2)
        await d.keyboard.press("ArrowRight")
        await d.wait_for_timeout(350)
        d3 = await d.inner_text(".cs-inner h3")
        check("arrow keys drive day navigation", d3 != d2, d2 + " -> " + d3)
        await d.keyboard.press("Escape")
        await d.wait_for_timeout(300)

        # completeness filter isolates the missing study
        if await d.evaluate("""() => !![...document.querySelectorAll('#f-comp button')].find(b=>b.textContent.indexOf('MISSING')>-1)"""):
            await d.evaluate("""() => [...document.querySelectorAll('#f-comp button')].find(b=>b.textContent.indexOf('MISSING')>-1).click()""")
            await d.wait_for_timeout(400)
            check("completeness filter matches the empty count",
                  ("%d OF 90" % counts["empty"]) in await d.inner_text("#atlas-count"), await d.inner_text("#atlas-count"))
        else:
            check("completeness filter offers no MISSING bucket when nothing is empty", counts["empty"] == 0)
        await d.evaluate("""() => [...document.querySelectorAll('#f-comp button')].find(b=>b.textContent==='ALL').click()""")

        # day band filter
        await d.evaluate("""() => [...document.querySelectorAll('#f-day button')].find(b=>b.textContent.includes('61')).click()""")
        await d.wait_for_timeout(400)
        check("day-range filter works", "30 OF 90" in await d.inner_text("#atlas-count"), await d.inner_text("#atlas-count"))
        await d.evaluate("""() => [...document.querySelectorAll('#f-day button')].find(b=>b.textContent==='ALL').click()""")

        # operating model
        await d.evaluate("document.getElementById('thinking').scrollIntoView()")
        await d.wait_for_timeout(500)
        check("operating model has 8 stages", await d.evaluate("() => document.querySelectorAll('#model button').length") == 8)
        await d.evaluate("() => document.querySelectorAll('#model button')[5].click()")
        await d.wait_for_timeout(300)
        check("stage reveals linked case studies",
              await d.evaluate("() => document.querySelectorAll('.md-s').length") == 3)
        check("per-study check chart rendered",
              await d.evaluate("() => document.querySelectorAll('.spark .sb').length") >= 30)
        await d.screenshot(path=str(OUT / "d-model.png"))

        # keyboard: tab reaches interactive controls and focus is visible
        await d.evaluate("document.getElementById('atlas').scrollIntoView()")
        await d.evaluate("() => document.getElementById('atlas-q').focus()")
        await d.keyboard.press("Tab")
        focused = await d.evaluate("""() => { const a=document.activeElement;
            return a ? a.tagName + '.' + (a.className||'').split(' ')[0] : 'none'; }""")
        check("keyboard reaches the next control", focused != "none" and focused != "BODY.", focused)

        # recruiter mode
        await d.evaluate("document.getElementById('rail-recruiter').click()")
        await d.wait_for_timeout(900)
        ov2 = await d.evaluate(PROBE)
        check("recruiter mode no overflow", ov2[0] <= ov2[1], ov2)
        await d.screenshot(path=str(OUT / "d-recruiter.png"))

        print("\n=== INTRO FILM: the shipped asset (static) ===")
        import subprocess, json as _json
        mp4 = "/home/claude/media/gaurav-os-intro.mp4"
        pr = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json",
                             "-show_streams", "-show_format", mp4], capture_output=True, text=True)
        meta = _json.loads(pr.stdout)
        vs = [x for x in meta["streams"] if x["codec_type"] == "video"][0]
        aus = [x for x in meta["streams"] if x["codec_type"] == "audio"]
        head = open(mp4, "rb").read(500000)
        size_mb = int(meta["format"]["size"]) / 1048576
        check("shipped file is H.264/AAC MP4", vs["codec_name"] == "h264" and aus and aus[0]["codec_name"] == "aac")
        check("1920x1080 preserved, no re-framing", vs["width"] == 1920 and vs["height"] == 1080)
        check("duration intact (65s)", abs(float(meta["format"]["duration"]) - 65.2) < 0.5)
        check("faststart: moov before mdat", 0 < head.find(b"moov") < head.find(b"mdat"))
        check("under the 15 MB per-file limit", size_mb < 15, "%.2f MiB" % size_mb)

        print("\n=== INTRO FILM: player behaviour ===")
        # This container's Chrome is Chrome-for-Testing: no H.264/AAC at all.
        # The player path is therefore exercised with a decodable VP9 clip; the
        # shipped MP4 is verified statically above.
        i = await page(1280, 1000, skip_intro=False, film="test-clip.webm")
        await i.wait_for_timeout(1800)
        check("film autoplays on first visit", await i.evaluate("() => !!document.querySelector('.intro video.film')"))
        st = await i.evaluate("""() => { const v = document.querySelector('.intro video.film');
            return v ? {muted: v.muted, inline: v.playsInline, controls: v.controls,
                        t: v.currentTime, poster: !!v.getAttribute('poster'),
                        fit: getComputedStyle(v).objectFit} : null; }""")
        check("muted + playsinline for autoplay policy", st and st["muted"] and st["inline"], st)
        check("no browser video chrome", st and not st["controls"])
        check("poster attribute set", st and st["poster"])
        check("object-fit cover on a wide viewport", st and st["fit"] == "cover", st and st["fit"])
        check("playback advances", st and st["t"] > 0.1, st and st["t"])
        check("progress line advances",
              await i.evaluate("() => parseFloat((document.querySelector('.film-bar i').style.width||'0')) > 0"))
        check("homepage already rendered beneath the film",
              await i.evaluate("() => !!document.querySelector('#home-mount .hero-mark')"))
        ov = await i.evaluate("""() => ({tl: !!document.querySelector('.ov.tl'), bl: !!document.querySelector('.ov.bl'),
             skip: !!document.querySelector('.ov-skip'), sound: !!document.querySelector('.ov-sound')})""")
        check("overlays: top-left, bottom-left, skip, sound", all(ov.values()), ov)
        io = await i.evaluate(PROBE)
        check("film stage: no horizontal overflow", io[0] <= io[1], io)
        await i.screenshot(path=str(OUT / "film.png"))

        # sound control: muted start, accessible toggle, honest state
        s0 = await i.evaluate("""() => { const b=document.querySelector('.ov-sound'),
            v=document.querySelector('.intro video.film');
            return {muted: v.muted, pressed: b.getAttribute('aria-pressed'),
                    name: b.getAttribute('aria-label'), label: b.querySelector('.slab').textContent,
                    tag: b.tagName, type: b.type, dot: !!b.querySelector('.sdot')}; }""")
        check("intro starts muted (never blasts audio)", s0["muted"] is True, s0)
        check("sound control is a real button", s0["tag"] == "BUTTON" and s0["type"] == "button", s0)
        check("sound control has an accessible name", bool(s0["name"]), s0)
        check("sound control reports state OFF before use",
              s0["pressed"] == "false" and s0["label"] == "SOUND OFF" and s0["dot"], s0)
        check("sound control sits beside skip in one cluster",
              await i.evaluate("() => !!document.querySelector('.ov-actions .ov-sound') && "
                               "!!document.querySelector('.ov-actions .ov-skip')"))

        await i.evaluate("() => document.querySelector('.ov-sound').click()")
        s1 = await i.evaluate("""() => { const b=document.querySelector('.ov-sound'),
            v=document.querySelector('.intro video.film');
            return {muted: v.muted, pressed: b.getAttribute('aria-pressed'),
                    label: b.querySelector('.slab').textContent,
                    pref: localStorage.getItem('gos-intro-sound')}; }""")
        check("sound can be turned on", s1["muted"] is False, s1)
        check("aria-pressed and label follow the real state",
              s1["pressed"] == "true" and s1["label"] == "SOUND ON", s1)
        check("sound choice is remembered", s1["pref"] == "1", s1)

        await i.evaluate("() => document.querySelector('.ov-sound').click()")
        s2 = await i.evaluate("""() => { const b=document.querySelector('.ov-sound'),
            v=document.querySelector('.intro video.film');
            return {muted: v.muted, pressed: b.getAttribute('aria-pressed'),
                    label: b.querySelector('.slab').textContent,
                    pref: localStorage.getItem('gos-intro-sound')}; }""")
        check("sound can be turned off again",
              s2["muted"] is True and s2["pressed"] == "false" and s2["label"] == "SOUND OFF", s2)
        check("sound-off choice is remembered", s2["pref"] == "0", s2)
        check("sound control is keyboard reachable",
              await i.evaluate("() => document.querySelector('.ov-sound').tabIndex >= 0"))

        # the film is aria-modal: focus must start inside it and stay inside it
        f0 = await i.evaluate("""() => { const a=document.activeElement;
            return {inDialog: !!(a && a.closest && a.closest('.intro')),
                    tag: a && a.tagName, text: a ? (a.textContent||'').trim().slice(0,22) : null}; }""")
        check("focus starts inside the film overlay", f0["inDialog"], f0)
        seen = []
        for _ in range(4):
            await i.keyboard.press("Tab")
            seen.append(await i.evaluate("""() => { const a=document.activeElement;
                return (a && a.closest && a.closest('.intro')) ? (a.className||'') : 'ESCAPED'; }"""))
        check("Tab stays on the film's own controls", "ESCAPED" not in seen, seen)
        check("Tab cycles between the sound and skip controls",
              all(("ov-sound" in c) or ("ov-skip" in c) for c in seen), seen)
        ring = await i.evaluate("""() => { const a=document.activeElement, c=getComputedStyle(a);
            return {w: c.outlineWidth, style: c.outlineStyle, color: c.outlineColor,
                    fv: a.matches(':focus-visible')}; }""")
        check("the focused film control shows a real visible focus ring",
              ring["fv"] and ring["style"] != "none" and ring["w"] not in ("0px", ""), ring)

        # runs to completion -> holds the final frame -> hands over
        await i.wait_for_timeout(4200)
        check("film ends and hands over to the interface",
              await i.evaluate("() => !document.querySelector('.intro')"))
        check("interface usable after the film",
              await i.evaluate("() => getComputedStyle(document.body).overflow !== 'hidden'"))

        # narrow viewport must not crop the face
        n = await page(390, 844, skip_intro=False, film="test-clip.webm")
        await n.wait_for_timeout(1500)
        nfit = await n.evaluate("""() => { const v=document.querySelector('.intro video.film');
            return v ? getComputedStyle(v).objectFit : null; }""")
        check("narrow viewport uses contain (never crops the face)", nfit == "contain", nfit)
        no = await n.evaluate(PROBE)
        check("390 film: no horizontal overflow", no[0] <= no[1], no)
        await n.screenshot(path=str(OUT / "film-mobile.png"))
        await n.close()

        print("\n=== INTRO FILM: the real MP4 in the player ===")
        # no content override: this is the production asset, loaded by the page.
        rm = await page(1280, 1000, skip_intro=False, quiet=True)
        probe = await rm.evaluate("""() => { const t = document.createElement('video');
            return {avc: t.canPlayType('video/mp4; codecs="avc1.640028"'),
                    aac: t.canPlayType('audio/mp4; codecs="mp4a.40.2"'),
                    src: (window.GOS_CONTENT && GOS_CONTENT.intro) ? GOS_CONTENT.intro.video : null,
                    ev: (window.dataLayer || []).map(function (x) { return x.event; })
                          .filter(function (e) { return /intro/.test(e); })}; }""")
        check("player is pointed at the production MP4",
              probe["src"] == "media/gaurav-os-intro.mp4", probe["src"])
        decodes = probe["avc"] != "" and probe["aac"] != ""
        print("  NOTE  H.264/AAC decode in this container: %s" %
              ("available" if decodes else "NOT available — see the static asset checks above"))
        if decodes:
            await rm.wait_for_timeout(2500)
            st = await rm.evaluate("""() => { const v = document.querySelector('.intro video.film');
                return v ? {ready: v.readyState, t: v.currentTime, w: v.videoWidth, h: v.videoHeight} : null; }""")
            check("real film plays at 1920x1080", bool(st) and st["ready"] >= 2 and st["t"] > 0.1
                  and st["w"] == 1920 and st["h"] == 1080, st)
        else:
            check("undecodable film degrades to the homepage, not a dead screen",
                  "intro_failed" in probe["ev"] and
                  await rm.evaluate("() => !!document.querySelector('#home-mount .hero-mark')"), probe["ev"])
        await rm.close()

        print("\n=== INTRO: skip, replay, return visit ===")
        r2 = await page(1280, 1000, skip_intro=False, film="test-clip.webm")
        await r2.wait_for_timeout(1200)
        await r2.evaluate("document.querySelector('.ov-skip').click()")
        await r2.wait_for_timeout(900)
        check("skip dismisses the film", await r2.evaluate("() => !document.querySelector('.intro')"))
        await r2.reload(); await r2.wait_for_timeout(1800)
        check("returning visitor goes straight to the homepage",
              await r2.evaluate("() => !document.querySelector('.intro')"))
        check("replay control is present and labelled",
              "WATCH INTRO" in await r2.inner_text("#hero-intro"))
        await r2.evaluate("() => document.getElementById('hero-intro').click()")
        await r2.wait_for_timeout(1200)
        check("replay replays the film", await r2.evaluate("() => !!document.querySelector('.intro video.film')"))
        await r2.keyboard.press("Escape")
        await r2.wait_for_timeout(800)
        check("Escape closes the film", await r2.evaluate("() => !document.querySelector('.intro')"))

        # return visit with sound previously enabled: one unmuted attempt, honest
        # fallback, no error, no retry loop
        await r2.evaluate("() => { try{localStorage.setItem('gos-intro-sound','1')}catch(e){} }")
        await r2.evaluate("() => document.getElementById('hero-intro').click()")
        await r2.wait_for_timeout(1500)
        rv = await r2.evaluate("""() => { const b=document.querySelector('.ov-sound'),
            v=document.querySelector('.intro video.film');
            return {has: !!b, muted: v ? v.muted : null, pressed: b ? b.getAttribute('aria-pressed') : null,
                    label: b ? b.querySelector('.slab').textContent : null,
                    err: v ? !!v.error : null, playing: v ? v.currentTime > 0.05 : null}; }""")
        check("return visit with sound enabled still plays the film",
              rv["has"] and rv["playing"] and not rv["err"], rv)
        check("return visit: control state matches the element, whatever policy allowed",
              (rv["pressed"] == "true") == (rv["muted"] is False)
              and rv["label"] == ("SOUND ON" if rv["muted"] is False else "SOUND OFF"), rv)
        await r2.evaluate("() => { try{localStorage.setItem('gos-intro-sound','0')}catch(e){} }")
        await r2.keyboard.press("Escape")
        await r2.wait_for_timeout(600)

        # the sound control must stay usable and clear of skip on small screens
        for w in (390, 360):
            sp = await page(w, 844, skip_intro=False, film="test-clip.webm")
            await sp.wait_for_timeout(1400)
            g = await sp.evaluate("""(vw) => { const b=document.querySelector('.ov-sound'),
                k=document.querySelector('.ov-skip'), n=document.querySelector('.ov.bl');
                if(!b||!k) return null;
                const B=b.getBoundingClientRect(), K=k.getBoundingClientRect(),
                      N=n?n.getBoundingClientRect():null;
                const hit=(a,c)=>!(a.right<=c.left||c.right<=a.left||a.bottom<=c.top||c.bottom<=a.top);
                return {inside: B.left>=0 && B.right<=vw, tall: B.height>=32, wide: B.width>=60,
                        clearOfSkip: !hit(B,K), clearOfName: N?!hit(B,N):true,
                        vis: getComputedStyle(b).opacity}; }""", w)
            check(str(w) + ": sound control is within the viewport", g and g["inside"], g)
            check(str(w) + ": sound control keeps a usable hit area", g and g["tall"] and g["wide"], g)
            check(str(w) + ": sound control overlaps nothing",
                  g and g["clearOfSkip"] and g["clearOfName"], g)
            check(str(w) + ": sound control is visible from the first frame",
                  g and float(g["vis"]) > 0.9, g)
            op = await sp.evaluate(PROBE)
            check(str(w) + ": film overlays cause no horizontal overflow", op[0] <= op[1], op)
            await sp.close()
        await r2.close()

        print("\n=== OPEN TO PRODUCT OPPORTUNITIES ===")
        o = await page(1280, 1000)
        rec = await o.evaluate("() => window.GOS_CONTENT.site_config.opportunity")
        check("positioning lives in the content layer, not in the UI file",
              bool(rec and rec.get("label") and rec.get("roles")), rec and rec.get("label"))
        hero = await o.evaluate("""() => { const b=document.querySelector('#home-mount .open');
            if(!b) return null;
            return {k: b.querySelector('.open-k').textContent.trim(),
                    body: b.querySelector('.open-b').textContent.trim(),
                    roles: [...b.querySelectorAll('.open-r span')].map(x=>x.textContent),
                    cta: b.querySelector('.open-cta a') ? b.querySelector('.open-cta a').getAttribute('href') : null,
                    ctaText: b.querySelector('.open-cta a') ? b.querySelector('.open-cta a').textContent.trim() : null}; }""")
        check("hero carries the OPEN TO PRODUCT OPPORTUNITIES signal",
              hero and hero["k"] == rec["label"], hero and hero["k"])
        check("hero copy is the content record, not a rewritten one",
              hero and hero["body"] == rec["line"], hero and hero["body"])
        check("hero lists the roles from content, in order",
              hero and hero["roles"] == rec["roles"], hero and hero["roles"])
        check("hero CTA points at a real section",
              hero and hero["cta"] == rec["cta_href"]
              and await o.evaluate("(h) => !!document.querySelector(h)", hero["cta"]),
              hero and hero["cta"])
        con = await o.evaluate("""() => { const b=document.querySelector('#contact-mount .open');
            return b ? {k: b.querySelector('.open-k').textContent.trim(),
                        body: b.querySelector('.open-b').textContent.trim()} : null; }""")
        check("contact channel repeats the signal once, with the detail",
              con and con["k"] == rec["label"] and rec["detail"] in con["body"], con)
        check("the signal appears in the lab experience exactly twice",
              await o.evaluate("() => document.querySelectorAll('.lab-only .open').length") == 2)
        check("no invented contact destination",
              await o.evaluate("""() => [...document.querySelectorAll('#contact-mount a[href]')]
                 .every(a => /^(#|mailto:|tel:|https:\\/\\/(www\\.)?(linkedin|github)\\.com)/.test(a.getAttribute('href')))"""))
        # recruiter mode
        await o.evaluate("() => document.getElementById('hero-recruiter').click()")
        await o.wait_for_timeout(500)
        rm2 = await o.evaluate("""() => { const b=document.querySelector('#recruiter .rec-open');
            if(!b) return null;
            const a=b.querySelector('.open-cta a');
            return {k: b.querySelector('.open-k').textContent.trim(),
                    roles: [...b.querySelectorAll('.open-r span')].map(x=>x.textContent),
                    cta: a ? a.getAttribute('href') : null,
                    target: a ? !!document.querySelector(a.getAttribute('href')) : false,
                    vis: b.getBoundingClientRect().height > 0}; }""")
        check("Recruiter Mode states the opportunity prominently",
              rm2 and rm2["k"] == rec["label"] and rm2["vis"], rm2)
        check("Recruiter Mode lists the roles", rm2 and rm2["roles"] == rec["roles"], rm2 and rm2["roles"])
        check("Recruiter Mode CTA resolves inside Recruiter Mode",
              rm2 and rm2["cta"] == rec["cta_href_recruiter"] and rm2["target"], rm2 and rm2["cta"])
        check("Recruiter Mode seeking line is no longer narrowed to one title",
              "PRODUCT MANAGEMENT" in await o.evaluate(
                  "() => document.querySelector('#recruiter .chip.gold').textContent.toUpperCase()"))
        await o.evaluate("() => document.getElementById('hero-recruiter').click()")
        await o.wait_for_timeout(500)
        check("leaving Recruiter Mode restores the lab experience exactly",
              await o.evaluate("""() => document.documentElement.getAttribute('data-mode') === 'lab'
                  && document.querySelector('#work').getBoundingClientRect().height > 0
                  && document.querySelectorAll('.lab-only .open').length === 2"""))
        await o.close()

        print("\n=== INTRO: failure path ===")
        e2 = await page(1280, 1000, skip_intro=False, quiet=True)
        await e2.route("**/gaurav-os-intro.mp4", lambda route: route.abort())
        await e2.evaluate("""() => { try{localStorage.removeItem('gos-intro-seen')}catch(e){} }""")
        await e2.reload()
        await e2.wait_for_timeout(3000)
        check("a film that cannot play never leaves a dead element",
              await e2.evaluate("() => !document.querySelector('.intro video.film[data-stuck]')"))
        check("homepage stays usable when the film fails",
              await e2.evaluate("""() => !!document.querySelector('#home-mount .hero-mark')"""))
        await e2.close()

        print("\n=== REDUCED MOTION ===")
        r = await page(1280, 1000, skip_intro=False, reduced=True)
        await r.wait_for_timeout(1500)
        check("reduced motion never autoplays the film",
              await r.evaluate("() => !document.querySelector('.intro video')"))
        check("reduced motion shows the still with a way in",
              await r.evaluate("""() => { const s=document.querySelector('.intro.still');
                  return !!(s && s.querySelector('img.film') && /ENTER/.test(s.textContent)); }"""))
        check("constellation still drawn (static)", await r.evaluate("""() => { const c=document.getElementById('const-canvas'); return c && c.width>0; }"""))

        print("\n=== KEYBOARD ===")
        k = await page(1280, 1000)
        await k.evaluate("document.getElementById('atlas').scrollIntoView()")
        await k.wait_for_timeout(400)
        await k.evaluate("document.querySelector('.cs-row').focus()")
        await k.keyboard.press("Enter")
        await k.wait_for_timeout(500)
        check("Enter opens a case study", await k.evaluate("() => !!document.querySelector('.cs-panel')"))
        await k.keyboard.press("Escape")
        await k.wait_for_timeout(300)
        check("Escape closes it", await k.evaluate("() => !document.querySelector('.cs-panel')"))
        focusable = await k.evaluate("""() => document.querySelectorAll(
            'a[href],button:not([disabled]),input,textarea,[tabindex]:not([tabindex="-1"])').length""")
        check("focusable controls present", focusable > 150, focusable)
        await k.evaluate("document.getElementById('thinking').scrollIntoView()")
        await k.wait_for_timeout(400)
        await k.evaluate("document.querySelector('.mstep').focus()")
        await k.keyboard.press("Enter")
        await k.wait_for_timeout(300)
        check("operating model reachable by keyboard",
              await k.evaluate("() => document.querySelector('.mstep').getAttribute('aria-pressed')==='true'"))

        print("\n=== PRODUCT ORBIT ===")
        ob = await page(1280, 1000)
        o1 = await ob.evaluate("""() => {
            const ns = [...document.querySelectorAll('#orbit .onode')];
            return {count: ns.length, tags: [...new Set(ns.map(n => n.tagName))],
                    labelled: ns.every(n => (n.getAttribute('aria-label')||'').includes('\u2014')),
                    labels: ns.map(n => n.textContent.trim())}; }""")
        check("orbit renders every domain the content layer carries",
              o1["count"] == await ob.evaluate("() => GOS_CONTENT.site_config.orbit.inner.length"), o1["labels"])
        lp = await ob.evaluate("""() => { const b = [...document.querySelectorAll('#orbit-loop .loopchip')];
            return {n: b.length, labels: b.map(x => x.textContent.trim()),
                    explained: b.every(x => (x.getAttribute('aria-label')||'').includes('\u2014'))}; }""")
        check("operating loop renders beneath the diagram, each stage explained",
              lp["n"] == 3 and lp["explained"], lp["labels"])
        check("orbit nodes are real buttons, each explained", o1["tags"] == ["BUTTON"] and o1["labelled"], o1["tags"])
        rest = await ob.evaluate("() => document.getElementById('orbit-cap').textContent")
        await ob.evaluate("() => document.querySelector('#orbit .onode').dispatchEvent(new MouseEvent('mouseenter'))")
        hov = await ob.evaluate("() => document.getElementById('orbit-cap').textContent")
        # The caption must be that node's own blurb from the content layer — compared
        # against the record, not against a length, so copy can change freely.
        want = await ob.evaluate("""() => { const l = document.querySelector('#orbit .onode').textContent.trim();
            const r = GOS_CONTENT.site_config.orbit.inner.find(x => x.label === l); return r && r.blurb; }""")
        check("hovering a node reveals that node's explanation from content",
              hov != rest and want and want in hov, {"shown": hov[:70], "record": want})
        await ob.evaluate("() => document.querySelector('#orbit .onode').dispatchEvent(new MouseEvent('mouseleave'))")
        back = await ob.evaluate("() => document.getElementById('orbit-cap').textContent")
        check("leaving restores the caption", back == rest, back)
        check("desktop keeps the rotating orbit, not the simplified one",
              await ob.evaluate("() => !document.getElementById('orbit').classList.contains('compact')"), rest)
        geo = await ob.evaluate("""() => {
            const core = document.querySelector('.orbit-core').getBoundingClientRect();
            const box = document.getElementById('orbit').getBoundingClientRect();
            const r = [...document.querySelectorAll('#ring-inner .onode span')]
                        .map(n => n.getBoundingClientRect()).filter(b => b.width > 0);
            return {onCore: r.filter(b => !(b.right < core.left || core.right < b.left ||
                                            b.bottom < core.top || core.bottom < b.top)).length,
                    outside: r.filter(b => b.left < box.left - 1 || b.right > box.right + 1).length}; }""")
        check("desktop: no label sits on the core", geo["onCore"] == 0, geo)
        check("desktop: no label escapes the orbit box", geo["outside"] == 0, geo)
        cw = await ob.evaluate("""() => { const c = document.querySelector('.orbit-core'),
              om = c.querySelector('.om'), cb = c.getBoundingClientRect(), ob2 = om.getBoundingClientRect();
            return {lines: Math.round(ob2.height / parseFloat(getComputedStyle(om).fontSize) / 1.2),
                    fits: ob2.width <= cb.width - 2 && ob2.height <= cb.height - 2}; }""")
        check("core wordmark stays on one line inside the circle",
              cw["lines"] <= 1 and cw["fits"], cw)
        # The orbit is content-driven: the rendered nodes must BE the content records,
        # so a domain cannot be added, renamed or dropped in the UI layer.
        check("orbit nodes are exactly the five content records, in order",
              await ob.evaluate("""() => {
                  const want = GOS_CONTENT.site_config.orbit.inner.map(x => x.label);
                  const got = [...document.querySelectorAll('#orbit .onode')].map(x => x.textContent.trim());
                  return want.length === 5 && JSON.stringify(want) === JSON.stringify(got); }"""),
              await ob.evaluate("() => [...document.querySelectorAll('#orbit .onode')].map(x => x.textContent.trim())"))
        check("every orbit node carries its own explanation from content",
              await ob.evaluate("""() => GOS_CONTENT.site_config.orbit.inner.every(x =>
                  x.id && x.label && typeof x.blurb === 'string' && x.blurb.length > 10)"""))
        await ob.close()

        oc = await page(390, 844)
        comp = await oc.evaluate("""() => {
            const o = document.getElementById('orbit'), ns = [...o.querySelectorAll('#ring-inner .onode')];
            const box = o.getBoundingClientRect();
            const r = ns.map(n => n.querySelector('span').getBoundingClientRect());
            let overlap = 0;
            for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++)
                if (!(r[i].right < r[j].left || r[j].right < r[i].left ||
                      r[i].bottom < r[j].top || r[j].bottom < r[i].top)) overlap++;
            const core = document.querySelector('.orbit-core').getBoundingClientRect();
            let hitsCore = r.filter(b => !(b.right < core.left || core.right < b.left ||
                                           b.bottom < core.top || core.bottom < b.top)).length;
            return {compact: o.classList.contains('compact'), overlap: overlap, hitsCore: hitsCore,
                    inside: r.every(b => b.left >= box.left - 1 && b.right <= box.right + 1),
                    cap: document.getElementById('orbit-cap').textContent}; }""")
        check("390: orbit simplifies instead of shrinking", comp["compact"], comp)
        check("390: no label collides with another", comp["overlap"] == 0, comp["overlap"])
        check("390: no label sits on the core", comp["hitsCore"] == 0, comp["hitsCore"])
        check("390: labels stay inside the orbit box", comp["inside"], comp)
        cw390 = await oc.evaluate("""() => { const c = document.querySelector('.orbit-core'),
              om = c.querySelector('.om'), cb = c.getBoundingClientRect(), b = om.getBoundingClientRect();
            return {fits: b.width <= cb.width - 2 && b.height <= cb.height - 2,
                    lines: Math.round(b.height / parseFloat(getComputedStyle(om).fontSize) / 1.15)}; }""")
        check("390: core wordmark stays on one line inside the circle",
              cw390["fits"] and cw390["lines"] <= 1, cw390)
        check("390: caption is the content caption, not a rewritten one",
              "ORBIT" in comp["cap"], comp["cap"])
        check("390: operating loop still present beneath the orbit",
              await oc.evaluate("() => document.querySelectorAll('#orbit-loop .loopchip').length") == 3)
        await oc.screenshot(path=str(OUT / "orbit-390.png"))
        await oc.close()

        ot = await page(768, 1024)
        t768 = await ot.evaluate("""() => {
            const r = [...document.querySelectorAll('#orbit .onode span')].map(n => n.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
            let overlap = 0;
            for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++)
                if (!(r[i].right < r[j].left || r[j].right < r[i].left ||
                      r[i].bottom < r[j].top || r[j].bottom < r[i].top)) overlap++;
            return {compact: document.getElementById('orbit').classList.contains('compact'), overlap}; }""")
        check("768: orbit is the simplified one and does not collide",
              t768["compact"] and t768["overlap"] == 0, t768)
        await ot.close()

        ol = await page(1024, 900)
        t1024 = await ol.evaluate("""() => {
            const r = [...document.querySelectorAll('#orbit .onode span')].map(n => n.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
            let overlap = 0;
            for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++)
                if (!(r[i].right < r[j].left || r[j].right < r[i].left ||
                      r[i].bottom < r[j].top || r[j].bottom < r[i].top)) overlap++;
            return {compact: document.getElementById('orbit').classList.contains('compact'), overlap}; }""")
        check("1024: orbit does not collide", t1024["overlap"] == 0, t1024)
        await ol.close()

        # the rotating orbit, sampled through a full revolution
        od = await page(1440, 900)
        worst = 0
        for _ in range(12):
            await od.wait_for_timeout(450)
            n = await od.evaluate("""() => {
                const r = [...document.querySelectorAll('#orbit .onode span')].map(n => n.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
                let o = 0;
                for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++)
                    if (!(r[i].right < r[j].left || r[j].right < r[i].left ||
                          r[i].bottom < r[j].top || r[j].bottom < r[i].top)) o++;
                return o; }""")
            worst = max(worst, n)
        check("1440: rotating labels never collide, sampled through a revolution",
              worst == 0, "worst overlap: %d" % worst)
        await od.close()

        print("\n=== RESUME, SEO, READER ===")
        rs = await page(1280, 1000)
        seo = await rs.evaluate("""() => ({title: document.title,
            og: (document.querySelector('meta[property=\"og:title\"]')||{}).content,
            desc: (document.querySelector('meta[name=\"description\"]')||{}).content,
            ogimg: (document.querySelector('meta[property=\"og:image\"]')||{}).content,
            ogurl: (document.querySelector('meta[property=\"og:url\"]')||{}).content})""")
        check("title is the one the brief specifies",
              seo["title"] == "Gaurav Singh \u2014 Researcher moving into product | GAURAV.OS", seo["title"])
        check("Open Graph title matches", seo["og"] == seo["title"], seo["og"])
        check("OG image is the poster", seo["ogimg"] == "media/gaurav-os-poster.jpg", seo["ogimg"])
        check("no production domain invented", not seo["ogurl"], seo["ogurl"])

        res = await rs.evaluate("""() => {
            const r = (window.GOS_CONTENT||{}).site_config.contact.resume || {};
            const links = [...document.querySelectorAll('[data-ev=\"resume_clicked\"]')];
            return {file: r.file, shown: links.length,
                    hrefs: links.map(a => a.getAttribute('href')),
                    dl: links.every(a => a.hasAttribute('download'))}; }""")
        if res["file"]:
            check("resume download renders and points at the shipped file",
                  res["shown"] >= 1 and res["dl"] and all(h == res["file"] for h in res["hrefs"]), res)
        else:
            check("no resume link is rendered while no PDF is supplied (no 404 button)",
                  res["shown"] == 0, res)

        # lab note reader: navigation, copy link, no invented sections
        await rs.evaluate("() => document.getElementById('lab').scrollIntoView()")
        await rs.wait_for_timeout(400)
        await rs.evaluate("() => document.querySelector('.note-card').click()")
        await rs.wait_for_timeout(400)
        rd = await rs.evaluate("""() => { const r = document.querySelector('.reader');
            if (!r) return null;
            const b = [...r.querySelectorAll('.cs-nav button')].map(x => x.textContent.trim());
            return {open: true, nav: b, body: !!r.querySelector('.reader-body'),
                    srcShown: !!r.querySelector('.rd-src'),
                    related: !!r.querySelector('.chip.gold')}; }""")
        check("note reader opens with previous / copy / next", bool(rd) and len(rd["nav"]) == 3, rd and rd["nav"])
        check("no empty SOURCES block when the note has none", bool(rd) and not rd["srcShown"], rd)
        copied = await rs.evaluate("""() => { const b = [...document.querySelectorAll('.reader .cs-nav button')]
                .find(x => /COPY/.test(x.textContent)); b.click(); return true; }""")
        await rs.wait_for_timeout(300)
        check("copy link sets a shareable hash", "#note-" in await rs.evaluate("() => location.hash || ''"),
              await rs.evaluate("() => location.hash"))
        await rs.keyboard.press("ArrowRight")
        await rs.wait_for_timeout(400)
        check("arrow keys move between notes",
              await rs.evaluate("() => !!document.querySelector('.reader')"))
        await rs.keyboard.press("Escape")
        await rs.wait_for_timeout(300)
        check("Escape closes the note reader",
              await rs.evaluate("() => !document.querySelector('.reader')"))
        await rs.close()

        print("\n=== PRODUCTION QUALITY BAR ===")
        qb = await page(1280, 1000)
        await qb.evaluate("() => { document.querySelectorAll('section.mod').forEach(s => s.scrollIntoView()); window.scrollTo(0,0); }")
        await qb.wait_for_timeout(900)
        q = await qb.evaluate("""() => {
            const bad = {};
            // href/src that resolved to a literal null or undefined
            bad.nullAttrs = [...document.querySelectorAll('[href],[src]')]
                .map(e => e.getAttribute('href') || e.getAttribute('src'))
                .filter(v => v === 'null' || v === 'undefined' || v === '');
            // internal anchors must point at an element that exists
            bad.deadAnchors = [...document.querySelectorAll('a[href^=\"#\"]')]
                .map(a => a.getAttribute('href')).filter(h => h.length > 1)
                .filter(h => { try { return !document.querySelector(h); } catch (e) { return true; } });
            // every GitHub link is absolute and points at one of the two repos
            bad.badGithub = [...document.querySelectorAll('a[href*=\"github\"]')]
                .map(a => a.getAttribute('href'))
                .filter(h => !/^https:\/\/github\.com\/gaurav-product(\/|$)/.test(h));
            // media referenced by the content layer
            const C = window.GOS_CONTENT || {};
            bad.media = (C.media || []).map(m => m.path).filter(Boolean);
            bad.resume = (C.site_config.contact.resume || {}).file || null;
            // interactive elements that are real buttons/links, not divs
            bad.fakeButtons = [...document.querySelectorAll('[onclick],[role=\"button\"]')]
                .filter(e => !['BUTTON','A'].includes(e.tagName)).length;
            return bad; }""")
        check("no href/src resolves to null, undefined or empty", len(q["nullAttrs"]) == 0, q["nullAttrs"][:5])
        check("every internal anchor points at a real section", len(q["deadAnchors"]) == 0, q["deadAnchors"][:5])
        check("every GitHub link is absolute and in the owner's namespace", len(q["badGithub"]) == 0, q["badGithub"][:3])
        check("no div pretending to be a button", q["fakeButtons"] == 0, q["fakeButtons"])

        # every media path the content layer names is actually fetchable
        missing = []
        for m in q["media"] + ([q["resume"]] if q["resume"] else []):
            st = await qb.evaluate("""async (p) => { try { const r = await fetch(p, {method: 'GET'});
                return r.status; } catch (e) { return 0; } }""", m)
            if st != 200:
                missing.append((m, st))
        check("every media path in the content layer resolves", not missing, missing)

        # buttons that do nothing: no listener, no form, no handler attribute
        dead = await qb.evaluate("""() => [...document.querySelectorAll('button')]
            .filter(b => !b.disabled && !b.onclick && !b.getAttribute('data-ev') &&
                         !b.form && !b.closest('form'))
            .filter(b => !(window.__gosHasListener && window.__gosHasListener(b)))
            .length""")
        print("  NOTE  buttons without an inline handler (listeners are not observable): %d" % dead)
        await qb.close()

        print("\n=== TABLET / MOBILE ===")
        for w, h, name in ((1440, 900, "xl"), (1024, 900, "l"), (768, 1024, "t"), (390, 844, "m"), (360, 800, "xs")):
            pg = await page(w, h)
            o = await pg.evaluate(PROBE)
            check(f"{w} no horizontal overflow", o[0] <= o[1], o)
            await pg.screenshot(path=str(OUT / f"{name}-home.png"))
            await pg.evaluate("document.getElementById('constellation').scrollIntoView()")
            await pg.wait_for_timeout(900)
            await pg.screenshot(path=str(OUT / f"{name}-const.png"))
            await pg.evaluate("document.getElementById('atlas').scrollIntoView()")
            await pg.wait_for_timeout(600)
            o2 = await pg.evaluate(PROBE)
            check(f"{w} atlas no overflow", o2[0] <= o2[1], o2)
            await pg.screenshot(path=str(OUT / f"{name}-atlas.png"))

        check("no console/page errors", not errs, errs[:4])
        print("\n" + "=" * 46)
        print("PASSED %d / %d" % (sum(RESULTS.values()), len(RESULTS)))
        bad = [k for k, v in RESULTS.items() if not v]
        if bad:
            print("FAILING:", bad)
        await b.close()
        _httpd.shutdown()

asyncio.run(main())
