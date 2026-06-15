import http from "node:http";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import ffmpegPath from "ffmpeg-static";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const portArgIndex = process.argv.findIndex((item) => item === "--port");
const port = portArgIndex >= 0 ? Number(process.argv[portArgIndex + 1]) : Number(process.env.PORT ?? 5173);

const mimeTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".wasm", "application/wasm"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".mp4", "video/mp4"]
]);

const MAX_TRANSCODE_BYTES = 1024 * 1024 * 1024;

const server = http.createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
    if (request.method === "POST" && requestUrl.pathname === "/api/transcode-mp4") {
      await transcodeMp4(request, response);
      return;
    }

    const pathname = decodeURIComponent(requestUrl.pathname);
    const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const filePath = path.resolve(root, relativePath);

    if (!filePath.startsWith(root)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    const fileStat = await stat(filePath);
    if (!fileStat.isFile()) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    const body = await readFile(filePath);
    response.writeHead(200, {
      "content-type": mimeTypes.get(path.extname(filePath)) ?? "application/octet-stream",
      "cache-control": "no-store"
    });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
});

async function transcodeMp4(request, response) {
  if (!ffmpegPath) {
    response.writeHead(500, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ error: "ffmpeg-static is not available" }));
    return;
  }

  const contentLength = Number(request.headers["content-length"] ?? 0);
  if (!Number.isFinite(contentLength) || contentLength <= 0 || contentLength > MAX_TRANSCODE_BYTES) {
    response.writeHead(413, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ error: "recording is too large to transcode" }));
    return;
  }

  const tempDir = await mkdtemp(path.join(os.tmpdir(), "hyperball-"));
  const inputPath = path.join(tempDir, "input.recording");
  const outputPath = path.join(tempDir, "output.mp4");

  try {
    await writeRequestBody(request, inputPath);
    await runFfmpeg(inputPath, outputPath);
    const fileStat = await stat(outputPath);
    response.writeHead(200, {
      "content-type": "video/mp4",
      "content-length": String(fileStat.size),
      "cache-control": "no-store"
    });
    await streamFile(outputPath, response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "MP4 transcode failed";
    response.writeHead(500, { "content-type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ error: message }));
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

function writeRequestBody(request, filePath) {
  return new Promise((resolve, reject) => {
    let received = 0;
    const output = createWriteStream(filePath);
    request.on("data", (chunk) => {
      received += chunk.length;
      if (received > MAX_TRANSCODE_BYTES) {
        request.destroy(new Error("recording is too large to transcode"));
      }
    });
    request.on("error", reject);
    output.on("error", reject);
    output.on("finish", resolve);
    request.pipe(output);
  });
}

function runFfmpeg(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn(ffmpegPath, [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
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

function streamFile(filePath, response) {
  return new Promise((resolve, reject) => {
    const stream = createReadStream(filePath);
    stream.on("error", reject);
    response.on("error", reject);
    response.on("finish", resolve);
    stream.pipe(response);
  });
}

server.listen(port, "0.0.0.0", () => {
  console.log(`HyperBall Arena running at http://127.0.0.1:${port}`);
});
