import { readFile, stat } from "node:fs/promises";
import { fighters, createMatch } from "../dist/game/roster.js";
import { HyperBallArena } from "../dist/game/arena.js";

const requiredFiles = [
  "index.html",
  "ASSETS.md",
  "src/styles.css",
  "scripts/server.mjs",
  "dist/standalone.js",
  "dist/game/arena.js",
  "dist/game/roster.js"
];

for (const file of requiredFiles) {
  await readFile(file);
}

assert(typeof HyperBallArena === "function", "HyperBallArena export is missing");
assert(typeof createMatch === "function", "createMatch export is missing");
assert(fighters.length >= 12, "expanded roster should include Shinobu, Saber, and ten requested new fighters");

const requiredFighters = ["shinobu", "saber", "murasame", "misaka", "mitsuri", "mikasa", "shiki", "kurumi", "madoka", "robin", "nami", "rem"];
const assetNotes = await readFile("ASSETS.md", "utf8");
for (const id of requiredFighters) {
  const fighter = fighters.find((item) => item.id === id);
  assert(Boolean(fighter), `${id} fighter is missing`);
  const avatarSrc = fighter?.avatar?.image?.src;
  assert(Boolean(avatarSrc), `${id} must use a local face avatar image`);
  assert(assetNotes.includes(avatarSrc.replace(/^\//, "")), `${id} asset source record is missing`);
}

const shinobu = fighters.find((fighter) => fighter.id === "shinobu");
const saber = fighters.find((fighter) => fighter.id === "saber");
const murasame = fighters.find((fighter) => fighter.id === "murasame");
const misaka = fighters.find((fighter) => fighter.id === "misaka");
const mitsuri = fighters.find((fighter) => fighter.id === "mitsuri");
assert(shinobu?.mechanic === "wisteria-poison", "Shinobu must use the wisteria poison mechanic");
assert(saber?.mechanic === "holy-sword", "Saber must use the holy sword mechanic");
assert(murasame?.mechanic === "spirit-blade", "Murasame must use the spirit blade mechanic");
assert(misaka?.mechanic === "railgun", "Misaka must use the railgun mechanic");
assert(mitsuri?.mechanic === "love-breath", "Mitsuri must use the love breath rend mechanic");
assert(shinobu.hp >= 1000 && saber.hp >= 1000, "fighters should use thousand-scale HP values");
assert(shinobu.skills.length === 4, "Shinobu must have exactly four distinctive skills");
assert(saber.skills.length === 4, "Saber must have four distinctive skills after removing the invisible slash");
assert(!saber.skills.some((skill) => skill.name === "无形剑斩"), "Saber roster should not include the invisible slash skill");
assertSkillOrder(shinobu, [
  "蜂牙之舞·真靡",
  "蜻蛉之舞·复眼六角",
  "蝶之舞·戏弄",
  "百足蛇腹·紫藤终毒"
], "Shinobu");
assertSkillOrder(saber, [
  "风王结界",
  "魔力放出·骑士突击",
  "直感反击",
  "誓约胜利之剑"
], "Saber");
assert(shinobu.skills[0]?.mode === "projectile" && shinobu.skills[0]?.damage > 0, "Shinobu first skill must be a small poison projectile attack");
assert(shinobu.skills[0]?.poison === 1 && shinobu.skills[0]?.damage <= 6, "Shinobu poison needles should be balanced around triple shots");
assert(shinobu.skills[1]?.mode === "self" && shinobu.skills[1]?.kind === "dash", "Shinobu second skill must be a self edge-orbit movement/control skill");
assert(shinobu.skills[2]?.mode === "melee" && shinobu.skills[2]?.kind === "dash", "Shinobu third skill must be a movement/body-technique skill");
assert(shinobu.skills[3]?.name === "百足蛇腹·紫藤终毒", "Shinobu fourth skill must be the strong poison ultimate");
assert(shinobu.skills[3]?.ultimate === true, "Shinobu fourth skill must be marked as an ultimate");
assert((shinobu.skills[3]?.damage ?? 0) <= 1 && (shinobu.skills[3]?.poison ?? 0) <= 1 && (shinobu.skills[3]?.pierceCount ?? 0) >= 5, "Shinobu ultimate should have low direct damage and rely on poison scaling");
assert(shinobu.skills.some((skill) => (skill.poison ?? 0) > 0), "Shinobu skills must apply poison stacks");
assert(saber.skills[0]?.mode === "self" && saber.skills[0]?.kind === "shield", "Saber first skill must be a defensive wind barrier");
assert(saber.skills[1]?.mode === "melee" && saber.skills[1]?.kind === "dash", "Saber second skill must be a movement/body-technique charge");
assert(saber.skills[2]?.name === "直感反击" && saber.skills[2]?.kind === "reflect", "Saber third skill must be the intuition counter");
assert(saber.skills[3]?.name === "誓约胜利之剑", "Saber fourth skill must be Excalibur");
assert(saber.skills[3]?.ultimate === true, "Saber Excalibur must be marked as an ultimate");
assert((saber.skills[3]?.damage ?? 0) >= 20 && (saber.skills[3]?.damage ?? 0) <= 28, "Saber Excalibur should be a balanced stacking ultimate");
assert(saber.skills.some((skill) => (skill.charge ?? 0) > 0), "Saber skills must build holy sword charge");
assertSkillOrder(murasame, [
  "神依·清守",
  "霞隐虚化",
  "祓除结界"
], "Murasame guard form");
assert(!murasame.skills.some((skill) => skill.name.includes("祓刀")), "Murasame guard form should remove the old purification blade attack");
assertSkillOrder(misaka, [
  "电击之枪",
  "铁砂护幕",
  "磁力滑步",
  "超电磁炮"
], "Misaka");
assert(!misaka.skills.some((skill) => skill.name === "电磁领域"), "Misaka electromagnetic field must be passive, not a dice skill");
assert(!misaka.skills.some((skill) => (skill.charge ?? 0) > 0), "Misaka should not use the old electric charge stacking mechanic");
assert(misaka.skills[0]?.damage === 18 && misaka.skills[0]?.speed === 780, "Misaka lightning spear should use the node-placement values");
assert(misaka.skills[1]?.damage === 0 && misaka.skills[1]?.mode === "self", "Misaka iron sand veil should be a defensive self skill");
assert(misaka.skills[2]?.damage === 16 && misaka.skills[2]?.kind === "dash", "Misaka magnetic slide should be a movement node-placement skill");
assert(misaka.skills[3]?.damage === 145 && misaka.skills[3]?.ultimate === true, "Misaka Railgun should be the node-scaling ultimate");
assertSkillOrder(mitsuri, [
  "恋之呼吸·猫足恋风",
  "恋之呼吸·摇摆的恋情",
  "恋之呼吸·恋猫时雨",
  "恋之呼吸·猫足狂恋"
], "Mitsuri");
assert(mitsuri.hp === 1280, "Mitsuri should use the new blood-tank HP value");
assert(mitsuri.skills[0]?.damage === 24 && mitsuri.skills[0]?.kind === "dash", "Mitsuri cat-foot wind should be the small rend attack");
assert(mitsuri.skills[1]?.kind === "heal" && mitsuri.skills[1]?.heal === 54 && mitsuri.skills[1]?.damage === 12, "Mitsuri sway should heal and pull-rend nearby enemies");
assert(mitsuri.skills[2]?.damage === 15 && mitsuri.skills[2]?.radius === 245, "Mitsuri love-rain should be the area rend skill");
assert(mitsuri.skills[3]?.damage === 1 && mitsuri.skills[3]?.ultimate === true, "Mitsuri ultimate should use the formula-only rend-scaling finisher");
assert(!mitsuri.skills.some((skill) => (skill.charge ?? 0) > 0), "Mitsuri should not use the old love-charge stacking mechanic");
const rosterIds = new Set();
for (const fighter of fighters) {
  assert(!rosterIds.has(fighter.id), `${fighter.id} is duplicated`);
  rosterIds.add(fighter.id);
  assert(Boolean(fighter.series), `${fighter.id} series is missing`);
  if (fighter.id === "murasame") {
    assert(fighter.skills.length === 3, "Murasame guard form should have three dice skills before transformation");
  } else {
    assert(fighter.skills.length === 4, `${fighter.id} needs exactly four dice skills`);
    assert(fighter.skills[3]?.ultimate === true, `${fighter.id} fourth skill must be a strong ultimate`);
  }
  assert(fighter.skills.length <= 6, `${fighter.id} should fit a visible dice mapping`);
  fighter.skills.forEach((skill, index) => {
    assert(Boolean(skill.name), `${fighter.id} skill ${index + 1} name is missing`);
    assert(Boolean(skill.mode), `${fighter.id} skill ${skill.name} mode is missing`);
  });
  if (fighter.avatar.image?.src) {
    assert(fighter.avatar.image.src.startsWith("/src/assets/avatars/"), `${fighter.id} avatar must be a local same-origin asset`);
    assert(/\.(png|jpe?g|webp)$/i.test(fighter.avatar.image.src), `${fighter.id} avatar must use a browser image format`);
    assert(fighter.avatar.image.focusX >= 0 && fighter.avatar.image.focusX <= 1, `${fighter.id} avatar focusX is invalid`);
    assert(fighter.avatar.image.focusY >= 0 && fighter.avatar.image.focusY <= 1, `${fighter.id} avatar focusY is invalid`);
    assert(fighter.avatar.image.scale >= 0.8 && fighter.avatar.image.scale <= 5, `${fighter.id} avatar scale is invalid`);
    const avatarPath = fighter.avatar.image.src.replace(/^\//, "");
    const avatarStat = await stat(avatarPath);
    assert(avatarStat.size > 10_000, `${fighter.id} avatar image looks too small`);
  } else {
    assert(Boolean(fighter.avatar.face && fighter.avatar.hair && fighter.avatar.eyes), `${fighter.id} fallback avatar colors are missing`);
  }
}

const sampleMatch = createMatch(fighters[0].id, fighters[1].id, 123);
assert(sampleMatch.left.id !== sampleMatch.right.id, "createMatch must avoid mirror matches by default");
assert(sampleMatch.title.includes("VS"), "match title should describe the selected duel");

const html = await readFile("index.html", "utf8");
assert(html.includes("/dist/standalone.js"), "index.html must load the compiled app");
assert(!html.includes("three"), "index.html should not load Three.js for the 2D arena");

const app = await readFile("dist/standalone.js", "utf8");
assert(app.includes("leftSelect"), "left fighter selector is missing");
assert(app.includes("rightSelect"), "right fighter selector is missing");
assert(app.includes("createMatch"), "app must create random matches from selected fighters");
assert(app.includes("preset-card"), "viral matchup preset card is missing");
assert(app.includes("preset-list"), "viral matchup preset list is missing");
assert(app.includes("preset-option"), "viral matchup preset option UI is missing");
assert(app.includes("VIRAL_MATCHUPS"), "viral matchup preset data is missing");
assert(app.includes("selectViralMatchup"), "viral matchup preset selection handler is missing");
assert(app.includes("__lastViralMatchup"), "browser verification hook for viral matchup presets is missing");
assert(app.includes("紫藤毒对圣剑局"), "viral matchup presets should focus on Shinobu versus Saber");
assert(app.includes("圣剑反制毒针局"), "viral matchup presets should include the reverse Saber versus Shinobu setup");
assert(app.includes("百足蛇腹"), "viral matchup copy should mention Shinobu's poison ultimate");
assert(app.includes("誓约胜利之剑"), "viral matchup copy should mention Saber's Excalibur ultimate");
assert(app.includes("风王结界"), "viral matchup copy should mention Saber's wind barrier");
assert(app.includes("直感反击"), "viral matchup copy should mention Saber's intuition counter");
assert(app.includes("votePrompt"), "viral matchup presets should include comment voting prompts");
assert(app.includes("评论区押谁"), "viral matchup copy should include voting-oriented prompts");
assert(app.includes("poolButton"), "global viral pool button is missing");
assert(app.includes("pool-card"), "global viral pool card is missing");
assert(app.includes("pool-list"), "global viral pool list is missing");
assert(app.includes("pool-option"), "global viral pool option UI is missing");
assert(app.includes("VIRAL_POOL_RUNS_PER_MATCHUP"), "global viral pool run count is missing");
assert(app.includes("VIRAL_POOL_VISIBLE"), "global viral pool visible cap is missing");
assert(app.includes("runViralPool"), "global viral pool runner is missing");
assert(app.includes("buildViralPool"), "global viral pool builder is missing");
assert(app.includes("bestByMatchup"), "global viral pool should preserve matchup diversity");
assert(app.includes("uniqueMatchupCount"), "global viral pool must expose unique matchup coverage");
assert(app.includes("sameViralPoolPick"), "global viral pool duplicate guard is missing");
assert(app.includes("selectViralPoolPick"), "global viral pool pick loader is missing");
assert(app.includes("copyViralPoolText"), "global viral pool copy action is missing");
assert(app.includes("__lastViralPool"), "browser verification hook for global viral pool is missing");
assert(app.includes("recordedViralPoolKeys"), "global viral pool recorded state is missing");
assert(app.includes("findNextUnrecordedViralPoolIndex"), "global viral pool queue advance is missing");
assert(app.includes("recordingViralPoolIndex"), "global viral pool recording snapshot is missing");
assert(app.includes("recordPoolButton"), "global viral pool auto-record button is missing");
assert(app.includes("startPoolAutoRecording"), "global viral pool auto-record runner is missing");
assert(app.includes("poolAutoRecording"), "global viral pool auto-record state is missing");
assert(app.includes("停止连录"), "global viral pool auto-record stop action is missing");
assert(app.includes("pool-"), "global viral pool recordings must include pool rank in file names");
assert(app.includes("素材池：#"), "publish copy must include viral pool source when available");
assert(app.includes("今日爆款素材池"), "global viral pool copy should include a ranked topic list");
assert(app.includes("开头3秒"), "publish copy should include a first-three-seconds hook");
assert(app.includes("封面字"), "publish copy should include cover text");
assert(app.includes("评论问题"), "publish copy should include a comment prompt");
assert(app.includes("buildOpeningLine"), "publish copy opening-line helper is missing");
assert(app.includes("buildCoverLine"), "publish copy cover-line helper is missing");
assert(app.includes("buildCommentPrompt"), "publish copy comment-prompt helper is missing");
assert(app.includes("highlight-card"), "highlight summary card is missing");
assert(app.includes("clipList"), "highlight clip moment list is missing");
assert(app.includes("clipMomentsHtml"), "clip moment UI renderer is missing");
assert(app.includes("clipMomentsText"), "clip moments must be included in publish copy");
assert(app.includes("剪辑点"), "publish copy must include recommended edit points");
assert(app.includes("asset-card"), "generated asset library card is missing");
assert(app.includes("asset-list"), "generated asset list is missing");
assert(app.includes("recordingAssets"), "generated recording asset state is missing");
assert(app.includes("__recordingAssets"), "browser verification hook for recording assets is missing");
assert(app.includes("MAX_RECORDING_ASSETS"), "recording asset list cap is missing");
assert(app.includes("copyAssetPublishText"), "per-asset publish copy action is missing");
assert(app.includes("buildPublishText"), "publish copy builder is missing");
assert(app.includes("最后一击回放"), "publish copy must include the last-hit replay hook");
assert(app.includes("lastReplayLine"), "last-hit replay publish helper is missing");
assert(app.includes("hasLastHitReplay"), "last-hit replay presence helper is missing");
assert(app.includes("lastReplayMoment"), "last-hit replay moment selector is missing");
assert(app.includes("editHooks"), "recording metadata must expose edit hooks");
assert(app.includes("LAST HIT REPLAY"), "platform/cut-sheet copy should mention the result replay panel");
assert(app.includes("platformPack"), "recording assets must include platform publish copy packs");
assert(app.includes("buildPlatformPack"), "platform publish pack builder is missing");
assert(app.includes("platformPackText"), "platform publish pack copy text helper is missing");
assert(app.includes("copyAssetPlatformPack"), "per-asset platform pack copy action is missing");
assert(app.includes("data-copy-platform"), "generated asset platform pack copy UI is missing");
assert(app.includes("复制平台包"), "platform pack copy label is missing");
assert(app.includes("抖音"), "platform pack should include Douyin copy");
assert(app.includes("B站"), "platform pack should include Bilibili copy");
assert(app.includes("小红书"), "platform pack should include Xiaohongshu copy");
assert(app.includes("publishPlan"), "recording assets must include a publish screening plan");
assert(app.includes("buildPublishPlan"), "publish screening plan builder is missing");
assert(app.includes("buildPublishTitle"), "publish title builder is missing");
assert(app.includes("asset-publish-plan"), "recording asset publish plan UI is missing");
assert(app.includes("assetRankList"), "recording asset rank list is missing");
assert(app.includes("rankRecordingAssets"), "recording assets must be sortable by publish score");
assert(app.includes("recordingAssetRankHtml"), "recording asset rank UI renderer is missing");
assert(app.includes("copyRecordingScheduleText"), "recording schedule copy action is missing");
assert(app.includes("copyScheduleButton"), "recording schedule copy button is missing");
assert(app.includes("复制发布排期"), "recording schedule copy label is missing");
assert(app.includes("copySessionIndexText"), "session material index copy action is missing");
assert(app.includes("buildSessionIndexText"), "session material index builder is missing");
assert(app.includes("sessionIndexAssetText"), "session material index rows are missing");
assert(app.includes("platformPackSummaryText"), "session material index must summarize platform packs");
assert(app.includes("lastReplayLineFromMoments"), "session material index must include last-hit replay lines");
assert(app.includes("本轮全部素材索引"), "session material index title is missing");
assert(app.includes("复制素材索引"), "session material index copy label is missing");
assert(app.includes("侧车文件"), "session material index must include sidecar file names");
assert(app.includes("copyQualityReportText"), "session quality report copy action is missing");
assert(app.includes("buildQualityReportText"), "session quality report builder is missing");
assert(app.includes("qualitySummary"), "session quality summary is missing");
assert(app.includes("qualityReportAssetText"), "session quality report rows are missing");
assert(app.includes("复制质量复盘"), "session quality report copy label is missing");
assert(app.includes("本轮素材质量复盘"), "session quality report title is missing");
assert(app.includes("buildSessionManifestText"), "session manifest text builder is missing");
assert(app.includes("buildSessionManifest"), "session manifest builder is missing");
assert(app.includes("recordingAssetManifest"), "session manifest asset serializer is missing");
assert(app.includes("downloadManifestButton"), "session manifest download button is missing");
assert(app.includes("下载会话 JSON"), "session manifest download label is missing");
assert(app.includes("sessionManifestUrl"), "session manifest blob URL lifecycle is missing");
assert(app.includes("buildRecordingAssetSource"), "recording asset source metadata helper is missing");
assert(app.includes("qualitySummary:"), "session manifest must include quality summary data");
assert(app.includes("发布建议"), "publish copy must include screening advice");
assert(app.includes("推荐标题"), "publish copy must include recommended titles");
assert(app.includes("建议发"), "publish plan should classify high-value clips");
assert(app.includes("publishUrl"), "recording assets must keep downloadable publish-copy sidecars");
assert(app.includes("metadataUrl"), "recording assets must keep downloadable metadata sidecars");
assert(app.includes("buildAssetMetadataText"), "recording asset metadata builder is missing");
assert(app.includes("fighterMetadata"), "recording asset metadata must include fighter details");
assert(app.includes("textBlobUrl"), "recording asset sidecars must be downloadable blob URLs");
assert(app.includes("sidecarFileName"), "recording asset sidecar file naming helper is missing");
assert(app.includes("asset-sidecar"), "recording asset sidecar download UI is missing");
assert(app.includes("元数据"), "recording asset metadata download label is missing");
assert(app.includes("subtitleText"), "recording assets must keep generated SRT subtitle text");
assert(app.includes("subtitleUrl"), "recording assets must keep downloadable SRT subtitle sidecars");
assert(app.includes("copyAssetSubtitleText"), "per-asset subtitle copy action is missing");
assert(app.includes("cutSheetText"), "recording assets must keep generated edit cut-sheet text");
assert(app.includes("cutSheetUrl"), "recording assets must keep downloadable edit cut-sheet sidecars");
assert(app.includes("buildCutSheetText"), "edit cut-sheet builder is missing");
assert(app.includes("cutSheetRows"), "edit cut-sheet timeline row helper is missing");
assert(app.includes("copyAssetCutSheetText"), "per-asset edit cut-sheet copy action is missing");
assert(app.includes("data-copy-cuts"), "generated asset edit cut-sheet copy UI is missing");
assert(app.includes("复制剪辑单"), "generated asset edit cut-sheet copy label is missing");
assert(app.includes("剪辑单"), "generated asset edit cut-sheet download label is missing");
assert(app.includes("复剪建议"), "edit cut-sheet must include recut guidance");
assert(app.includes("buildSubtitleText"), "SRT subtitle builder is missing");
assert(app.includes("formatSrtTime"), "SRT subtitle time formatter is missing");
assert(app.includes("data-copy-subtitle"), "generated asset subtitle copy UI is missing");
assert(app.includes("复制字幕"), "generated asset subtitle copy label is missing");
assert(app.includes("readInitialMatchParams"), "replay-link URL match parameter reader is missing");
assert(app.includes("__lastInitialMatchParams"), "browser verification hook for initial replay params is missing");
assert(app.includes("buildReplayUrl"), "recording asset replay URL builder is missing");
assert(app.includes("DURATION_PRESETS"), "duration preset options are missing");
assert(app.includes("durationOptions"), "duration preset UI is missing");
assert(app.includes("selectedDuration"), "selected duration state is missing");
assert(app.includes("selectDuration"), "duration preset change handler is missing");
assert(app.includes("updateDurationButtons"), "duration preset recording-state lock is missing");
assert(app.includes("replayUrl"), "recording asset replay URL field is missing");
assert(app.includes("asset-replay"), "generated asset replay link UI is missing");
assert(app.includes("复现链接"), "publish copy must include the reproducible match link");
assert(app.includes('params.get("left")'), "replay URL must read the left fighter parameter");
assert(app.includes('params.get("right")'), "replay URL must read the right fighter parameter");
assert(app.includes('params.get("seed")'), "replay URL must read the deterministic seed parameter");
assert(app.includes("getHighlight"), "app must read structured arena highlights");
assert(app.includes("scoreStat"), "virality score UI is missing");
assert(app.includes("hookStat"), "publish hook UI is missing");
assert(app.includes("viralityScore"), "app must surface the virality score");
assert(app.includes("publishHook"), "app must surface the publish hook");
assert(app.includes("scoutButton"), "highlight scout button is missing");
assert(app.includes("scout-card"), "highlight scout card is missing");
assert(app.includes("scout-list"), "highlight scout candidate list is missing");
assert(app.includes("scout-option"), "highlight scout candidate option UI is missing");
assert(app.includes("data-scout-index"), "highlight scout candidates must be selectable");
assert(app.includes("SCOUT_RUNS"), "highlight scout run count is missing");
assert(app.includes("estimateScoutCandidate"), "highlight scout estimator is missing");
assert(app.includes("scoreScoutCandidate"), "highlight scout scorer is missing");
assert(app.includes("deriveScoutTags"), "highlight scout category tags are missing");
assert(app.includes("scoutTagsHtml"), "highlight scout tag rendering is missing");
assert(app.includes("scout-tags"), "highlight scout tag UI is missing");
assert(app.includes("recordScoutButton"), "highlight scout recording queue button is missing");
assert(app.includes("nextScoutButton"), "highlight scout next-candidate button is missing");
assert(app.includes("recordedScoutSeeds"), "highlight scout recorded state is missing");
assert(app.includes("__lastScoutQueueState"), "browser verification hook for scout queue state is missing");
assert(app.includes("__lastScoutRecording"), "browser verification hook for scout recording is missing");
assert(app.includes("scoutTagSlug"), "scout recording file names must include tag slugs");
assert(app.includes("pick-"), "recording file names must include scout candidate rank");
assert(app.includes("pre-"), "recording file names must include predicted scout score");
assert(app.includes("高伤害"), "highlight scout high-damage tag is missing");
assert(app.includes("残血反转"), "highlight scout comeback tag is missing");
assert(app.includes("selectScoutCandidate"), "highlight scout candidate switching is missing");
assert(app.includes("__lastScoutResult"), "browser verification hook for scout results is missing");
assert(app.includes("makeSeededRng"), "highlight scout must be deterministic");
assert(app.includes("escapeHtml"), "highlight scout option text must be escaped");
assert(app.includes("posterPunchline"), "poster export must use highlight stats");
assert(app.includes("本局看点"), "highlight card copy is missing");
assert(app.includes("captureStream"), "recording path must capture the 2D canvas");
assert(app.includes("MediaRecorder"), "recording path must use MediaRecorder");
assert(app.includes("AudioContext"), "recording path must create WebAudio effects");
assert(app.includes("createMediaStreamDestination"), "recording path must expose a WebAudio recording stream");
assert(app.includes("getAudioTracks"), "recording path must mix audio tracks into the captured stream");
assert(app.includes("transcodeRecordingToMp4"), "recording path must transcode downloads to compatible MP4");
assert(app.includes("/api/transcode-mp4"), "recording path must call the local MP4 transcode endpoint");
assert(app.includes("+ \".mp4\""), "recording file names must use MP4 extension");
assert(app.includes("__lastRecordingTrackCounts"), "browser verification hook for recording tracks is missing");
assert(app.includes("__lastRecordingReady"), "browser verification hook for finished recordings is missing");
assert(app.includes("__lastAutoStopReason"), "browser verification hook for auto-stop reason is missing");
assert(app.includes("arena-sound"), "app must listen for arena sound events");
assert(app.includes("arena-finished"), "app must listen for arena finish events");
assert(app.includes("scheduleAutoStop"), "finished matches must auto-stop recordings");
assert(!app.includes("arena.getDurationMs()"), "recording must not stop by configured clip duration");
assert(!app.includes("stopTimer"), "recording should wait for KO instead of using a duration stop timer");
assert(app.includes("readDurationOverride"), "browser verification duration override is missing");
assert(app.includes("recordingFileName"), "recording file naming helper is missing");
assert(app.includes("score-"), "recording file names must include virality score");
assert(app.includes("playArenaSound"), "synthesized arena sound effects are missing");
assert(app.includes("posterButton"), "poster export button is missing");
assert(app.includes("generatePoster"), "poster export should queue asynchronous poster generation");
assert(app.includes("toBlob"), "poster export must use canvas.toBlob");
assert(app.includes("readAsDataURL"), "poster verification hook should be populated from an async Blob read");
assert(!app.includes("toDataURL"), "poster export should not synchronously encode full-size PNGs in the click handler");
assert(app.includes("drawPosterOverlay"), "poster export must add a publish-ready overlay");
assert(app.includes("writeText"), "publish copy path is missing");
assert(app.includes("随机模拟"), "app copy must describe random simulation");
assert(!app.includes("爆款脚本"), "scripted short-video selector copy should be removed");
assert(!app.includes("结尾互动"), "scripted ending prompt copy should be removed");

const arena = await readFile("dist/game/arena.js", "utf8");
const server = await readFile("scripts/server.mjs", "utf8");
assert(server.includes('[".webp", "image/webp"]'), "local preview server must serve WebP avatar files");
assert(server.includes("ffmpeg-static"), "local preview server must provide ffmpeg for compatible MP4 export");
assert(server.includes("/api/transcode-mp4"), "local preview server must expose the MP4 transcode endpoint");
assert(server.includes("libx264"), "MP4 export must transcode video to H.264");
assert(server.includes("yuv420p"), "MP4 export must use broadly compatible pixel format");
assert(server.includes("+faststart"), "MP4 export must be optimized for messaging app playback");
assert(arena.includes("1080"), "capture width is missing");
assert(arena.includes("1920"), "capture height is missing");
assert(arena.includes('getContext("2d"'), "arena must render with a 2D canvas context");
assert(arena.includes("drawAnimeAvatar"), "avatar-ball drawing is missing");
assert(arena.includes("drawAvatarImage"), "real downloaded avatar image rendering is missing");
assert(arena.includes("ensureAvatarImage"), "avatar image cache is missing");
assert(arena.includes("new Image"), "avatar rendering must load local image assets");
assert(arena.includes("drawImage"), "avatar rendering must draw image assets into the canvas");
assert(arena.includes("rollBothSides"), "random dice rolls are missing");
assert(arena.includes("rollOneSide(side, t + 0.08)"), "Murasame slaying form must roll twice per round");
assert(arena.includes("murasameReduction"), "Murasame slaying form damage reduction is missing");
assert(arena.includes("? 0.6 : 0"), "Murasame slaying form must provide 60% damage reduction");
assert(!arena.includes("formSpeed = this.isMurasameSlaying"), "Murasame double action must not be implemented as windup halving");
assert(arena.includes("electroNodes"), "Misaka electromagnetic node state is missing");
assert(arena.includes("drawElectroNetwork"), "Misaka passive electromagnetic field rendering is missing");
assert(arena.includes("updateRailgunField"), "Misaka passive electromagnetic field update is missing");
assert(arena.includes("addRailgunNode"), "Misaka node placement is missing");
assert(arena.includes("triggerRailgunNodeDetonation"), "Misaka oldest-node detonation mechanic is missing");
assert(arena.includes("absorbProjectileWithIronSand"), "Misaka iron sand projectile absorption is missing");
assert(arena.includes("electromagneticCastDelay"), "Misaka electromagnetic field should delay enemy casts passively");
assert(arena.includes("removeRailgunNodes"), "Murasame purification should be able to delete Misaka nodes");
assert(arena.includes("RAILGUN_ARMOR_DAMAGE_MULTIPLIER = 10"), "Misaka electric damage should deal 10x damage to shields");
assert(arena.includes("armorDamageMultiplier"), "damage pipeline must support armor damage multipliers");
assert(arena.includes("railgunPath"), "Misaka Railgun must carry a node ricochet path");
assert(arena.includes("updateRailgunProjectilePath"), "Misaka Railgun must travel through nodes before hitting the target");
assert(arena.includes("handleProjectileMissMechanics"), "Misaka lightning spear should place a node even when the projectile misses");
assert(arena.includes('projectile.skill.name === "电击之枪"'), "Misaka lightning spear miss handling is missing");
assert(arena.includes("canHitTarget"), "Misaka Railgun should be able to hit the enemy while ricocheting through nodes");
assert(!arena.includes("RAILGUN_NODE_LIFE"), "Misaka nodes must not expire by lifetime");
assert(!arena.includes("node.born < node.life"), "Misaka nodes must not be filtered out by age");
assert(!arena.includes("railgunOverloadUntil"), "Misaka should not use the old clear-all overload cooldown");
assert(!arena.includes("RAILGUN_OVERLOAD"), "Misaka should not use the old clear-all overload constants");
assert(arena.includes("mitsuriRendStacks"), "Mitsuri permanent rend stack state is missing");
assert(arena.includes("MITSURI_REND_RECOVERY_REDUCTION_PER_STACK = 0.045"), "Mitsuri rend recovery reduction value is missing");
assert(arena.includes("MITSURI_REND_RECOVERY_REDUCTION_CAP = 0.75"), "Mitsuri rend recovery reduction soft cap is missing");
assert(arena.includes("MITSURI_OVERSHIELD_CAP = 420"), "Mitsuri cherished overheal shield cap is missing");
assert(arena.includes("MITSURI_FRENZY_LIFESTEAL_MULTIPLIER = 1.7"), "Mitsuri frenzy lifesteal multiplier is missing");
assert(arena.includes("MITSURI_HEAL_DOUBLE_EXPONENT_CAP = 20"), "Mitsuri rend-doubled healing stability cap is missing");
assert(arena.includes("2 ** Math.min(MITSURI_HEAL_DOUBLE_EXPONENT_CAP, Math.sqrt(stacks))"), "Mitsuri healing should scale as 2^sqrt(enemy rend stacks)");
assert(arena.includes("Math.min(MITSURI_ULTIMATE_REND_LINEAR_CAP, rend * 18) * Math.sqrt(rend)"), "Mitsuri ultimate should use the requested rend formula");
assert(arena.includes("applyMitsuriRend"), "Mitsuri rend application hook is missing");
assert(arena.includes("applyMitsuriLifesteal"), "Mitsuri lifesteal hook is missing");
assert(arena.includes("spawnMitsuriRendVfx"), "Mitsuri rend visual effect is missing");
assert(arena.includes("spawnMitsuriWhipBloom"), "Mitsuri whip bloom visual effect is missing");
assert(arena.includes("spawnMitsuriRibbonTrail"), "Mitsuri refined ribbon trail visual is missing");
assert(arena.includes("spawnMitsuriCatPawCuts"), "Mitsuri cat-foot claw cut visual is missing");
assert(arena.includes('kind:"heart"') || arena.includes('kind: "heart"'), "Mitsuri heart glyph visual is missing");
assert(arena.includes("reducedRecoveryAmount"), "Mitsuri rend must affect healing and shield gains");
assert(arena.includes("gainShield"), "shield gain pipeline should be centralized for rend reduction");
assert(!arena.includes("MITSURI_REND_MAX"), "Mitsuri rend stacks must not have a stack cap");
assert(!arena.includes("mitsuriRendUntil"), "Mitsuri rend should be permanent instead of duration-based");
assert(!arena.includes("恋心增伤"), "old Mitsuri love-charge copy should be removed");
assert(app.includes("mitsuriRend"), "scout estimator should track Mitsuri rend");
assert(app.includes("MITSURI_SCOUT_REND_RECOVERY_REDUCTION_CAP=0.75") || app.includes("MITSURI_SCOUT_REND_RECOVERY_REDUCTION_CAP = 0.75"), "scout estimator should mirror Mitsuri rend recovery cap");
assert(app.includes("MITSURI_SCOUT_HEAL_DOUBLE_EXPONENT_CAP=20") || app.includes("MITSURI_SCOUT_HEAL_DOUBLE_EXPONENT_CAP = 20"), "scout estimator should mirror Mitsuri rend-doubled healing");
assert(app.includes("Math.sqrt(Math.max(0,mitsuriRend[targetSide]))") || app.includes("Math.sqrt(Math.max(0, mitsuriRend[targetSide]))"), "scout estimator should use 2^sqrt(rend) healing");
assert(app.includes("Math.min(MITSURI_SCOUT_ULTIMATE_REND_LINEAR_CAP,rend*18)*Math.sqrt(rend)") || app.includes("Math.min(MITSURI_SCOUT_ULTIMATE_REND_LINEAR_CAP, rend * 18) * Math.sqrt(rend)"), "scout estimator should mirror Mitsuri ultimate formula");
assert(app.includes("mitsuriRend[targetSide]+=addedRend") || app.includes("mitsuriRend[targetSide] += addedRend"), "scout estimator should add uncapped Mitsuri rend stacks");
assert(app.includes("applyMitsuriLifesteal"), "scout estimator should mirror Mitsuri lifesteal");
assert(arena.includes("drawRollPanel"), "non-text dice state renderer is missing");
assert(arena.includes("roll.roll"), "dice roll value must still drive visual pips");
assert(arena.includes("resolveCast"), "dice skills must resolve after windup");
assert(arena.includes("projectiles"), "slow projectile attacks are missing");
assert(arena.includes("areas"), "slow area attacks are missing");
assert(arena.includes("resolveBallCollision"), "coupled ball collision physics is missing");
assert(arena.includes("finishMatch"), "match termination logic is missing");
assert(arena.includes('this.finishMatch(t, "血量归零")'), "matches must finish only when HP reaches zero");
assert(!arena.includes('this.finishMatch(t, "时间结束")'), "matches must not finish by clip duration");
assert(arena.includes("this.result"), "match result state is missing");
assert(arena.includes("getHighlight"), "arena must expose structured match highlights");
assert(arena.includes("recordSkillHit"), "arena must track damage and combo highlights");
assert(arena.includes("addClipMoment"), "arena must record short-video clip moments");
assert(arena.includes("clipMoments"), "arena highlight must expose clip moments");
assert(arena.includes("clipMomentPriority"), "arena clip moments must be prioritized");
assert(arena.includes("maxDamage"), "arena must track highest damage");
assert(arena.includes("maxCombo"), "arena must track combo highlights");
assert(arena.includes("collisionDamage"), "arena must track collision damage");
assert(arena.includes("calculateViralityScore"), "arena must calculate short-video virality score");
assert(arena.includes("buildPublishHook"), "arena must generate a publish hook");
assert(arena.includes("viralityScore"), "arena highlight must expose virality score");
assert(arena.includes("publishHook"), "arena highlight must expose publish hook");
assert(arena.includes("emitSound"), "arena sound event emitter is missing");
assert(arena.includes("arena-sound"), "arena must dispatch sound events for recording");
assert(arena.includes("emitFinished"), "arena finish event emitter is missing");
assert(arena.includes("arena-finished"), "arena must dispatch finished events for recording auto-stop");
assert(arena.includes("drawTrail"), "trajectory trail rendering is missing");
assert(arena.includes("ScreenPulse"), "pure visual screen pulse state is missing");
assert(arena.includes("spawnScreenPulse"), "highlight moments must trigger visual pulses");
assert(arena.includes("drawScreenPulse"), "recorded battle must render visual pulse effects");
assert(arena.includes("drawFinalCharge"), "final window should use a non-text visual charge");
assert(arena.includes("ArcEffect"), "skill-specific visual arc state is missing");
assert(arena.includes("spawnArcEffect"), "skills must trigger differentiated visual arcs");
assert(arena.includes("drawArcEffect"), "recorded battle must render skill-specific visual arcs");
assert(arena.includes("skillVfxColor"), "projectiles must use skill-specific visual colors");
assert(arena.includes("steerProjectile"), "projectiles should have skill-specific movement behavior");
assert(arena.includes("updateProjectileTrail"), "projectiles should keep non-text visual trails");
assert(arena.includes("drawProjectileTrail"), "projectiles should render differentiated non-text trails");
assert(arena.includes("spawnProjectileExitVfx"), "projectile exits should emit skill-specific non-text effects");
assert(arena.includes("drawAreaSignature"), "area skills should render differentiated non-text signatures");
assert(arena.includes("drawSkillGlyph"), "character-specific skill glyph renderer is missing");
assert(arena.includes("drawBeeGlyph"), "Shinobu bee needle glyph is missing");
assert(arena.includes("drawButterflyGlyph"), "Shinobu butterfly movement glyph is missing");
assert(arena.includes("drawDragonflyGlyph"), "Shinobu dragonfly guard glyph is missing");
assert(arena.includes("drawCentipedeGlyph"), "Shinobu centipede ultimate glyph is missing");
assert(arena.includes("drawSwordGlyph"), "Saber sword silhouette glyph is missing");
assert(arena.includes("spawnBeeGlyph"), "Shinobu bee needle cast glyph is missing");
assert(arena.includes("spawnButterflySwarm"), "Shinobu butterfly swarm movement effect is missing");
assert(arena.includes("spawnDragonflyHex"), "Shinobu dragonfly hex guard effect is missing");
assert(arena.includes("spawnCentipedePierce"), "Shinobu centipede ultimate pierce effect is missing");
assert(arena.includes("spawnSwordGlyph"), "Saber sword glyph spawning is missing");
assert(arena.includes('"wind-sword"'), "Saber invisible sword wind glyph is missing");
assert(arena.includes('"lance"'), "Saber mana-burst charge lance glyph is missing");
assert(arena.includes("风王反制"), "Saber wind barrier collision counter copy is missing");
assert(arena.includes("直感反击"), "Saber intuition counter copy is missing in the battle arena");
assert(arena.includes("CastTell"), "skill windups need non-text cast tell state");
assert(arena.includes("castTells"), "skill windups should keep visual tell instances");
assert(arena.includes("drawCastTell"), "skill windups should render non-text visual tells");
assert(arena.includes("resolveCastTell"), "skill release should fade out non-text visual tells");
assert(arena.includes("DashGhost"), "dash and copy skills should have non-text ghost afterimages");
assert(arena.includes("spawnDashGhosts"), "dash/copy movement should spawn afterimages");
assert(arena.includes("drawDashGhost"), "dash/copy afterimages should render on the battle canvas");
assert(arena.includes("spawnDashFollowThrough"), "dash hits should have distinct follow-through physics and visuals");
assert(arena.includes("spawnMirrorCut"), "copy hits should have distinct mirror-cut feedback");
assert(arena.includes("counterUntil"), "reflect skills should open a visible counter window");
assert(arena.includes("spawnCounterStrike"), "counter-window hits should emit distinct feedback");
assert(arena.includes("spawnShieldPressure"), "shield skills should push space with non-text pressure");
assert(arena.includes("spawnHealRipple"), "heal skills should have a non-text stabilizing ripple");
assert(arena.includes("hitStop"), "heavy hits should have a brief non-text hit-stop feel");
assert(arena.includes("zoomKick"), "hits should have a subtle camera zoom impulse");
assert(arena.includes("triggerCameraImpact"), "camera impact helper is missing");
assert(arena.includes("createInitialCamera"), "dynamic battle camera state is missing");
assert(arena.includes("updateCamera"), "battle camera follow update is missing");
assert(arena.includes("const lead"), "battle camera should add a velocity lead for smoother motion");
assert(arena.includes("focusCamera"), "hit focus camera helper is missing");
assert(arena.includes("focusUntil"), "camera focus window is missing");
assert(arena.includes("detectNearMiss"), "near-miss visual sparks are missing");
assert(arena.includes("spawnNearMissVfx"), "near-miss visual effects are missing");
assert(arena.includes("spawnBoundaryReboundVfx"), "boundary rebound energy feedback is missing");
assert(arena.includes("spawnCollisionShearVfx"), "ball collisions need extra non-text shear feedback");
assert(arena.includes("lastActionAt"), "battle pacing should track recent action windows");
assert(arena.includes("engagementCharge"), "battle pacing should build non-text pressure during quiet gaps");
assert(arena.includes("updateEngagementPressure"), "quiet gaps should gently pull fighters back into engagement");
assert(arena.includes("drawEngagementTension"), "quiet-gap pressure should have a non-text visual tension line");
assert(arena.includes("spawnEngagementPulse"), "quiet-gap pressure should emit non-text arena pulses");
assert(arena.includes("finalPressure"), "clutch phase should track non-text final pressure");
assert(arena.includes("updateFinalPressure"), "clutch phase should update final pressure from time and HP");
assert(arena.includes("lowHpPressure"), "low HP should contribute to clutch pressure");
assert(arena.includes("nextRollDelay"), "clutch pressure should tighten skill roll cadence");
assert(arena.includes("spawnClutchPulse"), "clutch pressure should emit non-text arena pulses");
assert(arena.includes("DUEL_PRESSURE_START"), "long duels should add pressure without ending by time");
assert(arena.includes("DUEL_PRESSURE_FULL"), "long duels should ramp pressure until KO");
assert(arena.includes("const DUEL_PRESSURE_START = 55"), "long-duel acceleration should start later for thousand-scale HP");
assert(arena.includes("const DUEL_PRESSURE_FULL = 120"), "long-duel acceleration should ramp more slowly for thousand-scale HP");
assert(arena.includes("this.elapsed - 90"), "long-duel pressure should wait before applying extra acceleration");
assert(arena.includes("spawnUltimateVfx"), "rare high-impact ultimate visual feedback is missing");
assert(arena.includes('"ultimate"'), "screen pulses should include rare ultimate moments");
assert(arena.includes("updateWisteriaPoison"), "Shinobu poison tick mechanic is missing");
assert(arena.includes("applyWisteriaPoison"), "Shinobu poison stack application is missing");
assert(arena.includes("detonateWisteriaPoison"), "Shinobu poison detonation ultimate is missing");
assert(arena.includes("poisonStacks"), "arena must track poison stacks");
assert(!arena.includes("MAX_POISON_STACKS"), "Shinobu poison stacks must not have a hard cap");
assert(arena.includes("FULL_POISON_SLOW_STACKS"), "Shinobu poison slow threshold is missing");
assert(arena.includes("trueDamage"), "Shinobu poison true-damage path is missing");
assert(arena.includes("const DAMAGE_SCALE = 1"), "damage should stay at the original scale while HP is thousand-scale");
assert(!arena.includes("POISON_TICKS_PER_STACK_DROP"), "poison ticks should no longer reduce poison stacks");
assert(!arena.includes("poisonTicksSinceStackDrop"), "poison tick counter should be removed");
assert(!arena.includes("mechanic.poisonStacks = Math.max(0, mechanic.poisonStacks - 1)"), "poison ticks must not consume poison stacks");
const poisonDetonationBlock = arena.match(/private detonateWisteriaPoison[\s\S]*?private skillDamageWithMechanics/)?.[0] ?? "";
assert(!poisonDetonationBlock.includes("mechanic.poisonStacks = 0;"), "Shinobu poison detonation must not clear poison stacks");
assert(arena.includes("Math.ceil((mechanic.poisonStacks + 1) * 2)"), "Shinobu poison ultimate should add one poison and double stacks");
assert(app.includes("Math.ceil((poison[targetSide] + 1) * 2)"), "scout estimator should mirror Shinobu poison ultimate stack multiplier");
assert(arena.includes("BUTTERFLY_DANCE_IMMUNITY_DURATION"), "Shinobu butterfly dance immunity duration is missing");
assert(arena.includes("actor.damageImmuneUntil = Math.max(actor.damageImmuneUntil, t + BUTTERFLY_DANCE_IMMUNITY_DURATION)"), "Shinobu butterfly dance should grant damage immunity");
assert(arena.includes("if (ball.damageImmuneUntil > t)"), "damage immunity should be handled in applyDamage");
assert(arena.includes("10 + stacks * 6"), "Shinobu poison detonation high-stack scaling should be toned down");
assert(app.includes("10 + stacks * 6"), "scout estimator should mirror Shinobu poison detonation scaling");
assert(arena.includes("edgeOrbitUntil"), "Shinobu dragonfly edge orbit state is missing");
assert(arena.includes("startDragonflyEdgeOrbit"), "Shinobu dragonfly edge orbit starter is missing");
assert(arena.includes("updateDragonflyEdgeOrbit"), "Shinobu dragonfly edge orbit update is missing");
assert(arena.includes("addSwordCharge"), "Saber holy sword charge builder is missing");
assert(arena.includes("releaseExcaliburCharge"), "Saber holy sword release VFX hook is missing");
assert(!arena.includes("mechanic.swordCharge = Math.max(0, mechanic.swordCharge - 2)"), "Saber Excalibur should not consume sword charge");
assert(!app.includes("swordCharge[side] = Math.max(0, swordCharge[side] - 2)"), "scout estimator should not consume sword charge on Excalibur");
assert(arena.includes("swordCharge"), "arena must track holy sword charge");
assert(arena.includes("excaliburStacks"), "Saber Excalibur release stack state is missing");
assert(arena.includes("excaliburDamage"), "Saber Excalibur damage helper is missing");
assert(arena.includes("(baseDamage + releaseStack * 12) * Math.max(0, swordCharge)"), "Saber Excalibur should multiply by sword charge");
assert(app.includes("(baseDamage + excaliburStacks[side] * 12) * Math.max(0, swordCharge[side])"), "scout estimator should mirror Saber Excalibur sword charge multiplier");
assert(!arena.includes("MAX_EXCALIBUR_STACKS"), "Saber Excalibur release stacks should be uncapped");
assert(!arena.includes("MAX_SWORD_CHARGE"), "Saber sword charge should be uncapped");
assert(arena.includes("EXCALIBUR_VISUAL_CAP"), "Saber Excalibur visuals should still have a soft cap");
assert(arena.includes("SWORD_CHARGE_VISUAL_CAP"), "Saber sword charge visuals should still have a soft cap");
assert(app.includes("excaliburStacks[side] = Math.max(1, excaliburStacks[side] + 1)"), "scout estimator should not cap Excalibur stacks");
assert(app.includes("estimatedDamage = (baseDamage + excaliburStacks[side] * 12) * Math.max(0, swordCharge[side])"), "scout estimator should use Excalibur sword charge multiplier");
assert(arena.includes("saberRushUntil"), "Saber mana-burst rush state is missing");
assert(arena.includes("spawnSaberRushRebound"), "Saber boundary sword-energy rebound is missing");
assert(arena.includes("intuitionCounterUntil"), "Saber intuition counter state is missing");
assert(arena.includes("handleIntuitionDamageCounter"), "Saber intuition damage counter handler is missing");
assert(arena.includes("const counterDamage = actualDamage"), "Saber intuition counter damage should equal the damage taken");
assert(!arena.includes("mechanic.windBarrierUntil > t ? 0.8 : 0"), "Saber wind barrier should no longer provide fixed damage reduction");
assert(arena.includes("swordChargeDamageReduction"), "Saber sword charge damage reduction is missing");
assert(arena.includes("SWORD_CHARGE_REDUCTION_CAP = 0.72"), "Saber sword charge reduction cap is missing");
assert(arena.includes("TOTAL_DAMAGE_REDUCTION_CAP = 0.9"), "Saber total damage reduction cap is missing");
assert(arena.includes("WIND_BARRIER_DAMAGE_REDUCTION_CAP = 0.99"), "Saber wind barrier reduction cap should reach 99%");
assert(app.includes("WIND_BARRIER_DAMAGE_REDUCTION_CAP = 0.99"), "scout estimator should mirror wind barrier reduction cap");
assert(arena.includes("addWindBarrierShield"), "Saber wind barrier shield gain is missing");
assert(arena.includes("WIND_BARRIER_SHIELD_BASE"), "Saber wind barrier shield values are missing");
assert(!arena.includes("WIND_BARRIER_SHIELD_CAP"), "Saber wind barrier shield should be permanent and uncapped");
assert(!arena.includes("updateShieldStates"), "Saber permanent shield should not expire through shield state cleanup");
assert(arena.includes("const shielded = allowShield && !trueDamage && this.state[side].shield > 0"), "Saber permanent shield should absorb ordinary damage while available");
assert(arena.includes("const shieldRatio = clamp(state.shield / fighter.hp, 0, 1)"), "Saber shield should be represented on the HP bar");
assert(arena.includes("const reduction = Math.min(reductionCap, chargeReduction + murasameReduction + intuitionReduction)"), "damage reduction should also affect true damage");
assert(arena.includes("allowShield && !trueDamage"), "true damage should still bypass wind barrier shields");
assert(arena.includes("mechanic.intuitionCounterUntil > t ? 0.5 : 0"), "Saber intuition counter must provide 50% damage reduction");
assert(arena.includes("mechanic.windBarrierUntil > t ? WIND_BARRIER_DAMAGE_REDUCTION_CAP : TOTAL_DAMAGE_REDUCTION_CAP"), "Saber wind barrier should raise the reduction cap");
assert(arena.includes("spawnExcaliburVfx"), "Saber Excalibur visual impact is missing");
assert(arena.includes("drawResultShowdown"), "final showdown result scene is missing");
assert(arena.includes("drawResultPortrait"), "final result must render enlarged avatar portraits");
assert(arena.includes("maybeAnnounceFinalWindow"), "final pressure should announce itself once");
assert(arena.includes("drawSafeHudText"), "battle canvas should render text only through the safe HUD text helper");
assert(arena.includes("SAFE_TEXT_TOP_MAX_Y"), "safe HUD text top zone is missing");
assert(arena.includes("SAFE_TEXT_BOTTOM_MIN_Y"), "safe HUD text bottom zone is missing");
assert(arena.includes("SAFE_TEXT_SIDE_MAX_X"), "safe HUD text side zone is missing");
assert(arena.includes("drawBottomBattleText"), "bottom explanatory battle text is missing");
assert(arena.includes("K.O. 胜利"), "final winner screen should include result text");
assert(arena.includes("左侧出招"), "left edge skill text is missing");
assert(arena.includes("右侧出招"), "right edge skill text is missing");
assert(arena.includes("this.fields.push"), "ability fields must be created by skills");
assert(arena.includes('field.kind === "pull"'), "field forces must interfere with movement");
assert(arena.includes("残血"), "low-hp cliffhanger callout is missing");
assert(arena.includes("逆风反打"), "comeback strike callout is missing");
assert(arena.includes("comebackGap"), "comeback strike detection must compare pre-hit HP gap");
assert(!arena.includes("drawOpeningFaceoff"), "recorded battle should not include text-based cold-open overlays");
assert(!arena.includes("drawViralPrompt"), "recorded battle should not include voting prompt overlays");
assert(!arena.includes("ImpactCard"), "recorded battle should not include text impact cards");
assert(!arena.includes("BulletComment"), "recorded battle should not include bullet-comment overlays");
assert(!arena.includes("drawLastHitReplay"), "recorded battle should not include a text replay panel");
assert(!arena.includes("LAST HIT REPLAY"), "recorded battle should not include replay text");
assert(!arena.includes("先押胜负"), "recorded battle should not include side-picking text");
assert(!arena.includes("弹幕站队"), "recorded battle should not include bullet-comment text");
assert(!arena.includes("评论押谁赢"), "recorded battle should not include comment prompt text");
assert(!arena.includes("随机骰子开打"), "recorded battle should not include explanatory text");
assert(!arena.includes("drawColdOpen"), "story cold-open overlay should be removed");
assert(!arena.includes("drawEnding"), "scripted ending overlay should be removed");
assert(!arena.includes("终局收缩"), "endgame shrink should be removed");
assert(!arena.includes("actions"), "scripted action timelines should be removed");
assert(!arena.includes("THREE"), "arena should not use Three.js");
assert(!arena.includes("SphereGeometry"), "arena should not render 3D spheres");

console.log("Static verification passed");
console.log(`Roster: ${fighters.map((fighter) => fighter.id).join(", ")}`);

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertSkillOrder(fighter, names, label) {
  names.forEach((name, index) => {
    assert(fighter.skills[index]?.name === name, `${label} skill ${index + 1} must be ${name}`);
  });
}
