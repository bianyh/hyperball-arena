import { stat } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import ffmpegPath from "ffmpeg-static";

const inputArg = process.argv[2];
const outputArg = process.argv[3];

if (!inputArg) {
  console.error("Usage: npm run repair:mp4 -- <input.mp4> [output.mp4]");
  process.exit(1);
}

if (!ffmpegPath) {
  console.error("ffmpeg-static is not available. Run npm install first.");
  process.exit(1);
}

const inputPath = path.resolve(inputArg);
const inputStat = await stat(inputPath).catch(() => null);

if (!inputStat?.isFile()) {
  console.error(`Input file not found: ${inputPath}`);
  process.exit(1);
}

const parsed = path.parse(inputPath);
const outputPath = path.resolve(
  outputArg ?? path.join(parsed.dir, `${parsed.name}-qq-fixed.mp4`)
);

if (inputPath.toLowerCase() === outputPath.toLowerCase()) {
  console.error("Output path must be different from the input path.");
  process.exit(1);
}

await runFfmpeg(inputPath, outputPath);
console.log(`Fixed MP4 written to: ${outputPath}`);

function runFfmpeg(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn(ffmpegPath, [
      "-y",
      "-hide_banner",
      "-i",
      inputPath,
      "-map",
      "0:v:0",
      "-map",
      "0:a:0?",
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "21",
      "-pix_fmt",
      "yuv420p",
      "-profile:v",
      "high",
      "-level",
      "4.2",
      "-r",
      "60",
      "-movflags",
      "+faststart",
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "-ar",
      "48000",
      "-ac",
      "2",
      outputPath
    ], { windowsHide: true });

    let stderr = "";
    ffmpeg.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    ffmpeg.on("error", reject);
    ffmpeg.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(stderr.trim() || `ffmpeg exited with code ${code}`));
    });
  });
}
