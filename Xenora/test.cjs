const { chromium } = require("playwright-core"),
  { pathToFileURL } = require("url"),
  assert = require("node:assert/strict");
(async () => {
  let browser = await chromium.launch({
    executablePath:
      process.env.BROWSER_PATH ||
      "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1100, height: 650 } }),
      errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e.message);
    });
    p.on("console", (m) => {
      if (m.type() === "error") {
        console.error(m.text());
        errors.push(m.text());
      }
    });
    await p.goto(
      pathToFileURL(
        require("path").resolve(__dirname, "..", "Xenora-7 - Der verlorene Planet.html"),
      ).href,
    );
    p.setDefaultTimeout(15000);
    const click = (id) => p.locator(`[data-id="${id}"]`).click(),
      snap = async (name) => {
        await p.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(() => r())),
            ),
        );
        await p.screenshot({ path: name + ".jpg", quality: 83 });
      };
    await p.waitForSelector("[data-id=new]");
    await snap("titel");
    await click("new");
    await p.waitForSelector(".cinema");
    if(!process.env.FULL_INTRO)await p.keyboard.press("Space");
    await p.waitForSelector(".mission",{timeout:120000});
    await p.keyboard.down("w");
    await p.waitForFunction(() => document.querySelector(".stats"));
    await snap("welt");
    await p.keyboard.up("w");
    await p.keyboard.press("p");
    await click("save");
    let state = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("xenora7-save-v1")));
    let s = await state();
    assert(s.z < 6);
    await click("menu");
    // Exercise each transition in the bundled game, with travel and supplies simulated.
    const { story, regions, builds } = await import("./daten.js");
    const result = await p.evaluate(
      ({ story, regions, builds }) => {
        const key = "xenora7-save-v1",
          read = () => JSON.parse(localStorage.getItem(key));
        const press = (code) => {
          window.dispatchEvent(new KeyboardEvent("keydown", { code }));
          window.dispatchEvent(new KeyboardEvent("keyup", { code }));
        };
        const action = (id) =>
          document.querySelector(`[data-id="${id}"]`).click();
        function enter(x, z) {
          let s = read();
          s.x = x;
          s.z = z;
          for (let k in s.bag) s.bag[k] = 40;
          localStorage.setItem(key, JSON.stringify(s));
          action("load");
        }
        function quit() {
          press("KeyP");
          action("menu");
        }
        for (let j = 1; j < 12; j++) {
          enter(
            Math.sin(j * 2.4) * (8 + j * 1.65),
            Math.cos(j * 2.4) * (8 + j * 1.65),
          );
          press("KeyE");
          quit();
        }
        if (read().crew.length !== 11) throw Error("Rescue incomplete");
        for (let [q, m] of story.entries()) {
          let [, x, z] = regions[m[4]];
          enter(x + m[5], z + m[6]);
          if (m[8]) {
            press("KeyB");
            action("build:" + Object.keys(builds).indexOf(m[8]));
            action("close");
          }
          press("KeyE");
          const tones = Array.from(
            document.querySelectorAll('[data-id^="tone:"]'),
            (b) => [parseInt(b.textContent), b.dataset.id],
          );
          for (let [, id] of tones.sort(([a], [b]) => (q % 2 ? b - a : a - b)))
            action(id);
          if (read().q !== q + 1) throw Error("Stopped at " + m[0]);
          if (q !== 39) quit();
        }
        return read();
      },
      { story, regions, builds },
    );
    assert.equal(result.trust, 4);
    assert.equal(result.q, 40);
    await p.waitForSelector("[data-id=free]");
    await click("free");
    await p.waitForSelector(".mission");
    console.log(
      "11 Rettungen, 40 Missionswechsel, Nox, Abflug und Epilog OK (Position und Vorräte simuliert)",
    );
    await p.keyboard.press("p");
    await click("menu");
    await click("load");
    await click("free");
    await p.waitForSelector(".mission");
    for (let k of ["i", "j", "b", "u", "m", "p"]) {
      await p.keyboard.press(k);
      await p.waitForSelector(".panel");
    }
    await click("menu");
    assert.deepEqual(errors, []);
    console.log("Start, Intro, Bewegung, Menüs und Speichern OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
