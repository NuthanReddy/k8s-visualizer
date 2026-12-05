import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { KokoroTTS } from "kokoro-js";
import { AutoTokenizer, StyleTextToSpeech2Model } from "@huggingface/transformers";
import { phonemize } from "phonemizer";
import { flows } from "../src/data.js";
import { buildNarrationText } from "../src/narration.js";
import { pronunciationSegments } from "./pronunciations.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, "public", "narration");
const model = "onnx-community/Kokoro-82M-v1.0-ONNX";
const voice = "af_heart";
const speed = 0.94;
const dtype = "q8";
const encoder = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
if (encoder.error || encoder.status !== 0) {
  throw new Error("Install ffmpeg and add it to PATH before generating narration.");
}
await mkdir(output, { recursive: true });
console.log(`Loading Kokoro-82M v1.0 (${dtype}, ${voice}); synthesis stays local.`);
const [network, tokenizer] = await Promise.all([
  StyleTextToSpeech2Model.from_pretrained(model, {
    dtype, device: "cpu",
    session_options: { intraOpNumThreads: 4, interOpNumThreads: 1 },
  }),
  AutoTokenizer.from_pretrained(model),
]);
const tts = new KokoroTTS(network, tokenizer);

async function toPhonemes(text) {
  const parts = [];
  for (const segment of pronunciationSegments(text)) {
    if (segment.phonemes) {
      parts.push(segment.phonemes);
      continue;
    }
    // Keep punctuation outside eSpeak so sentence boundaries survive synthesis.
    for (const part of (segment.spokenText ?? segment.text).split(/([,;:.!?]+)/)) {
      if (!part.trim()) continue;
      parts.push(/^[,;:.!?]+$/.test(part) ? part : (await phonemize(part, "en-us")).join(" "));
    }
  }
  return parts.join(" ").replaceAll("r", "ɹ").replaceAll("ʲ", "j").trim();
}

async function synthesize(text) {
  const phonemes = await toPhonemes(text);
  const { input_ids } = tts.tokenizer(phonemes, { truncation: false });
  if (input_ids.dims.at(-1) > 512) {
    const words = text.split(/\s+/);
    if (words.length < 2) throw new Error(`Cannot synthesize oversized token: ${text}`);
    const midpoint = Math.floor(words.length / 2);
    return [
      ...await synthesize(words.slice(0, midpoint).join(" ")),
      ...await synthesize(words.slice(midpoint).join(" ")),
    ];
  }
  const audio = await tts.generate_from_ids(input_ids, { voice, speed });
  if (!audio.audio.length || !audio.audio.every(Number.isFinite)) {
    throw new Error(`Kokoro produced invalid audio for: ${text}`);
  }
  return [audio];
}

const manifest = { model, voice, speed, dtype, flows: {} };
for (const flow of flows) {
  manifest.flows[flow.id] = [];
  for (let index = 0; index < flow.steps.length; index += 1) {
    const text = buildNarrationText(flow, index);
    const hash = createHash("sha256")
      .update(JSON.stringify({ text, segments: pronunciationSegments(text), model, voice, speed, dtype }))
      .digest("hex").slice(0, 16);
    const file = `${flow.id}-${index + 1}-${hash}.mp3`;
    const target = join(output, file);
    let existing = false;
    try {
      existing = (await readFile(target)).length > 0;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    if (!existing) {
      const chunks = [];
      try {
        // Short sentences avoid Kokoro's 510-phoneme truncation limit.
        for (const sentence of text.split(/(?<=[.!?])\s+/)) {
          for (const audio of await synthesize(sentence)) {
            const chunk = join(output, `.chunk-${chunks.length}.wav`);
            chunks.push(chunk);
            await audio.save(chunk);
          }
        }
        const list = join(output, ".chunks.txt");
        const temporary = join(output, `${file}.tmp.mp3`);
        try {
          await writeFile(list, chunks.map((chunk) => `file '${chunk.replaceAll("\\", "/").replaceAll("'", "'\\''")}'`).join("\n"));
          const result = spawnSync("ffmpeg", [
            "-hide_banner", "-loglevel", "error", "-y",
            "-f", "concat", "-safe", "0", "-i", list,
            "-c:a", "libmp3lame", "-b:a", "64k", temporary,
          ], { encoding: "utf8" });
          if (result.error || result.status !== 0) {
            throw new Error(`Audio encoding failed: ${result.error?.message ?? result.stderr}`);
          }
          await rename(temporary, target);
        } finally {
          await rm(list, { force: true });
          await rm(temporary, { force: true });
        }
      } finally {
        await Promise.all(chunks.map((chunk) => rm(chunk, { force: true })));
      }
    }
    manifest.flows[flow.id].push({ text, file });
    console.log(`${flow.id} ${index + 1}/${flow.steps.length}: ${existing ? "cached" : "generated"}`);
  }
}
await writeFile(join(root, "src", "narrationAssets.json"), `${JSON.stringify(manifest, null, 2)}\n`);
const files = new Set(Object.values(manifest.flows).flat().map(({ file }) => file));
for (const file of await readdir(output)) {
  const obsoleteAudio = flows.some((flow) =>
    file.startsWith(`${flow.id}-`) && /-\d+-[a-f0-9]{16}\.mp3$/.test(file) && !files.has(file),
  );
  if (obsoleteAudio || /^\.chunk-\d+\.wav$/.test(file)) {
    await rm(join(output, file));
  }
}
console.log("All step audio and the matching transcript manifest are ready.");
