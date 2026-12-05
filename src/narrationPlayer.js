export class NarrationPlayer {
  constructor(onStatus, createAudio = (url) => new Audio(url)) {
    this.onStatus = onStatus;
    this.createAudio = createAudio;
    this.audio = null;
    this.generation = 0;
    this.status = "idle";
  }

  update(status, error = "") {
    this.status = status;
    this.onStatus(status, error);
  }

  start(url) {
    this.cancel();
    const generation = this.generation;
    const audio = this.createAudio(url);
    this.audio = audio;
    const isCurrent = () => this.generation === generation;
    const fail = (message) => {
      if (!isCurrent()) return;
      this.cancel();
      this.update("error", message);
    };
    audio.onplaying = () => {
      if (isCurrent() && this.status !== "paused") this.update("speaking");
    };
    audio.onwaiting = () => {
      if (isCurrent() && this.status !== "paused") this.update("loading");
    };
    audio.onended = () => {
      if (isCurrent()) this.update("complete");
    };
    audio.onerror = () => fail("Narration audio could not load. Read the transcript or try again.");
    this.update("loading");
    this.play(audio, isCurrent, fail);
  }

  play(audio, isCurrent, fail) {
    try {
      const pending = audio.play();
      pending?.catch((error) => {
        if (!isCurrent() || (this.status === "paused" && error.name === "AbortError")) return;
        fail(`Narration could not start: ${error.message}`);
      });
    } catch (error) {
      fail(`Narration could not start: ${error.message}`);
    }
  }

  pause() {
    if (!this.audio) return;
    this.audio.pause();
    this.update("paused");
  }

  resume() {
    if (!this.audio) return;
    const generation = this.generation;
    this.update("loading");
    this.play(
      this.audio,
      () => generation === this.generation,
      (message) => {
        if (generation !== this.generation) return;
        this.cancel();
        this.update("error", message);
      },
    );
  }

  cancel() {
    this.generation += 1;
    if (!this.audio) return;
    const audio = this.audio;
    this.audio = null;
    audio.onplaying = audio.onwaiting = audio.onended = audio.onerror = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }
}
