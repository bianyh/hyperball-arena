import { HyperBallArena } from "./game/arena.js";
import { createMatch, fighters, getFighter } from "./game/roster.js";
import type { ClipMoment, Fighter, MatchConfig, MatchEndDetail, MatchHighlight, Side, Skill } from "./game/types.js";

type RecordingState = "idle" | "recording" | "transcoding" | "ready";
type ArenaSoundKind = "roll" | "cast" | "hit" | "heavy-hit" | "miss" | "guard" | "collision" | "shield" | "ko";

interface ScoutCandidate {
  seed: number;
  score: number;
  hook: string;
  tags: string[];
  maxDamage: number;
  maxDamageSkill?: string;
  maxCombo: number;
  maxComboFighter?: string;
  heavyHits: number;
  lowHpMoments: number;
  collisionDamage: number;
  winner?: string;
  elapsed: number;
}

interface ViralMatchup {
  title: string;
  hook: string;
  votePrompt: string;
  leftId: string;
  rightId: string;
  tags: string[];
}

interface ViralPoolPick {
  matchup: ViralMatchup;
  matchupIndex: number;
  candidate: ScoutCandidate;
  candidateIndex: number;
  groupCandidates: ScoutCandidate[];
}

interface PublishPlan {
  grade: "建议发" | "可备选" | "建议重录";
  score: number;
  title: string;
  cover: string;
  slot: string;
  reason: string;
  checklist: string[];
}

interface PlatformPack {
  titleVariants: string[];
  douyin: string;
  bilibili: string;
  xiaohongshu: string;
  pinnedComment: string;
}

interface RecordingAssetSource {
  kind: "viral-pool" | "scout" | "manual";
  label: string;
  rank?: number;
  score?: number;
  hook?: string;
  votePrompt?: string;
  tags: string[];
}

interface RecordingAsset {
  id: number;
  fileName: string;
  url: string;
  publishUrl: string;
  subtitleUrl: string;
  cutSheetUrl: string;
  metadataUrl: string;
  replayUrl: string;
  size: number;
  matchTitle: string;
  leftId: string;
  rightId: string;
  seed: number;
  duration: number;
  headline: string;
  tags: string[];
  source: RecordingAssetSource;
  highlight: MatchHighlight;
  scoutIndex?: number;
  scoutScore?: number;
  poolIndex?: number;
  poolTitle?: string;
  clipMoments: ClipMoment[];
  publishText: string;
  subtitleText: string;
  cutSheetText: string;
  publishPlan: PublishPlan;
  platformPack: PlatformPack;
  autoStopped: boolean;
}

interface InitialMatchParams {
  leftId: string;
  rightId: string;
  seed: number;
  hasSeed: boolean;
  duration?: number;
}

interface ArenaSoundDetail {
  kind: ArenaSoundKind;
  intensity: number;
  pan: number;
}

interface SoundEngine {
  context: AudioContext;
  output: GainNode;
  recordingDestination: MediaStreamAudioDestinationNode;
}

type DebugWindow = Window & {
  __lastArenaSoundKind?: ArenaSoundKind;
  __lastArenaFinished?: MatchEndDetail;
  __lastAutoStopReason?: string;
  __lastRecordingFileName?: string;
  __lastRecordingReady?: { fileName: string; size: number; autoStopped: boolean; replayUrl?: string; seed?: number; leftId?: string; rightId?: string; poolIndex?: number };
  __lastRecordingTrackCounts?: { audio: number; video: number };
  __lastPosterDataUrl?: string;
  __lastScoutResult?: { selected: ScoutCandidate; candidates: ScoutCandidate[]; selectedIndex: number; recordedSeeds: number[] };
  __lastScoutQueueState?: { selectedIndex: number; recordedCount: number; recordedSeeds: number[]; visibleCount: number };
  __lastScoutRecording?: { seed: number; index: number; fileName: string; tags: string[]; score: number };
  __lastViralMatchup?: { selectedIndex: number; matchup: ViralMatchup; count: number };
  __lastViralPool?: { picks: ViralPoolPick[]; selectedIndex: number; matchupCount: number; runsPerMatchup: number; recordedKeys: string[]; recordedCount: number; visibleCount: number; uniqueMatchupCount: number; autoRecording: boolean };
  __lastInitialMatchParams?: InitialMatchParams;
  __recordingAssets?: RecordingAsset[];
};

const RESULT_HOLD_MS = 2300;
const SCOUT_RUNS = 24;
const VIRAL_POOL_RUNS_PER_MATCHUP = 14;
const VIRAL_POOL_VISIBLE = 8;
const MAX_RECORDING_ASSETS = 12;
const DURATION_PRESETS = [15, 30, 48];
const DAMAGE_SCALE = 1;
const HEAVY_HIT_DAMAGE = 18;
const BIG_HIT_DAMAGE = 24;
const CLOSE_FINISH_HP_GAP = 120;
const SWORD_CHARGE_REDUCTION_CAP = 0.72;
const TOTAL_DAMAGE_REDUCTION_CAP = 0.9;
const WIND_BARRIER_DAMAGE_REDUCTION_CAP = 0.99;
const WIND_BARRIER_SHIELD_BASE = 70;
const WIND_BARRIER_SHIELD_PER_CHARGE = 12;
const RESOURCE_VISUAL_CAP = 10;
const MURASAME_SCOUT_POWER_MAX = 100;
const RAILGUN_SCOUT_NODE_MAX = 5;
const RAILGUN_SCOUT_ELECTRIFIED_BONUS = 1.22;
const RAILGUN_SCOUT_NODE_DETONATION_DAMAGE = 125;
const RAILGUN_SCOUT_ARMOR_DAMAGE_MULTIPLIER = 10;
const MITSURI_SCOUT_FRENZY_HP_RATIO = 0.35;
const MITSURI_SCOUT_CHERISHED_DAMAGE_MULTIPLIER = 1.12;
const MITSURI_SCOUT_FRENZY_LIFESTEAL_MULTIPLIER = 1.7;
const MITSURI_SCOUT_REND_RECOVERY_REDUCTION_PER_STACK = 0.045;
const MITSURI_SCOUT_REND_RECOVERY_REDUCTION_CAP = 0.75;
const MITSURI_SCOUT_OVERSHIELD_CAP = 420;
const MITSURI_SCOUT_ULTIMATE_REND_LINEAR_CAP = 120;
const MITSURI_SCOUT_HEAL_DOUBLE_EXPONENT_CAP = 20;
const MURASAME_SCOUT_SLAYING_SKILLS: Skill[] = [
  { name: "神刀·疾", mark: "疾", kind: "dash", mode: "melee", caption: "高速破盾", damage: 28, windup: 0.14, accuracy: 0.9 },
  { name: "神刀·断", mark: "断", kind: "copy", mode: "melee", caption: "重斩破盾", damage: 42, windup: 0.22, accuracy: 0.86, pierceCount: 4 },
  { name: "神步·闪", mark: "闪", kind: "dash", mode: "melee", caption: "瞬步追击", damage: 24, windup: 0.12, accuracy: 0.92 },
  { name: "神刀解放·丛雨丸", mark: "神", kind: "copy", mode: "melee", caption: "杀伐终斩", damage: 180, windup: 0.42, accuracy: 0.86, pierceCount: 9, ultimate: true }
];
const VIRAL_MATCHUPS: ViralMatchup[] = [
  {
    title: "紫藤毒对圣剑局",
    hook: "蝴蝶忍 VS Saber，三针叠毒、终毒引爆和逐次变大的 Excalibur 正面对撞",
    votePrompt: "紫藤终毒和叠层誓约胜利之剑，评论区押谁先收掉对手？",
    leftId: "shinobu",
    rightId: "saber",
    tags: ["三针叠毒", "圣剑叠层", "终结技对决"]
  },
  {
    title: "圣剑反制毒针局",
    hook: "Saber 先手开风王结界护盾和直感反击，蝴蝶忍靠三枚蜂针和贴边六转找破绽",
    votePrompt: "风王护盾加直感反击能不能扛到 Excalibur 出手？",
    leftId: "saber",
    rightId: "shinobu",
    tags: ["蓄势减伤", "三针追踪", "残血反转"]
  },
  {
    title: "终毒速攻局",
    hook: "蝴蝶忍先手抢毒栈，百足蛇腹低毒刮痧、高毒才可能直接 K.O.",
    votePrompt: "蝴蝶忍叠满紫藤毒前，Saber 来得及把圣剑叠起来吗？",
    leftId: "shinobu",
    rightId: "saber",
    tags: ["高速刺杀", "毒层爆发", "强力第四技"]
  },
  {
    title: "骑士王压场局",
    hook: "Saber 用风王结界护盾稳住防线，骑士突击撞边还能弹出金蓝剑气",
    votePrompt: "Saber 是靠直感反击翻盘，还是会被满层紫藤毒拖垮？",
    leftId: "saber",
    rightId: "shinobu",
    tags: ["风王结界", "边界剑气", "直感反击"]
  }
];
const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element is missing");
}
const initialDuration = readDurationOverride();
const pressureBoost = readPressureBoost();
let selectedDuration = initialDuration ?? 48;
const initialMatchParams = readInitialMatchParams();

root.innerHTML = `
  <main class="app-shell">
    <section class="studio">
      <div class="stage-wrap">
        <div class="stage" aria-label="二次元角色头像球随机模拟画布"></div>
      </div>
      <aside class="control-panel">
        <div class="brand-row">
          <div class="brand-mark">REC</div>
          <div>
            <h1>二次元超能力小球斗场</h1>
            <p>真实头像 · 掷骰技能 · 9:16 随机战斗导出 MP4</p>
          </div>
        </div>

        <div class="duel-selectors">
          <label class="field">
            <span>左侧角色</span>
            <select id="leftSelect"></select>
          </label>
          <label class="field">
            <span>右侧角色</span>
            <select id="rightSelect"></select>
          </label>
        </div>

        <div class="duration-card">
          <span class="eyebrow">成片时长</span>
          <div class="duration-options" id="durationOptions"></div>
        </div>

        <div class="button-grid">
          <button type="button" class="action-button primary" id="playButton">开局模拟</button>
          <button type="button" class="action-button" id="replayButton">重新随机</button>
          <button type="button" class="action-button scout" id="scoutButton">精选爆点局</button>
          <button type="button" class="action-button pool" id="poolButton">全局爆款池</button>
          <button type="button" class="action-button record" id="recordButton">录制视频</button>
          <a class="action-button download disabled" id="downloadButton" aria-disabled="true">下载 MP4</a>
          <button type="button" class="action-button" id="posterButton">下载封面</button>
          <button type="button" class="action-button" id="copyButton">复制文案</button>
        </div>

        <div class="preset-card" id="presetCard">
          <span class="eyebrow">爆款组合</span>
          <div class="preset-list" id="presetList"></div>
        </div>

        <div class="match-card">
          <span class="eyebrow" id="matchLabel"></span>
          <h2 id="matchTitle"></h2>
          <p id="skillSummary"></p>
        </div>

        <div class="highlight-card">
          <span class="eyebrow">本局看点</span>
          <strong id="highlightTitle"></strong>
          <p id="highlightDetail"></p>
          <div class="highlight-stats">
            <span id="damageStat"></span>
            <span id="comboStat"></span>
            <span id="scoreStat"></span>
            <span id="hookStat"></span>
            <span id="hpStat"></span>
          </div>
          <div class="clip-list" id="clipList"></div>
        </div>

        <div class="pool-card is-hidden" id="poolCard">
          <span class="eyebrow">今日素材池</span>
          <strong id="poolTitle"></strong>
          <p id="poolDetail"></p>
          <div class="pool-list" id="poolList"></div>
          <div class="pool-actions">
            <button type="button" class="action-button pool-record" id="recordPoolButton">连录素材池</button>
            <button type="button" class="action-button pool-copy" id="copyPoolButton">复制选题</button>
          </div>
        </div>

        <div class="scout-card is-hidden" id="scoutCard">
          <span class="eyebrow">爆点试跑</span>
          <strong id="scoutTitle"></strong>
          <p id="scoutDetail"></p>
          <div class="scout-list" id="scoutList"></div>
          <div class="scout-actions">
            <button type="button" class="action-button scout-queue" id="recordScoutButton">录当前候选</button>
            <button type="button" class="action-button scout-queue secondary" id="nextScoutButton">下个候选</button>
          </div>
        </div>

        <div class="status-dot is-hidden" id="statusBox">正在录制，结束后自动生成文件</div>
        <div class="notice-box is-hidden" id="noticeBox"></div>
        <div class="error-box is-hidden" id="errorBox"></div>

        <div class="asset-card is-hidden" id="assetCard">
          <span class="eyebrow">已生成素材</span>
          <strong id="assetTitle"></strong>
          <div class="asset-rank-list" id="assetRankList"></div>
          <div class="asset-session-actions">
            <button type="button" class="action-button asset-schedule" id="copyScheduleButton">复制发布排期</button>
            <button type="button" class="action-button asset-index" id="copySessionIndexButton">复制素材索引</button>
            <button type="button" class="action-button asset-review" id="copyQualityReportButton">复制质量复盘</button>
            <a class="action-button asset-manifest disabled" id="downloadManifestButton" aria-disabled="true">下载会话 JSON</a>
          </div>
          <div class="asset-list" id="assetList"></div>
        </div>

        <div class="production-notes">
          <h3>发布建议</h3>
          <p>视频节奏保留真实头像、掷骰点数、技能命中/落空、残血和 K.O. 字幕。每次重新随机都会生成新的轨迹、爆点和胜负结果。</p>
        </div>
      </aside>
    </section>
  </main>
`;

const stage = query<HTMLDivElement>(".stage");
const leftSelect = query<HTMLSelectElement>("#leftSelect");
const rightSelect = query<HTMLSelectElement>("#rightSelect");
const durationOptions = query<HTMLElement>("#durationOptions");
const matchLabel = query<HTMLElement>("#matchLabel");
const matchTitle = query<HTMLElement>("#matchTitle");
const skillSummary = query<HTMLElement>("#skillSummary");
const highlightTitle = query<HTMLElement>("#highlightTitle");
const highlightDetail = query<HTMLElement>("#highlightDetail");
const damageStat = query<HTMLElement>("#damageStat");
const comboStat = query<HTMLElement>("#comboStat");
const scoreStat = query<HTMLElement>("#scoreStat");
const hookStat = query<HTMLElement>("#hookStat");
const hpStat = query<HTMLElement>("#hpStat");
const clipList = query<HTMLElement>("#clipList");
const playButton = query<HTMLButtonElement>("#playButton");
const replayButton = query<HTMLButtonElement>("#replayButton");
const scoutButton = query<HTMLButtonElement>("#scoutButton");
const poolButton = query<HTMLButtonElement>("#poolButton");
const recordButton = query<HTMLButtonElement>("#recordButton");
const downloadButton = query<HTMLAnchorElement>("#downloadButton");
const posterButton = query<HTMLButtonElement>("#posterButton");
const copyButton = query<HTMLButtonElement>("#copyButton");
const poolCard = query<HTMLElement>("#poolCard");
const poolTitle = query<HTMLElement>("#poolTitle");
const poolDetail = query<HTMLElement>("#poolDetail");
const poolList = query<HTMLElement>("#poolList");
const recordPoolButton = query<HTMLButtonElement>("#recordPoolButton");
const copyPoolButton = query<HTMLButtonElement>("#copyPoolButton");
const scoutCard = query<HTMLElement>("#scoutCard");
const scoutTitle = query<HTMLElement>("#scoutTitle");
const scoutDetail = query<HTMLElement>("#scoutDetail");
const scoutList = query<HTMLElement>("#scoutList");
const recordScoutButton = query<HTMLButtonElement>("#recordScoutButton");
const nextScoutButton = query<HTMLButtonElement>("#nextScoutButton");
const statusBox = query<HTMLElement>("#statusBox");
const noticeBox = query<HTMLElement>("#noticeBox");
const errorBox = query<HTMLElement>("#errorBox");
const assetCard = query<HTMLElement>("#assetCard");
const assetTitle = query<HTMLElement>("#assetTitle");
const assetRankList = query<HTMLElement>("#assetRankList");
const copyScheduleButton = query<HTMLButtonElement>("#copyScheduleButton");
const copySessionIndexButton = query<HTMLButtonElement>("#copySessionIndexButton");
const copyQualityReportButton = query<HTMLButtonElement>("#copyQualityReportButton");
const downloadManifestButton = query<HTMLAnchorElement>("#downloadManifestButton");
const assetList = query<HTMLElement>("#assetList");
const presetList = query<HTMLElement>("#presetList");

let currentMatch = createSelectedMatch(initialMatchParams.leftId, initialMatchParams.rightId, initialMatchParams.seed);
let arena = new HyperBallArena(stage, currentMatch);
let recorder: MediaRecorder | null = null;
let autoStopTimer = 0;
let recordingStartTimer = 0;
let downloadUrl = "";
let recordingState: RecordingState = "idle";
let soundEngine: SoundEngine | null = null;
let lastFinishedDetail: MatchEndDetail | null = null;
let autoStoppedRecording = false;
let activeRecordingMatch: MatchConfig | null = null;
let scoutedSeed: number | null = initialMatchParams.hasSeed ? initialMatchParams.seed : null;
let scoutCandidates: ScoutCandidate[] = [];
let selectedScout: ScoutCandidate | null = null;
let selectedScoutIndex = -1;
let viralPoolPicks: ViralPoolPick[] = [];
let selectedViralPoolIndex = -1;
let recordingViralPoolIndex = -1;
let poolAutoRecording = false;
let recordingScout: ScoutCandidate | null = null;
let recordingScoutIndex = -1;
let sessionManifestUrl = "";
const recordedScoutSeeds = new Set<number>();
const recordedViralPoolKeys = new Set<string>();
let recordingAssetId = 0;
const recordingAssets: RecordingAsset[] = [];

leftSelect.innerHTML = fighters.map((fighter) => optionFor(fighter)).join("");
rightSelect.innerHTML = fighters.map((fighter) => optionFor(fighter)).join("");
leftSelect.value = currentMatch.left.id;
rightSelect.value = currentMatch.right.id;
(window as DebugWindow).__lastInitialMatchParams = initialMatchParams;
renderDurationOptions();
renderViralMatchups();
renderMatchInfo();
attachArenaSound(arena.getCanvas());
attachArenaFinished(arena.getCanvas());
arena.replay(initialMatchParams.hasSeed);
window.setInterval(renderHighlight, 420);

leftSelect.addEventListener("change", () => {
  if (leftSelect.value === rightSelect.value) {
    rightSelect.value = fighters.find((fighter) => fighter.id !== leftSelect.value)?.id ?? rightSelect.value;
  }
  startNewMatch();
});

rightSelect.addEventListener("change", () => {
  if (rightSelect.value === leftSelect.value) {
    leftSelect.value = fighters.find((fighter) => fighter.id !== rightSelect.value)?.id ?? leftSelect.value;
  }
  startNewMatch();
});

durationOptions.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const button = target.closest<HTMLButtonElement>("[data-duration]");
  if (!button) {
    return;
  }
  selectDuration(Number(button.dataset.duration));
});

playButton.addEventListener("click", () => {
  hideError();
  void ensureSoundReady();
  arena.replay(scoutedSeed !== null);
});

replayButton.addEventListener("click", () => {
  hideError();
  void ensureSoundReady();
  startNewMatch();
});

scoutButton.addEventListener("click", () => {
  runScout();
});

poolButton.addEventListener("click", () => {
  runViralPool();
});

recordButton.addEventListener("click", () => {
  if (recordingState === "recording") {
    poolAutoRecording = false;
    updatePoolAutoButton();
    stopRecording();
    return;
  }
  if (recordingState === "transcoding") {
    showError("正在转码 MP4，请等待下载按钮可用后再录制。");
    return;
  }
  queueStartRecording();
});

posterButton.addEventListener("click", () => {
  downloadPoster();
});

copyButton.addEventListener("click", () => {
  copyPublishText();
});

scoutList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const button = target.closest<HTMLButtonElement>("[data-scout-index]");
  if (!button) {
    return;
  }
  selectScoutCandidate(Number(button.dataset.scoutIndex));
});

recordScoutButton.addEventListener("click", () => {
  recordSelectedScout();
});

nextScoutButton.addEventListener("click", () => {
  selectNextScoutCandidate();
});

poolList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const button = target.closest<HTMLButtonElement>("[data-pool-index]");
  if (!button) {
    return;
  }
  selectViralPoolPick(Number(button.dataset.poolIndex));
});

copyPoolButton.addEventListener("click", () => {
  copyViralPoolText();
});

copyScheduleButton.addEventListener("click", () => {
  copyRecordingScheduleText();
});

copySessionIndexButton.addEventListener("click", () => {
  copySessionIndexText();
});

copyQualityReportButton.addEventListener("click", () => {
  copyQualityReportText();
});

recordPoolButton.addEventListener("click", () => {
  if (recordingState === "recording") {
    if (poolAutoRecording) {
      poolAutoRecording = false;
      updatePoolAutoButton();
      stopRecording();
      return;
    }
    showError("当前正在单条录制，请先停止录制。");
    return;
  }
  if (recordingState === "transcoding") {
    showError("正在转码 MP4，请稍后再启动连录。");
    return;
  }
  startPoolAutoRecording();
});

presetList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const button = target.closest<HTMLButtonElement>("[data-preset-index]");
  if (!button) {
    return;
  }
  selectViralMatchup(Number(button.dataset.presetIndex));
});

assetList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const copyButton = target.closest<HTMLButtonElement>("[data-copy-asset]");
  const subtitleButton = target.closest<HTMLButtonElement>("[data-copy-subtitle]");
  const cutSheetButton = target.closest<HTMLButtonElement>("[data-copy-cuts]");
  const platformButton = target.closest<HTMLButtonElement>("[data-copy-platform]");
  const assetId = copyButton
    ? Number(copyButton.dataset.copyAsset)
    : subtitleButton
      ? Number(subtitleButton.dataset.copySubtitle)
      : cutSheetButton
        ? Number(cutSheetButton.dataset.copyCuts)
        : platformButton
          ? Number(platformButton.dataset.copyPlatform)
          : undefined;
  if (assetId === undefined) {
    return;
  }
  const asset = recordingAssets.find((item) => item.id === assetId);
  if (asset) {
    if (platformButton) {
      copyAssetPlatformPack(asset);
    } else if (cutSheetButton) {
      copyAssetCutSheetText(asset);
    } else if (subtitleButton) {
      copyAssetSubtitleText(asset);
    } else {
      copyAssetPublishText(asset);
    }
  }
});

function query<T extends Element>(selector: string): T {
  const element = root!.querySelector(selector);
  if (!element) {
    throw new Error(`${selector} is missing`);
  }
  return element as T;
}

function optionFor(fighter: Fighter) {
  return `<option value="${fighter.id}">${fighter.name} · ${fighter.series}</option>`;
}

function renderDurationOptions() {
  const options = durationPresetOptions();
  durationOptions.innerHTML = options.map((duration) => (
    `<button type="button" class="duration-option${duration === selectedDuration ? " selected" : ""}" data-duration="${duration}">${duration}s</button>`
  )).join("");
  updateDurationButtons();
}

function durationPresetOptions() {
  return Array.from(new Set([...DURATION_PRESETS, selectedDuration])).sort((a, b) => a - b);
}

function selectDuration(duration: number) {
  hideError();
  if (isRecordingBusy()) {
    showError("录制或转码中不能切换成片时长，请稍后再试。");
    return;
  }
  const nextDuration = clampNumber(duration, 4, 120);
  if (nextDuration === selectedDuration) {
    return;
  }
  selectedDuration = nextDuration;
  selectedScout = null;
  selectedScoutIndex = -1;
  selectedViralPoolIndex = -1;
  recordingViralPoolIndex = -1;
  scoutCandidates = [];
  recordedScoutSeeds.clear();
  viralPoolPicks = [];
  recordedViralPoolKeys.clear();
  clearScout();
  renderDurationOptions();
  const seed = scoutedSeed ?? currentMatch.seed;
  scoutedSeed = seed;
  currentMatch = createSelectedMatch(leftSelect.value, rightSelect.value, seed);
  arena.setMatch(currentMatch);
  arena.replay(true);
  renderMatchInfo();
  renderViralMatchups();
  renderViralPool();
  clearRecording();
  showNotice(`已切换成片时长：${formatUrlNumber(selectedDuration)}s`);
}

function updateDurationButtons() {
  const isRecording = isRecordingBusy();
  durationOptions.querySelectorAll<HTMLButtonElement>(".duration-option").forEach((button) => {
    const duration = Number(button.dataset.duration);
    button.disabled = isRecording;
    button.classList.toggle("selected", duration === selectedDuration);
  });
}

function renderViralMatchups(selectedIndex = selectedViralMatchupIndex()) {
  presetList.innerHTML = VIRAL_MATCHUPS.map((matchup, index) => viralMatchupHtml(matchup, index, index === selectedIndex)).join("");
  if (selectedIndex >= 0) {
    publishViralMatchupDebug(selectedIndex);
  }
}

function viralMatchupHtml(matchup: ViralMatchup, index: number, selected: boolean) {
  const left = getFighter(matchup.leftId);
  const right = getFighter(matchup.rightId);
  const tags = matchup.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("");
  return [
    `<button type="button" class="preset-option${selected ? " selected" : ""}" data-preset-index="${index}">`,
    `<strong>${escapeHtml(matchup.title)}</strong>`,
    `<span>${escapeHtml(left.name)} VS ${escapeHtml(right.name)}</span>`,
    `<em>${escapeHtml(matchup.hook)}</em>`,
    `<em>${escapeHtml(matchup.votePrompt)}</em>`,
    `<small>${tags}</small>`,
    `</button>`
  ].join("");
}

function selectedViralMatchupIndex() {
  return VIRAL_MATCHUPS.findIndex((matchup) => matchup.leftId === leftSelect.value && matchup.rightId === rightSelect.value);
}

function selectViralMatchup(index: number) {
  hideError();
  if (isRecordingBusy()) {
    showError("录制或转码中不能切换爆款组合，请稍后再试。");
    return;
  }
  const matchup = VIRAL_MATCHUPS[index];
  if (!matchup) {
    return;
  }
  leftSelect.value = matchup.leftId;
  rightSelect.value = matchup.rightId;
  selectedViralPoolIndex = -1;
  recordingViralPoolIndex = -1;
  renderViralMatchups(index);
  renderViralPool();
  publishViralMatchupDebug(index);
  runScout();
  showNotice(`已载入爆款组合：${matchup.title} · ${matchup.tags.slice(0, 2).join("、")}`);
}

function publishViralMatchupDebug(index = selectedViralMatchupIndex()) {
  const matchup = VIRAL_MATCHUPS[index];
  if (!matchup) {
    return;
  }
  (window as DebugWindow).__lastViralMatchup = {
    selectedIndex: index,
    matchup,
    count: VIRAL_MATCHUPS.length
  };
}

function runViralPool() {
  hideError();
  if (isRecordingBusy()) {
    showError("录制或转码中不能扫描素材池，请稍后再试。");
    return;
  }

  const picks = buildViralPool(Date.now());
  if (picks.length === 0) {
    showError("暂时没有可用素材池候选。");
    return;
  }

  viralPoolPicks = picks;
  selectedViralPoolIndex = -1;
  recordingViralPoolIndex = -1;
  recordedViralPoolKeys.clear();
  renderViralPool();
  selectViralPoolPick(0, true);
  const top = viralPoolPicks[0];
  showNotice(`已生成素材池 Top ${viralPoolPicks.length}：#1 ${top.matchup.title} · ${top.candidate.score}/100`);
}

function startPoolAutoRecording() {
  hideError();
  if (isRecordingBusy()) {
    showError("录制或转码中不能启动连录，请稍后再试。");
    return;
  }
  if (viralPoolPicks.length === 0) {
    const picks = buildViralPool(Date.now());
    if (picks.length === 0) {
      showError("暂时没有可用素材池候选。");
      return;
    }
    viralPoolPicks = picks;
    selectedViralPoolIndex = -1;
    recordingViralPoolIndex = -1;
    recordedViralPoolKeys.clear();
    renderViralPool();
  }

  const selectedPick = selectedViralPoolIndex >= 0 ? viralPoolPicks[selectedViralPoolIndex] : undefined;
  const selectedRecorded = selectedPick ? recordedViralPoolKeys.has(viralPoolPickKey(selectedPick)) : true;
  const nextIndex = selectedPick && !selectedRecorded
    ? selectedViralPoolIndex
    : findNextUnrecordedViralPoolIndex(selectedViralPoolIndex);
  if (nextIndex < 0) {
    showNotice("素材池 Top 候选都已录过，可以重新生成一组。");
    return;
  }

  selectViralPoolPick(nextIndex, true);
  poolAutoRecording = true;
  updatePoolAutoButton();
  showNotice(`开始连录素材池：从 #${nextIndex + 1} 开始。`);
  queueStartRecording();
}

function buildViralPool(baseSeed: number) {
  const picks: ViralPoolPick[] = [];
  const bestByMatchup: ViralPoolPick[] = [];
  VIRAL_MATCHUPS.forEach((matchup, matchupIndex) => {
    const left = getFighter(matchup.leftId);
    const right = getFighter(matchup.rightId);
    const groupCandidates = Array.from({ length: VIRAL_POOL_RUNS_PER_MATCHUP }, (_, runIndex) => (
      estimateScoutCandidate(left, right, hashNumber(`${left.id}-${right.id}-pool-${baseSeed}-${runIndex}`))
    )).sort((a, b) => b.score - a.score);

    const matchupPicks = groupCandidates.slice(0, 3).map((candidate, candidateIndex) => ({
        matchup,
        matchupIndex,
        candidate,
        candidateIndex,
        groupCandidates
      }));
    picks.push(...matchupPicks);
    if (matchupPicks[0]) {
      bestByMatchup.push(matchupPicks[0]);
    }
  });

  const selected = bestByMatchup
    .sort(compareViralPoolPick)
    .slice(0, Math.min(VIRAL_POOL_VISIBLE, bestByMatchup.length));
  picks.sort(compareViralPoolPick).forEach((pick) => {
    if (selected.length >= VIRAL_POOL_VISIBLE) {
      return;
    }
    if (!selected.some((selectedPick) => sameViralPoolPick(selectedPick, pick))) {
      selected.push(pick);
    }
  });

  return selected.sort(compareViralPoolPick);
}

function compareViralPoolPick(a: ViralPoolPick, b: ViralPoolPick) {
  return b.candidate.score - a.candidate.score
    || b.candidate.maxDamage - a.candidate.maxDamage
    || b.candidate.maxCombo - a.candidate.maxCombo
    || b.candidate.heavyHits - a.candidate.heavyHits;
}

function sameViralPoolPick(a: ViralPoolPick, b: ViralPoolPick) {
  return a.matchupIndex === b.matchupIndex && a.candidate.seed === b.candidate.seed;
}

function renderViralPool() {
  publishViralPoolDebug();
  poolCard.classList.toggle("is-hidden", viralPoolPicks.length === 0);
  if (viralPoolPicks.length === 0) {
    poolTitle.textContent = "";
    poolDetail.textContent = "";
    poolList.innerHTML = "";
    return;
  }

  const selected = viralPoolPicks[selectedViralPoolIndex] ?? viralPoolPicks[0];
  const recordedCount = viralPoolPicks.filter((pick) => recordedViralPoolKeys.has(viralPoolPickKey(pick))).length;
  const uniqueMatchupCount = new Set(viralPoolPicks.map((pick) => pick.matchupIndex)).size;
  poolTitle.textContent = `扫描 ${VIRAL_MATCHUPS.length} 组 · 每组 ${VIRAL_POOL_RUNS_PER_MATCHUP} 局 · Top ${viralPoolPicks.length} · 已录 ${recordedCount}/${viralPoolPicks.length}`;
  poolDetail.textContent = [
    selected.matchup.hook,
    selected.matchup.votePrompt,
    `当前 ${selected.candidate.score}/100`,
    `覆盖 ${uniqueMatchupCount} 组`,
    selected.candidate.tags.join(" / "),
    selected.candidate.winner ? `${selected.candidate.winner} 预估胜出` : "胜负待定"
  ].join(" / ");
  poolList.innerHTML = viralPoolPicks.map((pick, index) => viralPoolPickHtml(pick, index, index === selectedViralPoolIndex)).join("");
  copyPoolButton.disabled = isRecordingBusy();
  updatePoolAutoButton();
}

function viralPoolPickHtml(pick: ViralPoolPick, index: number, selected: boolean) {
  const left = getFighter(pick.matchup.leftId);
  const right = getFighter(pick.matchup.rightId);
  const candidate = pick.candidate;
  const combo = candidate.maxCombo > 1 ? ` · x${candidate.maxCombo}` : "";
  const winner = candidate.winner ? ` · ${escapeHtml(candidate.winner)}` : "";
  const recorded = recordedViralPoolKeys.has(viralPoolPickKey(pick));
  return [
    `<button type="button" class="pool-option${selected ? " selected" : ""}${recorded ? " recorded" : ""}" data-pool-index="${index}" data-recorded="${recorded ? "true" : "false"}">`,
    `<strong>#${index + 1} ${candidate.score}/100 · ${escapeHtml(pick.matchup.title)}${recorded ? "<small>已录</small>" : ""}</strong>`,
    `<span>${escapeHtml(left.name)} VS ${escapeHtml(right.name)} · ${candidate.maxDamage}HP${combo}${winner}</span>`,
    `<em>${escapeHtml(candidate.hook)}</em>`,
    `<em>${escapeHtml(pick.matchup.votePrompt)}</em>`,
    `<small class="pool-tags">${scoutTagsHtml([...pick.matchup.tags.slice(0, 1), ...candidate.tags.slice(0, 3)])}</small>`,
    `</button>`
  ].join("");
}

function selectViralPoolPick(index: number, silent = false, clearCurrentRecording = true) {
  hideError();
  if (isRecordingBusy()) {
    showError("录制或转码中不能切换素材池候选，请稍后再试。");
    return;
  }
  const pick = viralPoolPicks[index];
  if (!pick) {
    return;
  }

  leftSelect.value = pick.matchup.leftId;
  rightSelect.value = pick.matchup.rightId;
  selectedViralPoolIndex = index;
  recordingViralPoolIndex = -1;
  scoutCandidates = pick.groupCandidates;
  selectedScout = pick.candidate;
  selectedScoutIndex = pick.candidateIndex;
  scoutedSeed = pick.candidate.seed;
  recordingScout = null;
  recordingScoutIndex = -1;
  recordedScoutSeeds.clear();
  currentMatch = createSelectedMatch(leftSelect.value, rightSelect.value, pick.candidate.seed);
  arena.setMatch(currentMatch);
  arena.replay(true);
  renderMatchInfo();
  renderViralMatchups(pick.matchupIndex);
  renderScout(pick.candidate, pick.groupCandidates);
  renderViralPool();
  if (clearCurrentRecording) {
    clearRecording();
  }
  publishViralPoolDebug();
  if (!silent) {
    showNotice(`已载入素材池 #${index + 1}：${pick.matchup.title} · ${pick.candidate.score}/100`);
  }
}

function publishViralPoolDebug() {
  const recordedKeys = Array.from(recordedViralPoolKeys);
  (window as DebugWindow).__lastViralPool = {
    picks: viralPoolPicks,
    selectedIndex: selectedViralPoolIndex,
    matchupCount: VIRAL_MATCHUPS.length,
    runsPerMatchup: VIRAL_POOL_RUNS_PER_MATCHUP,
    recordedKeys,
    recordedCount: viralPoolPicks.filter((pick) => recordedViralPoolKeys.has(viralPoolPickKey(pick))).length,
    visibleCount: viralPoolPicks.length,
    uniqueMatchupCount: new Set(viralPoolPicks.map((pick) => pick.matchupIndex)).size,
    autoRecording: poolAutoRecording
  };
}

function viralPoolPickKey(pick: ViralPoolPick) {
  return `${pick.matchup.leftId}-vs-${pick.matchup.rightId}-${pick.candidate.seed}`;
}

function updatePoolAutoButton() {
  recordPoolButton.textContent = poolAutoRecording ? "停止连录" : "连录素材池";
  recordPoolButton.disabled = recordingState === "transcoding" || (recordingState === "recording" && !poolAutoRecording);
  recordPoolButton.classList.toggle("danger", poolAutoRecording);
}

function currentViralPoolPick() {
  const pick = selectedViralPoolIndex >= 0 ? viralPoolPicks[selectedViralPoolIndex] : undefined;
  return pick && pick.candidate.seed === scoutedSeed ? pick : null;
}

function startNewMatch() {
  scoutedSeed = null;
  selectedScout = null;
  selectedScoutIndex = -1;
  selectedViralPoolIndex = -1;
  recordingViralPoolIndex = -1;
  recordingScout = null;
  recordingScoutIndex = -1;
  scoutCandidates = [];
  recordedScoutSeeds.clear();
  clearScout();
  currentMatch = createSelectedMatch(leftSelect.value, rightSelect.value, Date.now());
  arena.setMatch(currentMatch);
  arena.replay();
  renderMatchInfo();
  renderViralMatchups();
  renderViralPool();
  clearRecording();
}

function createSelectedMatch(leftId: string, rightId: string, seed = Date.now()) {
  const match = createMatch(leftId, rightId, seed);
  return { ...match, duration: selectedDuration, pressureBoost };
}

function renderMatchInfo() {
  matchLabel.textContent = "超能力随机模拟 · 掷骰决定技能";
  matchTitle.textContent = currentMatch.title;
  const left = getFighter(leftSelect.value);
  const right = getFighter(rightSelect.value);
  skillSummary.textContent = [
    `${left.name}: ${skillList(left)}`,
    `${right.name}: ${skillList(right)}`
  ].join(" ｜ ");
  renderHighlight();
}

function renderHighlight() {
  const highlight = arena.getHighlight();
  highlightTitle.textContent = `${highlight.headline} · 爆点指数 ${highlight.viralityScore}`;
  highlightDetail.textContent = highlight.detail;
  damageStat.textContent = highlight.maxDamage > 0
    ? `最高 ${highlight.maxDamage}HP`
    : "等待重击";
  comboStat.textContent = highlight.maxCombo > 1
    ? `连击 x${highlight.maxCombo}`
    : "连击待定";
  scoreStat.textContent = `爆点 ${highlight.viralityScore}/100`;
  hookStat.textContent = highlight.publishHook;
  hpStat.textContent = `${currentMatch.left.name} ${highlight.leftHp}/${highlight.leftMaxHp} · ${currentMatch.right.name} ${highlight.rightHp}/${highlight.rightMaxHp}`;
  clipList.innerHTML = clipMomentsHtml(highlight.clipMoments);
}

function runScout() {
  hideError();
  if (isRecordingBusy()) {
    showError("录制或转码中不能切换精选局，请稍后再试。");
    return;
  }

  const left = getFighter(leftSelect.value);
  const right = getFighter(rightSelect.value);
  const baseSeed = Date.now();
  selectedViralPoolIndex = -1;
  recordingViralPoolIndex = -1;
  const candidates = Array.from({ length: SCOUT_RUNS }, (_, index) => (
    estimateScoutCandidate(left, right, hashNumber(`${left.id}-${right.id}-${baseSeed}-${index}`))
  )).sort((a, b) => b.score - a.score);
  const selected = candidates[0];
  scoutCandidates = candidates;
  recordedScoutSeeds.clear();
  selectScoutCandidate(0);
  renderScout(selected, candidates);
  renderViralPool();
  clearRecording();
  publishScoutDebug(selected);
  showNotice(`已载入精选局：${selected.tags.slice(0, 2).join("、")} · 预估爆点 ${selected.score}/100`);
}

function renderScout(selected: ScoutCandidate, candidates: ScoutCandidate[]) {
  const visibleCandidates = candidates.slice(0, 5);
  const recordedCount = visibleCandidates.filter((candidate) => recordedScoutSeeds.has(candidate.seed)).length;
  scoutCard.classList.remove("is-hidden");
  scoutTitle.textContent = `精选 ${candidates.length} 局 · 当前爆点 ${selected.score}/100 · 已录 ${recordedCount}/${visibleCandidates.length}`;
  scoutDetail.textContent = [
    selected.hook,
    selected.tags.join(" / "),
    `最高 ${selected.maxDamage}HP`,
    selected.maxCombo > 1 ? `连击 x${selected.maxCombo}` : "连击待定",
    `爆点 ${selected.heavyHits}`,
    selected.winner ? `${selected.winner} 预估胜出` : "胜负待定"
  ].join(" / ");
  scoutList.innerHTML = visibleCandidates.map((candidate, index) => scoutButtonHtml(candidate, index, candidate.seed === selected.seed)).join("");
  recordScoutButton.textContent = recordingState === "recording" && recordingScout
    ? "停止录制"
    : recordingState === "transcoding"
      ? "正在转码"
    : recordedScoutSeeds.has(selected.seed)
      ? "重录当前候选"
      : "录当前候选";
  recordScoutButton.disabled = recordingState === "transcoding" || (recordingState === "recording" && !recordingScout);
  nextScoutButton.disabled = isRecordingBusy() || visibleCandidates.length <= 1;
  publishScoutDebug(selected);
}

function clearScout() {
  scoutCard.classList.add("is-hidden");
  scoutTitle.textContent = "";
  scoutDetail.textContent = "";
  scoutList.innerHTML = "";
  recordScoutButton.disabled = false;
  nextScoutButton.disabled = false;
}

function selectScoutCandidate(index: number) {
  const selected = scoutCandidates[index];
  if (!selected || isRecordingBusy()) {
    return;
  }
  selectedScout = selected;
  selectedScoutIndex = index;
  scoutedSeed = selected.seed;
  currentMatch = createSelectedMatch(leftSelect.value, rightSelect.value, selected.seed);
  arena.setMatch(currentMatch);
  arena.replay(true);
  renderMatchInfo();
  renderScout(selected, scoutCandidates);
  publishScoutDebug(selected);
}

function recordSelectedScout() {
  hideError();
  if (recordingState === "recording") {
    poolAutoRecording = false;
    updatePoolAutoButton();
    stopRecording();
    return;
  }
  if (recordingState === "transcoding") {
    showError("正在转码 MP4，请稍后再录制候选。");
    return;
  }
  if (!selectedScout || selectedScoutIndex < 0) {
    showError("请先点击“精选爆点局”，再录制候选。");
    return;
  }
  queueStartRecording();
}

function selectNextScoutCandidate() {
  hideError();
  if (isRecordingBusy()) {
    showError("录制或转码中不能切换候选，请稍后再试。");
    return;
  }
  const nextIndex = findNextUnrecordedScoutIndex(selectedScoutIndex);
  if (nextIndex < 0) {
    showNotice("Top 5 候选都已录过，可以重新精选一组。");
    return;
  }
  selectScoutCandidate(nextIndex);
  const candidate = scoutCandidates[nextIndex];
  showNotice(`已切到候选 #${nextIndex + 1}：${candidate.tags.slice(0, 2).join("、")} · ${candidate.score}/100`);
}

function findNextUnrecordedScoutIndex(fromIndex: number) {
  const visibleCount = Math.min(5, scoutCandidates.length);
  if (visibleCount === 0) {
    return -1;
  }
  const start = Math.max(-1, fromIndex);
  for (let offset = 1; offset <= visibleCount; offset += 1) {
    const index = (start + offset + visibleCount) % visibleCount;
    const candidate = scoutCandidates[index];
    if (candidate && !recordedScoutSeeds.has(candidate.seed)) {
      return index;
    }
  }
  return -1;
}

function findNextUnrecordedViralPoolIndex(fromIndex: number) {
  const visibleCount = viralPoolPicks.length;
  if (visibleCount === 0) {
    return -1;
  }
  const start = Math.max(-1, fromIndex);
  for (let offset = 1; offset <= visibleCount; offset += 1) {
    const index = (start + offset + visibleCount) % visibleCount;
    const pick = viralPoolPicks[index];
    if (pick && !recordedViralPoolKeys.has(viralPoolPickKey(pick))) {
      return index;
    }
  }
  return -1;
}

function publishScoutDebug(selected = selectedScout) {
  if (!selected) {
    return;
  }
  const recordedSeeds = Array.from(recordedScoutSeeds);
  const visibleCount = Math.min(5, scoutCandidates.length);
  (window as DebugWindow).__lastScoutResult = {
    selected,
    candidates: scoutCandidates,
    selectedIndex: selectedScoutIndex,
    recordedSeeds
  };
  (window as DebugWindow).__lastScoutQueueState = {
    selectedIndex: selectedScoutIndex,
    recordedCount: scoutCandidates.slice(0, 5).filter((candidate) => recordedScoutSeeds.has(candidate.seed)).length,
    recordedSeeds,
    visibleCount
  };
}

function scoutButtonHtml(candidate: ScoutCandidate, index: number, selected: boolean) {
  const winner = candidate.winner ? ` · ${escapeHtml(candidate.winner)}` : "";
  const combo = candidate.maxCombo > 1 ? ` · x${candidate.maxCombo}` : "";
  const recorded = recordedScoutSeeds.has(candidate.seed);
  return [
    `<button type="button" class="scout-option${selected ? " selected" : ""}${recorded ? " recorded" : ""}" data-scout-index="${index}" data-recorded="${recorded ? "true" : "false"}">`,
    `<strong>#${index + 1} ${candidate.score}/100${recorded ? "<small>已录</small>" : ""}</strong>`,
    `<span>${escapeHtml(candidate.hook)} · ${candidate.maxDamage}HP${combo}${winner}</span>`,
    `<em class="scout-tags">${scoutTagsHtml(candidate.tags)}</em>`,
    "</button>"
  ].join("");
}

function estimateScoutCandidate(left: Fighter, right: Fighter, seed: number): ScoutCandidate {
  const rng = makeSeededRng(hashNumber(`${left.id}-${right.id}-${seed}`));
  const duration = selectedDuration;
  const maxRounds = 44;
  const hp = {
    left: left.hp,
    right: right.hp
  };
  const shield = {
    left: 0,
    right: 0
  };
  const windBarrierRounds = {
    left: 0,
    right: 0
  };
  const streak = {
    left: 0,
    right: 0
  };
  const poison = {
    left: 0,
    right: 0
  };
  const swordCharge = {
    left: 0,
    right: 0
  };
  const excaliburStacks = {
    left: 0,
    right: 0
  };
  const murasamePower = {
    left: 0,
    right: 0
  };
  const murasameReleased = {
    left: false,
    right: false
  };
  const railgunNodes = {
    left: 0,
    right: 0
  };
  const railgunElectrifiedRounds = {
    left: 0,
    right: 0
  };
  const railgunMagnetBoostRounds = {
    left: 0,
    right: 0
  };
  const mitsuriRend = {
    left: 0,
    right: 0
  };
  let maxDamage = 0;
  let maxDamageSkill: string | undefined;
  let maxCombo = 0;
  let maxComboFighter: string | undefined;
  let heavyHits = 0;
  let lowHpMoments = 0;
  let collisionDamage = 0;
  let elapsed = 0;
  const chargeReductionFor = (side: Side) => {
    const fighter = side === "left" ? left : right;
    if (fighter.mechanic !== "holy-sword") {
      return 0;
    }
    return Math.min(SWORD_CHARGE_REDUCTION_CAP, 1 - Math.pow(0.94, Math.max(0, swordCharge[side])));
  };
  const recoveryReductionFor = (side: Side) => {
    return Math.min(
      MITSURI_SCOUT_REND_RECOVERY_REDUCTION_CAP,
      Math.max(0, mitsuriRend[side]) * MITSURI_SCOUT_REND_RECOVERY_REDUCTION_PER_STACK
    );
  };
  const reducedRecoveryAmount = (side: Side, amount: number) => {
    if (amount <= 0) {
      return 0;
    }
    return Math.max(1, Math.round(amount * (1 - recoveryReductionFor(side))));
  };
  const gainShield = (side: Side, amount: number) => {
    shield[side] += reducedRecoveryAmount(side, amount);
  };
  const healSide = (side: Side, amount: number, overflowShieldCap = 0) => {
    const fighter = side === "left" ? left : right;
    const targetSide: Side = side === "left" ? "right" : "left";
    const healingMultiplier = fighter.mechanic === "love-breath"
      ? 2 ** Math.min(MITSURI_SCOUT_HEAL_DOUBLE_EXPONENT_CAP, Math.sqrt(Math.max(0, mitsuriRend[targetSide])))
      : 1;
    const effective = reducedRecoveryAmount(side, Math.min(1_000_000, amount * healingMultiplier));
    const before = hp[side];
    hp[side] = Math.min(fighter.hp, hp[side] + effective);
    const overflow = Math.max(0, effective - (hp[side] - before));
    if (overflowShieldCap > 0 && overflow > 0) {
      shield[side] += Math.min(overflow, Math.max(0, overflowShieldCap - shield[side]));
    }
  };
  const isMitsuriCherished = (side: Side, fighter: Fighter) => {
    return fighter.mechanic === "love-breath" && (hp[side] >= fighter.hp || shield[side] > 0);
  };
  const isMitsuriFrenzied = (side: Side, fighter: Fighter) => {
    return fighter.mechanic === "love-breath" && hp[side] / Math.max(1, fighter.hp) <= MITSURI_SCOUT_FRENZY_HP_RATIO;
  };
  const mitsuriRendDamageBonus = (stacks: number) => {
    const rend = Math.max(0, stacks);
    return Math.round(Math.min(MITSURI_SCOUT_ULTIMATE_REND_LINEAR_CAP, rend * 18) * Math.sqrt(rend));
  };
  const mitsuriLifestealRatio = (skill: Skill) => {
    if (skill.name === "恋之呼吸·猫足恋风") {
      return 0.22;
    }
    if (skill.name === "恋之呼吸·恋猫时雨") {
      return 0.16;
    }
    if (skill.name === "恋之呼吸·摇摆的恋情") {
      return 0.2;
    }
    if (skill.name === "恋之呼吸·猫足狂恋") {
      return 0.18;
    }
    return 0;
  };
  const applyMitsuriLifesteal = (side: Side, actor: Fighter, skill: Skill, damage: number) => {
    const ratio = mitsuriLifestealRatio(skill);
    if (actor.mechanic !== "love-breath" || ratio <= 0 || damage <= 0) {
      return;
    }
    const multiplier = isMitsuriFrenzied(side, actor) ? MITSURI_SCOUT_FRENZY_LIFESTEAL_MULTIPLIER : 1;
    healSide(side, Math.max(1, Math.round(damage * ratio * multiplier)), MITSURI_SCOUT_OVERSHIELD_CAP);
  };
  const applyEstimatedDamage = (targetSide: Side, rawDamage: number, trueDamage = false, armorDamageMultiplier = 1) => {
    const scaledDamage = Math.max(1, Math.round(rawDamage * DAMAGE_SCALE));
    const reductionCap = windBarrierRounds[targetSide] > 0 ? WIND_BARRIER_DAMAGE_REDUCTION_CAP : TOTAL_DAMAGE_REDUCTION_CAP;
    const murasameReduction = murasameReleased[targetSide] ? 0.6 : 0;
    const reducedDamage = Math.max(0, Math.round(scaledDamage * (1 - Math.min(reductionCap, chargeReductionFor(targetSide) + murasameReduction))));
    if (trueDamage) {
      hp[targetSide] = Math.max(0, hp[targetSide] - reducedDamage);
      return reducedDamage;
    }
    const shieldMultiplier = Math.max(1, armorDamageMultiplier);
    const absorbed = Math.min(shield[targetSide], reducedDamage * shieldMultiplier);
    shield[targetSide] = Math.max(0, shield[targetSide] - absorbed);
    const actual = Math.max(0, reducedDamage - Math.ceil(absorbed / shieldMultiplier));
    hp[targetSide] = Math.max(0, hp[targetSide] - actual);
    return actual;
  };
  const currentScoutSkills = (side: Side, fighter: Fighter) => {
    return fighter.mechanic === "spirit-blade" && murasameReleased[side]
      ? MURASAME_SCOUT_SLAYING_SKILLS
      : fighter.skills;
  };
  const addMurasamePower = (side: Side, amount: number) => {
    if (murasameReleased[side]) {
      return;
    }
    murasamePower[side] = Math.min(MURASAME_SCOUT_POWER_MAX, murasamePower[side] + amount);
    if (murasamePower[side] >= MURASAME_SCOUT_POWER_MAX) {
      murasameReleased[side] = true;
      poison[side] = 0;
      mitsuriRend[side] = 0;
    }
  };
  const railgunDamage = (targetSide: Side, rawDamage: number) => {
    return railgunElectrifiedRounds[targetSide] > 0
      ? Math.round(rawDamage * RAILGUN_SCOUT_ELECTRIFIED_BONUS)
      : rawDamage;
  };
  const triggerRailgunNodeDetonation = (side: Side) => {
    const targetSide: Side = side === "left" ? "right" : "left";
    railgunNodes[side] = Math.max(0, railgunNodes[side] - 1);
    swordCharge[side] = railgunNodes[side];
    railgunElectrifiedRounds[targetSide] = Math.max(railgunElectrifiedRounds[targetSide], 2);
    const damage = applyEstimatedDamage(targetSide, railgunDamage(targetSide, RAILGUN_SCOUT_NODE_DETONATION_DAMAGE), false, RAILGUN_SCOUT_ARMOR_DAMAGE_MULTIPLIER);
    if (damage > maxDamage) {
      maxDamage = damage;
      maxDamageSkill = "电磁节点引爆";
    }
    if (damage >= HEAVY_HIT_DAMAGE) {
      heavyHits += 1;
    }
  };
  const addRailgunNode = (side: Side) => {
    const fighter = side === "left" ? left : right;
    if (fighter.mechanic !== "railgun") {
      return;
    }
    if (railgunNodes[side] >= RAILGUN_SCOUT_NODE_MAX) {
      triggerRailgunNodeDetonation(side);
    }
    railgunNodes[side] += 1;
    swordCharge[side] = railgunNodes[side];
  };

  for (let round = 1; round <= maxRounds && hp.left > 0 && hp.right > 0; round += 1) {
    for (const side of ["left", "right"] as Side[]) {
      windBarrierRounds[side] = Math.max(0, windBarrierRounds[side] - 1);
      railgunElectrifiedRounds[side] = Math.max(0, railgunElectrifiedRounds[side] - 1);
      railgunMagnetBoostRounds[side] = Math.max(0, railgunMagnetBoostRounds[side] - 1);
    }
    for (const side of ["left", "right"] as Side[]) {
      const fighter = side === "left" ? left : right;
      if (fighter.mechanic !== "railgun" || railgunNodes[side] < 2 || hp.left <= 0 || hp.right <= 0) {
        continue;
      }
      const targetSide: Side = side === "left" ? "right" : "left";
      if (rng() < 0.28 + railgunNodes[side] * 0.08) {
        railgunElectrifiedRounds[targetSide] = Math.max(railgunElectrifiedRounds[targetSide], 2);
        const fieldDamage = applyEstimatedDamage(targetSide, railgunDamage(targetSide, 4 + Math.floor(railgunNodes[side] / 2)), false, RAILGUN_SCOUT_ARMOR_DAMAGE_MULTIPLIER);
        if (fieldDamage > maxDamage) {
          maxDamage = fieldDamage;
          maxDamageSkill = "电磁领域";
        }
      }
    }
    if (rng() < 0.58) {
      const damage = rng() < 0.82 ? 1 : 2;
      const leftDamage = applyEstimatedDamage("left", damage);
      const rightDamage = applyEstimatedDamage("right", damage);
      collisionDamage += leftDamage + rightDamage;
    }

    for (const side of ["left", "right"] as Side[]) {
      if (poison[side] <= 0 || hp[side] <= 0) {
        continue;
      }
      const poisonDamage = 1 + Math.floor(poison[side] / 2);
      const actualPoisonDamage = applyEstimatedDamage(side, poisonDamage, true);
      if (actualPoisonDamage > maxDamage) {
        maxDamage = actualPoisonDamage;
        maxDamageSkill = "紫藤毒";
      }
    }

    const order: Side[] = rng() < 0.5 ? ["left", "right"] : ["right", "left"];
    for (const side of order) {
      if (hp.left <= 0 || hp.right <= 0) {
        break;
      }
      const turns = murasameReleased[side] ? 2 : 1;
      for (let turn = 0; turn < turns; turn += 1) {
      if (hp.left <= 0 || hp.right <= 0) {
        break;
      }
      const actor = side === "left" ? left : right;
      const target = side === "left" ? right : left;
      const targetSide: Side = side === "left" ? "right" : "left";
      const skills = currentScoutSkills(side, actor);
      const skill = skills[Math.floor(rng() * skills.length)];
      const baseDamage = skill.damage ?? 0;
      let handledMurasameZeroSkill = false;
      if (actor.mechanic === "spirit-blade" && !murasameReleased[side]) {
        if (skill.name === "神依·清守") {
          poison[side] = 0;
          mitsuriRend[side] = 0;
          addMurasamePower(side, 18);
          gainShield(side, 95);
          healSide(side, skill.heal ?? 28);
          handledMurasameZeroSkill = true;
        } else if (skill.name === "霞隐虚化") {
          poison[side] = 0;
          mitsuriRend[side] = 0;
          addMurasamePower(side, 20);
          handledMurasameZeroSkill = true;
        } else if (skill.name === "祓除结界") {
          poison[side] = 0;
          mitsuriRend[side] = 0;
          addMurasamePower(side, 22);
          if (target.mechanic !== "railgun" && swordCharge[targetSide] > 0) {
            swordCharge[targetSide] = Math.max(0, swordCharge[targetSide] - Math.max(1, Math.ceil(swordCharge[targetSide] * 0.12)));
          }
          if (target.mechanic === "railgun" && railgunNodes[targetSide] > 0) {
            railgunNodes[targetSide] = Math.max(0, railgunNodes[targetSide] - Math.max(1, Math.ceil(railgunNodes[targetSide] * 0.12)));
            swordCharge[targetSide] = railgunNodes[targetSide];
          }
        }
      }
      if (skill.charge && actor.mechanic !== "holy-sword") {
        swordCharge[side] = Math.max(0, swordCharge[side] + skill.charge);
      }
      if (baseDamage <= 0) {
        if (handledMurasameZeroSkill) {
          streak[side] = Math.max(0, streak[side] - 1);
          continue;
        }
        if (actor.mechanic === "railgun" && skill.name === "铁砂护幕") {
          gainShield(side, 90);
          addRailgunNode(side);
          streak[side] = Math.max(0, streak[side] - 1);
          continue;
        }
        if (actor.mechanic === "holy-sword" && skill.charge) {
          swordCharge[side] = Math.max(0, swordCharge[side] + skill.charge);
          if (skill.name === "风王结界") {
            const gain = WIND_BARRIER_SHIELD_BASE + swordCharge[side] * WIND_BARRIER_SHIELD_PER_CHARGE;
            gainShield(side, gain);
            windBarrierRounds[side] = 2;
          }
        }
        if (skill.kind === "shield" && actor.mechanic !== "holy-sword") {
          gainShield(side, 44 + swordCharge[side] * 8);
        }
        if (skill.kind === "heal") {
          healSide(side, skill.heal ?? 32, actor.mechanic === "love-breath" ? MITSURI_SCOUT_OVERSHIELD_CAP : 0);
          if (actor.mechanic === "love-breath" && skill.name === "恋之呼吸·摇摆的恋情" && rng() < 0.72) {
            const swayDamage = (skill.damage ?? 12) + Math.min(28, mitsuriRend[targetSide] * 2);
            const actualSwayDamage = applyEstimatedDamage(targetSide, isMitsuriCherished(side, actor) ? swayDamage * MITSURI_SCOUT_CHERISHED_DAMAGE_MULTIPLIER : swayDamage);
            mitsuriRend[targetSide] += 1;
            applyMitsuriLifesteal(side, actor, skill, actualSwayDamage);
            if (actualSwayDamage > maxDamage) {
              maxDamage = actualSwayDamage;
              maxDamageSkill = skill.name;
            }
          }
        }
        if (actor.mechanic === "wisteria-poison" && skill.name === "蜻蛉之舞·复眼六角" && rng() < 0.58) {
          poison[targetSide] += 1;
          const edgeDamage = applyEstimatedDamage(targetSide, 1);
          if (edgeDamage > maxDamage) {
            maxDamage = edgeDamage;
            maxDamageSkill = skill.name;
          }
        }
        streak[side] = Math.max(0, streak[side] - 1);
        continue;
      }

      const modeBias = skill.mode === "melee"
        ? 0.08
        : skill.mode === "area"
          ? 0.02
          : skill.mode === "projectile"
            ? -0.04
            : 0;
      const accuracy = clampNumber((skill.accuracy ?? 0.82) + modeBias, 0.34, 0.96);
      if (rng() > accuracy) {
        if (actor.mechanic === "railgun" && skill.name === "电击之枪") {
          addRailgunNode(side);
        }
        streak[side] = 0;
        continue;
      }

      const swing = 0.82 + rng() * 0.34;
      const windupBoost = (skill.windup ?? 0) * 1.8;
      const radiusBoost = (skill.radius ?? 0) / 360;
      let estimatedDamage = baseDamage * swing + windupBoost + radiusBoost;
      if (actor.mechanic === "spirit-blade" && murasameReleased[side]) {
        const missingHpRatio = 1 - hp[side] / Math.max(1, actor.hp);
        estimatedDamage = (skill.name === "神刀解放·丛雨丸" ? 180 : estimatedDamage) * (1 + missingHpRatio * 0.65);
        const shieldBreak = skill.name === "神刀·疾"
          ? 35
          : skill.name === "神刀·断"
            ? 70
            : skill.name === "神步·闪"
              ? 28
              : skill.name === "神刀解放·丛雨丸"
                ? Math.ceil(shield[targetSide] * 0.5)
                : 0;
        shield[targetSide] = Math.max(0, shield[targetSide] - shieldBreak);
      }
      if (actor.mechanic === "wisteria-poison") {
        if (skill.name === "百足蛇腹·紫藤终毒") {
          const stacks = Math.max(1, Math.ceil((poison[targetSide] + 1) * 2));
          estimatedDamage += stacks <= 2
            ? 2 + stacks * 2
            : stacks <= 5
              ? 3 + stacks * 4
              : 10 + stacks * 6;
          poison[targetSide] = stacks;
        } else {
          poison[targetSide] += skill.poison ?? 0;
          if (skill.name === "蜂牙之舞·真靡") {
            estimatedDamage += baseDamage * 1.6;
            poison[targetSide] += 2;
          }
        }
      }
      if (actor.mechanic === "holy-sword") {
        if (skill.name === "魔力放出·骑士突击") {
          estimatedDamage += swordCharge[side];
          swordCharge[side] = Math.max(0, swordCharge[side] + (skill.charge ?? 1));
          if (rng() < 0.42) {
            estimatedDamage += 9;
          }
        }
        if (skill.name === "誓约胜利之剑") {
          excaliburStacks[side] = Math.max(1, excaliburStacks[side] + 1);
          estimatedDamage = (baseDamage + excaliburStacks[side] * 12) * Math.max(0, swordCharge[side]);
        }
      }
      if (actor.mechanic === "railgun") {
        if (skill.name === "磁力滑步") {
          addRailgunNode(side);
          railgunMagnetBoostRounds[side] = 2;
        }
        if (skill.name === "电击之枪") {
          estimatedDamage = railgunDamage(targetSide, estimatedDamage);
          if (railgunMagnetBoostRounds[side] > 0) {
            estimatedDamage *= 1.12;
            railgunMagnetBoostRounds[side] = 0;
          }
          railgunElectrifiedRounds[targetSide] = Math.max(railgunElectrifiedRounds[targetSide], 2);
          addRailgunNode(side);
        }
        if (skill.name === "超电磁炮") {
          estimatedDamage = railgunDamage(targetSide, (skill.damage ?? 145) + railgunNodes[side] * 32);
          if (railgunMagnetBoostRounds[side] > 0) {
            estimatedDamage *= 1.12;
            railgunMagnetBoostRounds[side] = 0;
          }
          railgunElectrifiedRounds[targetSide] = Math.max(railgunElectrifiedRounds[targetSide], 2);
        }
      }
      if (actor.mechanic === "time-clock" && skill.name === "十二之弹·轮回狙杀") {
        estimatedDamage += Math.min(58, swordCharge[side] * 8);
      }
      if (actor.mechanic === "mystic-eyes" && skill.ultimate) {
        const missingHpRatio = 1 - hp[targetSide] / Math.max(1, target.hp);
        estimatedDamage += Math.min(62, swordCharge[side] * 5 + Math.round(missingHpRatio * 42));
      }
      if (actor.mechanic === "spirit-blade" && skill.ultimate && !murasameReleased[side]) {
        estimatedDamage += Math.min(48, swordCharge[side] * 6);
      }
      if (actor.mechanic === "flower-arms" && skill.ultimate) {
        estimatedDamage += Math.min(44, swordCharge[side] * 5);
      }
      if (actor.mechanic === "oni-maid" && skill.ultimate) {
        estimatedDamage += Math.min(48, swordCharge[side] * 6);
      }
      if (actor.mechanic === "love-breath") {
        if (skill.ultimate) {
          estimatedDamage = mitsuriRendDamageBonus(mitsuriRend[targetSide]);
        } else if (isMitsuriCherished(side, actor)) {
          estimatedDamage *= MITSURI_SCOUT_CHERISHED_DAMAGE_MULTIPLIER;
        }
      }
      if (actor.mechanic === "odm-gear" && skill.ultimate) {
        const targetLowHpRatio = 1 - hp[targetSide] / Math.max(1, target.hp);
        estimatedDamage += Math.min(42, swordCharge[side] * 4 + Math.round(targetLowHpRatio * 30));
      }
      if (actor.mechanic === "hope-magic" && skill.ultimate) {
        estimatedDamage += Math.min(42, swordCharge[side] * 4);
        gainShield(side, 10 + Math.min(RESOURCE_VISUAL_CAP, swordCharge[side]) * 4);
      }
      if (actor.mechanic === "weather-art" && skill.name === "宙斯·雷霆天候") {
        estimatedDamage += Math.min(58, swordCharge[side] * 7);
      }
      if (actor.mechanic === "hope-magic" && skill.name.includes("箭")) {
        gainShield(side, 4 + Math.min(RESOURCE_VISUAL_CAP, swordCharge[side]));
      }
      if (actor.mechanic === "weather-art" && (skill.kind === "storm" || skill.name.includes("雷"))) {
        estimatedDamage += Math.min(10, 2 + Math.floor(Math.min(RESOURCE_VISUAL_CAP, swordCharge[side]) / 2));
      }
      const before = hp[targetSide];
      const armorMultiplier = actor.mechanic === "railgun" && (skill.name === "电击之枪" || skill.name === "磁力滑步" || skill.name === "超电磁炮")
        ? RAILGUN_SCOUT_ARMOR_DAMAGE_MULTIPLIER
        : 1;
      const normalDamage = estimatedDamage > 0
        ? applyEstimatedDamage(targetSide, estimatedDamage, false, armorMultiplier)
        : 0;
      const damage = normalDamage;
      if (actor.mechanic === "love-breath" && skill.name.includes("恋之呼吸")) {
        const addedRend = skill.name === "恋之呼吸·猫足恋风"
          ? 1
          : skill.name === "恋之呼吸·恋猫时雨"
            ? 2
            : skill.name === "恋之呼吸·猫足狂恋"
              ? 3
              : 1;
        mitsuriRend[targetSide] += addedRend;
        applyMitsuriLifesteal(side, actor, skill, damage);
      }
      streak[side] += 1;
      if (damage > maxDamage) {
        maxDamage = damage;
        maxDamageSkill = skill.name;
      }
      if (streak[side] > maxCombo) {
        maxCombo = streak[side];
        maxComboFighter = actor.name;
      }
      if (damage >= HEAVY_HIT_DAMAGE || hp[targetSide] <= 0) {
        heavyHits += 1;
      }
      if (before > target.hp * 0.22 && hp[targetSide] > 0 && hp[targetSide] <= target.hp * 0.22) {
        lowHpMoments += 1;
      }
      }
    }
    elapsed = round * 3.25 + rng() * 0.8;
  }

  const winner = hp.left === hp.right
    ? undefined
    : hp.left > hp.right
      ? left.name
      : right.name;
  const score = scoreScoutCandidate({
    maxDamage,
    maxCombo,
    heavyHits,
    lowHpMoments,
    collisionDamage,
    winner,
    elapsed,
    hpGap: Math.abs(hp.left - hp.right),
    duration
  });
  const tags = deriveScoutTags({
    maxDamage,
    maxCombo,
    heavyHits,
    lowHpMoments,
    collisionDamage,
    winner,
    elapsed,
    hpGap: Math.abs(hp.left - hp.right),
    duration
  });
  return {
    seed,
    score,
    hook: scoutHook({ maxDamage, maxDamageSkill, maxCombo, maxComboFighter, lowHpMoments, heavyHits, winner, elapsed }),
    tags,
    maxDamage,
    maxDamageSkill,
    maxCombo,
    maxComboFighter,
    heavyHits,
    lowHpMoments,
    collisionDamage,
    winner,
    elapsed
  };
}

function scoreScoutCandidate(candidate: {
  maxDamage: number;
  maxCombo: number;
  heavyHits: number;
  lowHpMoments: number;
  collisionDamage: number;
  winner?: string;
  elapsed: number;
  hpGap: number;
  duration: number;
}) {
  const closeFinish = candidate.winner && candidate.hpGap <= CLOSE_FINISH_HP_GAP ? 14 : 0;
  const fastKo = candidate.winner && candidate.elapsed <= candidate.duration * 0.55 ? 10 : 0;
  const score =
    candidate.heavyHits * 16
    + Math.min(32, candidate.maxDamage * 1.5)
    + Math.max(0, candidate.maxCombo - 1) * 10
    + candidate.lowHpMoments * 10
    + Math.min(12, candidate.collisionDamage * 2)
    + (candidate.winner ? 12 : 0)
    + closeFinish
    + fastKo;

  return Math.round(clampNumber(score, 0, 100));
}

function deriveScoutTags(candidate: {
  maxDamage: number;
  maxCombo: number;
  heavyHits: number;
  lowHpMoments: number;
  collisionDamage: number;
  winner?: string;
  elapsed: number;
  hpGap: number;
  duration: number;
}) {
  const tags: string[] = [];
  if (candidate.maxDamage >= BIG_HIT_DAMAGE) {
    tags.push("高伤害");
  } else if (candidate.maxDamage >= HEAVY_HIT_DAMAGE) {
    tags.push("重击局");
  }
  if (candidate.maxCombo >= 4) {
    tags.push("连击局");
  } else if (candidate.maxCombo >= 2) {
    tags.push("追打局");
  }
  if (candidate.lowHpMoments >= 2 || (candidate.winner && candidate.hpGap <= CLOSE_FINISH_HP_GAP)) {
    tags.push("残血反转");
  }
  if (candidate.winner && candidate.elapsed <= candidate.duration * 0.55) {
    tags.push("快速KO");
  }
  if (candidate.heavyHits >= 3) {
    tags.push("爆点密集");
  }
  if (candidate.collisionDamage >= 10) {
    tags.push("互撞局");
  }

  if (tags.length === 0) {
    tags.push(candidate.winner ? "胜负清晰" : "节奏紧凑");
  }
  return tags.slice(0, 4);
}

function scoutHook(candidate: {
  maxDamage: number;
  maxDamageSkill?: string;
  maxCombo: number;
  maxComboFighter?: string;
  lowHpMoments: number;
  heavyHits: number;
  winner?: string;
  elapsed: number;
}) {
  if (candidate.maxDamage >= BIG_HIT_DAMAGE && candidate.maxDamageSkill) {
    return `${candidate.maxDamageSkill} 预估最高 ${candidate.maxDamage}HP`;
  }
  if (candidate.maxCombo >= 3 && candidate.maxComboFighter) {
    return `${candidate.maxComboFighter} 可能连击 x${candidate.maxCombo}`;
  }
  if (candidate.lowHpMoments >= 2) {
    return "预估双边残血，适合做反转局";
  }
  if (candidate.heavyHits >= 2) {
    return `预估 ${candidate.heavyHits} 次爆点命中`;
  }
  if (candidate.winner) {
    return `${candidate.winner} 可能 ${candidate.elapsed.toFixed(0)} 秒结束`;
  }
  return "预估节奏更紧，适合先录一条";
}

function skillList(fighter: Fighter) {
  return fighter.skills.map((skill, index) => `${index + 1}.${skill.name}`).join(" / ");
}

function isRecordingBusy() {
  return recordingState === "recording" || recordingState === "transcoding";
}

function setRecordingState(next: RecordingState) {
  recordingState = next;
  const isRecording = next === "recording";
  const isBusy = next === "recording" || next === "transcoding";
  statusBox.classList.toggle("is-hidden", !isBusy);
  if (next === "recording") {
    statusBox.textContent = poolAutoRecording ? "正在连录素材池，血量清零后自动切下一条" : "正在录制，血量清零后自动生成文件";
  } else if (next === "transcoding") {
    statusBox.textContent = "正在转码为 QQ 兼容 MP4，完成后会启用下载按钮";
  }
  recordButton.textContent = next === "recording" ? "停止录制" : next === "transcoding" ? "正在转码" : "录制视频";
  recordButton.disabled = next === "transcoding";
  recordButton.classList.toggle("danger", next === "recording");
  recordButton.classList.toggle("record", next !== "recording");
  leftSelect.disabled = isBusy;
  rightSelect.disabled = isBusy;
  playButton.disabled = isBusy;
  replayButton.disabled = isBusy;
  scoutButton.disabled = isBusy;
  poolButton.disabled = isBusy;
  posterButton.disabled = isBusy;
  copyButton.disabled = isBusy;
  copyPoolButton.disabled = isBusy || viralPoolPicks.length === 0;
  updateDurationButtons();
  updatePoolAutoButton();
  presetList.querySelectorAll<HTMLButtonElement>(".preset-option").forEach((button) => {
    button.disabled = isBusy;
  });
  poolList.querySelectorAll<HTMLButtonElement>(".pool-option").forEach((button) => {
    button.disabled = isBusy;
  });
  if (selectedScout && scoutCandidates.length > 0) {
    renderScout(selectedScout, scoutCandidates);
  }
}

function clearRecording() {
  if (downloadUrl && !recordingAssets.some((asset) => asset.url === downloadUrl)) {
    URL.revokeObjectURL(downloadUrl);
  }
  downloadUrl = "";
  autoStoppedRecording = false;
  lastFinishedDetail = null;
  window.clearTimeout(autoStopTimer);
  downloadButton.removeAttribute("href");
  downloadButton.removeAttribute("download");
  downloadButton.classList.add("disabled");
  downloadButton.setAttribute("aria-disabled", "true");
  if (recordingState !== "recording") {
    activeRecordingMatch = null;
    setRecordingState("idle");
  }
}

function queueStartRecording() {
  window.clearTimeout(recordingStartTimer);
  recordingStartTimer = window.setTimeout(() => {
    void startRecording();
  }, 0);
}

function hideError() {
  errorBox.textContent = "";
  errorBox.classList.add("is-hidden");
}

function showError(message: string) {
  hideNotice();
  errorBox.textContent = message;
  errorBox.classList.remove("is-hidden");
}

function hideNotice() {
  noticeBox.textContent = "";
  noticeBox.classList.add("is-hidden");
}

function showNotice(message: string) {
  hideError();
  noticeBox.textContent = message;
  noticeBox.classList.remove("is-hidden");
}

function addRecordingAsset(asset: RecordingAsset) {
  recordingAssets.unshift(asset);
  while (recordingAssets.length > MAX_RECORDING_ASSETS) {
    const removed = recordingAssets.pop();
    if (removed) {
      revokeRecordingAssetUrls(removed);
    }
  }
  renderRecordingAssets();
}

function revokeRecordingAssetUrls(asset: RecordingAsset) {
  URL.revokeObjectURL(asset.url);
  URL.revokeObjectURL(asset.publishUrl);
  URL.revokeObjectURL(asset.subtitleUrl);
  URL.revokeObjectURL(asset.cutSheetUrl);
  URL.revokeObjectURL(asset.metadataUrl);
}

function renderRecordingAssets() {
  (window as DebugWindow).__recordingAssets = recordingAssets.map((asset) => ({ ...asset }));
  assetCard.classList.toggle("is-hidden", recordingAssets.length === 0);
  assetTitle.textContent = `保留最近 ${recordingAssets.length}/${MAX_RECORDING_ASSETS} 套素材包`;
  assetRankList.innerHTML = recordingAssetRankHtml(rankRecordingAssets());
  updateSessionManifestDownload();
  assetList.innerHTML = recordingAssets.map(recordingAssetHtml).join("");
}

function updateSessionManifestDownload() {
  if (sessionManifestUrl) {
    URL.revokeObjectURL(sessionManifestUrl);
    sessionManifestUrl = "";
  }
  if (recordingAssets.length === 0) {
    downloadManifestButton.removeAttribute("href");
    downloadManifestButton.removeAttribute("download");
    downloadManifestButton.classList.add("disabled");
    downloadManifestButton.setAttribute("aria-disabled", "true");
    return;
  }

  sessionManifestUrl = textBlobUrl(buildSessionManifestText(), "application/json;charset=utf-8");
  downloadManifestButton.href = sessionManifestUrl;
  downloadManifestButton.download = sessionManifestFileName();
  downloadManifestButton.classList.remove("disabled");
  downloadManifestButton.setAttribute("aria-disabled", "false");
}

function rankRecordingAssets() {
  return [...recordingAssets].sort((a, b) => (
    b.publishPlan.score - a.publishPlan.score
    || b.clipMoments.length - a.clipMoments.length
    || b.id - a.id
  ));
}

function recordingAssetRankHtml(assets: RecordingAsset[]) {
  if (assets.length === 0) {
    return "";
  }
  return assets.slice(0, 5).map((asset, index) => [
    `<a class="asset-rank-item" href="${escapeHtml(asset.replayUrl)}" target="_blank" rel="noreferrer">`,
    `<span>#${index + 1}</span>`,
    `<b>${asset.publishPlan.score}</b>`,
    `<em>${escapeHtml(asset.publishPlan.grade)}</em>`,
    `<strong>${escapeHtml(asset.publishPlan.title)}</strong>`,
    `</a>`
  ].join("")).join("");
}

function recordingAssetHtml(asset: RecordingAsset) {
  const tagText = asset.tags.length > 0 ? asset.tags.join(" / ") : "随机素材";
  const scoutText = asset.scoutIndex !== undefined && asset.scoutScore !== undefined
    ? `候选 #${asset.scoutIndex + 1} · 预估 ${asset.scoutScore}/100`
    : asset.poolIndex !== undefined && asset.poolTitle
      ? `素材池 #${asset.poolIndex + 1} · ${asset.poolTitle}`
      : "普通录制";
  const clipHtml = clipMomentsHtml(asset.clipMoments);
  const plan = asset.publishPlan;
  const firstVariant = asset.platformPack.titleVariants[0] ?? plan.title;
  return [
    `<article class="asset-item">`,
    `<strong>${escapeHtml(asset.fileName)}</strong>`,
    `<p>${escapeHtml(asset.matchTitle)} · ${escapeHtml(asset.headline)}</p>`,
    `<div class="asset-publish-plan">`,
    `<span class="plan-grade">${escapeHtml(plan.grade)} · ${plan.score}/100</span>`,
    `<b>${escapeHtml(plan.title)}</b>`,
    `<small>${escapeHtml(plan.cover)}｜${escapeHtml(plan.slot)}｜${escapeHtml(plan.reason)}</small>`,
    `<small>标题变体：${escapeHtml(firstVariant)}</small>`,
    `</div>`,
    `<div class="asset-meta"><span>${escapeHtml(scoutText)}</span><span>${escapeHtml(tagText)}</span><span>seed ${asset.seed}</span><span>${formatBytes(asset.size)}</span></div>`,
    clipHtml,
    `<div class="asset-actions">`,
    `<a class="asset-link" href="${escapeHtml(asset.url)}" download="${escapeHtml(asset.fileName)}">下载</a>`,
    `<a class="asset-replay" href="${escapeHtml(asset.replayUrl)}" target="_blank" rel="noreferrer">复现</a>`,
    `<a class="asset-sidecar" href="${escapeHtml(asset.publishUrl)}" download="${escapeHtml(sidecarFileName(asset.fileName, "copy", "txt"))}">文案</a>`,
    `<a class="asset-sidecar" href="${escapeHtml(asset.subtitleUrl)}" download="${escapeHtml(sidecarFileName(asset.fileName, "subs", "srt"))}">字幕</a>`,
    `<a class="asset-sidecar" href="${escapeHtml(asset.cutSheetUrl)}" download="${escapeHtml(sidecarFileName(asset.fileName, "cuts", "txt"))}">剪辑单</a>`,
    `<a class="asset-sidecar" href="${escapeHtml(asset.metadataUrl)}" download="${escapeHtml(sidecarFileName(asset.fileName, "meta", "json"))}">元数据</a>`,
    `<button type="button" class="asset-copy" data-copy-asset="${asset.id}">复制文案</button>`,
    `<button type="button" class="asset-copy" data-copy-subtitle="${asset.id}">复制字幕</button>`,
    `<button type="button" class="asset-copy" data-copy-cuts="${asset.id}">复制剪辑单</button>`,
    `<button type="button" class="asset-copy" data-copy-platform="${asset.id}">复制平台包</button>`,
    `</div>`,
    `</article>`
  ].join("");
}

async function startRecording() {
  hideError();
  try {
    const canvas = arena.getCanvas();
    if (!("captureStream" in canvas) || typeof MediaRecorder === "undefined") {
      showError("当前浏览器不支持直接录制 Canvas 画布，请换用 Chrome 或 Edge。");
      return;
    }
    const mimeType = getBestMimeType();
    if (!mimeType) {
      showError("当前浏览器不支持录制画布视频，请换用新版 Chrome 或 Edge。");
      return;
    }

    const engine = await ensureSoundReady();
    clearRecording();
    recordingScout = selectedScout && scoutedSeed === selectedScout.seed ? selectedScout : null;
    recordingScoutIndex = recordingScout ? selectedScoutIndex : -1;
    recordingViralPoolIndex = selectedViralPoolIndex >= 0
      && viralPoolPicks[selectedViralPoolIndex]?.candidate.seed === scoutedSeed
      ? selectedViralPoolIndex
      : -1;
    (window as DebugWindow).__lastAutoStopReason = undefined;
    (window as DebugWindow).__lastRecordingFileName = undefined;
    (window as DebugWindow).__lastRecordingReady = undefined;
    (window as DebugWindow).__lastScoutRecording = undefined;
    const videoStream = canvas.captureStream(60);
    const stream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...engine.recordingDestination.stream.getAudioTracks()
    ]);
    (window as DebugWindow).__lastRecordingTrackCounts = {
      audio: stream.getAudioTracks().length,
      video: stream.getVideoTracks().length
    };
    const chunks: Blob[] = [];
    recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 14_000_000
    });

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };
    recorder.onstop = () => {
      videoStream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
      const recordingBlob = new Blob(chunks, { type: mimeType });
      void finishRecording(recordingBlob);
    };
    recorder.onerror = () => {
      showError("录制失败，请刷新页面后重试。");
      activeRecordingMatch = null;
      recordingViralPoolIndex = -1;
      poolAutoRecording = false;
      updatePoolAutoButton();
      setRecordingState("idle");
      window.clearTimeout(autoStopTimer);
    };

    setRecordingState("recording");
    autoStoppedRecording = false;
    lastFinishedDetail = null;
    const seed = scoutedSeed ?? Date.now();
    currentMatch = createSelectedMatch(leftSelect.value, rightSelect.value, seed);
    activeRecordingMatch = currentMatch;
    arena.setMatch(currentMatch);
    arena.replay(scoutedSeed !== null);
    renderMatchInfo();
    if (selectedScout && scoutCandidates.length > 0) {
      renderScout(selectedScout, scoutCandidates);
    }
    recorder.start(250);
  } catch {
    showError("录制启动失败，请刷新页面后重试。");
    activeRecordingMatch = null;
    recordingViralPoolIndex = -1;
    poolAutoRecording = false;
    updatePoolAutoButton();
    setRecordingState("idle");
    window.clearTimeout(autoStopTimer);
  }
}

async function finishRecording(recordingBlob: Blob) {
  try {
    setRecordingState("transcoding");
    showNotice("正在转码为 QQ 兼容 MP4，请稍等。");

    const blob = await transcodeRecordingToMp4(recordingBlob);
    downloadUrl = URL.createObjectURL(blob);
    const finishedScout = recordingScout;
    const finishedScoutIndex = recordingScoutIndex;
    const finishedPoolIndex = recordingViralPoolIndex;
    const finishedPoolPick = finishedPoolIndex >= 0 ? viralPoolPicks[finishedPoolIndex] : undefined;
    const recordedMatch = activeRecordingMatch ?? currentMatch;
    const replayUrl = buildReplayUrl(recordedMatch);
    const highlight = lastFinishedDetail?.highlight ?? arena.getHighlight();
    const fileName = recordingFileName(highlight, finishedScout, finishedScoutIndex, recordedMatch, finishedPoolIndex);
    const assetSource = buildRecordingAssetSource(finishedPoolPick, finishedPoolIndex, finishedScout ?? selectedScout, finishedScout ? finishedScoutIndex : selectedScoutIndex);
    const publishPlan = buildPublishPlan(
      highlight,
      recordedMatch,
      finishedPoolPick,
      finishedPoolIndex,
      finishedScout ?? selectedScout
    );
    const platformPack = buildPlatformPack(highlight, recordedMatch, publishPlan, finishedPoolPick, finishedScout ?? selectedScout);
    const publishText = buildPublishText(
      highlight,
      finishedScout ?? selectedScout,
      finishedScout ? finishedScoutIndex : selectedScoutIndex,
      recordedMatch,
      replayUrl,
      finishedPoolPick,
      finishedPoolIndex,
      publishPlan,
      platformPack
    );
    const subtitleText = buildSubtitleText(
      highlight,
      recordedMatch,
      finishedPoolPick,
      finishedScout ?? selectedScout
    );
    const cutSheetText = buildCutSheetText(
      highlight,
      recordedMatch,
      replayUrl,
      fileName,
      finishedPoolPick,
      finishedPoolIndex,
      finishedScout ?? selectedScout,
      publishPlan
    );
    const metadataText = buildAssetMetadataText(
      highlight,
      recordedMatch,
      replayUrl,
      fileName,
      publishText,
      subtitleText,
      cutSheetText,
      finishedPoolPick,
      finishedPoolIndex,
      finishedScout ?? selectedScout,
      finishedScout ? finishedScoutIndex : selectedScoutIndex,
      publishPlan,
      platformPack
    );
    const publishUrl = textBlobUrl(publishText, "text/plain;charset=utf-8");
    const subtitleUrl = textBlobUrl(subtitleText, "application/x-subrip;charset=utf-8");
    const cutSheetUrl = textBlobUrl(cutSheetText, "text/plain;charset=utf-8");
    const metadataUrl = textBlobUrl(metadataText, "application/json;charset=utf-8");
    downloadButton.href = downloadUrl;
    downloadButton.download = fileName;
    downloadButton.classList.remove("disabled");
    downloadButton.setAttribute("aria-disabled", "false");
    (window as DebugWindow).__lastRecordingFileName = fileName;
    (window as DebugWindow).__lastRecordingReady = {
      fileName,
      size: blob.size,
      autoStopped: autoStoppedRecording,
      replayUrl,
      seed: recordedMatch.seed,
      leftId: recordedMatch.left.id,
      rightId: recordedMatch.right.id,
      poolIndex: finishedPoolPick ? finishedPoolIndex : undefined
    };
    if (finishedScout) {
      recordedScoutSeeds.add(finishedScout.seed);
      (window as DebugWindow).__lastScoutRecording = {
        seed: finishedScout.seed,
        index: finishedScoutIndex,
        fileName,
        tags: finishedScout.tags,
        score: finishedScout.score
      };
    }
    if (finishedPoolPick) {
      recordedViralPoolKeys.add(viralPoolPickKey(finishedPoolPick));
    }
    addRecordingAsset({
      id: recordingAssetId += 1,
      fileName,
      url: downloadUrl,
      publishUrl,
      subtitleUrl,
      cutSheetUrl,
      metadataUrl,
      replayUrl,
      size: blob.size,
      matchTitle: recordedMatch.title,
      leftId: recordedMatch.left.id,
      rightId: recordedMatch.right.id,
      seed: recordedMatch.seed,
      duration: recordedMatch.duration,
      headline: highlight.headline,
      tags: finishedScout?.tags ?? selectedScout?.tags ?? [],
      source: assetSource,
      highlight: { ...highlight, clipMoments: [...highlight.clipMoments] },
      scoutIndex: finishedScout ? finishedScoutIndex : selectedScoutIndex >= 0 ? selectedScoutIndex : undefined,
      scoutScore: finishedScout?.score ?? selectedScout?.score,
      poolIndex: finishedPoolPick ? finishedPoolIndex : undefined,
      poolTitle: finishedPoolPick?.matchup.title,
      clipMoments: highlight.clipMoments,
      publishText,
      subtitleText,
      cutSheetText,
      publishPlan,
      platformPack,
      autoStopped: autoStoppedRecording
    });
    setRecordingState("ready");
    activeRecordingMatch = null;
    recordingScout = null;
    recordingScoutIndex = -1;
    recordingViralPoolIndex = -1;
    showRecordingCompleteNotice(fileName, finishedScout, finishedScoutIndex, finishedPoolPick, finishedPoolIndex);
    window.clearTimeout(autoStopTimer);
  } catch {
    showError("MP4 转码失败，请确认使用 npm run dev 启动本地服务后重试。");
    activeRecordingMatch = null;
    recordingScout = null;
    recordingScoutIndex = -1;
    recordingViralPoolIndex = -1;
    poolAutoRecording = false;
    updatePoolAutoButton();
    setRecordingState("idle");
    window.clearTimeout(autoStopTimer);
  }
}

async function transcodeRecordingToMp4(blob: Blob) {
  const response = await fetch("/api/transcode-mp4", {
    method: "POST",
    headers: {
      "content-type": blob.type || "application/octet-stream"
    },
    body: blob
  });
  if (!response.ok) {
    throw new Error(`MP4 transcode failed: ${response.status}`);
  }
  return response.blob();
}

function showRecordingCompleteNotice(
  fileName: string,
  finishedScout: ScoutCandidate | null,
  finishedScoutIndex: number,
  finishedPoolPick: ViralPoolPick | undefined,
  finishedPoolIndex: number
) {
  if (finishedPoolPick && viralPoolPicks.length > 0) {
    renderViralPool();
    const nextPoolIndex = findNextUnrecordedViralPoolIndex(finishedPoolIndex);
    if (nextPoolIndex >= 0) {
      selectViralPoolPick(nextPoolIndex, true, false);
      const next = viralPoolPicks[nextPoolIndex];
      showNotice(poolAutoRecording
        ? `已生成 QQ 兼容 MP4：${fileName}；继续连录 #${nextPoolIndex + 1} ${next.matchup.title}`
        : `已生成 QQ 兼容 MP4：${fileName}；已切到素材池 #${nextPoolIndex + 1} ${next.matchup.title}`);
      if (poolAutoRecording) {
        window.setTimeout(() => {
          if (poolAutoRecording && recordingState !== "recording" && recordingState !== "transcoding") {
            queueStartRecording();
          }
        }, 520);
      }
    } else {
      poolAutoRecording = false;
      updatePoolAutoButton();
      renderViralPool();
      if (selectedScout && scoutCandidates.length > 0) {
        renderScout(selectedScout, scoutCandidates);
      }
      showNotice(`已生成 QQ 兼容 MP4：${fileName}；素材池 Top ${viralPoolPicks.length} 已录完。`);
    }
  } else if (finishedScout && scoutCandidates.length > 0) {
    const nextIndex = findNextUnrecordedScoutIndex(finishedScoutIndex);
    if (nextIndex >= 0) {
      selectScoutCandidate(nextIndex);
      const next = scoutCandidates[nextIndex];
      showNotice(`已生成 QQ 兼容 MP4：${fileName}；已切到候选 #${nextIndex + 1} ${next.tags.slice(0, 2).join("、")}`);
    } else {
      renderScout(selectedScout ?? finishedScout, scoutCandidates);
      showNotice(`已生成 QQ 兼容 MP4：${fileName}；Top 5 候选已录完。`);
    }
  } else {
    showNotice(`已生成 QQ 兼容 MP4：${fileName}`);
  }
}

function scheduleAutoStop(detail: MatchEndDetail) {
  if (recordingState !== "recording" || !recorder || recorder.state === "inactive") {
    return;
  }
  lastFinishedDetail = detail;
  autoStoppedRecording = true;
  (window as DebugWindow).__lastAutoStopReason = detail.reason;
  window.clearTimeout(autoStopTimer);
  statusBox.textContent = "对局已结束，正在保留结算画面";
  autoStopTimer = window.setTimeout(() => {
    stopRecording();
  }, RESULT_HOLD_MS);
}

function attachArenaSound(canvas: HTMLCanvasElement) {
  canvas.addEventListener("arena-sound", (event) => {
    const detail = (event as CustomEvent<ArenaSoundDetail>).detail;
    (window as DebugWindow).__lastArenaSoundKind = detail.kind;
    if (!soundEngine || soundEngine.context.state !== "running") {
      return;
    }
    playArenaSound(soundEngine, detail);
  });
}

function attachArenaFinished(canvas: HTMLCanvasElement) {
  canvas.addEventListener("arena-finished", (event) => {
    const detail = (event as CustomEvent<MatchEndDetail>).detail;
    lastFinishedDetail = detail;
    (window as DebugWindow).__lastArenaFinished = detail;
    renderHighlight();
    scheduleAutoStop(detail);
  });
}

async function ensureSoundReady() {
  const engine = getSoundEngine();
  if (engine.context.state === "suspended") {
    await engine.context.resume();
  }
  return engine;
}

function getSoundEngine() {
  if (soundEngine) {
    return soundEngine;
  }
  const AudioContextCtor = window.AudioContext
    ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) {
    throw new Error("WebAudio is not supported");
  }
  const context = new AudioContextCtor();
  const output = context.createGain();
  output.gain.value = 0.46;
  const recordingDestination = context.createMediaStreamDestination();
  output.connect(context.destination);
  output.connect(recordingDestination);
  soundEngine = { context, output, recordingDestination };
  return soundEngine;
}

function playArenaSound(engine: SoundEngine, detail: ArenaSoundDetail) {
  const intensity = clampNumber(detail.intensity, 0.15, 1.2);
  const pan = clampNumber(detail.pan * 0.72, -0.72, 0.72);
  const now = engine.context.currentTime;
  if (detail.kind === "roll") {
    playTone(engine, "triangle", now, 0.08, 420, 640, 0.13 * intensity, pan);
    playTone(engine, "triangle", now + 0.08, 0.09, 520, 760, 0.12 * intensity, -pan * 0.6);
    playNoise(engine, now, 0.12, 0.025 * intensity, 1800, pan);
  } else if (detail.kind === "cast") {
    playTone(engine, "sawtooth", now, 0.22, 160, 680, 0.1 * intensity, pan);
    playTone(engine, "triangle", now + 0.02, 0.18, 520, 900, 0.07 * intensity, pan);
  } else if (detail.kind === "hit") {
    playTone(engine, "sine", now, 0.16, 150, 72, 0.18 * intensity, pan);
    playNoise(engine, now, 0.13, 0.09 * intensity, 900, pan);
  } else if (detail.kind === "heavy-hit") {
    playTone(engine, "sine", now, 0.26, 112, 38, 0.28 * intensity, pan);
    playTone(engine, "square", now, 0.12, 240, 96, 0.12 * intensity, pan);
    playNoise(engine, now, 0.22, 0.18 * intensity, 760, pan);
  } else if (detail.kind === "miss") {
    playTone(engine, "triangle", now, 0.18, 720, 260, 0.08 * intensity, pan);
  } else if (detail.kind === "guard") {
    playTone(engine, "square", now, 0.11, 430, 310, 0.1 * intensity, pan);
    playNoise(engine, now, 0.08, 0.05 * intensity, 1300, pan);
  } else if (detail.kind === "collision") {
    playTone(engine, "sine", now, 0.08, 180, 85, 0.1 * intensity, pan);
    playNoise(engine, now, 0.06, 0.04 * intensity, 650, pan);
  } else if (detail.kind === "shield") {
    playTone(engine, "triangle", now, 0.28, 520, 980, 0.08 * intensity, pan);
    playTone(engine, "sine", now + 0.04, 0.24, 780, 1180, 0.055 * intensity, -pan);
  } else if (detail.kind === "ko") {
    playTone(engine, "sawtooth", now, 0.34, 140, 54, 0.24 * intensity, pan);
    playTone(engine, "triangle", now + 0.04, 0.42, 360, 720, 0.12 * intensity, -pan * 0.4);
    playNoise(engine, now, 0.28, 0.14 * intensity, 520, pan);
  }
}

function playTone(
  engine: SoundEngine,
  type: OscillatorType,
  start: number,
  duration: number,
  startFrequency: number,
  endFrequency: number,
  volume: number,
  pan: number
) {
  const context = engine.context;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const output = createSoundOutput(engine, pan);
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(Math.max(1, startFrequency), start);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(output);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function playNoise(engine: SoundEngine, start: number, duration: number, volume: number, filterFrequency: number, pan: number) {
  const context = engine.context;
  const frameCount = Math.max(1, Math.floor(context.sampleRate * duration));
  const buffer = context.createBuffer(1, frameCount, context.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let index = 0; index < frameCount; index += 1) {
    const p = index / frameCount;
    channel[index] = (Math.random() * 2 - 1) * (1 - p);
  }
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  const output = createSoundOutput(engine, pan);
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(filterFrequency, start);
  gain.gain.setValueAtTime(Math.max(0.0001, volume), start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(output);
  source.start(start);
  source.stop(start + duration + 0.02);
}

function createSoundOutput(engine: SoundEngine, pan: number) {
  const context = engine.context;
  if ("createStereoPanner" in context) {
    const panner = context.createStereoPanner();
    panner.pan.setValueAtTime(pan, context.currentTime);
    panner.connect(engine.output);
    return panner;
  }
  return engine.output;
}

function stopRecording() {
  if (recorder && recorder.state !== "inactive") {
    recorder.stop();
  }
  recorder = null;
  window.clearTimeout(autoStopTimer);
}

function downloadPoster() {
  hideError();
  (window as Window & { __lastPosterDataUrl?: string }).__lastPosterDataUrl = undefined;
  window.setTimeout(() => generatePoster(), 0);
}

function generatePoster() {
  const sourceCanvas = arena.getCanvas();
  const posterCanvas = document.createElement("canvas");
  posterCanvas.width = sourceCanvas.width;
  posterCanvas.height = sourceCanvas.height;
  const ctx = posterCanvas.getContext("2d");
  if (!ctx) {
    showError("封面生成失败，当前浏览器无法创建画布。");
    return;
  }

  ctx.drawImage(sourceCanvas, 0, 0, posterCanvas.width, posterCanvas.height);
  drawPosterOverlay(ctx, posterCanvas.width, posterCanvas.height);

  posterCanvas.toBlob((blob) => {
    if (!blob) {
      showError("封面生成失败，请播放到想要的画面后再试。");
      return;
    }
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      (window as Window & { __lastPosterDataUrl?: string }).__lastPosterDataUrl =
        typeof reader.result === "string" ? reader.result : undefined;
    });
    reader.addEventListener("error", () => {
      (window as Window & { __lastPosterDataUrl?: string }).__lastPosterDataUrl = undefined;
    });
    reader.readAsDataURL(blob);

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${currentMatch.left.id}-vs-${currentMatch.right.id}-cover-${safeFileStamp()}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showNotice("已导出随机对局封面 PNG。");
  }, "image/png");
}

function drawPosterOverlay(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const centerX = width / 2;
  const highlight = arena.getHighlight();
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "rgba(0,0,0,0.16)");
  gradient.addColorStop(0.6, "rgba(0,0,0,0.02)");
  gradient.addColorStop(1, "rgba(0,0,0,0.72)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#070605";
  roundedRect(ctx, 68, 1218, width - 136, 392, 42);
  ctx.fill();
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 6;
  ctx.shadowColor = "rgba(255,209,102,0.72)";
  ctx.shadowBlur = 22;
  ctx.stroke();

  ctx.fillStyle = "#fff3d2";
  ctx.font = "900 72px Microsoft YaHei, PingFang SC, Arial";
  ctx.fillText("超能力小球乱斗", centerX, 1290);

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 48px Microsoft YaHei, PingFang SC, Arial";
  wrapCanvasText(ctx, currentMatch.title, centerX, 1382, width - 210, 58, 2);

  ctx.fillStyle = "#ffd166";
  ctx.font = "900 34px Microsoft YaHei, PingFang SC, Arial";
  wrapCanvasText(ctx, highlight.headline, centerX, 1474, width - 210, 40, 1);

  ctx.fillStyle = "rgba(255,255,255,0.74)";
  ctx.font = "800 28px Microsoft YaHei, PingFang SC, Arial";
  wrapCanvasText(ctx, posterPunchline(highlight), centerX, 1542, width - 190, 34, 2);
  ctx.restore();
}

async function copyPublishText() {
  hideError();
  const highlight = arena.getHighlight();
  const pool = currentViralPoolPick();
  const publishText = buildPublishText(
    highlight,
    selectedScout,
    selectedScoutIndex,
    currentMatch,
    buildReplayUrl(currentMatch),
    pool,
    pool ? selectedViralPoolIndex : -1
  );

  try {
    await navigator.clipboard.writeText(publishText);
    showNotice("发布标题和话题已复制。");
  } catch {
    showError("复制失败，当前浏览器不允许访问剪贴板。");
  }
}

async function copyViralPoolText() {
  hideError();
  if (viralPoolPicks.length === 0) {
    showError("请先生成全局爆款池。");
    return;
  }

  const lines = [
    `今日爆款素材池 Top ${viralPoolPicks.length}`,
    ...viralPoolPicks.map((pick, index) => {
      const match = createSelectedMatch(pick.matchup.leftId, pick.matchup.rightId, pick.candidate.seed);
      return [
        `#${index + 1} ${pick.matchup.title}`,
        `${match.left.name} VS ${match.right.name}`,
        `预估 ${pick.candidate.score}/100`,
        pick.candidate.tags.join(" / "),
        pick.candidate.hook,
        `开头3秒：${buildOpeningLine(match, pick, pick.candidate)}`,
        `评论问题：${buildCommentPrompt(match, undefined, pick)}`,
        `seed ${pick.candidate.seed}`,
        buildReplayUrl(match)
      ].join("｜");
    })
  ];

  try {
    await navigator.clipboard.writeText(lines.join("\n"));
    showNotice("今日素材池选题已复制。");
  } catch {
    showError("复制失败，当前浏览器不允许访问剪贴板。");
  }
}

async function copyRecordingScheduleText() {
  hideError();
  if (recordingAssets.length === 0) {
    showError("还没有生成素材，先录制一条。");
    return;
  }

  const lines = [
    `本轮素材发布排期 Top ${recordingAssets.length}`,
    ...rankRecordingAssets().map((asset, index) => [
      `#${index + 1} ${asset.publishPlan.grade} ${asset.publishPlan.score}/100`,
      asset.publishPlan.title,
      `封面：${asset.publishPlan.cover}`,
      `发布位：${asset.publishPlan.slot}`,
      `理由：${asset.publishPlan.reason}`,
      `文件：${asset.fileName}`,
      `复现：${asset.replayUrl}`
    ].join("｜"))
  ];

  try {
    await navigator.clipboard.writeText(lines.join("\n"));
    showNotice("本轮素材发布排期已复制。");
  } catch {
    showError("复制失败，当前浏览器不允许访问剪贴板。");
  }
}

async function copySessionIndexText() {
  hideError();
  if (recordingAssets.length === 0) {
    showError("还没有生成素材，先录制一条。");
    return;
  }

  try {
    await navigator.clipboard.writeText(buildSessionIndexText());
    showNotice("本轮素材索引已复制。");
  } catch {
    showError("复制失败，当前浏览器不允许访问剪贴板。");
  }
}

async function copyQualityReportText() {
  hideError();
  if (recordingAssets.length === 0) {
    showError("还没有生成素材，先录制一条。");
    return;
  }

  try {
    await navigator.clipboard.writeText(buildQualityReportText());
    showNotice("本轮素材质量复盘已复制。");
  } catch {
    showError("复制失败，当前浏览器不允许访问剪贴板。");
  }
}

function buildSessionIndexText() {
  const rankedAssets = rankRecordingAssets();
  const assetBlocks = rankedAssets.map(sessionIndexAssetText).join("\n\n");
  return [
    `本轮全部素材索引｜${recordingAssets.length} 套素材包`,
    `生成时间：${new Date().toLocaleString("zh-CN", { hour12: false })}`,
    "排序：发布评分 > 剪辑点数量 > 生成时间",
    "",
    assetBlocks
  ].join("\n");
}

function buildQualityReportText() {
  const rankedAssets = rankRecordingAssets();
  const summary = qualitySummary(recordingAssets);
  return [
    `本轮素材质量复盘｜${recordingAssets.length} 套素材包`,
    `建议发：${summary.readyCount}｜可备选：${summary.backupCount}｜建议重录：${summary.retryCount}`,
    `平均评分：${summary.averageScore}/100｜最高评分：${summary.topScore}/100｜素材池来源：${summary.poolCount}｜精选来源：${summary.scoutCount}`,
    `完成结局：${summary.finishedCount}/${recordingAssets.length}｜有最后一击回放：${summary.replayCount}/${recordingAssets.length}｜平均剪辑点：${summary.averageClipMoments}`,
    "",
    "优先处理：",
    ...rankedAssets.slice(0, 3).map((asset, index) => `${index + 1}. ${asset.publishPlan.title}｜${asset.publishPlan.score}/100｜${asset.publishPlan.slot}｜${asset.replayUrl}`),
    "",
    "重录/备选判断：",
    ...rankedAssets.map(qualityReportAssetText)
  ].join("\n");
}

function qualitySummary(assets: RecordingAsset[]) {
  const totalScore = assets.reduce((sum, asset) => sum + asset.publishPlan.score, 0);
  const topScore = assets.reduce((score, asset) => Math.max(score, asset.publishPlan.score), 0);
  const readyCount = assets.filter((asset) => asset.publishPlan.grade === "建议发").length;
  const backupCount = assets.filter((asset) => asset.publishPlan.grade === "可备选").length;
  const retryCount = assets.filter((asset) => asset.publishPlan.grade === "建议重录").length;
  const poolCount = assets.filter((asset) => asset.source.kind === "viral-pool").length;
  const scoutCount = assets.filter((asset) => asset.source.kind === "scout").length;
  const finishedCount = assets.filter((asset) => asset.highlight.finished).length;
  const replayCount = assets.filter((asset) => lastReplayMomentFromMoments(asset.clipMoments)).length;
  const clipTotal = assets.reduce((sum, asset) => sum + asset.clipMoments.length, 0);
  return {
    readyCount,
    backupCount,
    retryCount,
    poolCount,
    scoutCount,
    finishedCount,
    replayCount,
    topScore,
    averageScore: assets.length > 0 ? Math.round(totalScore / assets.length) : 0,
    averageClipMoments: assets.length > 0 ? (clipTotal / assets.length).toFixed(1) : "0.0"
  };
}

function qualityReportAssetText(asset: RecordingAsset, index: number) {
  return [
    `#${index + 1} ${asset.publishPlan.grade} ${asset.publishPlan.score}/100｜${asset.publishPlan.title}`,
    `判断：${qualityVerdictText(asset)}`,
    `指标：爆点 ${asset.highlight.viralityScore}/100｜重击 ${asset.highlight.heavyHits}｜最高伤害 ${asset.highlight.maxDamage}｜连击 x${asset.highlight.maxCombo}｜剪辑点 ${asset.clipMoments.length}`,
    `动作：${qualityNextActionText(asset)}`
  ].join("\n");
}

function qualityVerdictText(asset: RecordingAsset) {
  const reasons = [
    asset.highlight.finished ? "有结局" : "未分胜负",
    lastReplayMomentFromMoments(asset.clipMoments) ? "有回放点" : "缺少最后一击回放",
    asset.highlight.maxDamage >= 22 ? `重击够强 ${asset.highlight.maxDamage}HP` : "",
    asset.highlight.maxCombo >= 3 ? `连击 x${asset.highlight.maxCombo}` : "",
    asset.highlight.lowHpMoments >= 1 ? `残血点 ${asset.highlight.lowHpMoments}` : "",
    asset.source.kind === "viral-pool" ? asset.source.label : ""
  ].filter(Boolean);
  return reasons.join("｜") || asset.publishPlan.reason;
}

function qualityNextActionText(asset: RecordingAsset) {
  if (asset.publishPlan.grade === "建议发") {
    return `主条优先发，封面用“${asset.publishPlan.cover}”，首评用“${asset.platformPack.pinnedComment}”。`;
  }
  if (asset.publishPlan.grade === "可备选") {
    return `先进测试位，优先剪 ${clipMomentsText(asset.clipMoments)}。`;
  }
  return `建议用复现链接重录或换 seed；保留作混剪素材。复现：${asset.replayUrl}`;
}

function buildSessionManifestText() {
  return JSON.stringify(buildSessionManifest(), null, 2);
}

function buildSessionManifest() {
  const rankedAssets = rankRecordingAssets();
  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    app: "hyperball-arena",
    assetCount: recordingAssets.length,
    maxAssetCount: MAX_RECORDING_ASSETS,
    rankingRule: "publishPlan.score desc, clipMoments.length desc, id desc",
    qualitySummary: qualitySummary(recordingAssets),
    assets: rankedAssets.map(recordingAssetManifest)
  };
}

function recordingAssetManifest(asset: RecordingAsset, index: number) {
  return {
    rank: index + 1,
    id: asset.id,
    fileName: asset.fileName,
    size: asset.size,
    replayUrl: asset.replayUrl,
    match: {
      title: asset.matchTitle,
      leftId: asset.leftId,
      rightId: asset.rightId,
      seed: asset.seed,
      duration: asset.duration
    },
    source: asset.source,
    publishPlan: asset.publishPlan,
    platformPack: asset.platformPack,
    sidecars: {
      video: asset.fileName,
      publish: sidecarFileName(asset.fileName, "copy", "txt"),
      subtitles: sidecarFileName(asset.fileName, "subs", "srt"),
      cutSheet: sidecarFileName(asset.fileName, "cuts", "txt"),
      metadata: sidecarFileName(asset.fileName, "meta", "json")
    },
    highlight: {
      finished: asset.highlight.finished,
      headline: asset.highlight.headline,
      detail: asset.highlight.detail,
      winner: asset.highlight.winner,
      winnerId: asset.highlight.winnerId,
      reason: asset.highlight.reason,
      viralityScore: asset.highlight.viralityScore,
      publishHook: asset.highlight.publishHook,
      elapsed: asset.highlight.elapsed,
      remaining: asset.highlight.remaining,
      maxDamage: asset.highlight.maxDamage,
      maxDamageSkill: asset.highlight.maxDamageSkill,
      maxDamageDealer: asset.highlight.maxDamageDealer,
      maxCombo: asset.highlight.maxCombo,
      maxComboFighter: asset.highlight.maxComboFighter,
      heavyHits: asset.highlight.heavyHits,
      lowHpMoments: asset.highlight.lowHpMoments,
      collisionDamage: asset.highlight.collisionDamage,
      leftHp: asset.highlight.leftHp,
      rightHp: asset.highlight.rightHp,
      leftMaxHp: asset.highlight.leftMaxHp,
      rightMaxHp: asset.highlight.rightMaxHp,
      clipMoments: asset.clipMoments
    },
    editHooks: {
      hasLastHitReplay: Boolean(lastReplayMomentFromMoments(asset.clipMoments)),
      lastHitReplay: lastReplayLineFromMoments(asset.clipMoments),
      clipMomentsText: clipMomentsText(asset.clipMoments)
    },
    copy: {
      publishText: asset.publishText,
      subtitleText: asset.subtitleText,
      cutSheetText: asset.cutSheetText,
      platformPackText: platformPackText(asset)
    },
    autoStopped: asset.autoStopped
  };
}

function sessionManifestFileName() {
  return `hyperball-session-${safeFileStamp()}.json`;
}

function sessionIndexAssetText(asset: RecordingAsset, index: number) {
  return [
    `#${index + 1}｜${asset.publishPlan.grade} ${asset.publishPlan.score}/100｜${asset.publishPlan.title}`,
    `文件：${asset.fileName}｜${formatBytes(asset.size)}`,
    `来源：${assetSourceText(asset)}｜${asset.matchTitle}｜seed ${asset.seed}｜${asset.duration}s`,
    `封面字：${asset.publishPlan.cover}`,
    `发布位：${asset.publishPlan.slot}｜理由：${asset.publishPlan.reason}`,
    `最后一击回放：${lastReplayLineFromMoments(asset.clipMoments)}`,
    `剪辑点：${clipMomentsText(asset.clipMoments)}`,
    `平台包摘要：${platformPackSummaryText(asset)}`,
    `侧车文件：${sidecarFileName(asset.fileName, "copy", "txt")}｜${sidecarFileName(asset.fileName, "subs", "srt")}｜${sidecarFileName(asset.fileName, "cuts", "txt")}｜${sidecarFileName(asset.fileName, "meta", "json")}`,
    `复现链接：${asset.replayUrl}`
  ].join("\n");
}

function assetSourceText(asset: RecordingAsset) {
  return asset.source.label;
}

function platformPackSummaryText(asset: RecordingAsset) {
  const [douyinLine, bilibiliLine, xiaohongshuLine] = [
    asset.platformPack.douyin,
    asset.platformPack.bilibili,
    asset.platformPack.xiaohongshu
  ].map(firstCopyLine);
  return [
    `标题：${asset.platformPack.titleVariants[0] ?? asset.publishPlan.title}`,
    `抖音：${douyinLine}`,
    `B站：${bilibiliLine}`,
    `小红书：${xiaohongshuLine}`,
    `置顶：${asset.platformPack.pinnedComment}`
  ].join("｜");
}

function firstCopyLine(text: string) {
  return text.split(/\r?\n/).map((line) => line.trim()).find(Boolean) ?? "";
}

async function copyAssetPublishText(asset: RecordingAsset) {
  hideError();
  try {
    await navigator.clipboard.writeText(asset.publishText);
    showNotice(`已复制素材文案：${asset.fileName}`);
  } catch {
    showError("复制失败，当前浏览器不允许访问剪贴板。");
  }
}

async function copyAssetSubtitleText(asset: RecordingAsset) {
  hideError();
  try {
    await navigator.clipboard.writeText(asset.subtitleText);
    showNotice(`已复制字幕稿：${asset.fileName}`);
  } catch {
    showError("复制失败，当前浏览器不允许访问剪贴板。");
  }
}

async function copyAssetCutSheetText(asset: RecordingAsset) {
  hideError();
  try {
    await navigator.clipboard.writeText(asset.cutSheetText);
    showNotice(`已复制剪辑单：${asset.fileName}`);
  } catch {
    showError("复制失败，当前浏览器不允许访问剪贴板。");
  }
}

async function copyAssetPlatformPack(asset: RecordingAsset) {
  hideError();
  try {
    await navigator.clipboard.writeText(platformPackText(asset));
    showNotice(`已复制平台发布包：${asset.fileName}`);
  } catch {
    showError("复制失败，当前浏览器不允许访问剪贴板。");
  }
}

function buildPublishText(
  highlight: MatchHighlight,
  scout?: ScoutCandidate | null,
  scoutIndex = -1,
  match: MatchConfig = currentMatch,
  replayUrl = buildReplayUrl(match),
  pool?: ViralPoolPick | null,
  poolIndex = -1,
  publishPlan = buildPublishPlan(highlight, match, pool, poolIndex, scout),
  platformPack = buildPlatformPack(highlight, match, publishPlan, pool, scout)
) {
  const poolLine = pool
    ? `素材池：#${poolIndex + 1} ${pool.matchup.title}｜${pool.matchup.tags.join(" / ")}｜${pool.matchup.hook}`
    : "";
  const scoutLine = scout
    ? `精选标签：${scout.tags.join(" / ")}｜候选 #${scoutIndex + 1}｜预估爆点 ${scout.score}/100`
    : "";
  const openingLine = buildOpeningLine(match, pool, scout);
  const coverLine = buildCoverLine(highlight, match, pool);
  const commentLine = buildCommentPrompt(match, highlight, pool);
  const replayLine = lastReplayLine(highlight);
  return [
    `${match.title} 超能力小球随机模拟｜${highlight.publishHook}`,
    `开头3秒：${openingLine}`,
    `封面字：${coverLine}`,
    `评论问题：${commentLine}`,
    `最后一击回放：${replayLine}`,
    "真实角色头像进场，双方掷骰决定技能；碰撞扣血，技能会命中、落空，也可能残血反杀。",
    poolLine,
    scoutLine,
    `发布建议：${publishPlan.grade}｜${publishPlan.score}/100｜${publishPlan.slot}`,
    `推荐标题：${publishPlan.title}`,
    `推荐封面：${publishPlan.cover}`,
    `筛片理由：${publishPlan.reason}`,
    `标题变体：${platformPack.titleVariants.join(" / ")}`,
    `置顶评论：${platformPack.pinnedComment}`,
    `剪辑点：${clipMomentsText(highlight.clipMoments)}`,
    `爆点指数：${highlight.viralityScore}/100｜${highlight.headline}`,
    `本局看点：${highlight.detail}`,
    `${match.left.name}: ${skillList(match.left)}`,
    `${match.right.name}: ${skillList(match.right)}`,
    `复现链接：${replayUrl}`,
    "#二次元头像球 #超能力小球 #随机模拟 #掷骰技能 #小球对决 #残血反杀 #动漫混战"
  ].filter(Boolean).join("\n");
}

function buildPlatformPack(
  highlight: MatchHighlight,
  match: MatchConfig,
  publishPlan: PublishPlan,
  pool?: ViralPoolPick | null,
  scout?: ScoutCandidate | null
): PlatformPack {
  const titleVariants = [
    publishPlan.title,
    `${match.left.name} VS ${match.right.name}，随机骰子打出 ${highlight.viralityScore}/100 爆点局`,
    `${buildCoverLine(highlight, match, pool)}，评论区押下一场`
  ];
  const hook = buildOpeningLine(match, pool, scout);
  const comment = buildCommentPrompt(match, highlight, pool);
  const replayLine = lastReplayLine(highlight);
  const tags = "#二次元头像球 #超能力小球 #随机模拟 #动漫混战";
  const douyin = [
    titleVariants[0],
    hook,
    `${publishPlan.cover}｜${publishPlan.reason}`,
    `最后一击回放：${replayLine}`,
    comment,
    tags
  ].join("\n");
  const bilibili = [
    `【随机模拟】${titleVariants[0]}`,
    `看点：${highlight.detail}`,
    `剪辑点：${clipMomentsText(highlight.clipMoments)}`,
    `回放点：${replayLine}`,
    `复盘：${publishPlan.reason}`,
    `互动：${comment}`
  ].join("\n");
  const xiaohongshu = [
    `${titleVariants[2]}`,
    `这条适合：${publishPlan.slot}`,
    `我会剪：开头投票 + 爆点冲击字卡 + LAST HIT REPLAY`,
    `评论问题：${comment}`,
    tags
  ].join("\n");

  return {
    titleVariants,
    douyin,
    bilibili,
    xiaohongshu,
    pinnedComment: comment
  };
}

function platformPackText(asset: RecordingAsset) {
  return [
    `平台发布包｜${asset.publishPlan.grade} ${asset.publishPlan.score}/100`,
    `文件：${asset.fileName}`,
    `复现：${asset.replayUrl}`,
    "",
    "标题变体：",
    ...asset.platformPack.titleVariants.map((title, index) => `${index + 1}. ${title}`),
    "",
    "抖音：",
    asset.platformPack.douyin,
    "",
    "B站：",
    asset.platformPack.bilibili,
    "",
    "小红书：",
    asset.platformPack.xiaohongshu,
    "",
    `置顶评论：${asset.platformPack.pinnedComment}`
  ].join("\n");
}

function buildPublishPlan(
  highlight: MatchHighlight,
  match: MatchConfig,
  pool?: ViralPoolPick | null,
  poolIndex = -1,
  scout?: ScoutCandidate | null
): PublishPlan {
  const sourceBoost = pool ? 8 : scout ? 5 : 0;
  const clipBoost = Math.min(10, highlight.clipMoments.length * 2);
  const finishBoost = highlight.finished ? 8 : 0;
  const score = Math.round(Math.min(100, (
    highlight.viralityScore * 0.72
    + Math.min(12, highlight.maxDamage * 0.32)
    + Math.min(10, Math.max(0, highlight.maxCombo - 1) * 3)
    + clipBoost
    + finishBoost
    + sourceBoost
  )));
  const grade: PublishPlan["grade"] = score >= 82
    ? "建议发"
    : score >= 68
      ? "可备选"
      : "建议重录";
  const title = buildPublishTitle(highlight, match, pool, scout);
  const cover = buildCoverLine(highlight, match, pool);
  const slot = score >= 86 || (highlight.winner && highlight.elapsed <= match.duration * 0.55)
    ? "优先发主号"
    : score >= 74
      ? "适合发测试号"
      : "适合留作混剪素材";
  const checklist = [
    highlight.maxDamage >= 22 ? `重击 ${highlight.maxDamage}HP` : "",
    highlight.maxCombo >= 3 ? `连击 x${highlight.maxCombo}` : "",
    highlight.lowHpMoments >= 1 ? `残血点 ${highlight.lowHpMoments}` : "",
    highlight.finished ? "有结局" : "",
    pool ? `素材池 #${poolIndex + 1}` : "",
    scout ? `候选预估 ${scout.score}/100` : ""
  ].filter(Boolean);
  const reason = checklist.length > 0
    ? checklist.slice(0, 4).join(" / ")
    : "爆点不足，建议换 seed 或重跑精选候选";

  return {
    grade,
    score,
    title,
    cover,
    slot,
    reason,
    checklist
  };
}

function buildPublishTitle(
  highlight: MatchHighlight,
  match: MatchConfig,
  pool?: ViralPoolPick | null,
  scout?: ScoutCandidate | null
) {
  if (pool) {
    return `${pool.matchup.title}：${match.left.name} VS ${match.right.name}，${highlight.publishHook}`;
  }
  if (scout) {
    return `${match.title} 随机骰子局：${scout.hook}`;
  }
  if (highlight.winner) {
    return `${match.left.name} VS ${match.right.name}，${highlight.winner} 最后赢得服不服？`;
  }
  return `${match.left.name} VS ${match.right.name}，这局随机骰子谁能活到最后？`;
}

function buildSubtitleText(
  highlight: MatchHighlight,
  match: MatchConfig,
  pool?: ViralPoolPick | null,
  scout?: ScoutCandidate | null
) {
  const captions = [
    {
      start: 0,
      end: Math.min(3.2, match.duration),
      text: buildOpeningLine(match, pool, scout)
    },
    ...highlight.clipMoments.slice(0, 4).map((moment) => ({
      start: Math.max(0, moment.time - 0.35),
      end: Math.min(match.duration, moment.time + 2.15),
      text: `${moment.title}｜${moment.detail}`
    })),
    {
      start: Math.max(0, Math.min(match.duration - 3.2, highlight.elapsed - 2.2)),
      end: Math.max(1.2, Math.min(match.duration, highlight.elapsed + 1.8)),
      text: `${highlight.headline}｜${buildCommentPrompt(match, highlight, pool)}`
    }
  ].filter((caption) => caption.end > caption.start + 0.2);

  return captions.map((caption, index) => [
    String(index + 1),
    `${formatSrtTime(caption.start)} --> ${formatSrtTime(caption.end)}`,
    caption.text
  ].join("\n")).join("\n\n");
}

function buildCutSheetText(
  highlight: MatchHighlight,
  match: MatchConfig,
  replayUrl: string,
  fileName: string,
  pool?: ViralPoolPick | null,
  poolIndex = -1,
  scout?: ScoutCandidate | null,
  publishPlan = buildPublishPlan(highlight, match, pool, poolIndex, scout)
) {
  const openingLine = buildOpeningLine(match, pool, scout);
  const commentLine = buildCommentPrompt(match, highlight, pool);
  const replayLine = lastReplayLine(highlight);
  const clipRows = cutSheetRows(highlight, match, pool, scout);
  return [
    `剪辑单｜${match.title}`,
    `文件：${fileName}`,
    `复现：${replayUrl}`,
    `发布建议：${publishPlan.grade} ${publishPlan.score}/100｜${publishPlan.slot}`,
    `推荐标题：${publishPlan.title}`,
    `封面字：${publishPlan.cover}`,
    `开头3秒：${openingLine}`,
    `最后一击回放：${replayLine}`,
    `收尾提问：${commentLine}`,
    "",
    "时间线：",
    ...clipRows.map((row, index) => (
      `${index + 1}. ${formatClipTime(row.start)}-${formatClipTime(row.end)}｜${row.label}｜${row.note}`
    )),
    "",
    "复剪建议：",
    "1. 主条保留开场分屏对峙、最高伤害、LAST HIT REPLAY。",
    "2. 二剪优先截取逆风反打、残血、K.O. 和最后一击回放。",
    "3. 评论区首评使用收尾提问，方便引导下一组角色。"
  ].join("\n");
}

function cutSheetRows(
  highlight: MatchHighlight,
  match: MatchConfig,
  pool?: ViralPoolPick | null,
  scout?: ScoutCandidate | null
) {
  const rows = [
    {
      start: 0,
      end: Math.min(3.2, match.duration),
      label: "开场站队",
      note: buildOpeningLine(match, pool, scout)
    },
    ...highlight.clipMoments.slice(0, 6).map((moment) => ({
      start: Math.max(0, moment.time - 0.6),
      end: Math.min(match.duration, moment.time + 2.4),
      label: moment.title,
      note: moment.detail
    })),
    ...hasLastHitReplay(highlight) ? [{
      start: Math.max(0, Math.min(match.duration - 2.8, highlight.elapsed - 1.4)),
      end: Math.max(1.2, Math.min(match.duration, highlight.elapsed + 2.2)),
      label: "最后一击回放",
      note: lastReplayLine(highlight)
    }] : [],
    {
      start: Math.max(0, Math.min(match.duration - 3.6, highlight.elapsed - 2.4)),
      end: Math.max(1.2, Math.min(match.duration, highlight.elapsed + 2.2)),
      label: "收尾提问",
      note: `${highlight.headline}｜${buildCommentPrompt(match, highlight, pool)}`
    }
  ];

  return rows.filter((row, index, all) => (
    row.end > row.start + 0.2
    && all.findIndex((item) => Math.abs(item.start - row.start) < 0.35 && item.label === row.label) === index
  ));
}

function buildAssetMetadataText(
  highlight: MatchHighlight,
  match: MatchConfig,
  replayUrl: string,
  fileName: string,
  publishText: string,
  subtitleText: string,
  cutSheetText: string,
  pool?: ViralPoolPick | null,
  poolIndex = -1,
  scout?: ScoutCandidate | null,
  scoutIndex = -1,
  publishPlan = buildPublishPlan(highlight, match, pool, poolIndex, scout),
  platformPack = buildPlatformPack(highlight, match, publishPlan, pool, scout)
) {
  const source = buildRecordingAssetSource(pool, poolIndex, scout, scoutIndex);
  return JSON.stringify({
    version: 1,
    generatedAt: new Date().toISOString(),
    fileName,
    sidecars: {
      video: fileName,
      publish: sidecarFileName(fileName, "copy", "txt"),
      subtitles: sidecarFileName(fileName, "subs", "srt"),
      cutSheet: sidecarFileName(fileName, "cuts", "txt"),
      metadata: sidecarFileName(fileName, "meta", "json")
    },
    match: {
      id: match.id,
      title: match.title,
      seed: match.seed,
      duration: match.duration,
      replayUrl,
      left: fighterMetadata(match.left),
      right: fighterMetadata(match.right)
    },
    source,
    highlight: {
      finished: highlight.finished,
      headline: highlight.headline,
      detail: highlight.detail,
      winner: highlight.winner,
      winnerId: highlight.winnerId,
      reason: highlight.reason,
      viralityScore: highlight.viralityScore,
      publishHook: highlight.publishHook,
      elapsed: highlight.elapsed,
      remaining: highlight.remaining,
      maxDamage: highlight.maxDamage,
      maxDamageSkill: highlight.maxDamageSkill,
      maxDamageDealer: highlight.maxDamageDealer,
      maxCombo: highlight.maxCombo,
      maxComboFighter: highlight.maxComboFighter,
      heavyHits: highlight.heavyHits,
      lowHpMoments: highlight.lowHpMoments,
      collisionDamage: highlight.collisionDamage,
      leftHp: highlight.leftHp,
      rightHp: highlight.rightHp,
      leftMaxHp: highlight.leftMaxHp,
      rightMaxHp: highlight.rightMaxHp,
      clipMoments: highlight.clipMoments
    },
    editHooks: {
      hasLastHitReplay: hasLastHitReplay(highlight),
      lastHitReplay: lastReplayLine(highlight)
    },
    publishPlan,
    platformPack,
    publishText,
    subtitleText,
    cutSheetText
  }, null, 2);
}

function buildRecordingAssetSource(
  pool?: ViralPoolPick | null,
  poolIndex = -1,
  scout?: ScoutCandidate | null,
  scoutIndex = -1
): RecordingAssetSource {
  if (pool) {
    return {
      kind: "viral-pool",
      label: `素材池 #${poolIndex + 1} ${pool.matchup.title}`,
      rank: poolIndex + 1,
      score: pool.candidate.score,
      hook: pool.matchup.hook,
      votePrompt: pool.matchup.votePrompt,
      tags: pool.matchup.tags
    };
  }
  if (scout) {
    return {
      kind: "scout",
      label: `精选候选 #${scoutIndex + 1} 预估 ${scout.score}/100`,
      rank: scoutIndex + 1,
      score: scout.score,
      hook: scout.hook,
      tags: scout.tags
    };
  }
  return {
    kind: "manual",
    label: "普通录制",
    tags: []
  };
}

function fighterMetadata(fighter: Fighter) {
  return {
    id: fighter.id,
    name: fighter.name,
    series: fighter.series,
    title: fighter.title,
    hp: fighter.hp,
    skills: fighter.skills.map((skill) => ({
      name: skill.name,
      mark: skill.mark,
      kind: skill.kind,
      mode: skill.mode,
      caption: skill.caption,
      damage: skill.damage,
      heal: skill.heal,
      windup: skill.windup,
      radius: skill.radius,
      speed: skill.speed,
      accuracy: skill.accuracy
    }))
  };
}

function buildOpeningLine(match: MatchConfig, pool?: ViralPoolPick | null, scout?: ScoutCandidate | null) {
  if (pool) {
    return `${match.left.name} VS ${match.right.name}：${pool.matchup.hook}`;
  }
  if (scout) {
    return `${match.title}：${scout.hook}`;
  }
  return `${match.left.name} VS ${match.right.name}，随机骰子开打`;
}

function hasLastHitReplay(highlight: MatchHighlight) {
  return Boolean(lastReplayMoment(highlight));
}

function lastReplayLine(highlight: MatchHighlight) {
  return lastReplayLineFromMoments(highlight.clipMoments);
}

function lastReplayLineFromMoments(moments: ClipMoment[]) {
  const moment = lastReplayMomentFromMoments(moments);
  if (!moment) {
    return "结算页保留胜者头像、爆点指数和评论挑战";
  }
  return `${formatClipTime(moment.time)} ${moment.title}｜${moment.detail}`;
}

function lastReplayMoment(highlight: MatchHighlight) {
  return lastReplayMomentFromMoments(highlight.clipMoments);
}

function lastReplayMomentFromMoments(moments: ClipMoment[]) {
  return [...moments]
    .reverse()
    .find((moment) => moment.kind === "ko" || moment.kind === "heavy" || moment.kind === "comeback")
    ?? moments.at(-1);
}

function buildCoverLine(highlight: MatchHighlight, match: MatchConfig, pool?: ViralPoolPick | null) {
  const subject = pool?.matchup.title ?? match.title;
  if (highlight.maxDamage >= 24) {
    return `${subject}｜一发 ${highlight.maxDamage}HP`;
  }
  if (highlight.maxCombo >= 3) {
    return `${subject}｜连击 x${highlight.maxCombo}`;
  }
  if (highlight.winner) {
    return `${subject}｜${highlight.winner} 胜`;
  }
  return `${subject}｜爆点 ${highlight.viralityScore}/100`;
}

function buildCommentPrompt(match: MatchConfig, highlight?: MatchHighlight, pool?: ViralPoolPick | null) {
  if (pool) {
    return pool.matchup.votePrompt;
  }
  if (highlight?.winner) {
    return `${highlight.winner} 这局赢得服不服？下局换谁来打？`;
  }
  return `${match.left.name} 和 ${match.right.name} 这局你押谁？`;
}

function clipMomentsHtml(moments: ClipMoment[]) {
  const visible = moments.slice(0, 4);
  if (visible.length === 0) {
    return `<div class="clip-list empty">等待重击 / 残血 / K.O. 剪辑点</div>`;
  }
  return [
    `<div class="clip-list">`,
    ...visible.map((moment) => (
      `<span class="clip-chip ${moment.kind}"><b>${formatClipTime(moment.time)}</b>${escapeHtml(moment.title)}</span>`
    )),
    `</div>`
  ].join("");
}

function clipMomentsText(moments: ClipMoment[]) {
  if (moments.length === 0) {
    return "开头投票钩子 + 第一发重击 + K.O. 结算";
  }
  return moments.slice(0, 6).map((moment) => (
    `${formatClipTime(moment.time)} ${moment.title}（${moment.detail}）`
  )).join("；");
}

function formatClipTime(seconds: number) {
  return `${seconds.toFixed(1)}s`;
}

function formatSrtTime(seconds: number) {
  const totalMs = Math.max(0, Math.round(seconds * 1000));
  const hours = Math.floor(totalMs / 3_600_000);
  const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
  const wholeSeconds = Math.floor((totalMs % 60_000) / 1000);
  const milliseconds = totalMs % 1000;
  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(wholeSeconds).padStart(2, "0")
  ].join(":") + `,${String(milliseconds).padStart(3, "0")}`;
}

function getBestMimeType() {
  const options = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=h264,opus",
    "video/webm",
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=avc1.64001F,mp4a.40.2",
    "video/mp4;codecs=h264,aac",
    "video/mp4"
  ];
  return options.find((option) => MediaRecorder.isTypeSupported(option)) ?? "";
}

function safeFileStamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function textBlobUrl(text: string, type: string) {
  return URL.createObjectURL(new Blob([text], { type }));
}

function sidecarFileName(fileName: string, suffix: string, extension: string) {
  return fileName.replace(/\.mp4$/i, `-${suffix}.${extension}`);
}

function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${bytes} B`;
}

function recordingFileName(highlight: MatchHighlight, scout?: ScoutCandidate | null, scoutIndex = -1, match: MatchConfig = currentMatch, poolIndex = -1) {
  const winner = highlight.winnerId ? `winner-${highlight.winnerId}` : "draw";
  const damage = `dmg-${highlight.maxDamage}`;
  const combo = `combo-${highlight.maxCombo}`;
  const score = `score-${highlight.viralityScore}`;
  const duration = `t-${Math.round(highlight.elapsed)}s`;
  const poolRank = poolIndex >= 0 ? `pool-${poolIndex + 1}` : "";
  const scoutRank = scout && scoutIndex >= 0 ? `pick-${scoutIndex + 1}` : "";
  const scoutScore = scout ? `pre-${scout.score}` : "";
  const scoutTags = scout ? scout.tags.map(scoutTagSlug).filter(Boolean).slice(0, 3).join("-") : "";
  return [
    match.left.id,
    "vs",
    match.right.id,
    poolRank,
    scoutRank,
    scoutScore,
    scoutTags,
    winner,
    damage,
    combo,
    score,
    duration,
    safeFileStamp()
  ].filter(Boolean).join("-") + ".mp4";
}

function buildReplayUrl(match: MatchConfig) {
  const params = new URLSearchParams();
  params.set("left", match.left.id);
  params.set("right", match.right.id);
  params.set("seed", String(match.seed));
  params.set("duration", formatUrlNumber(match.duration));
  const replayUrl = new URL(window.location.href);
  replayUrl.search = params.toString();
  replayUrl.hash = "";
  return replayUrl.toString();
}

function readInitialMatchParams(): InitialMatchParams {
  const params = new URLSearchParams(window.location.search);
  const leftId = readFighterParam(params.get("left")) ?? fighters[0].id;
  const rightFallback = fighters.find((fighter) => fighter.id !== leftId)?.id ?? fighters[0].id;
  let rightId = readFighterParam(params.get("right")) ?? rightFallback;
  if (rightId === leftId) {
    rightId = rightFallback;
  }
  const seed = readSeedParam(params.get("seed"));
  return {
    leftId,
    rightId,
    seed: seed ?? Date.now(),
    hasSeed: seed !== undefined,
    duration: initialDuration
  };
}

function readFighterParam(value: string | null) {
  if (!value) {
    return undefined;
  }
  return fighters.some((fighter) => fighter.id === value) ? value : undefined;
}

function readSeedParam(value: string | null) {
  if (!value) {
    return undefined;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return undefined;
  }
  return Math.trunc(parsed) >>> 0;
}

function readDurationOverride(params = new URLSearchParams(window.location.search)) {
  const raw = params.get("duration");
  if (!raw) {
    return undefined;
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    return undefined;
  }
  return Math.min(120, Math.max(4, value));
}

function readPressureBoost(params = new URLSearchParams(window.location.search)) {
  const raw = params.get("pressureBoost");
  if (!raw) {
    return undefined;
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    return undefined;
  }
  return clampNumber(value, 0, 1);
}

function formatUrlNumber(value: number) {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/\.?0+$/, "");
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function hashNumber(text: string) {
  let hash = 2166136261;
  for (const char of text) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function makeSeededRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    if (character === "&") {
      return "&amp;";
    }
    if (character === "<") {
      return "&lt;";
    }
    if (character === ">") {
      return "&gt;";
    }
    if (character === "\"") {
      return "&quot;";
    }
    return "&#39;";
  });
}

function scoutTagsHtml(tags: string[]) {
  return tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("");
}

function scoutTagSlug(tag: string) {
  const slugs: Record<string, string> = {
    "高伤害": "high-dmg",
    "重击局": "heavy-hit",
    "连击局": "combo",
    "追打局": "chase",
    "残血反转": "comeback",
    "快速KO": "fast-ko",
    "爆点密集": "dense-hit",
    "互撞局": "collision",
    "胜负清晰": "clear-win",
    "节奏紧凑": "tight"
  };
  return slugs[tag] ?? tag.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function posterPunchline(highlight: MatchHighlight) {
  const damage = highlight.maxDamage > 0
    ? `最高${highlight.maxDamage}HP`
    : "等一发重击";
  const combo = highlight.maxCombo > 1
    ? `连击x${highlight.maxCombo}`
    : "随机走位";
  return `${highlight.publishHook} · ${damage} · ${combo} · 爆点指数${highlight.viralityScore}`;
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const lines: string[] = [];
  let current = "";
  Array.from(text).forEach((character) => {
    const next = `${current}${character}`;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = character;
    } else {
      current = next;
    }
  });
  if (current) {
    lines.push(current);
  }

  const visibleLines = lines.slice(0, maxLines);
  if (lines.length > maxLines) {
    visibleLines[maxLines - 1] = `${visibleLines[maxLines - 1].slice(0, -1)}…`;
  }
  const startY = y - ((visibleLines.length - 1) * lineHeight) / 2;
  visibleLines.forEach((line, index) => {
    ctx.fillText(line, x, startY + index * lineHeight);
  });
}
