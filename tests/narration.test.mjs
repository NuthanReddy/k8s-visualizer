import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { flows } from "../src/data.js";
import { buildNarrationText } from "../src/narration.js";
import { NarrationPlayer } from "../src/narrationPlayer.js";
import { pronunciationSegments, pronunciations } from "../scripts/pronunciations.mjs";

test("technical pronunciations cover compounds and plurals without changing the transcript", () => {
  const text = "Kubernetes: kubectl, kubelet, etcd, HTTPS APIs, ClusterIP and EndpointSlices.";
  const segments = pronunciationSegments(text);
  assert.equal(segments.map((segment) => segment.text).join(""), text);
  const overrides = segments.filter((segment) => segment.phonemes);
  assert.deepEqual(overrides.map((segment) => segment.text),
    ["Kubernetes", "kubectl", "kubelet", "etcd", "HTTPS", "APIs", "ClusterIP", "EndpointSlices"]);
  assert.equal(overrides[0].phonemes, "kˌuːbɚnˈɛtiːz");
  assert.equal(overrides[3].phonemes, "ˈɛt siː diː");
  assert.equal(overrides[4].phonemes, pronunciations.HTTPS);
});

test("pronunciation matching is case insensitive and does not replace substrings", () => {
  const text = "KUBERNETES uses kube-apiserver, not APIary or IPAddress.";
  const segments = pronunciationSegments(text);
  assert.equal(segments.map((segment) => segment.text).join(""), text);
  assert.deepEqual(segments.filter((segment) => segment.phonemes).map((segment) => segment.text),
    ["KUBERNETES", "kube-apiserver"]);
});

test("API fields and runtime operations are spoken as words without rewriting code", () => {
  const text = "RunPodSandbox, apiVersion, restartCount, ownerReferences and AAAA.";
  const segments = pronunciationSegments(text);
  assert.equal(segments.map((segment) => segment.text).join(""), text);
  assert.deepEqual(segments.filter((segment) => segment.spokenText).map((segment) => segment.spokenText),
    ["run pod sandbox", "A P I version", "restart count", "owner references"]);
  assert.equal(segments.find((segment) => segment.text === "AAAA").phonemes, pronunciations.AAAA);
});
function setupPlayer() {
  const audio = [];
  const statuses = [];
  const player = new NarrationPlayer(
    (status, error) => statuses.push({ status, error }),
    (url) => {
      const item = {
        url, plays: 0, pauses: 0, loads: 0,
        play() { this.plays += 1; return Promise.resolve(); },
        pause() { this.pauses += 1; },
        load() { this.loads += 1; },
        removeAttribute(name) { assert.equal(name, "src"); this.removed = true; },
      };
      audio.push(item);
      return item;
    },
  );
  return { player, audio, statuses };
}

test("audio starts only on request and pause/resume keeps the current clip", () => {
  const { player, audio } = setupPlayer();
  assert.equal(audio.length, 0);
  player.start("step.mp3");
  assert.equal(player.status, "loading");
  audio[0].onplaying();
  assert.equal(player.status, "speaking");
  player.pause();
  assert.equal(player.status, "paused");
  audio[0].onplaying();
  assert.equal(player.status, "paused", "queued playing events must not undo a pause");
  player.resume();
  assert.equal(audio.length, 1);
  assert.equal(audio[0].plays, 2);
  audio[0].onplaying();
  audio[0].onended();
  assert.equal(player.status, "complete");
});

test("step replacement aborts old playback and ignores its queued events", () => {
  const { player, audio } = setupPlayer();
  player.start("first.mp3");
  const staleEnd = audio[0].onended;
  const staleError = audio[0].onerror;
  player.start("second.mp3");
  assert.equal(audio[0].pauses, 1);
  assert.equal(audio[0].loads, 1);
  assert.equal(audio[0].removed, true);
  staleEnd();
  staleError();
  assert.equal(player.status, "loading");
  audio[1].onplaying();
  assert.equal(player.status, "speaking");
  player.cancel();
  assert.equal(player.audio, null);
  assert.equal(audio[1].removed, true);
});

test("loading failures and denied playback report an actionable error", async () => {
  const { player, audio, statuses } = setupPlayer();
  player.start("missing.mp3");
  audio[0].onerror();
  assert.equal(player.status, "error");
  assert.match(statuses.at(-1).error, /could not load/);
  player.start("denied.mp3");
  audio[1].play = () => Promise.reject(new Error("Permission denied"));
  player.pause();
  player.resume();
  await Promise.resolve();
  assert.equal(player.status, "error");
  assert.match(statuses.at(-1).error, /Permission denied/);
});

test("a canceled play promise cannot fail the replacement step", async () => {
  const { player, audio } = setupPlayer();
  player.start("first.mp3");
  let reject;
  audio[0].play = () => new Promise((_, rejectPlay) => { reject = rejectPlay; });
  player.pause();
  player.resume();
  player.start("second.mp3");
  reject(new Error("Old request aborted"));
  await Promise.resolve();
  assert.equal(player.status, "loading");
  assert.equal(player.audio, audio[1]);
});

test("every step ships nonempty audio matching the complete current transcript", async () => {
  const manifest = JSON.parse(await readFile(new URL("../src/narrationAssets.json", import.meta.url), "utf8"));
  assert.equal(manifest.model, "onnx-community/Kokoro-82M-v1.0-ONNX");
  for (const flow of flows) {
    assert.equal(manifest.flows[flow.id].length, flow.steps.length);
    for (let index = 0; index < flow.steps.length; index += 1) {
      const asset = manifest.flows[flow.id][index];
      assert.equal(asset.text, buildNarrationText(flow, index));
      assert.match(asset.file, /^[a-z0-9-]+\.mp3$/);
      const audio = await readFile(new URL(`../public/narration/${asset.file}`, import.meta.url));
      assert.ok(audio.length > 10_000, `${flow.id} step ${index + 1} has audio`);
      assert.ok(audio.subarray(0, 3).equals(Buffer.from("ID3")) ||
        (audio[0] === 0xff && (audio[1] & 0xe0) === 0xe0), "valid MP3 header");
    }
  }
});
