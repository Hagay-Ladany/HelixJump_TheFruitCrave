"""Exercise the real browser player, including decoded sound and stage changes."""
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


def run(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080/")
    page.wait_for_function("window.helixGame && window.helixGame.renderer")
    page.evaluate("window.game = window.helixGame; true")
    for width, height in [(1280, 800), (768, 1024), (844, 390), (320, 568), (390, 844)]:
        page.set_viewport_size({"width": width, "height": height})
        for selector in ["#btn-play", "#next-stage", "#btn-open-help", "#btn-open-lb"]:
            assert page.locator(selector).evaluate("""button => {
                const r = button.getBoundingClientRect();
                return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
                    button.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
            }"""), (width, height, selector)

    page.click("#prev-stage")
    assert page.evaluate("game.selectedStartLevel === 6")
    page.click("#next-stage")
    page.click("#btn-play")
    page.wait_for_function("game.audio.chiptunePlayer?.currentPlayingNode")
    page.evaluate("""() => {
        const meter = game.audio.ctx.createAnalyser();
        game.audio.chiptunePlayer.musicGain.connect(meter);
        const samples = new Float32Array(meter.fftSize);
        window.peak = () => {
            meter.getFloatTimeDomainData(samples);
            return Math.max(...samples.map(Math.abs));
        };
    }""")

    def audible(track):
        page.wait_for_function("""track => game.audio.currentTrack === track &&
            game.audio.chiptunePlayer.currentPlayingNode &&
            game.audio.chiptunePlayer.getCurrentTime() > .25 && peak() > .001""", arg=track)
        print("Playing", track)

    audible("level_1")
    for toggle, resume in [("#btn-music-toggle", "#btn-music-toggle"), ("#btn-pause", "#btn-resume")]:
        page.click(toggle)
        page.wait_for_function("peak() === 0")
        page.click(resume)
        audible("level_1")
    page.evaluate("game.timeLeft = 9")
    audible("stress")
    page.evaluate("game.timeLeft += 5")
    audible("level_1")
    page.keyboard.down("ArrowRight")
    page.wait_for_function("game.counts.floors > 0")
    page.keyboard.up("ArrowRight")
    page.click("#btn-pause")
    page.click("#btn-restart-level")
    assert page.evaluate("game.counts.floors === 0 && game.score === 0")
    page.evaluate("game.completeLevel()")
    audible("you_win")
    page.click("#btn-next-level")
    audible("level_2")
    page.evaluate("game.completeLevel()")
    page.click("#btn-next-level")
    page.click("#btn-skip-pacman")
    audible("level_3")
    for stage in range(4, 7):
        page.evaluate("stage => game.loadLevel(stage)", stage)
        audible(f"level_{stage}")
    page.evaluate("game.timeLeft = 0")
    audible("game_over")
    page.click("#btn-play-again")
    audible("level_1")
    page.evaluate("game.showEndScreen(true)")
    audible("you_win")
    page.click("#btn-end-menu")
    assert page.evaluate("game.state === 'menu' && !game.audio.chiptunePlayer.currentPlayingNode")
    page.evaluate(Path(__file__).with_name("motion.js").read_text())
    print("Motion and pickup checks passed")
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),
                                             args=["--enable-unsafe-swiftshader"])
        run(browser.new_page())
        browser.close()
