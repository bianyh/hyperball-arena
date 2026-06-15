import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const port = Number(process.env.VERIFY_PORT ?? (5300 + Math.floor(Math.random() * 1000)));
const url = `http://127.0.0.1:${port}`;
const artifactsDir = new URL("../artifacts/", import.meta.url);

async function main() {
  await mkdir(artifactsDir, { recursive: true });
  const server = spawn(process.execPath, ["scripts/server.mjs", "--port", String(port)], {
    stdio: "ignore"
  });

  try {
    await waitForServer(url);
    const browser = await chromium.launch({
      executablePath: findBrowserExecutable(),
      args: [
        "--no-sandbox",
        "--disable-gpu",
        "--disable-crash-reporter",
        "--disable-breakpad"
      ]
    });
    const viewports = [
      { name: "desktop", width: 1280, height: 900 },
      { name: "mobile", width: 390, height: 844 }
    ];

    for (const viewport of viewports) {
      const page = await browser.newPage({ viewport, acceptDownloads: true });
      await page.goto(url, { waitUntil: "networkidle" });
      await page.waitForSelector(".capture-canvas");
      await verifyHighlightCard(page, viewport.name);
      await verifyViralMatchups(page, viewport.name);
      await verifyViralPool(page, viewport.name);
      await verifyScout(page, viewport.name);
      await verifyRecordingTracks(page, viewport.name);
      await page.waitForTimeout(3200);
      const first = await sampleCanvas(page);
      await page.waitForTimeout(1200);
      const second = await sampleCanvas(page);
      await safeClick(page, "#posterButton");
      await saveGeneratedPoster(page, fileURLToPath(new URL(`${viewport.name}-cover.png`, artifactsDir)), viewport.name);
      await page.screenshot({ path: fileURLToPath(new URL(`${viewport.name}.png`, artifactsDir)), timeout: 60_000 });

      if (first.average < 16 || first.unique < 24) {
        throw new Error(`${viewport.name} canvas looks blank: average=${first.average}, unique=${first.unique}`);
      }
      if (second.diffFromFirst < 2.4) {
        throw new Error(`${viewport.name} canvas is not visibly moving: diff=${second.diffFromFirst}`);
      }
      await page.close();
    }
    await captureCharacterDuel(browser, "shinobu", "saber", "shinobu-saber-duel.png");
    await captureCharacterDuel(browser, "saber", "shinobu", "saber-shinobu-duel.png");
    await captureCharacterDuel(browser, "murasame", "misaka", "murasame-misaka-duel.png");
    await captureCharacterDuel(browser, "mitsuri", "mikasa", "mitsuri-mikasa-duel.png");
    await captureCharacterDuel(browser, "shiki", "kurumi", "shiki-kurumi-duel.png");
    await captureCharacterDuel(browser, "madoka", "robin", "madoka-robin-duel.png");
    await captureCharacterDuel(browser, "nami", "rem", "nami-rem-duel.png");
    await verifyReplayUrlParams(browser);
    await verifyScoutQueueRecording(browser);
    await verifyViralPoolQueueRecording(browser);
    await verifyAutoStoppedRecording(browser);
    await browser.close();
    console.log("Browser verification passed");
    console.log("Artifacts written to artifacts/");
  } finally {
    server.kill();
  }
}

async function verifyViralMatchups(page, name) {
  await page.waitForFunction(() => {
    const options = Array.from(document.querySelectorAll(".preset-option"));
    return options.length >= 4
      && options.every((option) => option.querySelectorAll("small span").length >= 2)
      && document.querySelector("#presetCard") instanceof HTMLElement
      ? true
      : false;
  }, { timeout: 5000 });
  await safeClick(page, ".preset-option:nth-child(1)");
  const handle = await page.waitForFunction(() => {
    const matchup = window.__lastViralMatchup;
    const scout = window.__lastScoutResult;
    const selectedPreset = document.querySelector(".preset-option.selected");
    const selectedScout = document.querySelector(".scout-option.selected");
    const left = document.querySelector("#leftSelect");
    const right = document.querySelector("#rightSelect");
    return matchup?.count >= 4
      && matchup.selectedIndex === 0
      && matchup.matchup?.leftId === "shinobu"
      && matchup.matchup?.rightId === "saber"
      && left instanceof HTMLSelectElement
      && right instanceof HTMLSelectElement
      && left.value === "shinobu"
      && right.value === "saber"
      && scout?.candidates?.length === 24
      && Array.isArray(scout.selected?.tags)
      && scout.selected.tags.length >= 1
      && selectedPreset instanceof HTMLElement
      && selectedPreset.textContent.includes("紫藤毒对圣剑局")
      && selectedScout instanceof HTMLElement
      ? { matchup, scout }
      : false;
  }, { timeout: 5000 });
  const result = await handle.jsonValue();
  if (result.matchup.count < 4 || result.scout.candidates.length !== 24) {
    throw new Error(`${name} viral matchup preset did not run scout candidates`);
  }
  await verifyHighlightCard(page, `${name}-viral-preset`);
}

async function verifyViralPool(page, name) {
  await safeClick(page, "#poolButton");
  const handle = await page.waitForFunction(() => {
    const pool = window.__lastViralPool;
    const scout = window.__lastScoutResult;
    const card = document.querySelector("#poolCard");
    const title = document.querySelector("#poolTitle")?.textContent?.trim() ?? "";
    const detail = document.querySelector("#poolDetail")?.textContent?.trim() ?? "";
    const options = Array.from(document.querySelectorAll(".pool-option"));
    const selectedOption = document.querySelector(".pool-option.selected");
    const copyButton = document.querySelector("#copyPoolButton");
    const recordButton = document.querySelector("#recordPoolButton");
    return pool?.matchupCount >= 4
      && pool.runsPerMatchup >= 10
      && Array.isArray(pool.picks)
      && pool.picks.length >= 4
      && pool.uniqueMatchupCount >= Math.min(4, pool.picks.length)
      && pool.selectedIndex === 0
      && pool.picks.every((pick) => pick.matchup?.leftId
        && pick.matchup?.rightId
        && typeof pick.matchup.votePrompt === "string"
        && pick.matchup.votePrompt.length >= 6
        && pick.candidate?.score >= 0
        && pick.candidate?.score <= 100
        && Array.isArray(pick.candidate.tags)
        && pick.candidate.tags.length >= 1
        && Array.isArray(pick.groupCandidates)
        && pick.groupCandidates.length === pool.runsPerMatchup)
      && scout?.selected?.seed === pool.picks[0].candidate.seed
      && scout?.candidates?.length === pool.runsPerMatchup
      && options.length === pool.picks.length
      && options.every((option) => option.querySelectorAll(".pool-tags span").length >= 2)
      && selectedOption instanceof HTMLElement
      && selectedOption.textContent.includes("#1")
      && copyButton instanceof HTMLButtonElement
      && recordButton instanceof HTMLButtonElement
      && recordButton.textContent.includes("连录")
      && card instanceof HTMLElement
      && !card.classList.contains("is-hidden")
      && title.includes("扫描")
      && detail.includes("覆盖")
      && detail.includes("/100")
      && detail.includes("？")
      ? pool
      : false;
  }, { timeout: 5000 });
  const pool = await handle.jsonValue();
  await safeClick(page, "[data-pool-index=\"1\"]");
  const switched = await page.waitForFunction((previousSeed) => {
    const pool = window.__lastViralPool;
    const scout = window.__lastScoutResult;
    const selectedOption = document.querySelector(".pool-option.selected");
    const left = document.querySelector("#leftSelect");
    const right = document.querySelector("#rightSelect");
    const pick = pool?.picks?.[1];
    return pick
      && pool.selectedIndex === 1
      && scout?.selected?.seed === pick.candidate.seed
      && left instanceof HTMLSelectElement
      && right instanceof HTMLSelectElement
      && left.value === pick.matchup.leftId
      && right.value === pick.matchup.rightId
      && selectedOption instanceof HTMLElement
      && selectedOption.textContent.includes("#2")
      ? pool
      : false;
  }, pool.picks[0].candidate.seed, { timeout: 5000 });
  const switchedPool = await switched.jsonValue();
  if (switchedPool.selectedIndex !== 1) {
    throw new Error(`${name} viral pool pick switching failed`);
  }
  await verifyHighlightCard(page, `${name}-viral-pool`);
}

async function captureCharacterDuel(browser, leftId, rightId, fileName) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector(".capture-canvas");
  await page.selectOption("#leftSelect", leftId);
  await page.selectOption("#rightSelect", rightId);
  await verifyHighlightCard(page, `${leftId}-${rightId}`);
  await page.waitForTimeout(2600);
  const sample = await sampleCanvas(page);
  if (sample.average < 16 || sample.unique < 24) {
    throw new Error(`${leftId}-${rightId} duel canvas looks blank: average=${sample.average}, unique=${sample.unique}`);
  }
  await page.screenshot({ path: fileURLToPath(new URL(fileName, artifactsDir)), timeout: 60_000 });
  await page.close();
}

async function verifyReplayUrlParams(browser) {
  const seed = 123456789;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await page.goto(`${url}?left=shinobu&right=saber&seed=${seed}&duration=5`, { waitUntil: "networkidle" });
  await page.waitForSelector(".capture-canvas");
  const state = await page.waitForFunction((expectedSeed) => {
    const left = document.querySelector("#leftSelect");
    const right = document.querySelector("#rightSelect");
    const title = document.querySelector("#matchTitle")?.textContent?.trim() ?? "";
    const initial = window.__lastInitialMatchParams;
    return left instanceof HTMLSelectElement
      && right instanceof HTMLSelectElement
      && left.value === "shinobu"
      && right.value === "saber"
      && title.includes("蝴蝶忍")
      && title.includes("Saber")
      && initial?.leftId === "shinobu"
      && initial?.rightId === "saber"
      && initial?.seed === expectedSeed
      && initial?.hasSeed === true
      && initial?.duration === 5
      && document.querySelector(".duration-option.selected")?.textContent?.includes("5s")
      ? { left: left.value, right: right.value, title, initial }
      : false;
  }, seed, { timeout: 5000 });
  const result = await state.jsonValue();
  if (result.initial.seed !== seed) {
    throw new Error(`replay URL seed was not loaded: ${result.initial.seed}`);
  }
  await safeClick(page, ".duration-option[data-duration=\"15\"]");
  const durationSwitch = await page.waitForFunction(() => {
    const selected = document.querySelector(".duration-option.selected")?.textContent ?? "";
    return selected.includes("15s") ? selected : false;
  }, { timeout: 5000 });
  const selectedDuration = await durationSwitch.jsonValue();
  if (!selectedDuration.includes("15s")) {
    throw new Error(`duration preset did not switch to 15s: ${selectedDuration}`);
  }
  await verifyHighlightCard(page, "replay-url");
  await page.close();
}

async function verifyHighlightCard(page, name) {
  await page.waitForFunction(() => {
    const title = document.querySelector("#highlightTitle")?.textContent?.trim() ?? "";
    const detail = document.querySelector("#highlightDetail")?.textContent?.trim() ?? "";
    const score = document.querySelector("#scoreStat")?.textContent?.trim() ?? "";
    const hook = document.querySelector("#hookStat")?.textContent?.trim() ?? "";
    const hp = document.querySelector("#hpStat")?.textContent?.trim() ?? "";
    return title.includes("爆点指数")
      && detail.includes("爆点指数")
      && score.includes("/100")
      && hook.length >= 6
      && hp.includes("/");
  }, { timeout: 5000 });
  const visible = await page.locator(".highlight-card").isVisible();
  if (!visible) {
    throw new Error(`${name} highlight card is not visible`);
  }
}

async function verifyRecordingTracks(page, name) {
  await safeClick(page, "#recordButton");
  const handle = await page.waitForFunction(() => {
    const counts = window.__lastRecordingTrackCounts;
    return counts && counts.video >= 1 && counts.audio >= 1 ? counts : false;
  }, { timeout: 5000 });
  const counts = await handle.jsonValue();
  if (counts.video < 1 || counts.audio < 1) {
    throw new Error(`${name} recording stream is missing tracks: audio=${counts.audio}, video=${counts.video}`);
  }
  await safeClick(page, "#recordButton");
  await page.waitForFunction(() => {
    const poster = document.querySelector("#posterButton");
    const record = document.querySelector("#recordButton");
    return poster instanceof HTMLButtonElement
      && !poster.disabled
      && record instanceof HTMLButtonElement
      && record.textContent?.includes("录制");
  }, { timeout: 5000 });
}

async function verifyScout(page, name) {
  await safeClick(page, "#scoutButton");
  const handle = await page.waitForFunction(() => {
    const result = window.__lastScoutResult;
    if (!result || !Array.isArray(result.candidates) || !result.selected) {
      return false;
    }
    const card = document.querySelector("#scoutCard");
    const title = document.querySelector("#scoutTitle")?.textContent?.trim() ?? "";
    const detail = document.querySelector("#scoutDetail")?.textContent?.trim() ?? "";
    const options = Array.from(document.querySelectorAll(".scout-option"));
    return result.candidates.length === 24
      && result.selected.score >= 0
      && result.selected.score <= 100
      && typeof result.selectedIndex === "number"
      && Array.isArray(result.recordedSeeds)
      && Array.isArray(result.selected.tags)
      && result.selected.tags.length >= 1
      && result.candidates.every((candidate) => typeof candidate.seed === "number"
        && candidate.score >= 0
        && candidate.score <= 100
        && Array.isArray(candidate.tags)
        && candidate.tags.length >= 1)
      && result.candidates[0].score === result.selected.score
      && options.length === 5
      && options.every((option) => option.querySelectorAll(".scout-tags span").length >= 1)
      && options[0].classList.contains("selected")
      && card instanceof HTMLElement
      && !card.classList.contains("is-hidden")
      && title.includes("当前爆点")
      && detail.includes("最高")
      ? result
      : false;
  }, { timeout: 5000 });
  const result = await handle.jsonValue();
  if (result.candidates.length !== 24) {
    throw new Error(`${name} scout should rank 24 candidates`);
  }
  await safeClick(page, ".scout-option:nth-child(2)");
  const switched = await page.waitForFunction((previousSeed) => {
    const result = window.__lastScoutResult;
    const selectedOption = document.querySelector(".scout-option.selected");
    return result?.selected?.seed !== previousSeed
      && selectedOption instanceof HTMLElement
      && selectedOption.dataset.scoutIndex === "1"
      ? result
      : false;
  }, result.selected.seed, { timeout: 5000 });
  const switchedResult = await switched.jsonValue();
  if (switchedResult.selected.seed === result.selected.seed) {
    throw new Error(`${name} scout candidate switching did not change the selected seed`);
  }
  await verifyHighlightCard(page, `${name}-scouted`);
}

async function verifyScoutQueueRecording(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await page.goto(`${url}?left=shinobu&right=saber&seed=123456789&duration=5&pressureBoost=1`, { waitUntil: "networkidle" });
  await page.waitForSelector(".capture-canvas");
  await verifyHighlightCard(page, "scout-queue");
  await verifyScout(page, "scout-queue");
  await safeClick(page, ".scout-option:nth-child(1)");
  await page.waitForFunction(() => {
    const result = window.__lastScoutResult;
    const selectedOption = document.querySelector(".scout-option.selected");
    return result?.selectedIndex === 0
      && selectedOption instanceof HTMLElement
      && selectedOption.dataset.scoutIndex === "0"
      ? true
      : false;
  }, { timeout: 5000 });
  const before = await page.evaluate(() => window.__lastScoutResult);
  await safeClick(page, "#recordScoutButton");
  await page.waitForFunction(() => {
    const finished = window.__lastArenaFinished;
    return finished?.highlight?.finished === true;
  }, undefined, { timeout: 240_000 });
  const readyHandle = await page.waitForFunction(() => {
    const ready = window.__lastRecordingReady;
    const scout = window.__lastScoutRecording;
    const queue = window.__lastScoutQueueState;
    const assets = window.__recordingAssets;
    const recorded = document.querySelectorAll(".scout-option.recorded, .scout-option[data-recorded=\"true\"]").length;
    const assetItems = document.querySelectorAll(".asset-item").length;
    const assetRanks = document.querySelectorAll(".asset-rank-item").length;
    const assetActions = document.querySelectorAll(".asset-link[download], .asset-replay[href*=\"seed=\"], .asset-sidecar[download], .asset-copy[data-copy-asset], .asset-copy[data-copy-subtitle], .asset-copy[data-copy-platform]").length;
    const scheduleButton = document.querySelector("#copyScheduleButton")?.textContent ?? "";
    return ready?.autoStopped === true
      && ready.size > 50_000
      && scout?.fileName === ready.fileName
      && Array.isArray(assets)
      && assets.length >= 1
      && assets[0].fileName === ready.fileName
      && assets[0].publishText.includes("精选标签")
      && assets[0].publishText.includes("发布建议")
      && assets[0].publishText.includes("推荐标题")
      && assets[0].publishText.includes("剪辑点")
      && assets[0].publishText.includes("复现链接")
      && typeof assets[0].publishPlan?.title === "string"
      && assets[0].publishPlan.title.length >= 6
      && typeof assets[0].publishPlan?.score === "number"
      && assets[0].publishPlan.score >= 0
      && typeof assets[0].platformPack?.douyin === "string"
      && assets[0].platformPack.douyin.includes("#二次元头像球")
      && Array.isArray(assets[0].platformPack?.titleVariants)
      && assets[0].platformPack.titleVariants.length >= 3
      && typeof assets[0].publishUrl === "string"
      && assets[0].publishUrl.startsWith("blob:")
      && typeof assets[0].subtitleText === "string"
      && assets[0].subtitleText.includes("-->")
      && assets[0].subtitleText.includes("1\n")
      && typeof assets[0].subtitleUrl === "string"
      && assets[0].subtitleUrl.startsWith("blob:")
      && typeof assets[0].metadataUrl === "string"
      && assets[0].metadataUrl.startsWith("blob:")
      && Array.isArray(assets[0].clipMoments)
      && assets[0].clipMoments.length >= 1
      && typeof assets[0].replayUrl === "string"
      && assets[0].replayUrl.includes("left=shinobu")
      && assets[0].replayUrl.includes("right=saber")
      && assets[0].replayUrl.includes(`seed=${scout.seed}`)
      && assets[0].replayUrl.includes("duration=5")
      && assets[0].seed === scout.seed
      && ready.replayUrl === assets[0].replayUrl
      && Array.isArray(scout.tags)
      && scout.tags.length >= 1
      && queue?.recordedCount >= 1
      && queue?.selectedIndex !== scout.index
      && recorded >= 1
      && assetItems >= 1
      && assetRanks >= 1
      && scheduleButton.includes("复制发布排期")
      && assetActions >= 8
      ? { ready, scout, queue, recorded, assets }
      : false;
  }, undefined, { timeout: 260_000 });
  const result = await readyHandle.jsonValue();
  if (!result.ready.fileName.includes("pick-") || !result.ready.fileName.includes("pre-")) {
    throw new Error(`scout recording file name is missing queue fields: ${result.ready.fileName}`);
  }
  const tagSlugs = ["high-dmg", "heavy-hit", "combo", "chase", "comeback", "fast-ko", "dense-hit", "collision", "clear-win", "tight"];
  if (!tagSlugs.some((slug) => result.ready.fileName.includes(slug))) {
    throw new Error(`scout recording file name is missing tag slug: ${result.ready.fileName}`);
  }
  if (before.selected.seed === result.queue.recordedSeeds[0] && result.queue.selectedIndex === before.selectedIndex) {
    throw new Error("scout queue did not advance after recording");
  }
  if (!result.assets[0].url || !result.assets[0].url.startsWith("blob:")) {
    throw new Error("recording asset library did not keep a downloadable blob URL");
  }
  const sidecars = await page.evaluate(async () => {
    const asset = window.__recordingAssets?.[0];
    if (!asset) {
      return null;
    }
    const publishText = await fetch(asset.publishUrl).then((response) => response.text());
    const subtitleText = await fetch(asset.subtitleUrl).then((response) => response.text());
    const metadata = await fetch(asset.metadataUrl).then((response) => response.json());
    return { publishText, subtitleText, metadata };
  });
  if (!sidecars?.publishText?.includes("精选标签") || !sidecars.subtitleText.includes("-->") || sidecars.metadata?.source?.kind !== "scout" || !sidecars.metadata?.publishPlan?.title || !sidecars.metadata?.platformPack?.douyin) {
    throw new Error("recording asset sidecar files are incomplete");
  }
  await page.close();
}

async function verifyViralPoolQueueRecording(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await page.goto(`${url}?duration=5&pressureBoost=1`, { waitUntil: "networkidle" });
  await page.waitForSelector(".capture-canvas");
  await verifyHighlightCard(page, "viral-pool-queue");
  await safeClick(page, "#poolButton");
  const beforeHandle = await page.waitForFunction(() => {
    const pool = window.__lastViralPool;
    return pool?.picks?.length >= 4 && pool.selectedIndex === 0 ? pool : false;
  }, { timeout: 5000 });
  const before = await beforeHandle.jsonValue();
  await safeClick(page, "#recordPoolButton");
  await page.waitForFunction(() => {
    const finished = window.__lastArenaFinished;
    return finished?.highlight?.finished === true;
  }, undefined, { timeout: 240_000 });
  const readyHandle = await page.waitForFunction((firstSeed) => {
    const ready = window.__lastRecordingReady;
    const pool = window.__lastViralPool;
    const assets = window.__recordingAssets;
    const recorded = document.querySelectorAll(".pool-option.recorded, .pool-option[data-recorded=\"true\"]").length;
    const assetRanks = document.querySelectorAll(".asset-rank-item").length;
    return ready?.autoStopped === true
      && ready.size > 50_000
      && ready.fileName.includes("pool-")
      && ready.poolIndex === 0
      && Array.isArray(pool?.recordedKeys)
      && pool.recordedCount >= 1
      && pool.selectedIndex !== 0
      && pool.autoRecording === true
      && pool.picks?.[0]?.candidate?.seed === firstSeed
      && pool.picks?.[pool.selectedIndex]?.candidate?.seed !== firstSeed
      && Array.isArray(assets)
      && assets.length >= 1
      && assets[0].fileName === ready.fileName
      && assets[0].poolIndex === 0
      && assets[0].publishText.includes("素材池：#1")
      && assets[0].publishText.includes("发布建议")
      && assets[0].publishText.includes("推荐标题")
      && assets[0].publishText.includes("剪辑点")
      && assets[0].publishText.includes("复现链接")
      && typeof assets[0].publishPlan?.title === "string"
      && assets[0].publishPlan.title.length >= 6
      && typeof assets[0].publishPlan?.score === "number"
      && assets[0].publishPlan.score >= 0
      && typeof assets[0].platformPack?.douyin === "string"
      && Array.isArray(assets[0].platformPack?.titleVariants)
      && assets[0].platformPack.titleVariants.length >= 3
      && typeof assets[0].publishUrl === "string"
      && assets[0].publishUrl.startsWith("blob:")
      && typeof assets[0].subtitleText === "string"
      && assets[0].subtitleText.includes("-->")
      && assets[0].subtitleText.includes("1\n")
      && typeof assets[0].subtitleUrl === "string"
      && assets[0].subtitleUrl.startsWith("blob:")
      && typeof assets[0].metadataUrl === "string"
      && assets[0].metadataUrl.startsWith("blob:")
      && Array.isArray(assets[0].clipMoments)
      && assets[0].clipMoments.length >= 1
      && assetRanks >= 1
      && recorded >= 1
      ? { ready, pool, assets, recorded }
      : false;
  }, before.picks[0].candidate.seed, { timeout: 180_000 });
  const result = await readyHandle.jsonValue();
  if (result.pool.selectedIndex === 0) {
    throw new Error("viral pool queue did not advance after recording");
  }
  if (!result.assets[0].url || !result.assets[0].url.startsWith("blob:")) {
    throw new Error("viral pool recording asset did not keep a downloadable blob URL");
  }
  const sidecars = await page.evaluate(async () => {
    const asset = window.__recordingAssets?.[0];
    if (!asset) {
      return null;
    }
    const publishText = await fetch(asset.publishUrl).then((response) => response.text());
    const subtitleText = await fetch(asset.subtitleUrl).then((response) => response.text());
    const metadata = await fetch(asset.metadataUrl).then((response) => response.json());
    return { publishText, subtitleText, metadata };
  });
  if (!sidecars?.publishText?.includes("素材池：#1") || !sidecars.subtitleText.includes("-->") || sidecars.metadata?.source?.kind !== "viral-pool" || !sidecars.metadata?.publishPlan?.title || !sidecars.metadata?.platformPack?.douyin) {
    throw new Error("viral pool recording sidecar files are incomplete");
  }
  await safeClick(page, "#recordPoolButton");
  await page.close();
}

async function verifyAutoStoppedRecording(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await page.goto(`${url}?duration=5&pressureBoost=1`, { waitUntil: "networkidle" });
  await page.waitForSelector(".capture-canvas");
  await page.selectOption("#leftSelect", "saber");
  await page.selectOption("#rightSelect", "shinobu");
  await verifyHighlightCard(page, "auto-stop");
  await safeClick(page, "#recordButton");
  await page.waitForFunction(() => {
    const finished = window.__lastArenaFinished;
    return finished?.highlight?.finished === true && typeof finished.reason === "string";
  }, undefined, { timeout: 240_000 });
  const readyHandle = await page.waitForFunction(() => {
    const ready = window.__lastRecordingReady;
    return ready?.autoStopped === true && ready.size > 50_000 ? ready : false;
  }, undefined, { timeout: 260_000 });
  const ready = await readyHandle.jsonValue();
  const enabled = await page.locator("#downloadButton[aria-disabled=\"false\"]").count();
  if (enabled !== 1) {
    throw new Error("auto-stopped recording did not enable the download button");
  }
  if (!ready.fileName.includes(".mp4") || !ready.fileName.includes("score-") || !ready.fileName.includes("dmg-") || !ready.fileName.includes("combo-")) {
    throw new Error(`auto-stopped recording file name is missing highlight fields: ${ready.fileName}`);
  }
  const reason = await page.evaluate(() => window.__lastAutoStopReason);
  if (typeof reason !== "string" || reason.length === 0) {
    throw new Error("auto-stopped recording reason was not captured");
  }
  await page.close();
}

async function saveGeneratedPoster(page, outPath, name) {
  const dataUrl = await page.waitForFunction(() => {
    const value = window.__lastPosterDataUrl;
    return typeof value === "string" && value.startsWith("data:image/png") ? value : false;
  }, { timeout: 15000 });
  const value = await dataUrl.jsonValue();
  const [, base64] = value.split(",");
  const buffer = Buffer.from(base64, "base64");
  if (buffer.byteLength < 50_000) {
    throw new Error(`${name} poster PNG looks too small: ${buffer.byteLength}`);
  }
  await writeFile(outPath, buffer);
}

async function safeClick(page, selector) {
  await page.waitForFunction((targetSelector) => document.querySelector(targetSelector) instanceof HTMLElement, selector, { timeout: 20_000 });
  await page.evaluate((targetSelector) => {
    const element = document.querySelector(targetSelector);
    if (!(element instanceof HTMLElement)) {
      throw new Error(`Missing clickable element: ${targetSelector}`);
    }
    element.scrollIntoView({ block: "center", inline: "center" });
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
  }, selector);
}

function findBrowserExecutable() {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
  ].filter(Boolean);
  return candidates.find((candidate) => existsSync(candidate));
}

async function waitForServer(target) {
  const started = Date.now();
  while (Date.now() - started < 30_000) {
    try {
      const response = await fetch(target);
      if (response.ok) {
        return;
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
  throw new Error(`Server did not start at ${target}`);
}

async function sampleCanvas(page) {
  return page.evaluate(() => {
    const canvas = document.querySelector(".capture-canvas");
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error("capture canvas not found");
    }
    const probe = document.createElement("canvas");
    probe.width = 90;
    probe.height = 160;
    const ctx = probe.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      throw new Error("2D probe context unavailable");
    }
    ctx.drawImage(canvas, 0, 0, probe.width, probe.height);
    const image = ctx.getImageData(0, 0, probe.width, probe.height).data;
    let total = 0;
    const colors = new Set();
    for (let index = 0; index < image.length; index += 16) {
      const r = image[index];
      const g = image[index + 1];
      const b = image[index + 2];
      total += (r + g + b) / 3;
      colors.add(`${r >> 4}-${g >> 4}-${b >> 4}`);
    }
    const average = total / (image.length / 16);
    const key = "__lastCanvasSample";
    const previous = window[key];
    window[key] = Array.from(image);
    let diffFromFirst = 99;
    if (previous) {
      let diff = 0;
      for (let index = 0; index < image.length; index += 64) {
        diff += Math.abs(image[index] - previous[index]);
        diff += Math.abs(image[index + 1] - previous[index + 1]);
        diff += Math.abs(image[index + 2] - previous[index + 2]);
      }
      diffFromFirst = diff / (image.length / 64) / 3;
    }
    return { average, unique: colors.size, diffFromFirst };
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
