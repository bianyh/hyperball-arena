import type { ClipMoment, Fighter, FighterState, MatchConfig, MatchEndDetail, MatchHighlight, Side, Skill } from "./types.js";

interface Vec2 {
  x: number;
  y: number;
}

interface TrailPoint extends Vec2 {
  t: number;
}

interface AvatarBall extends Vec2 {
  side: Side;
  fighter: Fighter;
  vx: number;
  vy: number;
  r: number;
  spin: number;
  squash: number;
  trail: TrailPoint[];
  frozenUntil: number;
  shieldUntil: number;
  counterUntil: number;
  damageImmuneUntil: number;
  edgeOrbitUntil: number;
  edgeOrbitStartedAt: number;
  edgeOrbitStartAngle: number;
  edgeOrbitLastHitAt: number;
  edgeOrbitLastGlyphAt: number;
  edgeOrbitDirection: number;
  saberRushUntil: number;
  saberRushLastReboundAt: number;
  saberRushDirection: Vec2;
  activeSkill?: Skill;
}

interface ForceField extends Vec2 {
  owner: Side;
  kind: "slow" | "pull" | "repel" | "storm" | "burn";
  radius: number;
  strength: number;
  color: string;
  born: number;
  life: number;
  label: string;
}

interface ElectroNode extends Vec2 {
  owner: Side;
  born: number;
  pulse: number;
}

interface RailgunFieldContact {
  active: boolean;
  point: Vec2;
  strength: number;
  nodeCount: number;
}

interface Particle extends Vec2 {
  vx: number;
  vy: number;
  radius: number;
  color: string;
  born: number;
  life: number;
}

interface DamageNumber extends Vec2 {
  value: number;
  vx: number;
  vy: number;
  color: string;
  born: number;
  life: number;
  critical: boolean;
}

interface RingEffect extends Vec2 {
  color: string;
  born: number;
  life: number;
  maxRadius: number;
  width: number;
}

interface BeamEffect {
  points: Vec2[];
  color: string;
  born: number;
  life: number;
  width: number;
}

interface ArcEffect extends Vec2 {
  kind: "slash" | "flame" | "ice" | "storm" | "void" | "heal" | "shield";
  color: string;
  born: number;
  life: number;
  radius: number;
  angle: number;
  spin: number;
  count: number;
}

interface CastTell {
  side: Side;
  skill: Skill;
  born: number;
  resolveAt: number;
  aim: Vec2;
  resolved: boolean;
}

interface DashGhost extends Vec2 {
  side: Side;
  fighter: Fighter;
  radius: number;
  born: number;
  life: number;
  angle: number;
  color: string;
}

interface SkillGlyph extends Vec2 {
  kind: "bee" | "butterfly" | "dragonfly" | "centipede" | "heart" | "sword" | "wind-sword" | "lance";
  vx: number;
  vy: number;
  angle: number;
  scale: number;
  color: string;
  secondary: string;
  born: number;
  life: number;
}

interface ScreenPulse {
  kind: "heavy" | "combo" | "danger" | "comeback" | "collision" | "ultimate" | "ko" | "final";
  color: string;
  born: number;
  life: number;
  strength: number;
}

interface CameraState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  focusX: number;
  focusY: number;
  focusUntil: number;
  focusStrength: number;
}

interface RollDisplay {
  side: Side;
  roll: number;
  diceSides: number;
  skill: Skill;
  born: number;
  status: "掷骰" | "蓄力" | "飞行" | "命中" | "落空" | "生效";
}

interface PendingCast {
  side: Side;
  roll: number;
  skill: Skill;
  born: number;
  resolveAt: number;
  aim: Vec2;
  resolved: boolean;
}

interface Projectile extends Vec2 {
  owner: Side;
  target: Side;
  skill: Skill;
  vx: number;
  vy: number;
  radius: number;
  born: number;
  life: number;
  roll: number;
  origin: Vec2;
  wave: number;
  power?: number;
  trail: TrailPoint[];
  railgunPath?: Vec2[];
  railgunPathIndex?: number;
}

interface AreaAttack extends Vec2 {
  owner: Side;
  target: Side;
  skill: Skill;
  radius: number;
  born: number;
  detonateAt: number;
  life: number;
  resolved: boolean;
  roll: number;
}

interface MatchResult {
  winner?: Side;
  reason: string;
  born: number;
}

interface MatchStats {
  maxDamage: number;
  maxDamageSkill?: string;
  maxDamageDealer?: string;
  maxCombo: number;
  maxComboFighter?: string;
  heavyHits: number;
  lowHpMoments: number;
  collisionDamage: number;
  clipMoments: ClipMoment[];
}

interface FighterMechanicState {
  poisonStacks: number;
  poisonUntil: number;
  poisonTickAt: number;
  swordCharge: number;
  excaliburStacks: number;
  windBarrierUntil: number;
  counterReadyUntil: number;
  intuitionCounterUntil: number;
  intuitionLastCounterAt: number;
  murasamePower: number;
  murasameReleased: boolean;
  murasameReleaseAt: number;
  railgunElectrifiedUntil: number;
  railgunFieldTickAt: number;
  railgunIronSandUntil: number;
  railgunMagnetBoostUntil: number;
  mitsuriRendStacks: number;
}

interface AvatarImageCache {
  image: HTMLImageElement;
  loaded: boolean;
  failed: boolean;
}

type ArenaSoundKind = "roll" | "cast" | "hit" | "heavy-hit" | "miss" | "guard" | "collision" | "shield" | "ko";

interface ArenaSoundDetail {
  kind: ArenaSoundKind;
  intensity: number;
  pan: number;
}

interface SafeHudTextOptions {
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  font?: string;
  fill?: string;
  stroke?: string;
  maxWidth?: number;
  shadow?: string;
  shadowBlur?: number;
  allowResultScene?: boolean;
}

const CAPTURE_WIDTH = 1080;
const CAPTURE_HEIGHT = 1920;
const ARENA_CENTER: Vec2 = { x: CAPTURE_WIDTH / 2, y: 930 };
const ARENA_RADIUS = 465;
const BALL_RADIUS = 66;
const MIN_SPEED = 230;
const MAX_SPEED = 650;
const ROLL_INTERVAL = 3.25;
const FIRST_ROLL_AT = 0.85;
const SAFE_TEXT_TOP_MAX_Y = 500;
const SAFE_TEXT_BOTTOM_MIN_Y = 1488;
const SAFE_TEXT_SIDE_MAX_X = 318;
const SAFE_TEXT_SIDE_MIN_X = CAPTURE_WIDTH - SAFE_TEXT_SIDE_MAX_X;
const DUEL_PRESSURE_START = 55;
const DUEL_PRESSURE_FULL = 120;
const FAST_KO_WINDOW = 24;
const DAMAGE_SCALE = 1;
const HEAVY_HIT_DAMAGE = 18;
const BIG_HIT_DAMAGE = 24;
const CLOSE_FINISH_HP_GAP = 120;
const COMEBACK_HP_GAP = 140;
const FULL_POISON_SLOW_STACKS = 8;
const POISON_TICK_SECONDS = 0.72;
const SWORD_CHARGE_VISUAL_CAP = 10;
const EXCALIBUR_VISUAL_CAP = 10;
const SWORD_CHARGE_REDUCTION_CAP = 0.72;
const TOTAL_DAMAGE_REDUCTION_CAP = 0.9;
const WIND_BARRIER_DAMAGE_REDUCTION_CAP = 0.99;
const WIND_BARRIER_DURATION = 4.2;
const WIND_BARRIER_SHIELD_BASE = 70;
const WIND_BARRIER_SHIELD_PER_CHARGE = 12;
const BUTTERFLY_DANCE_IMMUNITY_DURATION = 1.05;
const RESOURCE_VISUAL_CAP = 10;
const MURASAME_POWER_MAX = 100;
const MURASAME_TRANSFORM_IMMUNITY = 0.5;
const MURASAME_VOID_DURATION = 1.1;
const RAILGUN_NODE_MAX = 5;
const RAILGUN_LINE_WIDTH = 46;
const RAILGUN_FIELD_TICK = 0.35;
const RAILGUN_ELECTRIFIED_DURATION = 4;
const RAILGUN_ELECTRIFIED_BONUS = 1.22;
const RAILGUN_NODE_DETONATION_DAMAGE = 125;
const RAILGUN_NODE_DETONATION_STUN = 0.78;
const RAILGUN_ARMOR_DAMAGE_MULTIPLIER = 10;
const RAILGUN_IRON_SAND_DURATION = 3;
const RAILGUN_MAGNET_BOOST_DURATION = 5.5;
const MITSURI_FRENZY_HP_RATIO = 0.35;
const MITSURI_CHERISHED_DAMAGE_MULTIPLIER = 1.12;
const MITSURI_FRENZY_LIFESTEAL_MULTIPLIER = 1.7;
const MITSURI_REND_RECOVERY_REDUCTION_PER_STACK = 0.045;
const MITSURI_REND_RECOVERY_REDUCTION_CAP = 0.75;
const MITSURI_OVERSHIELD_CAP = 420;
const MITSURI_ULTIMATE_REND_LINEAR_CAP = 120;
const MITSURI_HEAL_DOUBLE_EXPONENT_CAP = 20;

const MURASAME_SLAYING_SKILLS: Skill[] = [
  {
    name: "神刀·疾",
    mark: "疾",
    kind: "dash",
    mode: "melee",
    caption: "高速破盾",
    damage: 28,
    windup: 0.14,
    accuracy: 0.9
  },
  {
    name: "神刀·断",
    mark: "断",
    kind: "copy",
    mode: "melee",
    caption: "重斩破盾",
    damage: 42,
    windup: 0.22,
    accuracy: 0.86,
    pierceCount: 4
  },
  {
    name: "神步·闪",
    mark: "闪",
    kind: "dash",
    mode: "melee",
    caption: "瞬步追击",
    damage: 24,
    windup: 0.12,
    accuracy: 0.92
  },
  {
    name: "神刀解放·丛雨丸",
    mark: "神",
    kind: "copy",
    mode: "melee",
    caption: "杀伐终斩",
    damage: 180,
    windup: 0.42,
    accuracy: 0.86,
    pierceCount: 9,
    ultimate: true
  }
];

export class HyperBallArena {
  private readonly host: HTMLElement;
  private readonly canvas = document.createElement("canvas");
  private readonly ctx: CanvasRenderingContext2D;
  private readonly avatarImages = new Map<string, AvatarImageCache>();
  private match: MatchConfig;
  private state: Record<Side, FighterState>;
  private balls: Record<Side, AvatarBall>;
  private electroNodes: ElectroNode[] = [];
  private fields: ForceField[] = [];
  private particles: Particle[] = [];
  private damageNumbers: DamageNumber[] = [];
  private rings: RingEffect[] = [];
  private beams: BeamEffect[] = [];
  private arcs: ArcEffect[] = [];
  private castTells: CastTell[] = [];
  private dashGhosts: DashGhost[] = [];
  private skillGlyphs: SkillGlyph[] = [];
  private screenPulses: ScreenPulse[] = [];
  private pendingCasts: PendingCast[] = [];
  private projectiles: Projectile[] = [];
  private areas: AreaAttack[] = [];
  private mechanics: Record<Side, FighterMechanicState> = this.createInitialMechanics();
  private rolls: Record<Side, RollDisplay | undefined> = { left: undefined, right: undefined };
  private startedAt = 0;
  private elapsed = 0;
  private lastNow = performance.now();
  private raf = 0;
  private isPlaying = false;
  private nextRollAt = FIRST_ROLL_AT;
  private round = 0;
  private seed = 1;
  private shake = 0;
  private vignette = 0;
  private finaleFlash = 0;
  private hitStop = 0;
  private zoomKick = 0;
  private camera: CameraState = this.createInitialCamera();
  private finalWindowAnnounced = false;
  private finalPressure = 0;
  private lastCollisionAt = -10;
  private lastNearMissAt = -10;
  private lastBoundaryPulseAt: Record<Side, number> = { left: -10, right: -10 };
  private lastActionAt = 0;
  private engagementCharge = 0;
  private lastPressurePulseAt = -10;
  private lastClutchPulseAt = -10;
  private hitStreak: Record<Side, { count: number; lastAt: number }> = {
    left: { count: 0, lastAt: -99 },
    right: { count: 0, lastAt: -99 }
  };
  private stats: MatchStats = this.createInitialStats();
  private result?: MatchResult;

  constructor(host: HTMLElement, match: MatchConfig) {
    this.host = host;
    this.match = match;
    this.state = this.createInitialState(match);
    this.canvas.width = CAPTURE_WIDTH;
    this.canvas.height = CAPTURE_HEIGHT;
    this.canvas.className = "capture-canvas";
    const context = this.canvas.getContext("2d", { alpha: false });
    if (!context) {
      throw new Error("Canvas 2D context is not available");
    }
    this.ctx = context;
    this.host.appendChild(this.canvas);
    this.balls = {
      left: this.createBall(match.left, "left"),
      right: this.createBall(match.right, "right")
    };
    this.setMatch(match);
    this.animate();
  }

  getCanvas() {
    return this.canvas;
  }

  getDurationMs() {
    return Number.POSITIVE_INFINITY;
  }

  getHighlight(): MatchHighlight {
    const elapsed = Math.max(0, this.result?.born ?? this.elapsed);
    const remaining = 0;
    const winnerBall = this.result?.winner ? this.getBall(this.result.winner) : undefined;
    const winner = winnerBall?.fighter.name;
    const leader = this.state.left.hp === this.state.right.hp
      ? undefined
      : this.state.left.hp > this.state.right.hp
        ? this.match.left.name
        : this.match.right.name;
    const headline = this.result
      ? winner
        ? `${winner} 胜出`
        : "双方极限平局"
      : leader
        ? `${leader} 暂时领先`
        : "胜负还在摇摆";
    const maxDamage = this.stats.maxDamage > 0
      ? `最高伤害 ${this.stats.maxDamage}HP${this.stats.maxDamageSkill ? ` · ${this.stats.maxDamageSkill}` : ""}`
      : "等待第一发重击";
    const combo = this.stats.maxCombo > 1
      ? `连击 x${this.stats.maxCombo}${this.stats.maxComboFighter ? ` · ${this.stats.maxComboFighter}` : ""}`
      : "连击尚未成型";
    const finish = this.result
      ? `${this.result.reason} · ${elapsed.toFixed(0)}s`
      : `已战斗 ${elapsed.toFixed(0)}s`;
    const viralityScore = this.calculateViralityScore(elapsed, remaining);
    const publishHook = this.buildPublishHook(winner, elapsed);
    const detail = [
      maxDamage,
      combo,
      `爆点 ${this.stats.heavyHits}`,
      `残血 ${this.stats.lowHpMoments}`,
      `碰撞伤害 ${this.stats.collisionDamage}`,
      `爆点指数 ${viralityScore}`,
      finish
    ].join(" / ");

    return {
      finished: Boolean(this.result),
      headline,
      detail,
      winner,
      winnerId: winnerBall?.fighter.id,
      reason: this.result?.reason,
      maxDamage: this.stats.maxDamage,
      maxDamageSkill: this.stats.maxDamageSkill,
      maxDamageDealer: this.stats.maxDamageDealer,
      maxCombo: this.stats.maxCombo,
      maxComboFighter: this.stats.maxComboFighter,
      heavyHits: this.stats.heavyHits,
      lowHpMoments: this.stats.lowHpMoments,
      collisionDamage: this.stats.collisionDamage,
      clipMoments: this.stats.clipMoments.slice(0, 6),
      viralityScore,
      publishHook,
      elapsed,
      remaining,
      leftHp: this.state.left.hp,
      rightHp: this.state.right.hp,
      leftMaxHp: this.match.left.hp,
      rightMaxHp: this.match.right.hp
    };
  }

  setMatch(match: MatchConfig) {
    this.match = match;
    this.ensureAvatarImage(match.left);
    this.ensureAvatarImage(match.right);
    this.resetRuntime(true);
    this.drawFrame(0);
  }

  replay(keepSeed = false) {
    this.resetRuntime(keepSeed);
    this.startedAt = performance.now() / 1000;
    this.elapsed = 0;
    this.lastNow = performance.now();
    this.isPlaying = true;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.host.replaceChildren();
  }

  private createInitialState(match: MatchConfig): Record<Side, FighterState> {
    return {
      left: { hp: match.left.hp, displayedHp: match.left.hp, shield: 0 },
      right: { hp: match.right.hp, displayedHp: match.right.hp, shield: 0 }
    };
  }

  private createInitialMechanics(): Record<Side, FighterMechanicState> {
    return {
      left: {
        poisonStacks: 0,
        poisonUntil: -1,
        poisonTickAt: -1,
        swordCharge: 0,
        excaliburStacks: 0,
        windBarrierUntil: -1,
        counterReadyUntil: -1,
        intuitionCounterUntil: -1,
        intuitionLastCounterAt: -1,
        murasamePower: 0,
        murasameReleased: false,
        murasameReleaseAt: -1,
        railgunElectrifiedUntil: -1,
        railgunFieldTickAt: -1,
        railgunIronSandUntil: -1,
        railgunMagnetBoostUntil: -1,
        mitsuriRendStacks: 0
      },
      right: {
        poisonStacks: 0,
        poisonUntil: -1,
        poisonTickAt: -1,
        swordCharge: 0,
        excaliburStacks: 0,
        windBarrierUntil: -1,
        counterReadyUntil: -1,
        intuitionCounterUntil: -1,
        intuitionLastCounterAt: -1,
        murasamePower: 0,
        murasameReleased: false,
        murasameReleaseAt: -1,
        railgunElectrifiedUntil: -1,
        railgunFieldTickAt: -1,
        railgunIronSandUntil: -1,
        railgunMagnetBoostUntil: -1,
        mitsuriRendStacks: 0
      }
    };
  }

  private createInitialStats(): MatchStats {
    return {
      maxDamage: 0,
      maxCombo: 0,
      heavyHits: 0,
      lowHpMoments: 0,
      collisionDamage: 0,
      clipMoments: []
    };
  }

  private createInitialCamera(): CameraState {
    return {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      focusX: ARENA_CENTER.x,
      focusY: ARENA_CENTER.y,
      focusUntil: -1,
      focusStrength: 0
    };
  }

  private calculateViralityScore(elapsed: number, remaining: number) {
    const lowHpLeft = this.state.left.hp > 0 && this.state.left.hp <= this.match.left.hp * 0.22;
    const lowHpRight = this.state.right.hp > 0 && this.state.right.hp <= this.match.right.hp * 0.22;
    const hpGap = Math.abs(this.state.left.hp - this.state.right.hp);
    const closeFinish = this.result && hpGap <= CLOSE_FINISH_HP_GAP ? 14 : 0;
    const fastKo = this.result && elapsed <= FAST_KO_WINDOW ? 10 : 0;
    const cliffhanger = lowHpLeft || lowHpRight ? 10 : 0;
    const finalWindow = this.finalPressure > 0.55 && !this.result ? 6 : 0;
    const score =
      this.stats.heavyHits * 16
      + Math.min(32, this.stats.maxDamage * 1.5)
      + Math.max(0, this.stats.maxCombo - 1) * 10
      + this.stats.lowHpMoments * 10
      + Math.min(12, this.stats.collisionDamage * 2)
      + (this.result ? 12 : 0)
      + closeFinish
      + fastKo
      + cliffhanger
      + finalWindow;

    return Math.round(clamp(score, 0, 100));
  }

  private buildPublishHook(winner: string | undefined, elapsed: number) {
    if (this.stats.maxDamage >= BIG_HIT_DAMAGE && this.stats.maxDamageSkill) {
      return `${this.stats.maxDamageSkill} 一发打掉 ${this.stats.maxDamage}HP`;
    }
    if (this.stats.maxCombo >= 3 && this.stats.maxComboFighter) {
      return `${this.stats.maxComboFighter} 连续命中 x${this.stats.maxCombo}`;
    }
    if (this.stats.lowHpMoments >= 2) {
      return "双边残血，下一次碰撞就可能翻盘";
    }
    if (winner) {
      return `${winner} 在 ${elapsed.toFixed(0)} 秒结束乱斗`;
    }
    if (this.stats.heavyHits > 0) {
      return `已经出现 ${this.stats.heavyHits} 次爆点命中`;
    }
    return "掷骰开打，谁先撞出名场面";
  }

  private createBall(fighter: Fighter, side: Side): AvatarBall {
    const rng = this.makeRng(`${this.match.id}-${side}-${this.seed}`);
    const angle = side === "left" ? -0.12 + rng() * 0.26 : Math.PI + 0.12 - rng() * 0.26;
    const speed = 300 + rng() * 110;
    const x = ARENA_CENTER.x + (side === "left" ? -254 : 254);
    const y = ARENA_CENTER.y + (side === "left" ? 104 : -104);
    return {
      side,
      fighter,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: BALL_RADIUS,
      spin: side === "left" ? -0.2 : 0.2,
      squash: 0,
      trail: Array.from({ length: 28 }, () => ({ x, y, t: 0 })),
      frozenUntil: -1,
      shieldUntil: -1,
      counterUntil: -1,
      damageImmuneUntil: -1,
      edgeOrbitUntil: -1,
      edgeOrbitStartedAt: -1,
      edgeOrbitStartAngle: 0,
      edgeOrbitLastHitAt: -1,
      edgeOrbitLastGlyphAt: -1,
      edgeOrbitDirection: side === "left" ? 1 : -1,
      saberRushUntil: -1,
      saberRushLastReboundAt: -1,
      saberRushDirection: { x: 0, y: 0 }
    };
  }

  private resetRuntime(keepSeed: boolean) {
    this.seed = keepSeed ? this.hashSeed(`${this.match.id}-${this.match.seed}`) : this.hashSeed(`${this.match.id}-${Date.now()}-${Math.random()}`);
    this.state = this.createInitialState(this.match);
    this.mechanics = this.createInitialMechanics();
    this.electroNodes = [];
    this.fields = [];
    this.particles = [];
    this.damageNumbers = [];
    this.rings = [];
    this.beams = [];
    this.arcs = [];
    this.castTells = [];
    this.dashGhosts = [];
    this.skillGlyphs = [];
    this.screenPulses = [];
    this.pendingCasts = [];
    this.projectiles = [];
    this.areas = [];
    this.rolls = { left: undefined, right: undefined };
    this.nextRollAt = FIRST_ROLL_AT;
    this.round = 0;
    this.shake = 0;
    this.vignette = 0;
    this.finaleFlash = 0;
    this.hitStop = 0;
    this.zoomKick = 0;
    this.camera = this.createInitialCamera();
    this.finalWindowAnnounced = false;
    this.finalPressure = 0;
    this.lastCollisionAt = -10;
    this.lastNearMissAt = -10;
    this.lastBoundaryPulseAt = { left: -10, right: -10 };
    this.lastActionAt = 0;
    this.engagementCharge = 0;
    this.lastPressurePulseAt = -10;
    this.lastClutchPulseAt = -10;
    this.hitStreak = {
      left: { count: 0, lastAt: -99 },
      right: { count: 0, lastAt: -99 }
    };
    this.stats = this.createInitialStats();
    this.elapsed = 0;
    this.result = undefined;
    this.isPlaying = false;
    this.balls.left = this.createBall(this.match.left, "left");
    this.balls.right = this.createBall(this.match.right, "right");
  }

  private animate = () => {
    const nowMs = performance.now();
    const rawDt = (nowMs - this.lastNow) / 1000;
    const dt = Math.min(0.042, Math.max(0.001, rawDt));
    this.lastNow = nowMs;
    const simDt = this.hitStop > 0 ? dt * 0.18 : dt;
    if (this.isPlaying || this.result) {
      this.elapsed = nowMs / 1000 - this.startedAt;
    }

    this.updateSimulation(this.elapsed, simDt);
    this.updatePhysics(this.elapsed, simDt);
    this.updateEffects(this.elapsed, dt);
    this.updateCamera(this.elapsed, dt);
    this.drawFrame(this.elapsed);
    this.raf = requestAnimationFrame(this.animate);
  };

  private updateSimulation(t: number, dt: number) {
    if (!this.isPlaying || this.result) {
      this.state.left.displayedHp += (this.state.left.hp - this.state.left.displayedHp) * Math.min(1, dt * 8);
      this.state.right.displayedHp += (this.state.right.hp - this.state.right.displayedHp) * Math.min(1, dt * 8);
      this.shake = Math.max(0, this.shake - dt * 1.6);
      this.vignette = Math.max(0, this.vignette - dt * 0.75);
      this.finaleFlash = Math.max(0, this.finaleFlash - dt * 0.8);
      this.hitStop = Math.max(0, this.hitStop - dt);
      this.zoomKick = Math.max(0, this.zoomKick - dt * 1.8);
      return;
    }

    if (this.state.left.hp <= 0 || this.state.right.hp <= 0) {
      this.finishMatch(t, "血量归零");
      return;
    }

    this.updateWisteriaPoison(t, dt);
    this.updateRailgunField(t, dt);
    if (this.state.left.hp <= 0 || this.state.right.hp <= 0) {
      this.finishMatch(t, "血量归零");
      return;
    }
    this.updateSpecialMovement(t, dt);

    if (t >= this.nextRollAt) {
      this.rollBothSides(t);
      this.nextRollAt = t + this.nextRollDelay();
    }
    this.maybeAnnounceFinalWindow(t);
    this.updateFinalPressure(t, dt);

    for (const cast of this.pendingCasts) {
      if (!cast.resolved && t >= cast.resolveAt) {
        this.resolveCast(cast, t);
      }
    }
    this.pendingCasts = this.pendingCasts.filter((cast) => !cast.resolved || t - cast.resolveAt < 0.3);

    this.updateProjectiles(t, dt);
    this.updateAreas(t);

    this.state.left.displayedHp += (this.state.left.hp - this.state.left.displayedHp) * Math.min(1, dt * 8);
    this.state.right.displayedHp += (this.state.right.hp - this.state.right.displayedHp) * Math.min(1, dt * 8);
    this.shake = Math.max(0, this.shake - dt * 1.6);
    this.vignette = Math.max(0, this.vignette - dt * 0.75);
    this.finaleFlash = Math.max(0, this.finaleFlash - dt * 0.8);
    this.hitStop = Math.max(0, this.hitStop - dt);
    this.zoomKick = Math.max(0, this.zoomKick - dt * 1.8);
  }

  private nextRollDelay() {
    const lowHpPressure = this.lowHpPressure();
    const urgency = Math.max(this.finalPressure, lowHpPressure, this.longDuelPressure());
    return Math.max(0.58, (ROLL_INTERVAL + this.random() * 0.8) * (1 - urgency * 0.76));
  }

  private updateFinalPressure(t: number, dt: number) {
    if (this.result) {
      this.finalPressure = Math.max(0, this.finalPressure - dt * 1.6);
      return;
    }
    const duelPressure = t > DUEL_PRESSURE_START
      ? clamp((t - DUEL_PRESSURE_START) / (DUEL_PRESSURE_FULL - DUEL_PRESSURE_START), 0, 1)
      : 0;
    const lowHpPressure = this.lowHpPressure();
    const target = Math.max(duelPressure, lowHpPressure);
    this.finalPressure += (target - this.finalPressure) * Math.min(1, dt * 2.8);
    if (target > 0.42 && t - this.lastClutchPulseAt > 1.4) {
      this.lastClutchPulseAt = t;
      this.spawnClutchPulse(t);
    }
  }

  private lowHpPressure() {
    const leftRatio = this.state.left.hp / this.match.left.hp;
    const rightRatio = this.state.right.hp / this.match.right.hp;
    const lowest = Math.min(leftRatio, rightRatio);
    return lowest <= 0.34 ? clamp((0.34 - lowest) / 0.34, 0, 1) : 0;
  }

  private longDuelPressure() {
    if (this.result) {
      return 0;
    }
    const boost = clamp(this.match.pressureBoost ?? 0, 0, 1);
    return clamp(boost + (this.elapsed - 90) / 120, 0, 1);
  }

  private currentSkills(side: Side) {
    const ball = this.getBall(side);
    if (ball.fighter.mechanic === "spirit-blade" && this.mechanics[side].murasameReleased) {
      return MURASAME_SLAYING_SKILLS;
    }
    return ball.fighter.skills;
  }

  private isMurasameSlaying(side: Side) {
    const ball = this.getBall(side);
    return ball.fighter.mechanic === "spirit-blade" && this.mechanics[side].murasameReleased;
  }

  private rollBothSides(t: number) {
    this.round += 1;
    for (const side of ["left", "right"] as Side[]) {
      this.rollOneSide(side, t);
      if (this.isMurasameSlaying(side)) {
        this.rollOneSide(side, t + 0.08);
      }
    }
    this.emitSound("roll", CAPTURE_WIDTH / 2, 0.72);
  }

  private rollOneSide(side: Side, t: number) {
    const ball = this.getBall(side);
    const skills = this.currentSkills(side);
    const diceSides = skills.length;
    const roll = Math.floor(this.random() * diceSides) + 1;
    const skill = skills[roll - 1];
    const target = this.getBall(this.opponent(side));
    const accuracy = skill.accuracy ?? 0.82;
    const longDuelPressure = this.longDuelPressure();
    const aimPressure = Math.max(this.finalPressure, longDuelPressure);
    const missSpread = (1 - accuracy) * 360 * (1 - aimPressure * 0.62);
    const aim = {
      x: target.x + target.vx * (0.35 + aimPressure * 0.26) + (this.random() - 0.5) * missSpread,
      y: target.y + target.vy * (0.35 + aimPressure * 0.26) + (this.random() - 0.5) * missSpread
    };
    const baseWindup = skill.windup ?? (skill.mode === "self" ? 0.18 : skill.mode === "melee" ? 0.28 : 0.68);
    const windup = Math.max(0.06, baseWindup * (1 - aimPressure * 0.42)) + this.electromagneticCastDelay(side);
    this.pendingCasts.push({
      side,
      roll,
      skill,
      born: t,
      resolveAt: t + windup,
      aim,
      resolved: false
    });
    this.castTells.push({
      side,
      skill,
      born: t,
      resolveAt: t + windup,
      aim,
      resolved: false
    });
    this.rolls[side] = {
      side,
      roll,
      diceSides,
      skill,
      born: t,
      status: windup > 0.35 ? "蓄力" : "掷骰"
    };
    this.state[side].activeSkill = skill;
    ball.activeSkill = skill;
    this.spawnRing(ball.x, ball.y, ball.fighter.palette.secondary, t, 122 + roll * 7, 5);
    this.spawnBurst(ball.x, ball.y, ball.fighter.palette.glow, 14 + roll * 2, t, 190 + roll * 24);
  }

  private resolveCast(cast: PendingCast, t: number) {
    cast.resolved = true;
    this.resolveCastTell(cast.side, cast.skill, t);
    const actor = this.getBall(cast.side);
    const targetSide = this.opponent(cast.side);
    const target = this.getBall(targetSide);
    const roll = this.rolls[cast.side];
    if (roll) {
      roll.status = cast.skill.mode === "projectile" ? "飞行" : cast.skill.mode === "area" ? "蓄力" : "生效";
    }

    if (cast.skill.mode === "self") {
      this.applySelfSkill(actor, cast.skill, t);
      this.markRoll(cast.side, "生效");
      return;
    }

    if (cast.skill.mode === "projectile") {
      this.spawnSkillGlyphForCast(actor, target, cast.skill, cast.aim, t);
      this.spawnProjectile(actor, target, cast, t);
      return;
    }

    if (cast.skill.mode === "area") {
      this.areas.push({
        owner: cast.side,
        target: targetSide,
        skill: cast.skill,
        x: cast.aim.x,
        y: cast.aim.y,
        radius: cast.skill.radius ?? 180,
        born: t,
        detonateAt: t + 0.62,
        life: 1.35,
        resolved: false,
        roll: cast.roll
      });
      this.spawnRing(cast.aim.x, cast.aim.y, actor.fighter.palette.secondary, t, cast.skill.radius ?? 180, 5);
      this.emitSound("cast", actor.x, 0.7);
      return;
    }

    this.applyMeleeSkill(actor, target, cast.skill, cast.roll, t);
  }

  private spawnProjectile(actor: AvatarBall, target: AvatarBall, cast: PendingCast, t: number) {
    const origin = { x: actor.x, y: actor.y };
    const direction = this.normalize({ x: cast.aim.x - origin.x, y: cast.aim.y - origin.y });
    const speed = cast.skill.speed ?? 430;
    const projectileCount = cast.skill.name === "蜂牙之舞·真靡"
      ? 3
      : cast.skill.name === "刻刻帝·一之弹"
        ? 2
        : 1;
    let excaliburPower = 0;
    let railgunPower = 0;
    if (cast.skill.name === "誓约胜利之剑") {
      const mechanic = this.mechanics[actor.side];
      const previous = mechanic.excaliburStacks;
      mechanic.excaliburStacks = Math.max(1, mechanic.excaliburStacks + 1);
      excaliburPower = mechanic.excaliburStacks;
      this.addClipMoment(t, previous >= 1 ? "combo" : "heavy", `${actor.fighter.name} 圣剑层叠`, `Excalibur ${excaliburPower} 层`);
    }
    if (actor.fighter.mechanic === "railgun" && cast.skill.name === "超电磁炮") {
      railgunPower = this.activeRailgunNodes(t, actor.side).length;
      this.addClipMoment(t, railgunPower >= 3 ? "heavy" : "combo", `${actor.fighter.name} 超电磁炮`, `节点弹射 ${railgunPower}/${RAILGUN_NODE_MAX}`);
    }
    const railgunPath = actor.fighter.mechanic === "railgun" && cast.skill.name === "超电磁炮"
      ? this.railgunProjectilePath(actor.side, origin, target, t)
      : undefined;
    if (cast.skill.charge && actor.fighter.mechanic !== "holy-sword") {
      this.addSwordCharge(actor.side, cast.skill.charge, t);
    }
    for (let i = 0; i < projectileCount; i += 1) {
      const spread = projectileCount === 1 ? 0 : (i - 1) * 0.14;
      const pathDirection = railgunPath && railgunPath.length > 0
        ? this.normalize({ x: railgunPath[0].x - origin.x, y: railgunPath[0].y - origin.y })
        : direction;
      const fireDirection = this.rotateVec(pathDirection, spread);
      const sideOffset = { x: -pathDirection.y * (i - 1) * 28, y: pathDirection.x * (i - 1) * 28 };
      const born = t + i * 0.055;
      const start = {
        x: origin.x + fireDirection.x * 54 + sideOffset.x,
        y: origin.y + fireDirection.y * 54 + sideOffset.y
      };
      this.projectiles.push({
        owner: cast.side,
        target: target.side,
        skill: cast.skill,
        x: start.x,
        y: start.y,
        vx: fireDirection.x * speed,
        vy: fireDirection.y * speed,
        radius: cast.skill.name === "誓约胜利之剑"
          ? 30 + Math.min(EXCALIBUR_VISUAL_CAP, excaliburPower) * 8
          : cast.skill.name === "超电磁炮"
            ? 34 + railgunPower * 4
            : cast.skill.name === "十二之弹·轮回狙杀"
              ? 30
          : cast.skill.name === "蜂牙之舞·真靡"
            ? 18
            : cast.skill.kind === "projectile" ? 26 : 22,
        born,
        life: cast.skill.name === "蜂牙之舞·真靡"
          ? 1.4
          : cast.skill.name === "超电磁炮"
            ? 1.85 + railgunPower * 0.34
            : 1.65 + Math.min(EXCALIBUR_VISUAL_CAP, excaliburPower) * 0.06,
        roll: cast.roll,
        origin,
        wave: this.random() * Math.PI * 2 + i,
        power: excaliburPower || railgunPower || undefined,
        trail: [{ x: start.x, y: start.y, t: born }],
        railgunPath,
        railgunPathIndex: railgunPath ? 0 : undefined
      });
    }
    actor.vx += direction.x * 110;
    actor.vy += direction.y * 110;
    this.spawnJaggedBeam(origin, { x: origin.x + direction.x * 130, y: origin.y + direction.y * 130 }, actor.fighter.palette.secondary, t, projectileCount === 3 ? 8 : 6);
    this.emitSound("cast", actor.x, 0.76);
  }

  private updateProjectiles(t: number, dt: number) {
    this.projectiles = this.projectiles.filter((projectile) => {
      if (t < projectile.born) {
        return true;
      }
      const target = this.getBall(projectile.target);
      const owner = this.getBall(projectile.owner);
      this.steerProjectile(projectile, target, t, dt);
      projectile.x += projectile.vx * dt;
      projectile.y += projectile.vy * dt;
      this.updateProjectileTrail(projectile, t);
      this.updateRailgunProjectilePath(projectile, owner, t);
      const railgunPathDone = projectile.skill.name !== "超电磁炮"
        || !projectile.railgunPath
        || (projectile.railgunPathIndex ?? 0) >= projectile.railgunPath.length;
      const canHitTarget = railgunPathDone || projectile.skill.name === "超电磁炮";
      if (canHitTarget && Math.hypot(projectile.x - target.x, projectile.y - target.y) <= target.r + projectile.radius) {
        if (this.absorbProjectileWithIronSand(target, projectile, owner, t)) {
          this.markRoll(projectile.owner, "落空");
          this.spawnProjectileExitVfx(projectile, owner, t, false);
          return false;
        }
        this.applySkillHit(owner, target, projectile.skill, projectile.roll, t, { x: projectile.x, y: projectile.y });
        this.markRoll(projectile.owner, "命中");
        this.spawnProjectileExitVfx(projectile, owner, t, true);
        return false;
      }
      if (t - projectile.born > projectile.life || !this.pointInsideArena(projectile)) {
        this.handleProjectileMissMechanics(projectile, owner, t);
        this.spawnRing(projectile.x, projectile.y, owner.fighter.palette.secondary, t, 100, 4);
        this.spawnBurst(projectile.x, projectile.y, owner.fighter.palette.secondary, 12, t, 190);
        this.spawnProjectileExitVfx(projectile, owner, t, false);
        this.markRoll(projectile.owner, "落空");
        this.emitSound("miss", projectile.x, 0.6);
        return false;
      }
      return true;
    });
  }

  private handleProjectileMissMechanics(projectile: Projectile, owner: AvatarBall, t: number) {
    if (owner.fighter.mechanic === "railgun" && projectile.skill.name === "电击之枪") {
      const point = this.clampPointInsideArena({ x: projectile.x, y: projectile.y }, 70);
      this.addRailgunNode(owner.side, point.x, point.y, t, "电击之枪落点");
    }
  }

  private absorbProjectileWithIronSand(defender: AvatarBall, projectile: Projectile, attacker: AvatarBall, t: number) {
    if (
      defender.fighter.mechanic !== "railgun"
      || projectile.owner === defender.side
      || this.mechanics[defender.side].railgunIronSandUntil <= t
    ) {
      return false;
    }
    this.mechanics[defender.side].railgunIronSandUntil = -1;
    defender.shieldUntil = Math.max(defender.shieldUntil, t + 0.45);
    this.addRailgunNode(defender.side, projectile.x, projectile.y, t, "铁砂吸弹");
    this.spawnIronSandAbsorbVfx(defender, projectile, t);
    this.addClipMoment(t, "combo", `${defender.fighter.name} 铁砂吸弹`, `吸收 ${attacker.fighter.name} 投射物`);
    this.emitSound("guard", projectile.x, 0.86);
    return true;
  }

  private railgunProjectilePath(owner: Side, origin: Vec2, target: AvatarBall, t: number) {
    const remaining = this.activeRailgunNodes(t, owner).map((node) => ({ x: node.x, y: node.y }));
    const path: Vec2[] = [];
    let cursor = origin;
    while (remaining.length > 0) {
      let bestIndex = 0;
      let bestScore = Number.POSITIVE_INFINITY;
      for (let i = 0; i < remaining.length; i += 1) {
        const node = remaining[i];
        const toCursor = Math.hypot(node.x - cursor.x, node.y - cursor.y);
        const toTarget = Math.hypot(target.x - node.x, target.y - node.y);
        const score = toCursor + toTarget * 0.18;
        if (score < bestScore) {
          bestScore = score;
          bestIndex = i;
        }
      }
      const [next] = remaining.splice(bestIndex, 1);
      path.push(next);
      cursor = next;
    }
    return path;
  }

  private updateRailgunProjectilePath(projectile: Projectile, owner: AvatarBall, t: number) {
    if (projectile.skill.name !== "超电磁炮" || !projectile.railgunPath) {
      return;
    }
    const index = projectile.railgunPathIndex ?? 0;
    const waypoint = projectile.railgunPath[index];
    if (!waypoint) {
      return;
    }
    if (Math.hypot(projectile.x - waypoint.x, projectile.y - waypoint.y) > projectile.radius + 30) {
      return;
    }
    this.spawnRailgunRicochetVfx(owner, waypoint, t, index + 1);
    projectile.railgunPathIndex = index + 1;
    const next = projectile.railgunPath[projectile.railgunPathIndex];
    if (next) {
      const direction = this.normalize({ x: next.x - projectile.x, y: next.y - projectile.y });
      const speed = Math.hypot(projectile.vx, projectile.vy) || (projectile.skill.speed ?? 1040);
      projectile.vx = direction.x * speed;
      projectile.vy = direction.y * speed;
    }
  }

  private steerProjectile(projectile: Projectile, target: AvatarBall, t: number, dt: number) {
    const waypoint = projectile.skill.name === "超电磁炮" && projectile.railgunPath
      ? projectile.railgunPath[projectile.railgunPathIndex ?? 0]
      : undefined;
    const steerTarget = waypoint ?? target;
    const toTarget = this.normalize({ x: steerTarget.x - projectile.x, y: steerTarget.y - projectile.y });
    const speed = Math.hypot(projectile.vx, projectile.vy) || (projectile.skill.speed ?? 430);
    const tangent = { x: -toTarget.y, y: toTarget.x };
    const age = t - projectile.born;
    if (projectile.skill.ultimate && projectile.skill.name === "誓约胜利之剑") {
      const power = projectile.power ?? 1;
      const visualPower = Math.min(EXCALIBUR_VISUAL_CAP, power);
      projectile.vx += toTarget.x * (330 + visualPower * 38) * dt;
      projectile.vy += toTarget.y * (330 + visualPower * 38) * dt;
      projectile.radius = Math.min(64 + visualPower * 12, projectile.radius + dt * (28 + visualPower * 7));
    } else if (projectile.skill.name === "蜂牙之舞·真靡") {
      const stacks = this.mechanics[target.side].poisonStacks;
      projectile.vx += toTarget.x * (150 + stacks * 42) * dt;
      projectile.vy += toTarget.y * (150 + stacks * 42) * dt;
      projectile.vx += tangent.x * Math.sin(age * 16 + projectile.wave) * 70 * dt;
      projectile.vy += tangent.y * Math.sin(age * 16 + projectile.wave) * 70 * dt;
    } else if (projectile.skill.name === "超电磁炮") {
      const nodePower = Math.min(RAILGUN_NODE_MAX, projectile.power ?? 0);
      projectile.vx += toTarget.x * (520 + nodePower * 42) * dt;
      projectile.vy += toTarget.y * (520 + nodePower * 42) * dt;
      projectile.radius = Math.min(58 + nodePower * 6, projectile.radius + dt * (34 + nodePower * 6));
    } else if (projectile.skill.name === "十二之弹·轮回狙杀") {
      projectile.vx += toTarget.x * 330 * dt;
      projectile.vy += toTarget.y * 330 * dt;
      projectile.vx += tangent.x * Math.sin(age * 18) * 42 * dt;
      projectile.vy += tangent.y * Math.sin(age * 18) * 42 * dt;
    } else if (projectile.skill.kind === "storm") {
      const swirl = Math.sin(age * 10 + projectile.wave) * 430;
      projectile.vx += tangent.x * swirl * dt;
      projectile.vy += tangent.y * swirl * dt;
      projectile.vx += toTarget.x * 90 * dt;
      projectile.vy += toTarget.y * 90 * dt;
    } else if (projectile.skill.kind === "void") {
      projectile.vx += toTarget.x * 250 * dt;
      projectile.vy += toTarget.y * 250 * dt;
      target.vx -= toTarget.x * 22 * dt;
      target.vy -= toTarget.y * 22 * dt;
    } else if (projectile.skill.kind === "burn") {
      projectile.vx += tangent.x * Math.sin(age * 13 + projectile.wave) * 95 * dt;
      projectile.vy += tangent.y * Math.sin(age * 13 + projectile.wave) * 95 * dt;
      projectile.radius = Math.min(34, projectile.radius + dt * 7);
    } else if (projectile.skill.kind === "ice") {
      projectile.vx += toTarget.x * 36 * dt;
      projectile.vy += toTarget.y * 36 * dt;
      projectile.vx *= Math.pow(0.992, dt * 60);
      projectile.vy *= Math.pow(0.992, dt * 60);
    }
    const nextSpeed = Math.hypot(projectile.vx, projectile.vy) || speed;
    const maxProjectileSpeed = projectile.skill.ultimate && (projectile.skill.name === "誓约胜利之剑" || projectile.skill.name === "超电磁炮")
      ? speed * (projectile.skill.name === "超电磁炮" ? 1.32 + Math.min(RAILGUN_NODE_MAX, projectile.power ?? 0) * 0.035 : 1.18 + Math.min(EXCALIBUR_VISUAL_CAP, projectile.power ?? 1) * 0.035)
      : projectile.skill.kind === "storm"
        ? speed * 1.22
        : projectile.skill.kind === "void"
          ? speed * 1.12
          : speed * 1.08;
    if (nextSpeed > maxProjectileSpeed) {
      const scale = maxProjectileSpeed / nextSpeed;
      projectile.vx *= scale;
      projectile.vy *= scale;
    }
  }

  private updateProjectileTrail(projectile: Projectile, t: number) {
    const last = projectile.trail[projectile.trail.length - 1];
    if (!last || Math.hypot(projectile.x - last.x, projectile.y - last.y) > 12) {
      projectile.trail.push({ x: projectile.x, y: projectile.y, t });
    }
    while (projectile.trail.length > 18) {
      projectile.trail.shift();
    }
    if (projectile.skill.kind === "burn" && projectile.trail.length % 3 === 0) {
      this.spawnEmbers(projectile.x, projectile.y, "#ffd166", t, 2);
    } else if (projectile.skill.kind === "ice" && projectile.trail.length % 4 === 0) {
      this.spawnCrystalShards(projectile.x, projectile.y, "#eaffff", t, 1);
    } else if (projectile.skill.name === "蜂牙之舞·真靡" && projectile.trail.length % 3 === 0) {
      this.spawnWisteriaMotes(projectile.x, projectile.y, t, 2);
    } else if (projectile.skill.name === "誓约胜利之剑" && projectile.trail.length % 2 === 0) {
      this.spawnBurst(projectile.x, projectile.y, "#fff6d8", 2, t, 120);
    } else if (projectile.skill.name === "超电磁炮" && projectile.trail.length % 2 === 0) {
      this.spawnBurst(projectile.x, projectile.y, "#38bdf8", 2 + Math.min(4, projectile.power ?? 0), t, 130);
    }
  }

  private updateAreas(t: number) {
    for (const area of this.areas) {
      if (!area.resolved && t >= area.detonateAt) {
        area.resolved = true;
        const owner = this.getBall(area.owner);
        const target = this.getBall(area.target);
        const distance = Math.hypot(target.x - area.x, target.y - area.y);
        this.spawnBurst(area.x, area.y, owner.fighter.palette.primary, 46, t, 360);
        this.spawnRing(area.x, area.y, owner.fighter.palette.glow, t, area.radius + 36, 9);
        this.fields.push({
          owner: area.owner,
          kind: this.fieldKindForSkill(area.skill),
          x: area.x,
          y: area.y,
          radius: area.radius,
          strength: area.skill.kind === "void" ? 720 : 520,
          color: owner.fighter.palette.glow,
          born: t,
          life: 1.25,
          label: area.skill.caption
        });
        if (distance <= area.radius + target.r * 0.42) {
          this.applySkillHit(owner, target, area.skill, area.roll, t, area);
          this.markRoll(area.owner, "命中");
        } else {
          this.spawnRing(area.x, area.y, owner.fighter.palette.secondary, t, area.radius * 0.72, 4);
          this.markRoll(area.owner, "落空");
          this.emitSound("miss", area.x, 0.64);
        }
      }
    }
    this.areas = this.areas.filter((area) => t - area.born < area.life);
  }

  private applyMurasameSelfSkill(actor: AvatarBall, skill: Skill, t: number) {
    if (actor.fighter.mechanic !== "spirit-blade" || this.mechanics[actor.side].murasameReleased) {
      return false;
    }
    if (skill.name === "神依·清守") {
      this.cleanseNegativeEffects(actor.side);
      this.gainShield(actor.side, 95, t);
      this.heal(actor.side, skill.heal ?? 28, t);
      actor.shieldUntil = Math.max(actor.shieldUntil, t + 2.6);
      this.addMurasamePower(actor.side, 18, t, "清守");
      this.spawnMurasameGuardVfx(actor, t);
      this.fields.push({
        owner: actor.side,
        kind: "repel",
        x: actor.x,
        y: actor.y,
        radius: 210,
        strength: 560,
        color: actor.fighter.palette.glow,
        born: t,
        life: 1.1,
        label: skill.caption
      });
      this.emitSound("shield", actor.x, 0.76);
      return true;
    }
    if (skill.name === "霞隐虚化") {
      this.cleanseNegativeEffects(actor.side);
      actor.damageImmuneUntil = Math.max(actor.damageImmuneUntil, t + MURASAME_VOID_DURATION);
      this.addMurasamePower(actor.side, 20, t, "霞隐");
      this.spawnMurasameVoidVfx(actor, t);
      this.emitSound("guard", actor.x, 0.72);
      return true;
    }
    if (skill.name === "祓除结界") {
      const target = this.getBall(this.opponent(actor.side));
      const away = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
      this.cleanseNegativeEffects(actor.side);
      this.reduceEnemyEnergy(this.opponent(actor.side), 0.12, t);
      this.addMurasamePower(actor.side, 22, t, "祓除");
      this.spawnMurasamePurificationVfx(actor, target, t);
      const distance = Math.hypot(target.x - actor.x, target.y - actor.y);
      if (distance <= (skill.radius ?? 230) + target.r) {
        const hitPoint = {
          x: lerp(actor.x, target.x, 0.5),
          y: lerp(actor.y, target.y, 0.5)
        };
        this.applyDamage(target.side, skill.damage ?? 10, t, hitPoint, actor.fighter.palette.glow);
        target.vx += away.x * 210;
        target.vy += away.y * 210;
      }
      this.fields.push({
        owner: actor.side,
        kind: "repel",
        x: actor.x,
        y: actor.y,
        radius: skill.radius ?? 230,
        strength: 620,
        color: actor.fighter.palette.glow,
        born: t,
        life: 1.2,
        label: skill.caption
      });
      this.emitSound("cast", actor.x, 0.78);
      return true;
    }
    return false;
  }

  private applyMisakaSelfSkill(actor: AvatarBall, skill: Skill, t: number) {
    if (actor.fighter.mechanic !== "railgun" || skill.name !== "铁砂护幕") {
      return false;
    }
    const mechanic = this.mechanics[actor.side];
    this.gainShield(actor.side, 90, t);
    actor.shieldUntil = Math.max(actor.shieldUntil, t + RAILGUN_IRON_SAND_DURATION);
    mechanic.railgunIronSandUntil = actor.shieldUntil;
    this.addRailgunNode(actor.side, actor.x, actor.y, t, "铁砂护幕");
    this.fields.push({
      owner: actor.side,
      kind: "repel",
      x: actor.x,
      y: actor.y,
      radius: 188,
      strength: 520,
      color: actor.fighter.palette.secondary,
      born: t,
      life: 1.08,
      label: skill.caption
    });
    this.spawnIronSandVfx(actor, t);
    this.emitSound("shield", actor.x, 0.78);
    return true;
  }

  private applyMitsuriSelfSkill(actor: AvatarBall, skill: Skill, t: number) {
    if (actor.fighter.mechanic !== "love-breath" || skill.name !== "恋之呼吸·摇摆的恋情") {
      return false;
    }
    const target = this.getBall(this.opponent(actor.side));
    const direction = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
    const distance = Math.hypot(target.x - actor.x, target.y - actor.y);
    const radius = skill.radius ?? 315;
    const restored = this.heal(actor.side, skill.heal ?? 54, t, MITSURI_OVERSHIELD_CAP);
    this.spawnMitsuriSwayVfx(actor, target, t, restored);
    if (distance <= radius + target.r) {
      const targetRend = this.mechanics[target.side].mitsuriRendStacks;
      const baseDamage = (skill.damage ?? 12) + Math.min(28, targetRend * 2);
      const damage = Math.round(baseDamage * (this.isMitsuriCherished(actor.side) ? MITSURI_CHERISHED_DAMAGE_MULTIPLIER : 1));
      const hitPoint = {
        x: lerp(actor.x, target.x, 0.54),
        y: lerp(actor.y, target.y, 0.54)
      };
      const actual = this.applyDamage(target.side, damage, t, hitPoint, actor.fighter.palette.glow);
      const hitStreak = this.registerHit(actor.side, t);
      this.recordSkillHit(actor, skill, actual, hitStreak);
      this.applyMitsuriRend(actor, target, 1, t, hitPoint, skill.name);
      this.applyMitsuriLifesteal(actor, skill, actual, t, hitPoint);
      target.vx -= direction.x * (220 + Math.min(180, targetRend * 9));
      target.vy -= direction.y * (220 + Math.min(180, targetRend * 9));
      this.fields.push({
        owner: actor.side,
        kind: "pull",
        x: actor.x,
        y: actor.y,
        radius,
        strength: 520,
        color: actor.fighter.palette.glow,
        born: t,
        life: 1.05,
        label: skill.caption
      });
      if (actual > 0) {
        this.addClipMoment(t, "combo", `${actor.fighter.name} 摇摆牵引`, `撕裂 ${this.mechanics[target.side].mitsuriRendStacks} 层 · ${actual}HP`);
      }
    }
    this.emitSound("cast", actor.x, 0.74);
    return true;
  }

  private applySelfSkill(actor: AvatarBall, skill: Skill, t: number) {
    if (this.applyMurasameSelfSkill(actor, skill, t)) {
      return;
    }
    if (this.applyMisakaSelfSkill(actor, skill, t)) {
      return;
    }
    if (this.applyMitsuriSelfSkill(actor, skill, t)) {
      return;
    }
    if (actor.fighter.mechanic === "wisteria-poison" && skill.name === "蜻蛉之舞·复眼六角") {
      this.startDragonflyEdgeOrbit(actor, t);
    } else if (skill.kind === "shield") {
      const isWindBarrier = actor.fighter.mechanic === "holy-sword" && skill.name === "风王结界";
      actor.shieldUntil = t + (isWindBarrier ? WIND_BARRIER_DURATION : 2.25);
      if (isWindBarrier) {
        this.mechanics[actor.side].windBarrierUntil = actor.shieldUntil;
        this.addSwordCharge(actor.side, skill.charge ?? 1, t);
        this.addWindBarrierShield(actor.side, t);
      } else {
        const charge = Math.max(0, this.mechanics[actor.side].swordCharge);
        this.gainShield(actor.side, Math.max(24, 44 + charge * 8), t);
        if (skill.charge) {
          this.addSwordCharge(actor.side, skill.charge, t);
        }
      }
      this.fields.push({
        owner: actor.side,
        kind: "repel",
        x: actor.x,
        y: actor.y,
        radius: isWindBarrier ? 220 : 176,
        strength: isWindBarrier ? 700 : 560,
        color: actor.fighter.palette.glow,
        born: t,
        life: isWindBarrier ? 1.3 : 1.05,
        label: skill.caption
      });
      this.spawnRing(actor.x, actor.y, actor.fighter.palette.glow, t, 190, 8);
      this.spawnBurst(actor.x, actor.y, actor.fighter.palette.secondary, 28, t, 310);
      this.spawnArcEffect("shield", actor.x, actor.y, actor.fighter.palette.glow, t, 210, t, 1.2, 6);
      this.spawnShieldPressure(actor, t);
      if (isWindBarrier) {
        this.spawnWindBarrierVfx(actor, t);
      }
    } else if (skill.kind === "reflect") {
      actor.vx = 0;
      actor.vy = 0;
      actor.shieldUntil = t + 1.65;
      actor.counterUntil = t + 1.65;
      if (actor.fighter.mechanic === "holy-sword" && skill.name === "直感反击") {
        const mechanic = this.mechanics[actor.side];
        mechanic.intuitionCounterUntil = actor.counterUntil;
        mechanic.counterReadyUntil = actor.counterUntil;
        mechanic.intuitionLastCounterAt = -1;
        this.addSwordCharge(actor.side, skill.charge ?? 1, t);
      } else if (skill.charge) {
        this.addSwordCharge(actor.side, skill.charge, t);
      }
      this.spawnRing(actor.x, actor.y, actor.fighter.palette.secondary, t, 180, 7);
      this.spawnArcEffect("shield", actor.x, actor.y, actor.fighter.palette.secondary, t, 190, t, -1.6, 5);
      this.spawnCounterFlash(actor, t);
    } else if (skill.kind === "heal") {
      this.heal(actor.side, skill.heal ?? 10, t);
      if (skill.charge) {
        this.addSwordCharge(actor.side, skill.charge, t);
      }
    } else if (skill.kind === "copy") {
      actor.counterUntil = t + 0.78;
      this.spawnGhostTrail(actor, t);
      this.spawnDashGhosts(actor, this.normalize({ x: actor.vx, y: actor.vy }), t, 5, actor.fighter.palette.glow);
    }
    this.emitSound(skill.kind === "shield" ? "shield" : "cast", actor.x, 0.7);
  }

  private applyMeleeSkill(actor: AvatarBall, target: AvatarBall, skill: Skill, roll: number, t: number) {
    const toTarget = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
    const lunge = this.lungeForSkill(skill);
    actor.vx += toTarget.x * lunge;
    actor.vy += toTarget.y * lunge;
    if (actor.fighter.mechanic === "railgun" && skill.name === "磁力滑步") {
      const nodePoint = {
        x: actor.x - toTarget.x * 38,
        y: actor.y - toTarget.y * 38
      };
      this.addRailgunNode(actor.side, nodePoint.x, nodePoint.y, t, "磁力滑步");
      this.mechanics[actor.side].railgunMagnetBoostUntil = Math.max(this.mechanics[actor.side].railgunMagnetBoostUntil, t + RAILGUN_MAGNET_BOOST_DURATION);
      this.spawnMagnetSlideVfx(actor, toTarget, t);
    }
    if (skill.charge && actor.fighter.mechanic !== "holy-sword") {
      this.addSwordCharge(actor.side, skill.charge, t);
    }
    if (skill.kind === "dash") {
      const ghostCount = skill.name === "蝶之舞·戏弄"
        ? 9
        : skill.name === "魔力放出·骑士突击" || skill.name === "立体机动·回旋突袭" || skill.name === "星光跃迁"
          ? 8
          : 5;
      this.spawnDashGhosts(actor, toTarget, t, ghostCount, actor.fighter.palette.secondary);
      this.spawnArcEffect("slash", actor.x + toTarget.x * 76, actor.y + toTarget.y * 76, actor.fighter.palette.secondary, t, skill.name === "蝶之舞·戏弄" ? 190 : 132, Math.atan2(toTarget.y, toTarget.x), 1.4, 4);
      if (skill.name === "蝶之舞·戏弄") {
        actor.damageImmuneUntil = Math.max(actor.damageImmuneUntil, t + BUTTERFLY_DANCE_IMMUNITY_DURATION);
        this.spawnButterflySwarm(actor, toTarget, t, 14);
      } else if (skill.name === "魔力放出·骑士突击") {
        actor.saberRushUntil = t + 1.15;
        actor.saberRushDirection = toTarget;
        actor.saberRushLastReboundAt = -1;
        this.spawnSwordGlyph(actor.x + toTarget.x * 78, actor.y + toTarget.y * 78, toTarget, t, "lance", 1.35);
      } else if (actor.fighter.mechanic === "odm-gear") {
        this.spawnJaggedBeam(actor, { x: target.x, y: target.y }, actor.fighter.palette.glow, t, 9);
        this.spawnArcEffect("slash", target.x, target.y, actor.fighter.palette.secondary, t, 190, Math.atan2(toTarget.y, toTarget.x), 2.4, 6);
      } else if (actor.fighter.mechanic === "love-breath") {
        this.spawnHeartWhip(actor, target, t, 7);
      } else if (actor.fighter.mechanic === "hope-magic") {
        this.spawnStarTrail(actor, toTarget, t, 12);
      } else if (actor.fighter.mechanic === "spirit-blade" && this.mechanics[actor.side].murasameReleased) {
        if (skill.name === "神步·闪") {
          actor.damageImmuneUntil = Math.max(actor.damageImmuneUntil, t + 0.35);
          actor.x = clamp(target.x - toTarget.x * (actor.r + target.r + 18), ARENA_CENTER.x - ARENA_RADIUS + actor.r, ARENA_CENTER.x + ARENA_RADIUS - actor.r);
          actor.y = clamp(target.y - toTarget.y * (actor.r + target.r + 18), ARENA_CENTER.y - ARENA_RADIUS + actor.r, ARENA_CENTER.y + ARENA_RADIUS - actor.r);
        }
        this.spawnMurasameSlayingDashVfx(actor, target, toTarget, t, skill);
      }
    } else if (skill.kind === "copy") {
      this.spawnDashGhosts(actor, { x: -toTarget.y, y: toTarget.x }, t, 6, "#f8f7ff");
      if (skill.name === "百足蛇腹·紫藤终毒") {
        this.spawnButterflySwarm(actor, toTarget, t, 5);
      } else if (actor.fighter.mechanic === "flower-arms") {
        this.spawnFlowerArms(target.x, target.y, actor.fighter.palette.secondary, t, skill.pierceCount ?? 8);
      } else if (actor.fighter.mechanic === "mystic-eyes") {
        this.spawnDeathLines(target.x, target.y, actor.fighter.palette.secondary, t, 8);
      } else if (actor.fighter.mechanic === "love-breath") {
        this.spawnMitsuriWhipBloom(actor, target, t, skill.ultimate ? 14 : 8);
      } else if (actor.fighter.mechanic === "spirit-blade") {
        if (this.mechanics[actor.side].murasameReleased) {
          this.spawnMurasameSlayingCopyVfx(actor, target, t, skill);
        } else {
          this.spawnSpiritBladeFan(actor, target, t, skill.pierceCount ?? 6);
        }
      }
    }
    const distance = Math.hypot(target.x - actor.x, target.y - actor.y);
    const hitChance = skill.accuracy ?? 0.85;
    const closeEnough = distance < actor.r + target.r + (skill.ultimate ? 168 : skill.name === "魔力放出·骑士突击" ? 142 : 112);
    const rollHitChance = skill.ultimate ? hitChance * 0.9 : hitChance * 0.72;
    if (closeEnough || this.random() < rollHitChance) {
      this.applySkillHit(actor, target, skill, roll, t, {
        x: (actor.x + target.x) / 2,
        y: (actor.y + target.y) / 2
      });
      this.markRoll(actor.side, "命中");
    } else {
      actor.vx += -toTarget.y * 230;
      actor.vy += toTarget.x * 230;
      this.spawnRing(actor.x + toTarget.x * 120, actor.y + toTarget.y * 120, actor.fighter.palette.secondary, t, 92, 4);
      if (skill.kind === "dash" || skill.kind === "copy") {
        this.spawnMissSkid(actor, toTarget, t);
      }
      this.markRoll(actor.side, "落空");
      this.emitSound("miss", actor.x + toTarget.x * 120, 0.68);
    }
  }

  private applySkillHit(actor: AvatarBall, target: AvatarBall, skill: Skill, roll: number, t: number, hitPoint: Vec2) {
    const toTarget = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
    const sideNormal = { x: -toTarget.y, y: toTarget.x };
    const swordCharge = this.swordChargeForSkill(actor.side, skill);
    const damage = this.skillDamageWithMechanics(actor, target, skill, swordCharge);
    const hpBefore = this.state[target.side].hp;
    const actorHpBefore = this.state[actor.side].hp;
    const hitStreak = this.registerHit(actor.side, t);
    let actualDamage = 0;
    if (damage > 0) {
      actualDamage = this.applyDamage(
        target.side,
        damage,
        t,
        hitPoint,
        actor.fighter.palette.secondary,
        true,
        false,
        this.railgunArmorMultiplierForSkill(actor, skill)
      );
    }
    this.lastActionAt = t;
    this.engagementCharge = Math.max(0, this.engagementCharge - 0.34);
    this.recordSkillHit(actor, skill, actualDamage, hitStreak);
    this.spawnSkillImpactVfx(actor, target, skill, hitPoint, toTarget, sideNormal, t, actualDamage);
    this.handleIntuitionDamageCounter(target, actor, skill, hitPoint, t, actualDamage);

    if (skill.poison && actor.fighter.mechanic === "wisteria-poison") {
      this.applyWisteriaPoison(actor, target, skill.poison, t);
    }
    if (skill.name === "百足蛇腹·紫藤终毒") {
      const detonation = this.detonateWisteriaPoison(actor, target, skill, t, hitPoint, actualDamage);
      actualDamage = detonation;
      this.recordSkillHit(actor, skill, actualDamage, hitStreak);
    }
    if (actor.fighter.mechanic === "holy-sword" && skill.name === "魔力放出·骑士突击" && actualDamage > 0) {
      this.addSwordCharge(actor.side, skill.charge ?? 1, t);
    }
    if (actor.fighter.mechanic === "holy-sword" && skill.name === "誓约胜利之剑") {
      this.releaseExcaliburCharge(actor.side, t, hitPoint, swordCharge);
    }
    this.applyCharacterHitMechanics(actor, target, skill, t, hitPoint, toTarget, swordCharge, actualDamage);
    if (actor.fighter.mechanic === "time-clock" && (skill.name === "七之弹·定身" || skill.name === "十二之弹·轮回狙杀")) {
      target.frozenUntil = Math.max(target.frozenUntil, t + (skill.ultimate ? 0.95 : 0.62));
      this.spawnClockSeal(hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, skill.ultimate ? 150 : 110);
    }
    if (actor.fighter.mechanic === "railgun" && skill.name === "超电磁炮") {
      this.spawnRailgunVfx(actor, target, hitPoint, toTarget, t, this.activeRailgunNodes(t, actor.side).length);
    }
    if (actor.fighter.mechanic === "weather-art" && (skill.kind === "storm" || skill.name.includes("雷"))) {
      this.spawnLightningForks(hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, skill.ultimate ? 9 : 5);
    }
    if (actor.fighter.mechanic === "oni-maid" && skill.name.includes("鬼")) {
      this.spawnOniHornBurst(actor, t);
    }

    if (skill.kind === "dash") {
      actor.vx += toTarget.x * 520 + sideNormal.x * 80;
      actor.vy += toTarget.y * 520 + sideNormal.y * 80;
      target.vx += toTarget.x * 430 + sideNormal.x * 90;
      target.vy += toTarget.y * 430 + sideNormal.y * 90;
      this.spawnDashFollowThrough(actor, target, hitPoint, toTarget, t);
    } else if (skill.kind === "copy") {
      if (skill.name === "百足蛇腹·紫藤终毒") {
        this.spawnCentipedePierce(actor, target, hitPoint, toTarget, t, skill.pierceCount ?? 5);
      }
      target.vx = actor.vx * -0.72 + sideNormal.x * 360;
      target.vy = actor.vy * -0.72 + sideNormal.y * 360;
      actor.vx += -sideNormal.x * 260;
      actor.vy += -sideNormal.y * 260;
      this.spawnGhostTrail(actor, t);
      this.spawnMirrorCut(actor, target, hitPoint, sideNormal, t);
    } else if (skill.kind === "ice") {
      target.frozenUntil = t + 1.15;
      target.vx *= 0.18;
      target.vy *= 0.18;
      this.fields.push({
        owner: actor.side,
        kind: "slow",
        x: hitPoint.x,
        y: hitPoint.y,
        radius: skill.radius ?? 170,
        strength: 0.58,
        color: actor.fighter.palette.glow,
        born: t,
        life: 1.35,
        label: skill.caption
      });
    } else if (skill.kind === "storm") {
      this.fields.push({
        owner: actor.side,
        kind: "storm",
        x: hitPoint.x,
        y: hitPoint.y,
        radius: skill.radius ?? 185,
        strength: 560,
        color: actor.fighter.palette.glow,
        born: t,
        life: 1.2,
        label: skill.caption
      });
      target.vx += sideNormal.x * 430;
      target.vy += sideNormal.y * 430;
    } else if (skill.kind === "void") {
      this.fields.push({
        owner: actor.side,
        kind: "pull",
        x: hitPoint.x,
        y: hitPoint.y,
        radius: skill.radius ?? 205,
        strength: 760,
        color: actor.fighter.palette.glow,
        born: t,
        life: 1.4,
        label: skill.caption
      });
      target.vx -= toTarget.x * 300;
      target.vy -= toTarget.y * 300;
    } else if (skill.kind === "burn") {
      this.fields.push({
        owner: actor.side,
        kind: "burn",
        x: hitPoint.x,
        y: hitPoint.y,
        radius: skill.radius ?? 160,
        strength: 0.78,
        color: actor.fighter.palette.glow,
        born: t,
        life: 1.25,
        label: skill.caption
      });
      target.vx += toTarget.x * 300;
      target.vy += toTarget.y * 300;
    } else if (skill.kind === "reflect" || skill.kind === "area") {
      target.vx += toTarget.x * 420 + sideNormal.x * 120;
      target.vy += toTarget.y * 420 + sideNormal.y * 120;
    } else if (skill.kind === "projectile") {
      const visualCharge = Math.min(SWORD_CHARGE_VISUAL_CAP, swordCharge);
      const force = skill.name === "誓约胜利之剑" ? 560 + visualCharge * 96 : 350;
      target.vx += toTarget.x * force;
      target.vy += toTarget.y * force;
    }

    const finalHpAfter = this.state[target.side].hp;
    const heavyHit = actualDamage >= HEAVY_HIT_DAMAGE || finalHpAfter <= 0;
    this.spawnBurst(hitPoint.x, hitPoint.y, actor.fighter.palette.primary, heavyHit ? 72 : 42, t, heavyHit ? 520 : 380);
    this.spawnRing(hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, heavyHit ? 260 : 190, heavyHit ? 12 : 8);
    if (heavyHit) {
      this.stats.heavyHits += 1;
      this.addClipMoment(t, "heavy", `${actor.fighter.name} 重击`, `${skill.name} 命中 ${actualDamage}HP`);
      this.spawnJaggedBeam(actor, target, actor.fighter.palette.glow, t, 12);
      this.spawnScreenPulse("heavy", actor.fighter.palette.secondary, t, 1.25);
      this.spawnBurst(hitPoint.x, hitPoint.y, "#fff6d8", 44, t, 620);
      this.triggerCameraImpact(0.95, 0.10);
      this.focusCamera(hitPoint.x, hitPoint.y, t, 0.76, 0.54);
      if (actualDamage >= BIG_HIT_DAMAGE || hitStreak >= 3 || finalHpAfter <= target.fighter.hp * 0.08) {
        this.spawnUltimateVfx(actor, target, skill, hitPoint, toTarget, t, actualDamage);
      }
    }
    if (actor.counterUntil > t) {
      this.spawnCounterStrike(actor, target, hitPoint, toTarget, t);
      target.vx += toTarget.x * 260;
      target.vy += toTarget.y * 260;
      this.triggerCameraImpact(0.44, 0.05);
    }
    const comebackGap = hpBefore - actorHpBefore;
    const comebackStrike = heavyHit && finalHpAfter > 0 && comebackGap >= COMEBACK_HP_GAP;
    if (comebackStrike) {
      this.addClipMoment(t, "comeback", `${actor.fighter.name} 逆风反打`, `落后 ${comebackGap}HP 打出 ${actualDamage}HP`);
      this.spawnScreenPulse("comeback", "#fff2d1", t, 1.05);
      this.spawnRing(actor.x, actor.y, "#fff2d1", t, 285, 10);
    }
    if (hpBefore > 0 && finalHpAfter > 0 && finalHpAfter <= target.fighter.hp * 0.22) {
      this.stats.lowHpMoments += 1;
      this.addClipMoment(t, "low-hp", `${target.fighter.name} 残血`, `${target.fighter.name} 剩 ${finalHpAfter}HP`);
      this.spawnScreenPulse("danger", "#ff6a4f", t, 0.74);
      this.spawnRing(target.x, target.y, "#ffebe0", t, 210, 7);
    }
    if (hitStreak >= 2) {
      this.addClipMoment(t, "combo", `${actor.fighter.name} 连击`, `${skill.name} 连续命中 x${hitStreak}`);
      this.spawnScreenPulse("combo", actor.fighter.palette.glow, t, 0.68);
      this.spawnGhostTrail(actor, t);
    }
    if (heavyHit && hpBefore > 0 && actorHpBefore + HEAVY_HIT_DAMAGE < hpBefore) {
      this.spawnScreenPulse("comeback", "#fff2d1", t, 0.86);
    }
    this.emitSound(heavyHit ? "heavy-hit" : "hit", hitPoint.x, heavyHit ? 1 : 0.78);
    this.vignette = Math.max(this.vignette, heavyHit ? 0.58 : 0.36);
    if (!heavyHit) {
      this.shake = Math.max(this.shake, 0.32);
      this.zoomKick = Math.max(this.zoomKick, 0.28);
      this.focusCamera(hitPoint.x, hitPoint.y, t, 0.28, 0.28);
    }
  }

  private spawnSkillImpactVfx(
    actor: AvatarBall,
    target: AvatarBall,
    skill: Skill,
    hitPoint: Vec2,
    toTarget: Vec2,
    sideNormal: Vec2,
    t: number,
    damage: number
  ) {
    const color = actor.fighter.palette.secondary;
    const glow = actor.fighter.palette.glow;
    const baseRadius = damage >= HEAVY_HIT_DAMAGE ? 210 : 150;
    if (skill.kind === "dash") {
      this.spawnArcEffect("slash", hitPoint.x, hitPoint.y, color, t, baseRadius, Math.atan2(toTarget.y, toTarget.x), 1.6, 4);
      this.spawnJaggedBeam(
        { x: actor.x - toTarget.x * 90, y: actor.y - toTarget.y * 90 },
        { x: target.x + toTarget.x * 70, y: target.y + toTarget.y * 70 },
        glow,
        t,
        damage >= HEAVY_HIT_DAMAGE ? 10 : 7
      );
    } else if (skill.kind === "projectile") {
      this.spawnArcEffect("slash", hitPoint.x, hitPoint.y, color, t, baseRadius * 0.82, Math.atan2(sideNormal.y, sideNormal.x), -1.2, 3);
    } else if (skill.kind === "area") {
      this.spawnArcEffect("shield", hitPoint.x, hitPoint.y, glow, t, baseRadius * 1.12, t, 0.8, 5);
    } else if (skill.kind === "burn") {
      this.spawnArcEffect("flame", hitPoint.x, hitPoint.y, "#ff6a35", t, baseRadius, Math.atan2(toTarget.y, toTarget.x), 2.1, 7);
      this.spawnEmbers(hitPoint.x, hitPoint.y, "#ffd166", t, damage >= HEAVY_HIT_DAMAGE ? 34 : 20);
    } else if (skill.kind === "ice") {
      this.spawnArcEffect("ice", hitPoint.x, hitPoint.y, "#b9f8ff", t, baseRadius * 0.92, t, -0.6, 8);
      this.spawnCrystalShards(hitPoint.x, hitPoint.y, "#eaffff", t, damage >= HEAVY_HIT_DAMAGE ? 28 : 16);
    } else if (skill.kind === "storm") {
      const stormColor = skill.name === "电击之枪" ? "#38bdf8" : "#e7dcff";
      this.spawnArcEffect("storm", hitPoint.x, hitPoint.y, stormColor, t, baseRadius * 1.16, t, 3.4, 8);
      if (skill.name === "电击之枪") {
        this.spawnRing(hitPoint.x, hitPoint.y, "#facc15", t, baseRadius * 0.86, 5);
      }
    } else if (skill.kind === "void") {
      this.spawnArcEffect("void", hitPoint.x, hitPoint.y, "#8d7cff", t, baseRadius * 1.25, t, -2.8, 7);
      this.spawnRing(hitPoint.x, hitPoint.y, "#221044", t, baseRadius * 1.42, 10);
    } else if (skill.kind === "copy") {
      this.spawnArcEffect("slash", actor.x, actor.y, "#f8f7ff", t, baseRadius, Math.atan2(sideNormal.y, sideNormal.x), 2.8, 6);
      this.spawnGhostTrail(actor, t);
    } else if (skill.kind === "reflect") {
      this.spawnArcEffect("shield", target.x, target.y, glow, t, baseRadius, t, 1.4, 5);
    }
  }

  private spawnProjectileExitVfx(projectile: Projectile, owner: AvatarBall, t: number, hit: boolean) {
    const color = skillVfxColor(projectile.skill, owner.fighter.palette.secondary);
    const radius = hit ? 160 : 92;
    if (projectile.skill.kind === "storm") {
      this.spawnArcEffect("storm", projectile.x, projectile.y, color, t, radius, t, 2.8, 6);
    } else if (projectile.skill.kind === "void") {
      this.spawnArcEffect("void", projectile.x, projectile.y, color, t, radius * 1.08, t, -2.4, 6);
    } else if (projectile.skill.kind === "burn") {
      this.spawnArcEffect("flame", projectile.x, projectile.y, "#ff6a35", t, radius, t, 1.9, 6);
      this.spawnEmbers(projectile.x, projectile.y, "#ffd166", t, hit ? 20 : 8);
    } else if (projectile.skill.kind === "ice") {
      this.spawnArcEffect("ice", projectile.x, projectile.y, "#b9f8ff", t, radius * 0.86, t, -0.8, 7);
      this.spawnCrystalShards(projectile.x, projectile.y, "#eaffff", t, hit ? 18 : 7);
    }
  }

  private resolveCastTell(side: Side, skill: Skill, t: number) {
    let tell = this.castTells.find((item) => item.side === side && item.skill === skill && !item.resolved);
    if (!tell) {
      tell = this.castTells.find((item) => item.side === side && !item.resolved);
    }
    if (!tell) {
      return;
    }
    tell.resolved = true;
    tell.resolveAt = t;
    const actor = this.getBall(side);
    const color = skillVfxColor(skill, actor.fighter.palette.secondary);
    if (skill.mode === "projectile") {
      const direction = this.normalize({ x: tell.aim.x - actor.x, y: tell.aim.y - actor.y });
      this.spawnArcEffect("slash", actor.x + direction.x * 88, actor.y + direction.y * 88, color, t, 120, Math.atan2(direction.y, direction.x), 1.4, 3);
      this.spawnBurst(actor.x + direction.x * 78, actor.y + direction.y * 78, color, 14, t, 260);
    } else if (skill.mode === "area") {
      this.spawnArcEffect("storm", tell.aim.x, tell.aim.y, color, t, (skill.radius ?? 180) * 0.72, t, 2.0, 6);
    } else if (skill.mode === "self") {
      this.spawnArcEffect("shield", actor.x, actor.y, color, t, 170, t, 1.2, 5);
    } else {
      const target = this.getBall(this.opponent(side));
      const direction = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
      this.spawnArcEffect("slash", actor.x + direction.x * 86, actor.y + direction.y * 86, color, t, 145, Math.atan2(direction.y, direction.x), 1.8, 4);
    }
  }

  private fieldKindForSkill(skill: Skill): ForceField["kind"] {
    if (skill.kind === "void") {
      return "pull";
    }
    if (skill.kind === "ice") {
      return "slow";
    }
    if (skill.kind === "storm") {
      return "storm";
    }
    if (skill.kind === "burn") {
      return "burn";
    }
    return "repel";
  }

  private updateSpecialMovement(t: number, dt: number) {
    for (const side of ["left", "right"] as Side[]) {
      const ball = this.getBall(side);
      if (ball.edgeOrbitUntil > t) {
        this.updateDragonflyEdgeOrbit(ball, t);
      }
      if (ball.saberRushUntil > t) {
        ball.vx = ball.saberRushDirection.x * 1180;
        ball.vy = ball.saberRushDirection.y * 1180;
      }
    }
  }

  private updateDragonflyEdgeOrbit(ball: AvatarBall, t: number) {
    const progress = clamp((t - ball.edgeOrbitStartedAt) / Math.max(0.01, ball.edgeOrbitUntil - ball.edgeOrbitStartedAt), 0, 1);
    const angle = ball.edgeOrbitStartAngle + ball.edgeOrbitDirection * progress * Math.PI * 12;
    const radius = ARENA_RADIUS - ball.r - 12;
    const next = {
      x: ARENA_CENTER.x + Math.cos(angle) * radius,
      y: ARENA_CENTER.y + Math.sin(angle) * radius
    };
    const tangent = { x: -Math.sin(angle) * ball.edgeOrbitDirection, y: Math.cos(angle) * ball.edgeOrbitDirection };
    ball.x = next.x;
    ball.y = next.y;
    ball.vx = tangent.x * 1050;
    ball.vy = tangent.y * 1050;
    if (t - ball.edgeOrbitLastGlyphAt > 0.18) {
      ball.edgeOrbitLastGlyphAt = t;
      this.spawnDragonflyHex(ball, t);
    }

    const enemy = this.getBall(this.opponent(ball.side));
    if (Math.hypot(enemy.x - ball.x, enemy.y - ball.y) <= enemy.r + ball.r + 10 && t - ball.edgeOrbitLastHitAt > 0.34) {
      ball.edgeOrbitLastHitAt = t;
      const hitPoint = { x: (enemy.x + ball.x) / 2, y: (enemy.y + ball.y) / 2 };
      const actual = this.applyDamage(enemy.side, 1, t, hitPoint, ball.fighter.palette.secondary);
      this.applyWisteriaPoison(ball, enemy, 1, t);
      this.spawnRing(hitPoint.x, hitPoint.y, "#c084fc", t, 190, 7);
      this.spawnBurst(hitPoint.x, hitPoint.y, "#f0abfc", 28, t, 420);
      this.addClipMoment(t, "combo", `${ball.fighter.name} 蜻蛉掠边`, `撞击叠毒 · ${actual}HP`);
      this.focusCamera(hitPoint.x, hitPoint.y, t, 0.34, 0.26);
    }
  }

  private updatePhysics(t: number, dt: number) {
    this.updateEngagementPressure(t, dt);
    const substeps = 3;
    const step = dt / substeps;
    for (let i = 0; i < substeps; i += 1) {
      this.updateBallForces(this.balls.left, t, step);
      this.updateBallForces(this.balls.right, t, step);
      this.integrateBall(this.balls.left, t, step);
      this.integrateBall(this.balls.right, t, step);
      this.resolveBoundary(this.balls.left, t);
      this.resolveBoundary(this.balls.right, t);
      this.resolveBallCollision(this.balls.left, this.balls.right, t);
    }

    this.pushTrail(this.balls.left, t);
    this.pushTrail(this.balls.right, t);
    this.detectNearMiss(t);
    this.limitVelocity(this.balls.left);
    this.limitVelocity(this.balls.right);
    this.balls.left.squash *= Math.max(0, 1 - dt * 5);
    this.balls.right.squash *= Math.max(0, 1 - dt * 5);
  }

  private detectNearMiss(t: number) {
    if (this.result || t - this.lastNearMissAt < 0.28) {
      return;
    }
    const a = this.balls.left;
    const b = this.balls.right;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    const gap = distance - a.r - b.r;
    if (gap < 14 || gap > 58 || distance < 0.001) {
      return;
    }
    const nx = dx / distance;
    const ny = dy / distance;
    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const approachSpeed = -(rvx * nx + rvy * ny);
    const lateralSpeed = Math.abs(rvx * -ny + rvy * nx);
    if (approachSpeed < 140 && lateralSpeed < 360) {
      return;
    }
    this.lastNearMissAt = t;
    this.lastActionAt = t;
    this.engagementCharge = Math.max(0, this.engagementCharge - 0.24);
    const x = (a.x + b.x) / 2;
    const y = (a.y + b.y) / 2;
    this.spawnNearMissVfx(x, y, { x: -ny, y: nx }, t);
  }

  private updateEngagementPressure(t: number, dt: number) {
    if (this.result || !this.isPlaying) {
      this.engagementCharge = Math.max(0, this.engagementCharge - dt * 1.4);
      return;
    }
    const left = this.balls.left;
    const right = this.balls.right;
    const dx = right.x - left.x;
    const dy = right.y - left.y;
    const distance = Math.hypot(dx, dy);
    const gap = Math.max(0, distance - left.r - right.r);
    const idle = t - this.lastActionAt;
    const pressureTarget = idle > 1.15 && gap > 150
      ? clamp((idle - 1.15) / 2.8, 0, 1) * clamp((gap - 150) / 230, 0, 1)
      : 0;
    this.engagementCharge += (pressureTarget - this.engagementCharge) * Math.min(1, dt * 3.2);
    if (this.engagementCharge <= 0.02 || distance < 0.001) {
      return;
    }

    const nx = dx / distance;
    const ny = dy / distance;
    const pull = (62 + this.engagementCharge * 150) * dt;
    const orbit = 32 * this.engagementCharge * Math.sin(t * 2.6);
    left.vx += (nx * pull) + (-ny * orbit * dt);
    left.vy += (ny * pull) + (nx * orbit * dt);
    right.vx -= (nx * pull) + (-ny * orbit * dt);
    right.vy -= (ny * pull) + (nx * orbit * dt);

    if (this.engagementCharge > 0.64 && t - this.lastPressurePulseAt > 0.9) {
      this.lastPressurePulseAt = t;
      this.spawnEngagementPulse(t);
    }
  }

  private updateBallForces(ball: AvatarBall, t: number, dt: number) {
    if (this.result) {
      ball.vx *= Math.pow(0.88, dt * 10);
      ball.vy *= Math.pow(0.88, dt * 10);
      return;
    }
    const enemy = this.getBall(this.opponent(ball.side));
    const toCenter = this.normalize({ x: ARENA_CENTER.x - ball.x, y: ARENA_CENTER.y - ball.y });
    const toEnemy = this.normalize({ x: enemy.x - ball.x, y: enemy.y - ball.y });
    const orbit = { x: -toCenter.y, y: toCenter.x };
    const pulse = Math.sin(t * 1.7 + (ball.side === "left" ? 0 : Math.PI));

    ball.vx += (toCenter.x * 48 + toEnemy.x * 34 + orbit.x * pulse * 18) * dt;
    ball.vy += (toCenter.y * 48 + toEnemy.y * 34 + orbit.y * pulse * 18) * dt;
    if (ball.fighter.mechanic === "spirit-blade" && this.mechanics[ball.side].murasameReleased) {
      const missingHpRatio = 1 - this.state[ball.side].hp / Math.max(1, ball.fighter.hp);
      const rush = 120 + missingHpRatio * 190;
      ball.vx += (toEnemy.x * rush + orbit.x * pulse * 54) * dt;
      ball.vy += (toEnemy.y * rush + orbit.y * pulse * 54) * dt;
    }
    const longDuelPressure = this.longDuelPressure();
    const convergencePressure = Math.max(this.finalPressure, longDuelPressure);
    if (convergencePressure > 0.04) {
      const clutchPull = 102 + convergencePressure * 320;
      ball.vx += (toCenter.x * clutchPull + toEnemy.x * clutchPull * 0.62) * convergencePressure * dt;
      ball.vy += (toCenter.y * clutchPull + toEnemy.y * clutchPull * 0.62) * convergencePressure * dt;
    }

    for (const field of this.fields) {
      const age = t - field.born;
      if (age < 0 || age > field.life) {
        continue;
      }
      const dx = ball.x - field.x;
      const dy = ball.y - field.y;
      const distance = Math.hypot(dx, dy);
      if (distance > field.radius || distance < 0.001) {
        continue;
      }
      const falloff = 1 - distance / field.radius;
      const nx = dx / distance;
      const ny = dy / distance;

      if (field.kind === "pull") {
        ball.vx -= nx * field.strength * falloff * dt;
        ball.vy -= ny * field.strength * falloff * dt;
        ball.vx += -ny * field.strength * 0.28 * falloff * dt;
        ball.vy += nx * field.strength * 0.28 * falloff * dt;
      } else if (field.kind === "repel") {
        ball.vx += nx * field.strength * falloff * dt;
        ball.vy += ny * field.strength * falloff * dt;
      } else if (field.kind === "storm") {
        const sign = field.owner === "left" ? 1 : -1;
        ball.vx += -ny * field.strength * sign * falloff * dt;
        ball.vy += nx * field.strength * sign * falloff * dt;
        ball.vx += nx * field.strength * 0.14 * falloff * dt;
        ball.vy += ny * field.strength * 0.14 * falloff * dt;
      } else if (field.kind === "slow") {
        const drag = Math.pow(field.strength, dt * 4.2 * falloff);
        ball.vx *= drag;
        ball.vy *= drag;
        ball.vx += -ny * 65 * falloff * dt;
        ball.vy += nx * 65 * falloff * dt;
      } else if (field.kind === "burn") {
        ball.vx += nx * field.strength * 210 * falloff * dt;
        ball.vy += ny * field.strength * 210 * falloff * dt;
        ball.vx *= Math.pow(0.93, dt * 6 * falloff);
        ball.vy *= Math.pow(0.93, dt * 6 * falloff);
      }
    }

    if (ball.frozenUntil > t) {
      ball.vx *= Math.pow(0.08, dt);
      ball.vy *= Math.pow(0.08, dt);
    }
  }

  private integrateBall(ball: AvatarBall, t: number, dt: number) {
    const factor = ball.frozenUntil > t ? 0.36 : 1;
    ball.x += ball.vx * dt * factor;
    ball.y += ball.vy * dt * factor;
    ball.spin += (ball.vx * 0.0014 + ball.vy * 0.0007) * dt * 60;
  }

  private resolveBoundary(ball: AvatarBall, t: number) {
    const dx = ball.x - ARENA_CENTER.x;
    const dy = ball.y - ARENA_CENTER.y;
    const distance = Math.hypot(dx, dy);
    const maxDistance = ARENA_RADIUS - ball.r;
    if (distance <= maxDistance || distance < 0.001) {
      return;
    }

    const nx = dx / distance;
    const ny = dy / distance;
    ball.x = ARENA_CENTER.x + nx * maxDistance;
    ball.y = ARENA_CENTER.y + ny * maxDistance;
    const normalSpeed = ball.vx * nx + ball.vy * ny;
    if (normalSpeed > 0) {
      const impactSpeed = Math.abs(normalSpeed);
      ball.vx -= (1.82 * normalSpeed) * nx;
      ball.vy -= (1.82 * normalSpeed) * ny;
      const tangentKick = ball.side === "left" ? 48 : -48;
      ball.vx += -ny * tangentKick;
      ball.vy += nx * tangentKick;
      ball.squash = 1;
      this.spawnRing(ball.x, ball.y, ball.fighter.palette.glow, t, 145, 5);
      this.spawnBurst(ball.x, ball.y, ball.fighter.palette.secondary, 12, t, 220);
      if (ball.saberRushUntil > t && t - ball.saberRushLastReboundAt > 0.18) {
        ball.saberRushLastReboundAt = t;
        this.spawnSaberRushRebound(ball, { x: nx, y: ny }, t);
      }
      if (impactSpeed > 180 && t - this.lastBoundaryPulseAt[ball.side] > 0.18) {
        this.lastBoundaryPulseAt[ball.side] = t;
        this.lastActionAt = t;
        this.spawnBoundaryReboundVfx(ball, { x: nx, y: ny }, impactSpeed, t);
      }
    }
  }

  private resolveBallCollision(a: AvatarBall, b: AvatarBall, t: number) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy) || 0.001;
    const minDistance = a.r + b.r;
    if (distance >= minDistance) {
      return;
    }

    const nx = dx / distance;
    const ny = dy / distance;
    const overlap = minDistance - distance;
    a.x -= nx * overlap * 0.5;
    a.y -= ny * overlap * 0.5;
    b.x += nx * overlap * 0.5;
    b.y += ny * overlap * 0.5;

    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const velocityAlongNormal = rvx * nx + rvy * ny;
    if (velocityAlongNormal > 0) {
      return;
    }

    const restitution = a.shieldUntil > t || b.shieldUntil > t ? 1.08 : 0.92;
    const impulse = (-(1 + restitution) * velocityAlongNormal) / 2;
    a.vx -= impulse * nx;
    a.vy -= impulse * ny;
    b.vx += impulse * nx;
    b.vy += impulse * ny;

    const tangent = { x: -ny, y: nx };
    const tangentImpulse = ((this.random() - 0.5) * 150) + (a.side === "left" ? 38 : -38);
    a.vx -= tangent.x * tangentImpulse;
    a.vy -= tangent.y * tangentImpulse;
    b.vx += tangent.x * tangentImpulse;
    b.vy += tangent.y * tangentImpulse;
    a.squash = 1;
    b.squash = 1;

    if (!this.result && t - this.lastCollisionAt > 0.16) {
      this.lastCollisionAt = t;
      this.lastActionAt = t;
      this.engagementCharge = Math.max(0, this.engagementCharge - 0.44);
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      const collisionBaseDamage = Math.max(1, Math.round(1 + Math.max(this.finalPressure, this.longDuelPressure()) * 2.2));
      const collisionDamage = this.applyDamage("left", collisionBaseDamage, t, { x: a.x, y: a.y - 68 }, "#fff2d1")
        + this.applyDamage("right", collisionBaseDamage, t, { x: b.x, y: b.y - 68 }, "#fff2d1");
      this.handleCollisionMechanics(a, b, t, { x, y });
      this.stats.collisionDamage += collisionDamage;
      if (collisionDamage > 0 && this.stats.collisionDamage % 4 === 0) {
        this.addClipMoment(t, "collision", "连续互撞", `累计碰撞伤害 ${this.stats.collisionDamage}HP`);
        this.spawnScreenPulse("collision", "#fff2d1", t, 0.48);
      }
      this.spawnRing(x, y, "#fff2d1", t, 180, 8);
      this.spawnBurst(x, y, "#fff2d1", 28, t, 360);
      this.spawnCollisionShearVfx(x, y, { x: -ny, y: nx }, t);
      this.shake = Math.max(this.shake, 0.22);
      this.emitSound("collision", x, 0.44);
    }
  }

  private applyDamage(side: Side, amount: number, t: number, origin: Vec2, color: string, allowShield = true, trueDamage = false, armorDamageMultiplier = 1) {
    const ball = this.getBall(side);
    if (ball.damageImmuneUntil > t) {
      this.spawnRing(origin.x, origin.y, ball.fighter.palette.glow, t, 104, 5);
      this.spawnBurst(origin.x, origin.y, ball.fighter.palette.secondary, 10, t, 180);
      this.emitSound("guard", origin.x, 0.58);
      return 0;
    }
    const pressureBoost = clamp(this.match.pressureBoost ?? 0, 0, 1);
    const pressureBonus = this.result ? 1 : 1 + this.finalPressure * 1.08 + this.longDuelPressure() * 1.35 + pressureBoost * 5;
    const scaledAmount = Math.max(1, Math.round(amount * DAMAGE_SCALE * pressureBonus));
    const mechanic = this.mechanics[side];
    const chargeReduction = this.swordChargeDamageReduction(side);
    const murasameReduction = ball.fighter.mechanic === "spirit-blade" && mechanic.murasameReleased ? 0.6 : 0;
    const intuitionReduction = mechanic.intuitionCounterUntil > t ? 0.5 : 0;
    const reductionCap = mechanic.windBarrierUntil > t ? WIND_BARRIER_DAMAGE_REDUCTION_CAP : TOTAL_DAMAGE_REDUCTION_CAP;
    const reduction = Math.min(reductionCap, chargeReduction + murasameReduction + intuitionReduction);
    const reducedAmount = Math.max(0, Math.round(scaledAmount * (1 - reduction)));
    const shielded = allowShield && !trueDamage && this.state[side].shield > 0;
    const shieldMultiplier = Math.max(1, armorDamageMultiplier);
    const shieldAbsorbed = shielded ? Math.min(this.state[side].shield, reducedAmount * shieldMultiplier) : 0;
    if (shieldAbsorbed > 0) {
      this.state[side].shield = Math.max(0, this.state[side].shield - shieldAbsorbed);
      this.spawnRing(origin.x, origin.y, ball.fighter.palette.glow, t, 96 + Math.min(96, shieldAbsorbed), 5);
      this.spawnBurst(origin.x, origin.y, ball.fighter.palette.glow, 10 + Math.min(22, shieldAbsorbed), t, 180 + Math.min(180, shieldAbsorbed * 3));
      this.emitSound("guard", origin.x, 0.62);
    }
    const shieldEquivalentAbsorbed = shielded ? Math.ceil(shieldAbsorbed / shieldMultiplier) : 0;
    const actual = Math.max(0, reducedAmount - shieldEquivalentAbsorbed);
    if (actual <= 0) {
      this.spawnRing(origin.x, origin.y, ball.fighter.palette.glow, t, 96, 5);
      this.spawnBurst(origin.x, origin.y, ball.fighter.palette.glow, 12, t, 180);
      this.emitSound("guard", origin.x, 0.68);
      return 0;
    }
    this.state[side].hp = Math.max(0, this.state[side].hp - actual);
    this.spawnDamageNumber(origin.x, origin.y, actual, t, color);
    this.spawnBurst(origin.x, origin.y, color, actual >= HEAVY_HIT_DAMAGE ? 38 : 18, t, actual >= HEAVY_HIT_DAMAGE ? 440 : 260);
    this.spawnRing(origin.x, origin.y, color, t, actual >= HEAVY_HIT_DAMAGE ? 156 : 92, actual >= HEAVY_HIT_DAMAGE ? 7 : 4);
    return actual;
  }

  private swordChargeDamageReduction(side: Side) {
    const ball = this.getBall(side);
    if (ball.fighter.mechanic !== "holy-sword") {
      return 0;
    }
    const charge = Math.max(0, this.mechanics[side].swordCharge);
    return Math.min(SWORD_CHARGE_REDUCTION_CAP, 1 - Math.pow(0.94, charge));
  }

  private recoveryReduction(side: Side) {
    const stacks = Math.max(0, this.mechanics[side].mitsuriRendStacks);
    return Math.min(MITSURI_REND_RECOVERY_REDUCTION_CAP, stacks * MITSURI_REND_RECOVERY_REDUCTION_PER_STACK);
  }

  private reducedRecoveryAmount(side: Side, amount: number) {
    if (amount <= 0) {
      return 0;
    }
    const multiplier = 1 - this.recoveryReduction(side);
    return Math.max(1, Math.round(amount * multiplier));
  }

  private mitsuriEnemyRendStacks(side: Side) {
    const ball = this.getBall(side);
    return ball.fighter.mechanic === "love-breath"
      ? Math.max(0, this.mechanics[this.opponent(side)].mitsuriRendStacks)
      : 0;
  }

  private mitsuriHealingMultiplier(side: Side) {
    const stacks = this.mitsuriEnemyRendStacks(side);
    return 2 ** Math.min(MITSURI_HEAL_DOUBLE_EXPONENT_CAP, Math.sqrt(stacks));
  }

  private boostedHealingAmount(side: Side, amount: number) {
    if (amount <= 0) {
      return 0;
    }
    return Math.min(1_000_000, amount * this.mitsuriHealingMultiplier(side));
  }

  private mitsuriHealingMultiplierLabel(side: Side) {
    const stacks = this.mitsuriEnemyRendStacks(side);
    const multiplier = this.mitsuriHealingMultiplier(side);
    if (stacks <= 0) {
      return "x1";
    }
    if (multiplier < 1000) {
      const rounded = multiplier >= 10 ? Math.round(multiplier).toString() : multiplier.toFixed(Number.isInteger(multiplier) ? 0 : 1);
      return `x${rounded}`;
    }
    return `x2^√${stacks}`;
  }

  private addShieldDirect(side: Side, amount: number) {
    const gain = Math.max(0, Math.round(amount));
    if (gain <= 0) {
      return 0;
    }
    this.state[side].shield += gain;
    return gain;
  }

  private gainShield(side: Side, amount: number, _t: number) {
    return this.addShieldDirect(side, this.reducedRecoveryAmount(side, amount));
  }

  private addWindBarrierShield(side: Side, t: number) {
    const ball = this.getBall(side);
    const charge = Math.max(0, this.mechanics[side].swordCharge);
    const gain = WIND_BARRIER_SHIELD_BASE + charge * WIND_BARRIER_SHIELD_PER_CHARGE;
    this.gainShield(side, gain, t);
    this.spawnRing(ball.x, ball.y, "#fff6d8", t, 150 + Math.min(170, this.state[side].shield * 0.42), 7);
    this.addClipMoment(t, "combo", `${ball.fighter.name} 风王结界`, `护盾 ${Math.round(this.state[side].shield)} · 蓄势 ${charge} 层`);
  }

  private handleCollisionMechanics(a: AvatarBall, b: AvatarBall, t: number, hitPoint: Vec2) {
    this.handleSaberCollisionGuard(a, b, t, hitPoint);
    this.handleSaberCollisionGuard(b, a, t, hitPoint);
  }

  private handleSaberCollisionGuard(guard: AvatarBall, attacker: AvatarBall, t: number, hitPoint: Vec2) {
    if (guard.fighter.mechanic !== "holy-sword") {
      return;
    }
    const mechanic = this.mechanics[guard.side];
    const barrierActive = mechanic.windBarrierUntil > t;
    const counterActive = mechanic.counterReadyUntil > t || guard.counterUntil > t;
    if (!barrierActive && !counterActive) {
      return;
    }
    const toAttacker = this.normalize({ x: attacker.x - guard.x, y: attacker.y - guard.y });
    attacker.vx += toAttacker.x * (counterActive ? 320 : 170);
    attacker.vy += toAttacker.y * (counterActive ? 320 : 170);
    guard.vx -= toAttacker.x * 70;
    guard.vy -= toAttacker.y * 70;
    this.addSwordCharge(guard.side, counterActive ? 1 : 0.5, t);
    this.spawnRing(hitPoint.x, hitPoint.y, "#fff6d8", t, counterActive ? 210 : 156, counterActive ? 8 : 5);
    this.spawnArcEffect(counterActive ? "slash" : "shield", hitPoint.x, hitPoint.y, guard.fighter.palette.secondary, t, counterActive ? 220 : 170, Math.atan2(toAttacker.y, toAttacker.x), counterActive ? 2.0 : 1.1, counterActive ? 6 : 4);
    if (counterActive) {
      const actual = this.applyDamage(attacker.side, 4 + mechanic.swordCharge, t, hitPoint, guard.fighter.palette.secondary, false);
      if (actual > 0) {
        this.addClipMoment(t, "comeback", `${guard.fighter.name} 风王反制`, `剑风反震 ${actual}HP`);
      }
    }
  }

  private handleIntuitionDamageCounter(defender: AvatarBall, attacker: AvatarBall, incomingSkill: Skill, hitPoint: Vec2, t: number, actualDamage: number) {
    const mechanic = this.mechanics[defender.side];
    if (defender.fighter.mechanic !== "holy-sword" || mechanic.intuitionCounterUntil <= t || actualDamage <= 0 || t - mechanic.intuitionLastCounterAt < 0.28) {
      return;
    }
    mechanic.intuitionLastCounterAt = t;
    const direction = this.normalize({ x: attacker.x - defender.x, y: attacker.y - defender.y });
    const counterDamage = actualDamage;
    if (incomingSkill.mode === "melee" || incomingSkill.kind === "dash" || incomingSkill.kind === "copy") {
      const actual = this.applyDamage(attacker.side, counterDamage, t, hitPoint, defender.fighter.palette.secondary, false);
      attacker.vx += direction.x * 360;
      attacker.vy += direction.y * 360;
      this.spawnCounterStrike(defender, attacker, hitPoint, direction, t);
      this.addClipMoment(t, "comeback", `${defender.fighter.name} 直感反击`, `近战反击 ${actual}HP`);
      return;
    }

    const aimNoise = (this.random() - 0.5) * 0.34;
    const slashDirection = this.rotateVec(direction, aimNoise);
    const start = { x: defender.x + slashDirection.x * 70, y: defender.y + slashDirection.y * 70 };
    this.projectiles.push({
      owner: defender.side,
      target: attacker.side,
      skill: {
        name: "直感反击剑气",
        mark: "反",
        kind: "projectile",
        mode: "projectile",
        caption: "反击剑气",
        damage: counterDamage,
        speed: 720,
        accuracy: 0.72
      },
      x: start.x,
      y: start.y,
      vx: slashDirection.x * 720,
      vy: slashDirection.y * 720,
      radius: 22,
      born: t,
      life: 1.05,
      roll: 1,
      origin: start,
      wave: this.random() * Math.PI * 2,
      trail: [{ x: start.x, y: start.y, t }]
    });
    this.spawnSwordGlyph(start.x, start.y, slashDirection, t, "wind-sword", 1.15);
    this.spawnRing(defender.x, defender.y, "#fff6d8", t, 190, 7);
    this.addClipMoment(t, "comeback", `${defender.fighter.name} 直感反击`, "远程剑气反击");
  }

  private heal(side: Side, amount: number, t: number, overflowShieldCap = 0) {
    const ball = this.getBall(side);
    const effective = this.reducedRecoveryAmount(side, this.boostedHealingAmount(side, amount));
    const before = this.state[side].hp;
    this.state[side].hp = Math.min(ball.fighter.hp, this.state[side].hp + effective);
    const healed = this.state[side].hp - before;
    const overflow = Math.max(0, effective - healed);
    const shieldRoom = Math.max(0, overflowShieldCap - this.state[side].shield);
    const shieldGain = overflowShieldCap > 0 ? this.addShieldDirect(side, Math.min(overflow, shieldRoom)) : 0;
    if (effective <= 0) {
      return 0;
    }
    this.spawnBurst(ball.x, ball.y, "#caff9b", 22, t, 220);
    this.spawnRing(ball.x, ball.y, "#caff9b", t, 140, 6);
    this.spawnArcEffect("heal", ball.x, ball.y, "#caff9b", t, 178, t, 1.8, 6);
    this.spawnHealRipple(ball, t);
    return healed + shieldGain;
  }

  private updateWisteriaPoison(t: number, dt: number) {
    for (const side of ["left", "right"] as Side[]) {
      const mechanic = this.mechanics[side];
      if (mechanic.poisonStacks <= 0) {
        continue;
      }
      const ball = this.getBall(side);
      this.applyPoisonMotionDrag(ball, mechanic.poisonStacks, dt);
      if (Math.floor(t * 10) % 5 === 0 && this.random() < 0.16 + mechanic.poisonStacks * 0.018) {
        this.spawnWisteriaMotes(
          ball.x + (this.random() - 0.5) * ball.r * 1.4,
          ball.y + (this.random() - 0.5) * ball.r * 1.4,
          t,
          1
        );
      }

      if (t < mechanic.poisonTickAt) {
        continue;
      }
      mechanic.poisonTickAt = t + POISON_TICK_SECONDS;
      const damage = 1 + Math.floor(mechanic.poisonStacks / 2);
      const angle = this.random() * Math.PI * 2;
      const origin = {
        x: ball.x + Math.cos(angle) * (ball.r + 10),
        y: ball.y + Math.sin(angle) * (ball.r + 10)
      };
      const actual = this.applyDamage(side, damage, t, origin, "#d946ef", false, true);
      if (actual > 0 && mechanic.poisonStacks >= 5) {
        this.addClipMoment(t, "combo", `${ball.fighter.name} 紫藤毒发作`, `毒栈 ${mechanic.poisonStacks} · ${actual}HP`);
      }
      mechanic.poisonUntil = mechanic.poisonStacks > 0 ? t + 5.6 : -1;
      mechanic.poisonTickAt = mechanic.poisonStacks > 0 ? mechanic.poisonTickAt : -1;
      this.spawnPoisonStackVfx(ball, t);
    }
  }

  private updateRailgunField(t: number, dt: number) {
    this.syncRailgunNodeCounts(t);
    for (const owner of ["left", "right"] as Side[]) {
      const ball = this.getBall(owner);
      if (ball.fighter.mechanic !== "railgun") {
        continue;
      }
      const targetSide = this.opponent(owner);
      const target = this.getBall(targetSide);
      const contact = this.railgunFieldContact(targetSide, owner, t);
      if (!contact.active) {
        continue;
      }
      const drag = Math.pow(0.82 - Math.min(0.12, contact.nodeCount * 0.012), dt * (2.2 + contact.strength * 3.4));
      target.vx *= drag;
      target.vy *= drag;
      const toContact = this.normalize({ x: contact.point.x - target.x, y: contact.point.y - target.y });
      target.vx += toContact.x * 46 * contact.strength * dt;
      target.vy += toContact.y * 46 * contact.strength * dt;

      const mechanic = this.mechanics[owner];
      if (mechanic.railgunFieldTickAt > t) {
        continue;
      }
      mechanic.railgunFieldTickAt = t + RAILGUN_FIELD_TICK;
      this.applyRailgunElectrified(targetSide, t);
      const damage = this.railgunLightningDamage(targetSide, 4 + Math.floor(contact.nodeCount / 2));
      const actual = this.applyDamage(
        targetSide,
        damage,
        t,
        contact.point,
        ball.fighter.palette.secondary,
        true,
        false,
        RAILGUN_ARMOR_DAMAGE_MULTIPLIER
      );
      if (actual > 0) {
        target.frozenUntil = Math.max(target.frozenUntil, t + Math.min(0.22, 0.08 + contact.nodeCount * 0.018));
        this.spawnLightningForks(contact.point.x, contact.point.y, ball.fighter.palette.secondary, t, 2 + Math.min(4, contact.nodeCount));
      }
    }
  }

  private activeRailgunNodes(t: number, owner: Side) {
    return this.electroNodes.filter((node) => node.owner === owner && t - node.born >= 0);
  }

  private syncRailgunNodeCounts(t: number) {
    for (const side of ["left", "right"] as Side[]) {
      if (this.getBall(side).fighter.mechanic === "railgun") {
        this.mechanics[side].swordCharge = this.activeRailgunNodes(t, side).length;
      }
    }
  }

  private addRailgunNode(owner: Side, x: number, y: number, t: number, source: string) {
    const ball = this.getBall(owner);
    if (ball.fighter.mechanic !== "railgun") {
      return false;
    }
    const mechanic = this.mechanics[owner];
    let nodes = this.activeRailgunNodes(t, owner);
    if (nodes.length >= RAILGUN_NODE_MAX) {
      this.triggerRailgunNodeDetonation(owner, nodes[0], t, source);
      nodes = this.activeRailgunNodes(t, owner);
    }
    const point = this.clampPointInsideArena({ x, y }, 70);
    this.electroNodes.push({
      owner,
      x: point.x,
      y: point.y,
      born: t,
      pulse: this.random() * Math.PI * 2
    });
    const nextCount = nodes.length + 1;
    mechanic.swordCharge = nextCount;
    this.spawnRailgunNodeVfx(ball, point, t, nextCount);
    if (nextCount === 3 || nextCount === RAILGUN_NODE_MAX) {
      this.addClipMoment(t, "combo", `${ball.fighter.name} 电磁布场`, `${source} · 节点 ${nextCount}/${RAILGUN_NODE_MAX}`);
    }
    return true;
  }

  private triggerRailgunNodeDetonation(owner: Side, node: ElectroNode, t: number, source: string) {
    const ball = this.getBall(owner);
    const targetSide = this.opponent(owner);
    const target = this.getBall(targetSide);
    this.electroNodes = this.electroNodes.filter((item) => item !== node);
    this.mechanics[owner].swordCharge = this.activeRailgunNodes(t, owner).length;
    this.applyRailgunElectrified(targetSide, t);
    const actual = this.applyDamage(
      targetSide,
      this.railgunLightningDamage(targetSide, RAILGUN_NODE_DETONATION_DAMAGE),
      t,
      node,
      ball.fighter.palette.secondary,
      true,
      false,
      RAILGUN_ARMOR_DAMAGE_MULTIPLIER
    );
    target.frozenUntil = Math.max(target.frozenUntil, t + RAILGUN_NODE_DETONATION_STUN);
    target.vx *= 0.22;
    target.vy *= 0.22;
    this.spawnRailgunNodeDetonationVfx(ball, target, node, t);
    this.addClipMoment(t, actual >= BIG_HIT_DAMAGE ? "heavy" : "combo", `${ball.fighter.name} 节点引爆`, `${source} 触发最早节点 · ${actual}HP`);
  }

  private applyRailgunElectrified(side: Side, t: number) {
    this.mechanics[side].railgunElectrifiedUntil = Math.max(this.mechanics[side].railgunElectrifiedUntil, t + RAILGUN_ELECTRIFIED_DURATION);
  }

  private railgunLightningDamage(targetSide: Side, baseDamage: number) {
    const bonus = this.mechanics[targetSide].railgunElectrifiedUntil > this.elapsed ? RAILGUN_ELECTRIFIED_BONUS : 1;
    return Math.max(1, Math.round(baseDamage * bonus));
  }

  private railgunFieldContact(targetSide: Side, owner: Side, t: number): RailgunFieldContact {
    const target = this.getBall(targetSide);
    const nodes = this.activeRailgunNodes(t, owner);
    let strength = 0;
    let point: Vec2 = { x: target.x, y: target.y };
    for (const node of nodes) {
      const distance = Math.hypot(target.x - node.x, target.y - node.y);
      const threshold = target.r * 0.72 + 44;
      if (distance < threshold) {
        const nextStrength = 1 - distance / threshold;
        if (nextStrength > strength) {
          strength = nextStrength;
          point = node;
        }
      }
    }
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const closest = closestPointOnSegment(target, nodes[i], nodes[j]);
        const distance = Math.hypot(target.x - closest.x, target.y - closest.y);
        const threshold = target.r * 0.58 + RAILGUN_LINE_WIDTH;
        if (distance < threshold) {
          const nextStrength = 1 - distance / threshold;
          if (nextStrength > strength) {
            strength = nextStrength;
            point = closest;
          }
        }
      }
    }
    return {
      active: strength > 0,
      point,
      strength,
      nodeCount: nodes.length
    };
  }

  private electromagneticCastDelay(side: Side) {
    const owner = this.opponent(side);
    if (this.getBall(owner).fighter.mechanic !== "railgun") {
      return 0;
    }
    const contact = this.railgunFieldContact(side, owner, this.elapsed);
    return contact.active ? 0.1 + Math.min(0.12, contact.nodeCount * 0.018) : 0;
  }

  private applyWisteriaPoison(actor: AvatarBall, target: AvatarBall, stacks: number, t: number) {
    const mechanic = this.mechanics[target.side];
    const previous = mechanic.poisonStacks;
    mechanic.poisonStacks = Math.max(0, mechanic.poisonStacks + stacks);
    mechanic.poisonUntil = t + 5.6;
    mechanic.poisonTickAt = mechanic.poisonTickAt > t ? mechanic.poisonTickAt : t + POISON_TICK_SECONDS * 0.62;
    this.spawnPoisonStackVfx(target, t);
    this.spawnWisteriaMotes(target.x, target.y, t, 6 + stacks * 4);
    if (mechanic.poisonStacks >= 4 && previous < 4) {
      this.addClipMoment(t, "combo", `${actor.fighter.name} 紫藤毒叠满`, `${target.fighter.name} 毒栈 ${mechanic.poisonStacks}`);
      this.spawnScreenPulse("combo", "#d946ef", t, 0.48);
    }
  }

  private detonateWisteriaPoison(actor: AvatarBall, target: AvatarBall, skill: Skill, t: number, hitPoint: Vec2, baseHitDamage = 0) {
    const mechanic = this.mechanics[target.side];
    const previous = mechanic.poisonStacks;
    mechanic.poisonStacks = Math.max(1, Math.ceil((mechanic.poisonStacks + 1) * 2));
    const stacks = mechanic.poisonStacks;
    this.spawnPoisonStackVfx(target, t);
    this.spawnWisteriaMotes(target.x, target.y, t, 10 + Math.min(28, stacks * 2));
    if (mechanic.poisonStacks >= 4 && previous < 4) {
      this.addClipMoment(t, "combo", `${actor.fighter.name} 紫藤毒叠满`, `${target.fighter.name} 毒栈 ${mechanic.poisonStacks}`);
      this.spawnScreenPulse("combo", "#d946ef", t, 0.48);
    }
    const detonationDamage = stacks <= 0
      ? 1
      : stacks <= 2
        ? 2 + stacks * 2
        : stacks <= 5
          ? 3 + stacks * 4
          : 10 + stacks * 6;
    const actual = this.applyDamage(target.side, detonationDamage, t, hitPoint, "#d946ef");
    mechanic.poisonUntil = mechanic.poisonStacks > 0 ? t + 5.6 : -1;
    mechanic.poisonTickAt = mechanic.poisonStacks > 0
      ? mechanic.poisonTickAt > t ? mechanic.poisonTickAt : t + POISON_TICK_SECONDS
      : -1;
    this.spawnWisteriaDetonation(actor, target, hitPoint, t, stacks);
    this.addClipMoment(t, actual >= BIG_HIT_DAMAGE ? "heavy" : "combo", `${actor.fighter.name} 终毒引爆`, `${skill.name} ${stacks} 层毒 · ${actual}HP`);
    if (this.state[target.side].hp <= 0) {
      this.spawnScreenPulse("ko", "#d946ef", t, 1.2);
      this.spawnRing(target.x, target.y, "#f5d0fe", t, 340, 12);
    }
    return baseHitDamage + actual;
  }

  private railgunArmorMultiplierForSkill(actor: AvatarBall, skill: Skill) {
    return actor.fighter.mechanic === "railgun" && (skill.name === "电击之枪" || skill.name === "磁力滑步" || skill.name === "超电磁炮")
      ? RAILGUN_ARMOR_DAMAGE_MULTIPLIER
      : 1;
  }

  private isMitsuriCherished(side: Side) {
    const ball = this.getBall(side);
    return ball.fighter.mechanic === "love-breath" && (this.state[side].hp >= ball.fighter.hp || this.state[side].shield > 0);
  }

  private isMitsuriFrenzied(side: Side) {
    const ball = this.getBall(side);
    return ball.fighter.mechanic === "love-breath" && this.state[side].hp / Math.max(1, ball.fighter.hp) <= MITSURI_FRENZY_HP_RATIO;
  }

  private mitsuriRendDamageBonus(stacks: number) {
    const rend = Math.max(0, stacks);
    return Math.round(Math.min(MITSURI_ULTIMATE_REND_LINEAR_CAP, rend * 18) * Math.sqrt(rend));
  }

  private mitsuriLifestealRatio(skill: Skill) {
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
  }

  private applyMitsuriLifesteal(actor: AvatarBall, skill: Skill, actualDamage: number, t: number, hitPoint: Vec2) {
    const ratio = this.mitsuriLifestealRatio(skill);
    if (actor.fighter.mechanic !== "love-breath" || actualDamage <= 0 || ratio <= 0) {
      return;
    }
    const frenzyMultiplier = this.isMitsuriFrenzied(actor.side) ? MITSURI_FRENZY_LIFESTEAL_MULTIPLIER : 1;
    const rawHeal = Math.max(1, Math.round(actualDamage * ratio * frenzyMultiplier));
    const restored = this.heal(actor.side, rawHeal, t, MITSURI_OVERSHIELD_CAP);
    this.spawnMitsuriLifestealVfx(actor, hitPoint, t, restored, this.isMitsuriFrenzied(actor.side));
  }

  private applyMitsuriRend(actor: AvatarBall, target: AvatarBall, stacks: number, t: number, hitPoint: Vec2, source: string) {
    if (actor.fighter.mechanic !== "love-breath" || stacks <= 0) {
      return;
    }
    const mechanic = this.mechanics[target.side];
    const previous = mechanic.mitsuriRendStacks;
    mechanic.mitsuriRendStacks = Math.max(0, mechanic.mitsuriRendStacks + stacks);
    const total = mechanic.mitsuriRendStacks;
    this.spawnMitsuriRendVfx(target, hitPoint, t, stacks, total);
    if (previous === 0 || Math.floor(previous / 5) < Math.floor(total / 5)) {
      const reduction = Math.round(this.recoveryReduction(target.side) * 100);
      this.addClipMoment(t, "combo", `${actor.fighter.name} 撕裂压制`, `${source} · ${target.fighter.name} 撕裂 ${total} 层 · 回复/护盾 -${reduction}%`);
      this.spawnScreenPulse("combo", actor.fighter.palette.glow, t, 0.5);
    }
  }

  private skillDamageWithMechanics(actor: AvatarBall, target: AvatarBall, skill: Skill, swordCharge: number) {
    let damage = skill.damage ?? 0;
    if (actor.fighter.mechanic === "spirit-blade" && this.mechanics[actor.side].murasameReleased) {
      const missingHpRatio = 1 - this.state[actor.side].hp / Math.max(1, actor.fighter.hp);
      if (skill.name === "神刀解放·丛雨丸") {
        damage = 180;
      }
      damage = Math.round(damage * (1 + missingHpRatio * 0.65));
    }
    if (actor.fighter.mechanic === "holy-sword" && skill.name === "魔力放出·骑士突击") {
      damage += this.mechanics[actor.side].swordCharge;
    }
    if (actor.fighter.mechanic === "holy-sword" && skill.name === "誓约胜利之剑") {
      damage = this.excaliburDamage(skill.damage ?? 0, this.mechanics[actor.side].excaliburStacks, swordCharge);
    }
    if (actor.fighter.mechanic === "railgun" && skill.name === "超电磁炮") {
      const nodeCount = this.activeRailgunNodes(this.elapsed, actor.side).length;
      damage = this.railgunLightningDamage(target.side, (skill.damage ?? 145) + nodeCount * 32);
    }
    if (actor.fighter.mechanic === "railgun" && skill.name === "电击之枪") {
      damage = this.railgunLightningDamage(target.side, damage);
    }
    if (
      actor.fighter.mechanic === "railgun"
      && this.mechanics[actor.side].railgunMagnetBoostUntil > this.elapsed
      && (skill.name === "电击之枪" || skill.name === "超电磁炮")
    ) {
      damage = Math.round(damage * 1.12);
    }
    if (actor.fighter.mechanic === "time-clock" && skill.name === "十二之弹·轮回狙杀") {
      damage += Math.min(58, swordCharge * 8);
    }
    if (actor.fighter.mechanic === "mystic-eyes" && skill.ultimate) {
      const missingHpRatio = 1 - this.state[target.side].hp / Math.max(1, target.fighter.hp);
      damage += Math.min(62, swordCharge * 5 + Math.round(missingHpRatio * 42));
    }
    if (actor.fighter.mechanic === "spirit-blade" && skill.ultimate && !this.mechanics[actor.side].murasameReleased) {
      damage += Math.min(48, swordCharge * 6);
    }
    if (actor.fighter.mechanic === "flower-arms" && skill.ultimate) {
      damage += Math.min(44, swordCharge * 5);
    }
    if (actor.fighter.mechanic === "oni-maid" && skill.ultimate) {
      damage += Math.min(48, swordCharge * 6);
    }
    if (actor.fighter.mechanic === "love-breath") {
      if (skill.ultimate) {
        damage = this.mitsuriRendDamageBonus(this.mechanics[target.side].mitsuriRendStacks);
      } else if (this.isMitsuriCherished(actor.side)) {
        damage = Math.round(damage * MITSURI_CHERISHED_DAMAGE_MULTIPLIER);
      }
    }
    if (actor.fighter.mechanic === "odm-gear" && skill.ultimate) {
      const targetLowHpRatio = 1 - this.state[target.side].hp / Math.max(1, target.fighter.hp);
      damage += Math.min(42, swordCharge * 4 + Math.round(targetLowHpRatio * 30));
    }
    if (actor.fighter.mechanic === "hope-magic" && skill.ultimate) {
      damage += Math.min(42, swordCharge * 4);
    }
    if (actor.fighter.mechanic === "weather-art" && skill.name === "宙斯·雷霆天候") {
      damage += Math.min(58, swordCharge * 7);
    }
    return damage;
  }

  private applyCharacterHitMechanics(
    actor: AvatarBall,
    target: AvatarBall,
    skill: Skill,
    t: number,
    hitPoint: Vec2,
    toTarget: Vec2,
    resourceStacks: number,
    actualDamage: number
  ) {
    if (
      actualDamage <= 0
      && skill.kind !== "void"
      && !(actor.fighter.mechanic === "spirit-blade" && this.mechanics[actor.side].murasameReleased)
      && !(actor.fighter.mechanic === "love-breath" && skill.name.includes("恋之呼吸"))
    ) {
      return;
    }
    const stacks = Math.max(0, resourceStacks);
    const capped = Math.min(RESOURCE_VISUAL_CAP, stacks);
    switch (actor.fighter.mechanic) {
      case "railgun":
        if (skill.name === "电击之枪") {
          this.applyRailgunElectrified(target.side, t);
          this.addRailgunNode(actor.side, hitPoint.x, hitPoint.y, t, skill.name);
          target.frozenUntil = Math.max(target.frozenUntil, t + 0.24);
          target.vx *= 0.64;
          target.vy *= 0.64;
          this.spawnLightningForks(hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, 5);
        } else if (skill.name === "磁力滑步") {
          target.frozenUntil = Math.max(target.frozenUntil, t + 0.18);
          target.vx *= 0.72;
          target.vy *= 0.72;
          this.spawnLightningForks(hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, 4);
        } else if (skill.name === "超电磁炮") {
          const nodeCount = this.activeRailgunNodes(t, actor.side).length;
          this.applyRailgunElectrified(target.side, t);
          target.frozenUntil = Math.max(target.frozenUntil, t + Math.min(0.96, 0.34 + nodeCount * 0.12));
          target.vx *= 0.32;
          target.vy *= 0.32;
          this.spawnRailgunChainVfx(actor, target, hitPoint, t, nodeCount);
          this.mechanics[actor.side].railgunMagnetBoostUntil = -1;
        }
        break;
      case "love-breath":
        if (skill.name.includes("恋之呼吸")) {
          const rendStacks = skill.name === "恋之呼吸·猫足恋风"
            ? 1
            : skill.name === "恋之呼吸·恋猫时雨"
              ? 2
              : skill.name === "恋之呼吸·猫足狂恋"
                ? 3
                : 1;
          this.applyMitsuriRend(actor, target, rendStacks, t, hitPoint, skill.name);
          this.applyMitsuriLifesteal(actor, skill, actualDamage, t, hitPoint);
          const targetRend = this.mechanics[target.side].mitsuriRendStacks;
          const pull = skill.ultimate ? 250 + Math.min(260, targetRend * 10) : 145 + Math.min(210, targetRend * 8);
          target.vx -= toTarget.x * pull;
          target.vy -= toTarget.y * pull;
          if (skill.name === "恋之呼吸·恋猫时雨") {
            target.vx += -toTarget.y * 210;
            target.vy += toTarget.x * 210;
            this.fields.push({
              owner: actor.side,
              kind: "storm",
              x: hitPoint.x,
              y: hitPoint.y,
              radius: skill.radius ?? 245,
              strength: 620,
              color: actor.fighter.palette.glow,
              born: t,
              life: 1.28,
              label: skill.caption
            });
          }
          this.spawnMitsuriHitVfx(actor, target, hitPoint, toTarget, t, skill, targetRend);
        }
        break;
      case "odm-gear":
        if (skill.kind === "dash" || skill.kind === "storm" || skill.ultimate) {
          actor.vx += -toTarget.y * (160 + capped * 18);
          actor.vy += toTarget.x * (160 + capped * 18);
          actor.damageImmuneUntil = Math.max(actor.damageImmuneUntil, t + Math.min(0.38, 0.16 + capped * 0.015));
          this.spawnJaggedBeam(actor, target, actor.fighter.palette.glow, t, 6 + Math.floor(capped / 2));
        }
        break;
      case "mystic-eyes":
        if (skill.name.includes("死") || skill.ultimate) {
          const missingHpRatio = 1 - this.state[target.side].hp / Math.max(1, target.fighter.hp);
          if (missingHpRatio >= 0.58 || skill.ultimate) {
            this.spawnDeathLines(hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, skill.ultimate ? 12 : 7);
          }
          if (skill.ultimate && missingHpRatio >= 0.68) {
            const executeDamage = Math.min(38 + capped * 3, Math.ceil(this.state[target.side].hp * 0.16));
            this.applyDamage(target.side, executeDamage, t, hitPoint, actor.fighter.palette.glow, true);
          }
        }
        break;
      case "time-clock":
        if (skill.name.includes("弹")) {
          const slowDuration = skill.ultimate ? 0.82 + capped * 0.035 : 0.42 + capped * 0.02;
          target.frozenUntil = Math.max(target.frozenUntil, t + Math.min(1.25, slowDuration));
          target.vx *= skill.ultimate ? 0.28 : 0.52;
          target.vy *= skill.ultimate ? 0.28 : 0.52;
          this.spawnClockSeal(hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, skill.ultimate ? 170 + capped * 8 : 118 + capped * 4);
        }
        break;
      case "hope-magic":
        if (skill.name.includes("箭") || skill.ultimate) {
          const shieldGain = skill.ultimate ? 10 + capped * 4 : 4 + capped;
          this.gainShield(actor.side, shieldGain, t);
          this.spawnStarTrail(actor, toTarget, t, skill.ultimate ? 16 : 8);
          if (skill.ultimate) {
            this.spawnRing(actor.x, actor.y, actor.fighter.palette.glow, t, 170 + capped * 10, 6);
          }
        }
        break;
      case "flower-arms":
        if (skill.name.includes("花") || skill.name.includes("掌握") || skill.ultimate) {
          const hold = skill.ultimate ? 0.66 + capped * 0.025 : 0.28 + capped * 0.012;
          target.frozenUntil = Math.max(target.frozenUntil, t + Math.min(1.05, hold));
          target.vx *= skill.ultimate ? 0.32 : 0.58;
          target.vy *= skill.ultimate ? 0.32 : 0.58;
          this.spawnFlowerArms(hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, skill.ultimate ? 12 : 5);
        }
        break;
      case "weather-art":
        if (skill.kind === "storm" || skill.name.includes("雷") || skill.ultimate) {
          const extra = skill.ultimate ? Math.min(24, 4 + capped * 2) : Math.min(10, 2 + Math.floor(capped / 2));
          if (extra > 0) {
            this.applyDamage(target.side, extra, t, hitPoint, actor.fighter.palette.glow);
          }
          target.vx += -toTarget.y * (180 + capped * 10);
          target.vy += toTarget.x * (180 + capped * 10);
          this.spawnLightningForks(hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, skill.ultimate ? 10 : 5);
        }
        break;
      case "oni-maid":
        if (skill.name.includes("鬼") || skill.name.includes("锤") || skill.ultimate) {
          const recoil = 220 + capped * 24;
          target.vx += toTarget.x * recoil;
          target.vy += toTarget.y * recoil;
          actor.vx -= toTarget.x * 90;
          actor.vy -= toTarget.y * 90;
          if (skill.ultimate) {
            actor.damageImmuneUntil = Math.max(actor.damageImmuneUntil, t + 0.36);
          }
          this.spawnOniHornBurst(actor, t);
        }
        break;
      case "spirit-blade":
        if (this.mechanics[actor.side].murasameReleased) {
          const currentShield = this.state[target.side].shield;
          const shieldBreak = skill.name === "神刀·疾"
            ? 35
            : skill.name === "神刀·断"
              ? 70
              : skill.name === "神步·闪"
                ? 28
                : skill.name === "神刀解放·丛雨丸"
                  ? Math.ceil(currentShield * 0.5)
                  : 0;
          const broken = Math.min(currentShield, shieldBreak);
          if (broken > 0) {
            this.state[target.side].shield = Math.max(0, currentShield - broken);
            this.spawnRing(hitPoint.x, hitPoint.y, actor.fighter.palette.glow, t, 160 + Math.min(140, broken), 7);
            this.spawnBurst(hitPoint.x, hitPoint.y, "#f8fafc", 16 + Math.min(24, broken), t, 300 + broken * 4);
            this.addClipMoment(t, "combo", `${actor.fighter.name} 神刀破盾`, `${skill.name} 破盾 ${broken}`);
          }
          this.spawnMurasameSlayingHitVfx(actor, target, hitPoint, toTarget, t, skill);
        } else if (skill.name.includes("祓") || skill.ultimate) {
          const cleanseShield = Math.min(this.state[target.side].shield, skill.ultimate ? 18 + capped * 4 : 6 + capped);
          if (cleanseShield > 0) {
            this.state[target.side].shield = Math.max(0, this.state[target.side].shield - cleanseShield);
            this.spawnSpiritBladeFan(actor, target, t, skill.ultimate ? 8 : 4);
          }
        }
        break;
    }
  }

  private lungeForSkill(skill: Skill) {
    if (skill.name === "魔力放出·骑士突击") {
      return 1160;
    }
    if (skill.name === "神步·闪") {
      return 1180;
    }
    if (skill.name === "神刀·疾") {
      return 920;
    }
    if (skill.name === "神刀·断") {
      return 760;
    }
    if (skill.name === "神刀解放·丛雨丸") {
      return 840;
    }
    if (skill.name === "蝶之舞·戏弄") {
      return 940;
    }
    if (skill.name === "百足蛇腹·紫藤终毒") {
      return 760;
    }
    if (skill.name === "磁力滑步" || skill.name === "星光跃迁") {
      return 880;
    }
    if (skill.name === "恋之呼吸·猫足恋风") {
      return 780;
    }
    if (skill.name === "恋之呼吸·猫足狂恋") {
      return 760;
    }
    if (skill.name === "霞步·社影" || skill.name === "立体机动·回旋突袭") {
      return 820;
    }
    if (skill.ultimate && skill.kind === "copy") {
      return 720;
    }
    return skill.kind === "dash" ? 650 : skill.kind === "copy" ? 500 : 520;
  }

  private excaliburDamage(baseDamage: number, releaseStack: number, swordCharge: number) {
    return Math.round((baseDamage + releaseStack * 12) * Math.max(0, swordCharge));
  }

  private swordChargeForSkill(side: Side, skill: Skill) {
    if (skill.name !== "誓约胜利之剑") {
      return this.mechanics[side].swordCharge;
    }
    return Math.max(0, this.mechanics[side].swordCharge);
  }

  private addSwordCharge(side: Side, amount: number, t: number) {
    const mechanic = this.mechanics[side];
    const previous = mechanic.swordCharge;
    mechanic.swordCharge = Math.max(0, mechanic.swordCharge + amount);
    const ball = this.getBall(side);
    const visualCharge = Math.min(SWORD_CHARGE_VISUAL_CAP, mechanic.swordCharge);
    this.spawnRing(ball.x, ball.y, "#fff6d8", t, 132 + visualCharge * 22, 5);
    this.spawnBurst(ball.x, ball.y, ball.fighter.palette.secondary, 8 + visualCharge * 3, t, 180 + visualCharge * 26);
    if (mechanic.swordCharge >= 3 && previous < 3) {
      const label = ball.fighter.mechanic === "holy-sword" ? "圣剑蓄势" : `${mechanicLabel(ball.fighter.mechanic ?? "holy-sword")}成型`;
      this.addClipMoment(t, "combo", `${ball.fighter.name} ${label}`, `${mechanicLabel(ball.fighter.mechanic ?? "holy-sword")} ${mechanic.swordCharge} 层`);
      this.spawnScreenPulse("combo", ball.fighter.palette.secondary, t, 0.44);
    }
  }

  private releaseExcaliburCharge(side: Side, t: number, origin: Vec2, usedCharge: number) {
    const ball = this.getBall(side);
    const mechanic = this.mechanics[side];
    this.spawnExcaliburVfx(ball, origin, t, mechanic.excaliburStacks, usedCharge);
    this.addClipMoment(t, "heavy", `${ball.fighter.name} 圣剑解放`, `圣剑 ${mechanic.excaliburStacks} 层 · 蓄势 ${usedCharge} 层`);
  }

  private cleanseNegativeEffects(side: Side) {
    const ball = this.getBall(side);
    const mechanic = this.mechanics[side];
    mechanic.poisonStacks = 0;
    mechanic.poisonUntil = -1;
    mechanic.poisonTickAt = -1;
    mechanic.mitsuriRendStacks = 0;
    ball.frozenUntil = -1;
  }

  private reduceEnemyEnergy(side: Side, ratio: number, t: number) {
    const mechanic = this.mechanics[side];
    const ball = this.getBall(side);
    let reduced = 0;
    if (mechanic.swordCharge > 0 && ball.fighter.mechanic !== "railgun") {
      const amount = Math.max(1, Math.ceil(mechanic.swordCharge * ratio));
      mechanic.swordCharge = Math.max(0, mechanic.swordCharge - amount);
      reduced += amount;
    }
    if (ball.fighter.mechanic === "railgun") {
      const nodes = this.activeRailgunNodes(t, side);
      if (nodes.length > 0) {
        const amount = Math.max(1, Math.ceil(nodes.length * ratio));
        this.removeRailgunNodes(side, amount, t, "祓除结界");
        reduced += amount;
      }
    }
    if (!mechanic.murasameReleased && mechanic.murasamePower > 0) {
      const amount = Math.max(4, Math.ceil(mechanic.murasamePower * ratio));
      mechanic.murasamePower = Math.max(0, mechanic.murasamePower - amount);
      reduced += amount;
    }
    if (reduced > 0) {
      this.spawnRing(ball.x, ball.y, "#bbf7d0", t, 136 + Math.min(100, reduced * 4), 5);
      this.spawnBurst(ball.x, ball.y, "#f8fafc", 8 + Math.min(18, reduced), t, 180 + reduced * 8);
      this.addClipMoment(t, "combo", `${ball.fighter.name} 被祓除`, `能量 -${reduced}`);
    }
  }

  private removeRailgunNodes(side: Side, count: number, t: number, source: string) {
    const ball = this.getBall(side);
    const nodes = this.activeRailgunNodes(t, side).slice(0, count);
    if (nodes.length === 0) {
      return;
    }
    const removeSet = new Set(nodes);
    this.electroNodes = this.electroNodes.filter((node) => !removeSet.has(node));
    this.mechanics[side].swordCharge = this.activeRailgunNodes(t, side).length;
    for (const node of nodes) {
      this.spawnRing(node.x, node.y, "#bbf7d0", t, 156, 6);
      this.spawnRing(node.x, node.y, "#f8fafc", t, 104, 4);
      this.spawnJaggedBeam(ball, node, "#bbf7d0", t, 7);
      this.spawnBurst(node.x, node.y, "#f8fafc", 18, t, 260);
    }
    this.addClipMoment(t, "combo", `${ball.fighter.name} 节点被祓除`, `${source} 删除 ${nodes.length} 个电磁节点`);
  }

  private addMurasamePower(side: Side, amount: number, t: number, source: string) {
    const ball = this.getBall(side);
    const mechanic = this.mechanics[side];
    if (ball.fighter.mechanic !== "spirit-blade" || mechanic.murasameReleased) {
      return;
    }
    const previous = mechanic.murasamePower;
    mechanic.murasamePower = Math.min(MURASAME_POWER_MAX, mechanic.murasamePower + amount);
    const powerRatio = mechanic.murasamePower / MURASAME_POWER_MAX;
    this.spawnRing(ball.x, ball.y, "#bbf7d0", t, 124 + powerRatio * 180, 4 + powerRatio * 5);
    this.spawnBurst(ball.x, ball.y, "#f8fafc", 8 + Math.round(powerRatio * 14), t, 180 + powerRatio * 220);
    if (previous < 50 && mechanic.murasamePower >= 50) {
      this.addClipMoment(t, "combo", `${ball.fighter.name} 神力半满`, `${source} · 神力 ${mechanic.murasamePower}/100`);
    }
    if (mechanic.murasamePower >= MURASAME_POWER_MAX) {
      this.releaseMurasame(side, t);
    }
  }

  private releaseMurasame(side: Side, t: number) {
    const ball = this.getBall(side);
    const mechanic = this.mechanics[side];
    if (ball.fighter.mechanic !== "spirit-blade" || mechanic.murasameReleased) {
      return;
    }
    mechanic.murasameReleased = true;
    mechanic.murasamePower = MURASAME_POWER_MAX;
    mechanic.murasameReleaseAt = t;
    this.cleanseNegativeEffects(side);
    ball.damageImmuneUntil = Math.max(ball.damageImmuneUntil, t + MURASAME_TRANSFORM_IMMUNITY);
    this.state[side].activeSkill = undefined;
    ball.activeSkill = undefined;
    this.rolls[side] = undefined;
    this.pendingCasts = this.pendingCasts.filter((cast) => cast.side !== side);
    this.castTells = this.castTells.filter((tell) => tell.side !== side);
    this.nextRollAt = Math.min(this.nextRollAt, t + 0.22);
    this.spawnMurasameTransformVfx(ball, t);
    this.addClipMoment(t, "heavy", `${ball.fighter.name} 神刀解放`, "清除负面 · 杀伐形态 · 每轮双骰 · 减伤60%");
    this.focusCamera(ball.x, ball.y, t, 0.82, 0.88);
    this.emitSound("heavy-hit", ball.x, 1);
  }

  private applyPoisonMotionDrag(ball: AvatarBall, stacks: number, dt: number) {
    const drag = Math.pow(clamp(0.965 - stacks * 0.035, 0.48, 0.965), dt * 60);
    ball.vx *= drag;
    ball.vy *= drag;
    if (stacks >= FULL_POISON_SLOW_STACKS) {
      ball.vx *= Math.pow(0.42, dt * 60);
      ball.vy *= Math.pow(0.42, dt * 60);
    }
  }

  private finishMatch(t: number, reason: string) {
    if (this.result) {
      return;
    }
    const leftHp = this.state.left.hp;
    const rightHp = this.state.right.hp;
    let winner: Side | undefined;
    if (leftHp > rightHp) {
      winner = "left";
    } else if (rightHp > leftHp) {
      winner = "right";
    }
    this.result = { winner, reason, born: t };
    this.isPlaying = false;
    this.pendingCasts = [];
    this.projectiles = [];
    this.areas = [];
    if (winner) {
      const ball = this.getBall(winner);
      this.addClipMoment(t, "ko", `${ball.fighter.name} K.O.`, `${reason} · ${t.toFixed(1)}s`);
      this.spawnBurst(ball.x, ball.y, ball.fighter.palette.glow, 120, t, 520);
      this.spawnRing(ball.x, ball.y, ball.fighter.palette.secondary, t, 350, 12);
      this.spawnScreenPulse("ko", ball.fighter.palette.secondary, t, 1.55);
      this.focusCamera(ball.x, ball.y, t, 0.9, 1.15);
      this.triggerCameraImpact(1.2, 0.12);
      this.emitSound("ko", ball.x, 1);
    } else {
      this.addClipMoment(t, "ko", "极限平局", `${reason} · ${t.toFixed(1)}s`);
      this.spawnScreenPulse("ko", "#fff2d1", t, 1.25);
      this.spawnRing(CAPTURE_WIDTH / 2, ARENA_CENTER.y, "#fff2d1", t, 420, 12);
      this.spawnBurst(CAPTURE_WIDTH / 2, ARENA_CENTER.y, "#fff2d1", 120, t, 500);
      this.focusCamera(CAPTURE_WIDTH / 2, ARENA_CENTER.y, t, 0.76, 1.0);
      this.triggerCameraImpact(1.0, 0.10);
      this.emitSound("ko", CAPTURE_WIDTH / 2, 0.82);
    }
    this.finaleFlash = 0.85;
    this.emitFinished(reason, winner);
  }

  private limitVelocity(ball: AvatarBall) {
    const speed = Math.hypot(ball.vx, ball.vy);
    const murasameReleased = ball.fighter.mechanic === "spirit-blade" && this.mechanics[ball.side].murasameReleased;
    const missingHpRatio = murasameReleased ? 1 - this.state[ball.side].hp / Math.max(1, ball.fighter.hp) : 0;
    const maxSpeed = ball.edgeOrbitUntil > this.elapsed || ball.saberRushUntil > this.elapsed
      ? 1280
      : murasameReleased
        ? 840 + missingHpRatio * 260
        : MAX_SPEED;
    if (speed < 0.001) {
      ball.vx = ball.side === "left" ? MIN_SPEED : -MIN_SPEED;
      ball.vy = 40;
      return;
    }
    if (speed < MIN_SPEED) {
      const scale = MIN_SPEED / speed;
      ball.vx *= scale;
      ball.vy *= scale;
    } else if (speed > maxSpeed) {
      const scale = maxSpeed / speed;
      ball.vx *= scale;
      ball.vy *= scale;
    }
  }

  private pushTrail(ball: AvatarBall, t: number) {
    const last = ball.trail[ball.trail.length - 1];
    if (last && Math.hypot(ball.x - last.x, ball.y - last.y) < 6) {
      return;
    }
    ball.trail.push({ x: ball.x, y: ball.y, t });
    while (ball.trail.length > 46) {
      ball.trail.shift();
    }
  }

  private updateEffects(t: number, dt: number) {
    this.syncRailgunNodeCounts(t);
    this.fields = this.fields.filter((field) => t - field.born < field.life);
    this.particles = this.particles.filter((particle) => {
      const age = t - particle.born;
      if (age >= particle.life) {
        return false;
      }
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.pow(0.78, dt);
      particle.vy *= Math.pow(0.78, dt);
      return true;
    });
    this.damageNumbers = this.damageNumbers.filter((number) => {
      const age = t - number.born;
      if (age >= number.life) {
        return false;
      }
      number.x += number.vx * dt;
      number.y += number.vy * dt;
      number.vx *= Math.pow(0.72, dt);
      number.vy -= 42 * dt;
      return true;
    });
    this.rings = this.rings.filter((ring) => t - ring.born < ring.life);
    this.beams = this.beams.filter((beam) => t - beam.born < beam.life);
    this.arcs = this.arcs.filter((arc) => t - arc.born < arc.life);
    this.castTells = this.castTells.filter((tell) => t - tell.resolveAt < 0.28);
    this.skillGlyphs = this.skillGlyphs.filter((glyph) => {
      if (t - glyph.born >= glyph.life) {
        return false;
      }
      glyph.x += glyph.vx * dt;
      glyph.y += glyph.vy * dt;
      glyph.vx *= Math.pow(0.86, dt * 10);
      glyph.vy *= Math.pow(0.86, dt * 10);
      return true;
    });
    this.dashGhosts = this.dashGhosts.filter((ghost) => t - ghost.born < ghost.life);
    this.screenPulses = this.screenPulses.filter((pulse) => t - pulse.born < pulse.life);
  }

  private updateCamera(t: number, dt: number) {
    const lead = {
      x: clamp((this.balls.left.vx + this.balls.right.vx) * 0.055, -42, 42),
      y: clamp((this.balls.left.vy + this.balls.right.vy) * 0.042, -34, 34)
    };
    const midpoint = {
      x: (this.balls.left.x + this.balls.right.x) / 2 + lead.x,
      y: (this.balls.left.y + this.balls.right.y) / 2 + lead.y
    };
    const focusActive = t < this.camera.focusUntil;
    const focusFade = focusActive
      ? clamp((this.camera.focusUntil - t) / 0.42, 0, 1) * this.camera.focusStrength
      : 0;
    if (!focusActive && this.camera.focusStrength > 0) {
      this.camera.focusStrength = Math.max(0, this.camera.focusStrength - dt * 2.4);
    }
    const targetWorld = {
      x: lerp(midpoint.x, this.camera.focusX, focusFade),
      y: lerp(midpoint.y, this.camera.focusY, focusFade)
    };
    this.camera.targetX = clamp((ARENA_CENTER.x - targetWorld.x) * 0.18, -46, 46);
    this.camera.targetY = clamp((ARENA_CENTER.y - targetWorld.y) * 0.14, -38, 38);
    const ease = 1 - Math.pow(0.002, dt);
    this.camera.x += (this.camera.targetX - this.camera.x) * ease;
    this.camera.y += (this.camera.targetY - this.camera.y) * ease;
  }

  private drawFrame(t: number) {
    const ctx = this.ctx;
    const shakeX = this.shake > 0 ? Math.sin(t * 43) * this.shake * 14 : 0;
    const shakeY = this.shake > 0 ? Math.cos(t * 37) * this.shake * 10 : 0;
    const zoom = 1 + Math.min(0.055, this.zoomKick * 0.045);

    ctx.save();
    ctx.fillStyle = "#11100e";
    ctx.fillRect(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    ctx.translate(shakeX + this.camera.x, shakeY + this.camera.y);
    if (zoom > 1.0001) {
      const zoomX = CAPTURE_WIDTH / 2 - this.camera.x;
      const zoomY = ARENA_CENTER.y - this.camera.y;
      ctx.translate(zoomX, zoomY);
      ctx.scale(zoom, zoom);
      ctx.translate(-zoomX, -zoomY);
    }
    this.drawBackground(ctx, t);
    this.drawArena(ctx, t);
    this.drawElectroNetwork(ctx, t);
    this.fields.forEach((field) => this.drawField(ctx, field, t));
    this.areas.forEach((area) => this.drawAreaAttack(ctx, area, t));
    this.drawEngagementTension(ctx, t);
    this.castTells.forEach((tell) => this.drawCastTell(ctx, tell, t));
    this.drawTrail(ctx, this.balls.left, t);
    this.drawTrail(ctx, this.balls.right, t);
    this.beams.forEach((beam) => this.drawBeam(ctx, beam, t));
    this.projectiles.forEach((projectile) => this.drawProjectile(ctx, projectile, t));
    this.particles.forEach((particle) => this.drawParticle(ctx, particle, t));
    this.damageNumbers.forEach((number) => this.drawDamageNumber(ctx, number, t));
    this.arcs.forEach((arc) => this.drawArcEffect(ctx, arc, t));
    this.rings.forEach((ring) => this.drawRing(ctx, ring, t));
    this.skillGlyphs.forEach((glyph) => this.drawSkillGlyph(ctx, glyph, t));
    this.dashGhosts.forEach((ghost) => this.drawDashGhost(ctx, ghost, t));
    this.drawMechanicAura(ctx, this.balls.left, t);
    this.drawMechanicAura(ctx, this.balls.right, t);
    this.drawBall(ctx, this.balls.left, t);
    this.drawBall(ctx, this.balls.right, t);
    ctx.restore();

    this.drawUi(t);
  }

  private drawBackground(ctx: CanvasRenderingContext2D, t: number) {
    const gradient = ctx.createLinearGradient(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    gradient.addColorStop(0, "#140f12");
    gradient.addColorStop(0.42, "#0d1719");
    gradient.addColorStop(1, "#181014");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);

    ctx.save();
    const leftAura = ctx.createRadialGradient(220, 720, 60, 220, 720, 620);
    leftAura.addColorStop(0, withAlpha(this.match.left.palette.secondary, 0.24));
    leftAura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = leftAura;
    ctx.fillRect(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    const rightAura = ctx.createRadialGradient(860, 1060, 60, 860, 1060, 620);
    rightAura.addColorStop(0, withAlpha(this.match.right.palette.secondary, 0.22));
    rightAura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rightAura;
    ctx.fillRect(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = "#f1d38a";
    ctx.lineWidth = 1;
    const offset = (t * 22) % 56;
    for (let x = -56 + offset; x < CAPTURE_WIDTH + 56; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 380);
      ctx.lineTo(x - 245, 1450);
      ctx.stroke();
    }
    ctx.strokeStyle = "#3af0cf";
    ctx.globalAlpha = 0.10;
    for (let y = 410; y < 1440; y += 54) {
      ctx.beginPath();
      ctx.moveTo(90, y);
      ctx.lineTo(CAPTURE_WIDTH - 90, y + Math.sin(t + y * 0.01) * 8);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 18; i += 1) {
      const angle = i * 1.91;
      const x = CAPTURE_WIDTH / 2 + Math.sin(t * 0.34 + angle) * 470;
      const y = 930 + Math.cos(t * 0.27 + angle * 1.4) * 640;
      ctx.beginPath();
      ctx.arc(x, y, 1.4 + (i % 4), 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? "#37f0cf" : "#ffd166";
      ctx.fill();
    }
    ctx.restore();
  }

  private drawArena(ctx: CanvasRenderingContext2D, t: number) {
    ctx.save();
    ctx.translate(ARENA_CENTER.x, ARENA_CENTER.y);
    const pressure = this.engagementCharge;
    const clutch = this.finalPressure;
    const floor = ctx.createRadialGradient(0, 0, 120, 0, 0, ARENA_RADIUS + 40);
    floor.addColorStop(0, "#25211b");
    floor.addColorStop(0.68, "#171716");
    floor.addColorStop(1, "#0b0b0b");
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS + 26, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.36)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = floor;
    ctx.fill();

    ctx.lineWidth = 12;
    ctx.strokeStyle = "#f1c15b";
    ctx.stroke();
    ctx.shadowColor = "#37f0cf";
    ctx.shadowBlur = 18 + pressure * 18;
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(55,240,207,${0.72 + pressure * 0.18})`;
    ctx.setLineDash([18, 18]);
    ctx.lineDashOffset = -t * (44 + pressure * 58 + clutch * 96);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    if (pressure > 0.03 || clutch > 0.03) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = Math.max(pressure, clutch * 0.88);
      for (let i = 0; i < 3; i += 1) {
        const radius = ARENA_RADIUS + 18 - i * 38 - clutch * 34 - Math.sin(t * (2.2 + i * 0.4 + clutch * 2)) * (8 + clutch * 8);
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 ? `rgba(255,209,102,${0.18 + clutch * 0.16})` : `rgba(55,240,207,${0.20 + clutch * 0.12})`;
        ctx.lineWidth = 3 + i + clutch * 3;
        ctx.stroke();
      }
      ctx.restore();
    }

    for (let i = 0; i < 24; i += 1) {
      const angle = (i / 24) * Math.PI * 2 + t * 0.02;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 86, Math.sin(angle) * 86);
      ctx.lineTo(Math.cos(angle) * (ARENA_RADIUS - 24), Math.sin(angle) * (ARENA_RADIUS - 24));
      ctx.strokeStyle = i % 2 ? "rgba(255,209,102,0.18)" : "rgba(55,240,207,0.16)";
      ctx.lineWidth = i % 2 ? 2 : 1;
      ctx.stroke();
    }

    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, 140 + i * 78 + Math.sin(t * 1.8 + i) * 6, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 ? "rgba(255,209,102,0.13)" : "rgba(55,240,207,0.12)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 68 + Math.sin(t * 4) * 3, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,74,47,0.30)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.26)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  private drawField(ctx: CanvasRenderingContext2D, field: ForceField, t: number) {
    const age = t - field.born;
    const p = clamp(age / field.life, 0, 1);
    const alpha = Math.sin(p * Math.PI);
    const radius = field.radius * (0.82 + 0.2 * p);
    ctx.save();
    ctx.translate(field.x, field.y);
    ctx.globalAlpha = alpha;
    const gradient = ctx.createRadialGradient(0, 0, 12, 0, 0, radius);
    gradient.addColorStop(0, withAlpha(field.color, 0.28));
    gradient.addColorStop(0.68, withAlpha(field.color, 0.10));
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.rotate((field.owner === "left" ? 1 : -1) * t * (field.kind === "storm" ? 1.2 : 0.45));
    ctx.strokeStyle = field.color;
    ctx.lineWidth = field.kind === "pull" ? 7 : 5;
    ctx.setLineDash(field.kind === "slow" ? [18, 16] : [30, 18]);
    ctx.lineDashOffset = -t * 70;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawElectroNetwork(ctx: CanvasRenderingContext2D, t: number) {
    const activeNodes = this.electroNodes.filter((node) => t - node.born >= 0);
    if (activeNodes.length === 0) {
      return;
    }
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const side of ["left", "right"] as Side[]) {
      const nodes = activeNodes.filter((node) => node.owner === side);
      if (nodes.length === 0) {
        continue;
      }
      const fighter = this.getBall(side).fighter;
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          this.drawElectroLine(ctx, nodes[i], nodes[j], fighter, t, nodes.length);
        }
      }
      nodes.forEach((node, index) => this.drawElectroNode(ctx, node, fighter, t, index));
    }
    ctx.restore();
  }

  private drawElectroLine(ctx: CanvasRenderingContext2D, from: ElectroNode, to: ElectroNode, fighter: Fighter, t: number, nodeCount: number) {
    const ageAlpha = Math.min(
      clamp((t - from.born) / 0.28, 0, 1),
      clamp((t - to.born) / 0.28, 0, 1)
    );
    if (ageAlpha <= 0) {
      return;
    }
    const pulse = 0.58 + Math.sin(t * 9 + from.pulse + to.pulse) * 0.18;
    ctx.save();
    ctx.globalAlpha = ageAlpha * (0.32 + nodeCount * 0.045);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = fighter.palette.secondary;
    ctx.shadowBlur = 24 + nodeCount * 3;
    ctx.strokeStyle = fighter.palette.secondary;
    ctx.lineWidth = (5 + nodeCount * 0.9) * pulse;
    ctx.setLineDash([24, 18]);
    ctx.lineDashOffset = -t * (130 + nodeCount * 18);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    const midX = (from.x + to.x) / 2 + Math.sin(t * 3.2 + from.pulse) * 18;
    const midY = (from.y + to.y) / 2 + Math.cos(t * 2.8 + to.pulse) * 18;
    ctx.quadraticCurveTo(midX, midY, to.x, to.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = ageAlpha * 0.72;
    ctx.strokeStyle = "#fff7ad";
    ctx.lineWidth = 1.6 + nodeCount * 0.25;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo(midX, midY, to.x, to.y);
    ctx.stroke();
    ctx.restore();
  }

  private drawElectroNode(ctx: CanvasRenderingContext2D, node: ElectroNode, fighter: Fighter, t: number, index: number) {
    const age = t - node.born;
    const alpha = clamp(age / 0.22, 0, 1);
    const pulse = 1 + Math.sin(t * 8 + node.pulse) * 0.12;
    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.globalAlpha = alpha;
    ctx.shadowColor = fighter.palette.glow;
    ctx.shadowBlur = 28;
    const gradient = ctx.createRadialGradient(0, 0, 4, 0, 0, 58 * pulse);
    gradient.addColorStop(0, withAlpha("#fff7ad", 0.46));
    gradient.addColorStop(0.42, withAlpha(fighter.palette.secondary, 0.26));
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, 62 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(t * (node.owner === "left" ? 1 : -1) * 1.6 + index);
    ctx.strokeStyle = fighter.palette.secondary;
    ctx.lineWidth = 4;
    ctx.setLineDash([18, 10]);
    ctx.lineDashOffset = -t * 72;
    ctx.beginPath();
    ctx.arc(0, 0, 31 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fff7ad";
    ctx.beginPath();
    ctx.arc(0, 0, 7 + Math.sin(t * 11 + node.pulse) * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawEngagementTension(ctx: CanvasRenderingContext2D, t: number) {
    if (this.engagementCharge <= 0.04 || this.result) {
      return;
    }
    const left = this.balls.left;
    const right = this.balls.right;
    const dx = right.x - left.x;
    const dy = right.y - left.y;
    const distance = Math.hypot(dx, dy);
    if (distance < left.r + right.r + 56) {
      return;
    }
    const nx = dx / distance;
    const ny = dy / distance;
    const start = { x: left.x + nx * (left.r + 18), y: left.y + ny * (left.r + 18) };
    const end = { x: right.x - nx * (right.r + 18), y: right.y - ny * (right.r + 18) };
    const pressure = this.engagementCharge;
    const pulse = 0.64 + Math.sin(t * 7.2) * 0.18;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = pressure * 0.42;
    ctx.strokeStyle = "#fff2d1";
    ctx.shadowColor = "#fff2d1";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4 + pressure * 5;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(
      ARENA_CENTER.x + Math.sin(t * 2.4) * 32,
      ARENA_CENTER.y + Math.cos(t * 2.1) * 26,
      end.x,
      end.y
    );
    ctx.stroke();

    ctx.globalAlpha = pressure * 0.72;
    ctx.setLineDash([28, 34]);
    ctx.lineDashOffset = -t * (120 + pressure * 180);
    ctx.strokeStyle = left.fighter.palette.glow;
    ctx.lineWidth = 2 + pressure * 3;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.strokeStyle = right.fighter.palette.glow;
    ctx.lineDashOffset = t * (130 + pressure * 160);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 5; i += 1) {
      const p = (i / 5 + t * (0.42 + pressure * 0.18)) % 1;
      const wobble = Math.sin((p + t * 0.5) * Math.PI * 2) * 18 * pressure;
      const x = lerp(start.x, end.x, p) + -ny * wobble;
      const y = lerp(start.y, end.y, p) + nx * wobble;
      ctx.beginPath();
      ctx.arc(x, y, 3 + pressure * 6 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? left.fighter.palette.secondary : right.fighter.palette.secondary;
      ctx.fill();
    }
    ctx.restore();
  }

  private drawCastTell(ctx: CanvasRenderingContext2D, tell: CastTell, t: number) {
    const actor = this.getBall(tell.side);
    const target = this.getBall(this.opponent(tell.side));
    const windup = Math.max(0.05, tell.resolveAt - tell.born);
    const age = Math.max(0, t - tell.born);
    const p = tell.resolved ? 1 : clamp(age / windup, 0, 1);
    const fade = tell.resolved ? clamp(1 - (t - tell.resolveAt) / 0.28, 0, 1) : 1;
    if (fade <= 0) {
      return;
    }
    const color = skillVfxColor(tell.skill, actor.fighter.palette.secondary);
    const aim = tell.skill.mode === "self" ? actor : tell.aim;
    const toAim = this.normalize({ x: aim.x - actor.x, y: aim.y - actor.y });
    const sideNormal = { x: -toAim.y, y: toAim.x };

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = fade * (0.34 + p * 0.52);
    ctx.shadowColor = color;
    ctx.shadowBlur = 18 + p * 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = color;
    ctx.fillStyle = color;

    if (tell.skill.mode === "projectile") {
      const start = { x: actor.x + toAim.x * (actor.r + 20), y: actor.y + toAim.y * (actor.r + 20) };
      const end = { x: actor.x + toAim.x * (170 + p * 260), y: actor.y + toAim.y * (170 + p * 260) };
      ctx.lineWidth = 2 + p * 5;
      ctx.setLineDash([18, 22]);
      ctx.lineDashOffset = -t * 140;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(start.x + toAim.x * 42, start.y + toAim.y * 42, 13 + p * 12, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i += 1) {
        const q = (i / 3 + t * 1.7) % 1;
        ctx.beginPath();
        ctx.arc(lerp(start.x, end.x, q), lerp(start.y, end.y, q), 3 + p * 4, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? "#fff6d8" : color;
        ctx.fill();
      }
      ctx.save();
      ctx.translate(start.x + toAim.x * (82 + p * 76), start.y + toAim.y * (82 + p * 76));
      ctx.rotate(Math.atan2(toAim.y, toAim.x));
      if (tell.skill.name === "蜂牙之舞·真靡") {
        ctx.scale(0.9 + p * 0.25, 0.9 + p * 0.25);
        this.drawBeeGlyph(ctx, {
          kind: "bee",
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          angle: 0,
          scale: 1,
          color: "#f472b6",
          secondary: "#fef08a",
          born: tell.born,
          life: windup
        });
      } else if (tell.skill.name === "无形剑斩" || tell.skill.name === "誓约胜利之剑") {
        ctx.scale(tell.skill.name === "誓约胜利之剑" ? 1.45 + p * 0.55 : 0.9 + p * 0.18, tell.skill.name === "誓约胜利之剑" ? 1.45 + p * 0.55 : 0.9 + p * 0.18);
        this.drawSwordGlyph(ctx, {
          kind: tell.skill.name === "誓约胜利之剑" ? "sword" : "wind-sword",
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          angle: 0,
          scale: 1,
          color: tell.skill.name === "誓约胜利之剑" ? "#f2d46b" : "#dbeafe",
          secondary: tell.skill.name === "誓约胜利之剑" ? "#fff6d8" : "#8fc7ff",
          born: tell.born,
          life: windup
        });
      }
      ctx.restore();
    } else if (tell.skill.mode === "area") {
      const radius = tell.skill.radius ?? 180;
      ctx.translate(tell.aim.x, tell.aim.y);
      ctx.globalAlpha *= 0.82;
      ctx.lineWidth = 4 + p * 4;
      ctx.setLineDash([26, 18]);
      ctx.lineDashOffset = -t * (90 + p * 90);
      ctx.beginPath();
      ctx.arc(0, 0, radius * (1.18 - p * 0.28), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha *= 0.38;
      ctx.beginPath();
      ctx.arc(0, 0, radius * (0.22 + p * 0.55), 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 + t * 1.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.28, Math.sin(a) * radius * 0.28);
        ctx.lineTo(Math.cos(a) * radius * (0.68 + p * 0.2), Math.sin(a) * radius * (0.68 + p * 0.2));
        ctx.stroke();
      }
    } else if (tell.skill.mode === "self") {
      ctx.translate(actor.x, actor.y);
      ctx.lineWidth = 4 + p * 4;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, actor.r + 22 + i * 18 + Math.sin(t * 4 + i) * 4, p * Math.PI * 2 + i, p * Math.PI * 2 + i + Math.PI * 1.12);
        ctx.stroke();
      }
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2 - t * 2.2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (actor.r + 48), Math.sin(a) * (actor.r + 48), 4 + p * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (tell.skill.name === "蜻蛉之舞·复眼六角") {
        for (let i = 0; i < 6; i += 1) {
          const a = (i / 6) * Math.PI * 2 + t * 1.4;
          ctx.save();
          ctx.translate(Math.cos(a) * (actor.r + 58), Math.sin(a) * (actor.r + 58));
          ctx.rotate(a + Math.PI / 2);
          ctx.scale(0.75 + p * 0.24, 0.75 + p * 0.24);
          this.drawDragonflyGlyph(ctx, {
            kind: "dragonfly",
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            angle: 0,
            scale: 1,
            color: "#c084fc",
            secondary: "#a7f3d0",
            born: tell.born,
            life: windup
          }, t);
          ctx.restore();
        }
      } else if (tell.skill.name === "风王结界") {
        for (let i = 0; i < 4; i += 1) {
          const a = (i / 4) * Math.PI * 2 - t * 2.2;
          ctx.save();
          ctx.translate(Math.cos(a) * (actor.r + 54), Math.sin(a) * (actor.r + 54));
          ctx.rotate(a + Math.PI / 2);
          ctx.scale(0.65 + p * 0.18, 0.65 + p * 0.18);
          this.drawSwordGlyph(ctx, {
            kind: "wind-sword",
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            angle: 0,
            scale: 1,
            color: "#dbeafe",
            secondary: "#8fc7ff",
            born: tell.born,
            life: windup
          });
          ctx.restore();
        }
      }
    } else {
      const start = { x: actor.x + toAim.x * (actor.r + 14), y: actor.y + toAim.y * (actor.r + 14) };
      const end = {
        x: lerp(actor.x, target.x, 0.72) + sideNormal.x * Math.sin(t * 5.2) * 18,
        y: lerp(actor.y, target.y, 0.72) + sideNormal.y * Math.sin(t * 5.2) * 18
      };
      ctx.lineWidth = 5 + p * 6;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.quadraticCurveTo(
        lerp(start.x, end.x, 0.52) + sideNormal.x * 62,
        lerp(start.y, end.y, 0.52) + sideNormal.y * 62,
        end.x,
        end.y
      );
      ctx.stroke();
      ctx.globalAlpha *= 0.62;
      ctx.beginPath();
      ctx.moveTo(end.x + sideNormal.x * 34, end.y + sideNormal.y * 34);
      ctx.lineTo(end.x - sideNormal.x * 34, end.y - sideNormal.y * 34);
      ctx.strokeStyle = "#fff6d8";
      ctx.lineWidth = 3 + p * 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawAreaAttack(ctx: CanvasRenderingContext2D, area: AreaAttack, t: number) {
    const owner = this.getBall(area.owner);
    const p = clamp((t - area.born) / Math.max(0.01, area.detonateAt - area.born), 0, 1);
    const color = skillVfxColor(area.skill, owner.fighter.palette.secondary);
    ctx.save();
    ctx.translate(area.x, area.y);
    ctx.globalAlpha = area.resolved ? clamp(1 - (t - area.detonateAt) / 0.5, 0, 1) : 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.setLineDash([18, 14]);
    ctx.lineDashOffset = -t * (area.skill.kind === "storm" ? 115 : 60);
    ctx.beginPath();
    ctx.arc(0, 0, area.radius * (0.45 + p * 0.55), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = withAlpha(color, area.resolved ? 0.18 : 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, area.radius * (0.45 + p * 0.55), 0, Math.PI * 2);
    ctx.fill();
    this.drawAreaSignature(ctx, area, p, t, color);
    ctx.restore();
  }

  private drawAreaSignature(ctx: CanvasRenderingContext2D, area: AreaAttack, p: number, t: number, color: string) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    if (area.skill.kind === "burn") {
      ctx.globalAlpha = 0.35 + p * 0.32;
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * Math.PI * 2 + Math.sin(t * 3 + i) * 0.18;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * area.radius * 0.34, Math.sin(a) * area.radius * 0.34, 12 + p * 22 + Math.sin(t * 8 + i) * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (area.skill.kind === "ice") {
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 3 + p * 3;
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * area.radius * 0.16, Math.sin(a) * area.radius * 0.16);
        ctx.lineTo(Math.cos(a) * area.radius * (0.54 + p * 0.32), Math.sin(a) * area.radius * (0.54 + p * 0.32));
        ctx.stroke();
      }
    } else if (area.skill.kind === "storm") {
      ctx.globalAlpha = 0.46 + p * 0.2;
      ctx.lineWidth = 4;
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath();
        for (let j = 0; j < 20; j += 1) {
          const q = j / 19;
          const a = i * 1.25 + q * Math.PI * 1.5 + t * 2.1;
          const r = area.radius * (0.12 + q * (0.58 + p * 0.18));
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (j === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }
    } else if (area.skill.kind === "void") {
      ctx.globalAlpha = 0.48 + p * 0.22;
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, area.radius * (0.78 - p * 0.36 - i * 0.1), t * -2 + i, t * -2 + i + Math.PI * 1.4);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, area.radius * (0.16 + Math.sin(t * 5) * 0.025), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(20,8,34,0.62)";
      ctx.fill();
    }
    ctx.restore();
  }

  private drawTrail(ctx: CanvasRenderingContext2D, ball: AvatarBall, t: number) {
    if (ball.trail.length < 2) {
      return;
    }
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 1; i < ball.trail.length; i += 1) {
      const a = ball.trail[i - 1];
      const b = ball.trail[i];
      const age = t - b.t;
      const p = i / ball.trail.length;
      const alpha = clamp((1 - age / 2.2) * p, 0, 1);
      if (alpha <= 0) {
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = withAlpha(ball.fighter.palette.glow, alpha * 0.38);
      ctx.lineWidth = 12 + p * 22;
      ctx.shadowColor = ball.fighter.palette.glow;
      ctx.shadowBlur = 22;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = withAlpha(ball.fighter.palette.secondary, alpha * 0.82);
      ctx.lineWidth = 3 + p * 9;
      ctx.shadowColor = ball.fighter.palette.glow;
      ctx.shadowBlur = 12;
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4 + p * 7, 0, Math.PI * 2);
        ctx.fillStyle = withAlpha(ball.fighter.palette.primary, alpha * 0.65);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawMechanicAura(ctx: CanvasRenderingContext2D, ball: AvatarBall, t: number) {
    const mechanic = this.mechanics[ball.side];
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.globalCompositeOperation = "screen";

    if (mechanic.poisonStacks > 0) {
      const stacks = mechanic.poisonStacks;
      ctx.shadowColor = "#d946ef";
      ctx.shadowBlur = 20;
      ctx.strokeStyle = withAlpha("#d946ef", 0.5 + Math.min(0.34, stacks * 0.04));
      ctx.lineWidth = 2 + Math.min(8, stacks);
      ctx.setLineDash([10, 9]);
      ctx.lineDashOffset = -t * (36 + stacks * 7);
      ctx.beginPath();
      ctx.arc(0, 0, ball.r + 16 + stacks * 5 + Math.sin(t * 8) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const visibleStacks = Math.min(18, stacks);
      for (let i = 0; i < visibleStacks; i += 1) {
        const angle = (i / visibleStacks) * Math.PI * 2 + t * 1.8;
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * (ball.r + 24), Math.sin(angle) * (ball.r + 24), 4 + (i % 3), 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? "#f0abfc" : "#d946ef";
        ctx.fill();
      }
    }

    if (mechanic.mitsuriRendStacks > 0) {
      const stacks = mechanic.mitsuriRendStacks;
      const visibleStacks = Math.min(20, stacks);
      const pulse = 1 + Math.sin(t * 7.5) * 0.045;
      ctx.shadowColor = "#fb7185";
      ctx.shadowBlur = 22;
      ctx.strokeStyle = withAlpha("#fb7185", 0.4 + Math.min(0.32, stacks * 0.025));
      ctx.lineWidth = 3 + Math.min(7, stacks * 0.45);
      ctx.setLineDash([16, 8]);
      ctx.lineDashOffset = -t * (44 + Math.min(80, stacks * 4));
      ctx.beginPath();
      ctx.arc(0, 0, (ball.r + 20 + Math.min(72, stacks * 4)) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < visibleStacks; i += 1) {
        const angle = (i / visibleStacks) * Math.PI * 2 + t * 1.35;
        const inner = ball.r + 16 + (i % 4) * 5;
        const outer = inner + 34 + Math.min(24, stacks);
        ctx.strokeStyle = i % 2 ? "#a7f3d0" : "#fb7185";
        ctx.lineWidth = 3 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle - 0.12) * inner, Math.sin(angle - 0.12) * inner);
        ctx.quadraticCurveTo(Math.cos(angle) * (outer + 18), Math.sin(angle) * (outer + 18), Math.cos(angle + 0.16) * outer, Math.sin(angle + 0.16) * outer);
        ctx.stroke();
      }
    }

    if (ball.fighter.mechanic === "love-breath") {
      const cherished = this.isMitsuriCherished(ball.side);
      const frenzied = this.isMitsuriFrenzied(ball.side);
      if (cherished || frenzied) {
        const color = frenzied ? "#fb7185" : "#a7f3d0";
        const secondary = frenzied ? "#fecdd3" : "#fb7185";
        ctx.shadowColor = color;
        ctx.shadowBlur = frenzied ? 28 : 20;
        ctx.strokeStyle = withAlpha(color, frenzied ? 0.62 : 0.44);
        ctx.lineWidth = frenzied ? 7 : 4;
        for (let i = 0; i < (frenzied ? 5 : 3); i += 1) {
          ctx.beginPath();
          ctx.arc(0, 0, ball.r + 18 + i * 12, t * (2.1 + i * 0.2) + i, t * (2.1 + i * 0.2) + i + Math.PI * (frenzied ? 0.72 : 0.48));
          ctx.stroke();
        }
        ctx.fillStyle = withAlpha(secondary, frenzied ? 0.18 : 0.12);
        ctx.beginPath();
        ctx.arc(0, 0, ball.r + 20 + Math.sin(t * 8) * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (mechanic.swordCharge > 0 && ball.fighter.mechanic !== "railgun") {
      const charge = Math.min(SWORD_CHARGE_VISUAL_CAP, mechanic.swordCharge);
      ctx.shadowColor = "#fff6d8";
      ctx.shadowBlur = 20;
      ctx.strokeStyle = withAlpha("#fff6d8", 0.36 + charge * 0.055);
      ctx.lineWidth = 4 + Math.min(8, charge);
      for (let i = 0; i < charge; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, ball.r + 16 + i * 9, -Math.PI / 2 + t * 1.2 + i * 0.26, Math.PI * 0.32 + t * 1.2 + i * 0.26);
        ctx.stroke();
      }
    }

    if (ball.fighter.mechanic === "railgun") {
      const nodeCount = this.activeRailgunNodes(t, ball.side).length;
      if (nodeCount > 0 || mechanic.railgunIronSandUntil > t || mechanic.railgunElectrifiedUntil > t) {
        const intensity = Math.max(nodeCount / RAILGUN_NODE_MAX, mechanic.railgunElectrifiedUntil > t ? 0.42 : 0);
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 24;
        ctx.strokeStyle = withAlpha("#38bdf8", 0.24 + intensity * 0.44);
        ctx.lineWidth = 3 + intensity * 6;
        ctx.setLineDash([16, 10]);
        ctx.lineDashOffset = -t * (52 + nodeCount * 8);
        ctx.beginPath();
        ctx.arc(0, 0, ball.r + 18 + nodeCount * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = withAlpha("#facc15", 0.28 + intensity * 0.36);
        for (let i = 0; i < Math.max(1, nodeCount); i += 1) {
          ctx.beginPath();
          ctx.arc(0, 0, ball.r + 30 + i * 8, t * 1.8 + i, t * 1.8 + i + Math.PI * 0.36);
          ctx.stroke();
        }
      }
    }

    if (ball.fighter.mechanic === "spirit-blade") {
      if (mechanic.murasameReleased) {
        const missingHpRatio = 1 - this.state[ball.side].hp / Math.max(1, ball.fighter.hp);
        const pulse = 1 + Math.sin(t * 8) * 0.08;
        ctx.shadowColor = "#bbf7d0";
        ctx.shadowBlur = 26;
        ctx.strokeStyle = withAlpha("#f8fafc", 0.58 + missingHpRatio * 0.24);
        ctx.lineWidth = 5 + missingHpRatio * 7;
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.arc(0, 0, (ball.r + 18 + i * 13) * pulse, t * (1.8 + i * 0.18) + i, t * (1.8 + i * 0.18) + i + Math.PI * 0.76);
          ctx.stroke();
        }
      } else if (mechanic.murasamePower > 0) {
        const powerRatio = mechanic.murasamePower / MURASAME_POWER_MAX;
        ctx.shadowColor = "#bbf7d0";
        ctx.shadowBlur = 18;
        ctx.strokeStyle = withAlpha("#bbf7d0", 0.24 + powerRatio * 0.46);
        ctx.lineWidth = 3 + powerRatio * 7;
        ctx.beginPath();
        ctx.arc(0, 0, ball.r + 18 + powerRatio * 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * powerRatio);
        ctx.stroke();
        ctx.strokeStyle = withAlpha("#f8fafc", 0.22 + powerRatio * 0.36);
        ctx.setLineDash([12, 8]);
        ctx.lineDashOffset = -t * 42;
        ctx.beginPath();
        ctx.arc(0, 0, ball.r + 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    ctx.restore();
  }

  private drawBall(ctx: CanvasRenderingContext2D, ball: AvatarBall, t: number) {
    const frozen = ball.frozenUntil > t;
    const shielded = ball.shieldUntil > t;
    const countering = ball.counterUntil > t;
    const squash = ball.squash * 0.09;
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.spin * 0.035);
    ctx.scale(1 + squash, 1 - squash);

    ctx.shadowColor = ball.fighter.palette.glow;
    ctx.shadowBlur = shielded ? 34 : frozen ? 24 : 20;
    ctx.beginPath();
    ctx.arc(0, 0, ball.r + (shielded ? 14 : 7), 0, Math.PI * 2);
    ctx.fillStyle = withAlpha(ball.fighter.palette.glow, shielded ? 0.26 : 0.16);
    ctx.fill();

    ctx.shadowBlur = 0;
    const shell = ctx.createRadialGradient(-ball.r * 0.32, -ball.r * 0.42, ball.r * 0.14, 0, 0, ball.r * 1.08);
    shell.addColorStop(0, "#fff9eb");
    shell.addColorStop(0.18, ball.fighter.palette.secondary);
    shell.addColorStop(0.58, ball.fighter.palette.primary);
    shell.addColorStop(1, ball.fighter.palette.dark);
    ctx.beginPath();
    ctx.arc(0, 0, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = shell;
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, ball.r - 8, 0, Math.PI * 2);
    ctx.clip();
    this.drawAnimeAvatar(ctx, ball.fighter, ball.r, frozen);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, ball.r - 4, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.72)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, ball.r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = ball.fighter.palette.secondary;
    ctx.lineWidth = shielded ? 8 : countering ? 7 : 5;
    ctx.stroke();

    if (countering) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.rotate(-t * 5.5);
      ctx.strokeStyle = "#fff6d8";
      ctx.shadowColor = "#fff6d8";
      ctx.shadowBlur = 22;
      ctx.lineWidth = 5;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(0, 0, ball.r + 18 + i * 9, i * 1.2, i * 1.2 + Math.PI * 0.9);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (ball.activeSkill && this.rolls[ball.side] && t - this.rolls[ball.side]!.born < 2.3) {
      this.drawSkillBadge(ctx, ball.activeSkill, ball.fighter);
    }
    ctx.restore();
  }

  private drawAnimeAvatar(ctx: CanvasRenderingContext2D, fighter: Fighter, radius: number, frozen: boolean) {
    const avatar = fighter.avatar;
    const bg = ctx.createLinearGradient(0, -radius, 0, radius);
    bg.addColorStop(0, withAlpha(fighter.palette.secondary, 0.42));
    bg.addColorStop(1, withAlpha(fighter.palette.dark, 0.92));
    ctx.fillStyle = bg;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

    if (this.drawAvatarImage(ctx, fighter, radius, frozen)) {
      return;
    }

    ctx.fillStyle = avatar.outfit;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.72, radius);
    ctx.quadraticCurveTo(0, radius * 0.2, radius * 0.72, radius);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = avatar.face;
    ctx.beginPath();
    ctx.ellipse(0, 4, radius * 0.54, radius * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = avatar.hairShadow;
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.26, radius * 0.64, radius * 0.46, 0, Math.PI, 0);
    ctx.lineTo(radius * 0.56, radius * 0.12);
    ctx.quadraticCurveTo(radius * 0.24, -radius * 0.1, 0, radius * 0.12);
    ctx.quadraticCurveTo(-radius * 0.22, -radius * 0.04, -radius * 0.58, radius * 0.14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = avatar.hair;
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.34, radius * 0.68, radius * 0.42, 0, Math.PI, 0);
    ctx.quadraticCurveTo(radius * 0.56, radius * 0.08, radius * 0.2, -radius * 0.02);
    ctx.quadraticCurveTo(radius * 0.02, radius * 0.16, -radius * 0.18, -radius * 0.02);
    ctx.quadraticCurveTo(-radius * 0.42, radius * 0.14, -radius * 0.62, radius * 0.05);
    ctx.closePath();
    ctx.fill();

    if (avatar.accessory === "halfice") {
      ctx.fillStyle = "#c9f8ff";
      ctx.fillRect(-radius * 0.02, -radius * 0.78, radius * 0.58, radius * 0.72);
      ctx.fillStyle = "#c73634";
      ctx.fillRect(-radius * 0.58, -radius * 0.78, radius * 0.56, radius * 0.72);
    }

    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      const x = i * radius * 0.17;
      ctx.moveTo(x - radius * 0.12, -radius * 0.42);
      ctx.quadraticCurveTo(x, -radius * 0.08 + Math.abs(i) * 2, x + radius * 0.09, radius * 0.02);
      ctx.quadraticCurveTo(x - radius * 0.02, -radius * 0.02, x - radius * 0.12, -radius * 0.42);
      ctx.fillStyle = i % 2 ? avatar.hairShadow : avatar.hair;
      ctx.fill();
    }

    this.drawEye(ctx, -radius * 0.23, radius * 0.03, avatar.eyes, frozen);
    this.drawEye(ctx, radius * 0.23, radius * 0.03, avatar.eyes, frozen);

    ctx.strokeStyle = "rgba(102,45,38,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.12, radius * 0.32);
    ctx.quadraticCurveTo(0, radius * 0.39, radius * 0.14, radius * 0.32);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.42)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.45, radius * 0.72);
    ctx.lineTo(0, radius * 0.42);
    ctx.lineTo(radius * 0.45, radius * 0.72);
    ctx.stroke();

    this.drawAccessory(ctx, avatar.accessory, fighter, radius);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.ellipse(-radius * 0.26, -radius * 0.34, radius * 0.18, radius * 0.08, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawAvatarImage(ctx: CanvasRenderingContext2D, fighter: Fighter, radius: number, frozen: boolean) {
    const cache = this.ensureAvatarImage(fighter);
    const imageConfig = fighter.avatar.image;
    if (!cache || !imageConfig) {
      return false;
    }
    if (!cache.loaded || cache.failed || cache.image.naturalWidth <= 0 || cache.image.naturalHeight <= 0) {
      return false;
    }

    const { focusX, focusY, scale } = imageConfig;
    const image = cache.image;
    const drawWidth = radius * 2 * scale;
    const drawHeight = drawWidth * (image.naturalHeight / image.naturalWidth);
    const focusOffsetX = (focusX - 0.5) * drawWidth;
    const focusOffsetY = (focusY - 0.5) * drawHeight;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, -drawWidth / 2 - focusOffsetX, -drawHeight / 2 - focusOffsetY, drawWidth, drawHeight);

    if (frozen) {
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(185,248,255,0.30)";
      ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    }

    ctx.globalCompositeOperation = "source-over";
    const sheen = ctx.createLinearGradient(-radius, -radius, radius, radius);
    sheen.addColorStop(0, "rgba(255,255,255,0.32)");
    sheen.addColorStop(0.28, "rgba(255,255,255,0.04)");
    sheen.addColorStop(1, "rgba(0,0,0,0.16)");
    ctx.fillStyle = sheen;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    ctx.restore();
    return true;
  }

  private ensureAvatarImage(fighter: Fighter) {
    const src = fighter.avatar.image?.src;
    if (!src) {
      return undefined;
    }
    const cached = this.avatarImages.get(src);
    if (cached) {
      return cached;
    }

    const image = new Image();
    const entry: AvatarImageCache = { image, loaded: false, failed: false };
    image.onload = () => {
      entry.loaded = true;
    };
    image.onerror = () => {
      entry.failed = true;
    };
    image.src = src;
    this.avatarImages.set(src, entry);
    return entry;
  }

  private drawEye(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, frozen: boolean) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = frozen ? "#eaffff" : "#fff8f0";
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    const gradient = ctx.createLinearGradient(0, -15, 0, 15);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.45, color);
    gradient.addColorStop(1, "#101015");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 2, 8, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-3, -5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawAccessory(
    ctx: CanvasRenderingContext2D,
    accessory: Fighter["avatar"]["accessory"],
    fighter: Fighter,
    radius: number
  ) {
    ctx.save();
    ctx.translate(radius * 0.34, -radius * 0.44);
    ctx.strokeStyle = fighter.palette.secondary;
    ctx.fillStyle = fighter.palette.secondary;
    ctx.lineWidth = 4;
    if (accessory === "headband") {
      this.roundRect(ctx, -32, -12, 64, 24, 8);
      ctx.fillStyle = "#26354e";
      ctx.fill();
      ctx.strokeStyle = fighter.palette.secondary;
      ctx.stroke();
      ctx.fillStyle = "#c7d3df";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (accessory === "strawhat") {
      ctx.rotate(-0.2);
      ctx.fillStyle = "#f0c85a";
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#b82720";
      ctx.beginPath();
      ctx.moveTo(-25, 0);
      ctx.lineTo(25, 0);
      ctx.stroke();
    } else if (accessory === "blindfold") {
      ctx.fillStyle = "#101827";
      this.roundRect(ctx, -48, -8, 76, 20, 8);
      ctx.fill();
    } else if (accessory === "earrings") {
      ctx.strokeStyle = fighter.palette.secondary;
      ctx.beginPath();
      ctx.moveTo(-45, 8);
      ctx.lineTo(-45, 36);
      ctx.moveTo(8, 8);
      ctx.lineTo(8, 36);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-53, 36, 16, 18);
      ctx.fillRect(0, 36, 16, 18);
    } else if (accessory === "scarf") {
      ctx.fillStyle = fighter.palette.secondary;
      ctx.beginPath();
      ctx.moveTo(-56, 36);
      ctx.lineTo(18, 18);
      ctx.lineTo(28, 34);
      ctx.lineTo(-44, 56);
      ctx.closePath();
      ctx.fill();
    } else if (accessory === "aura") {
      ctx.strokeStyle = fighter.palette.glow;
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(-38 + i * 18, 32);
        ctx.lineTo(-20 + i * 14, -34);
        ctx.stroke();
      }
    } else if (accessory === "cape") {
      ctx.fillStyle = fighter.palette.secondary;
      ctx.beginPath();
      ctx.moveTo(-56, 24);
      ctx.lineTo(14, 16);
      ctx.lineTo(34, 58);
      ctx.lineTo(-48, 62);
      ctx.closePath();
      ctx.fill();
    } else if (accessory === "chainsaw") {
      ctx.strokeStyle = "#d9d9d9";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-42, -20);
      ctx.lineTo(34, 22);
      ctx.stroke();
      ctx.fillStyle = fighter.palette.secondary;
      ctx.beginPath();
      ctx.arc(36, 24, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (accessory === "sparkle") {
      ctx.fillStyle = fighter.palette.secondary;
      for (const point of [{ x: -34, y: -16 }, { x: 22, y: 26 }, { x: -14, y: 44 }]) {
        ctx.beginPath();
        ctx.moveTo(point.x, point.y - 14);
        ctx.lineTo(point.x + 8, point.y);
        ctx.lineTo(point.x, point.y + 14);
        ctx.lineTo(point.x - 8, point.y);
        ctx.closePath();
        ctx.fill();
      }
    } else if (accessory === "coin") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -4, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff7b0";
      ctx.stroke();
      ctx.strokeStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, -4, 30, -0.4, Math.PI * 1.35);
      ctx.stroke();
    } else if (accessory === "ribbon") {
      ctx.fillStyle = fighter.palette.secondary;
      ctx.beginPath();
      ctx.moveTo(-18, -6);
      ctx.lineTo(-54, -26);
      ctx.lineTo(-42, 10);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, -6);
      ctx.lineTo(42, -26);
      ctx.lineTo(30, 12);
      ctx.closePath();
      ctx.fill();
    } else if (accessory === "clock") {
      ctx.strokeStyle = fighter.palette.secondary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -18);
      ctx.moveTo(0, 0);
      ctx.lineTo(15, 8);
      ctx.stroke();
    } else if (accessory === "flower") {
      ctx.fillStyle = fighter.palette.secondary;
      for (let i = 0; i < 6; i += 1) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / 6);
        ctx.beginPath();
        ctx.ellipse(0, -18, 8, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "#fff7ed";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (accessory === "horn") {
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.moveTo(-24, -10);
      ctx.lineTo(-10, -54);
      ctx.lineTo(4, -8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = fighter.palette.secondary;
      ctx.stroke();
    } else if (accessory === "gear") {
      ctx.strokeStyle = fighter.palette.glow;
      ctx.lineWidth = 5;
      for (let i = 0; i < 6; i += 1) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / 6);
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(0, -20);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.stroke();
    } else if (accessory === "katana") {
      ctx.strokeStyle = fighter.palette.secondary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-48, 30);
      ctx.lineTo(40, -32);
      ctx.stroke();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, 10);
      ctx.lineTo(38, -31);
      ctx.stroke();
    } else if (accessory === "wand") {
      ctx.strokeStyle = fighter.palette.secondary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-34, 36);
      ctx.lineTo(24, -24);
      ctx.stroke();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const angle = -Math.PI / 2 + (Math.PI * 2 * i) / 5;
        const radiusStar = i % 2 === 0 ? 18 : 8;
        const x = 24 + Math.cos(angle) * radiusStar;
        const y = -24 + Math.sin(angle) * radiusStar;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = "#c9f8ff";
      ctx.beginPath();
      ctx.moveTo(-32, -10);
      ctx.lineTo(28, 28);
      ctx.stroke();
      ctx.strokeStyle = "#ff604a";
      ctx.beginPath();
      ctx.moveTo(-22, 24);
      ctx.lineTo(34, -16);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawSkillBadge(ctx: CanvasRenderingContext2D, skill: Skill, fighter: Fighter) {
    ctx.save();
    ctx.translate(0, -BALL_RADIUS - 34);
    ctx.shadowColor = fighter.palette.glow;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fillStyle = withAlpha(fighter.palette.secondary, 0.32);
    ctx.fill();
    ctx.strokeStyle = fighter.palette.secondary;
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2 + this.elapsed * 2.4;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * 34, Math.sin(angle) * 34, 4, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? fighter.palette.primary : "#fff6df";
      ctx.fill();
    }
    ctx.restore();
  }

  private drawProjectile(ctx: CanvasRenderingContext2D, projectile: Projectile, t: number) {
    if (t < projectile.born) {
      return;
    }
    const owner = this.getBall(projectile.owner);
    const color = skillVfxColor(projectile.skill, owner.fighter.palette.secondary);
    this.drawProjectileTrail(ctx, projectile, color, t);
    ctx.save();
    ctx.translate(projectile.x, projectile.y);
    ctx.rotate(Math.atan2(projectile.vy, projectile.vx));
    ctx.globalAlpha = clamp(1 - (t - projectile.born) / projectile.life, 0.28, 1);
    const isExcalibur = projectile.skill.name === "誓约胜利之剑";
    const isBeeNeedle = projectile.skill.name === "蜂牙之舞·真靡";
    const isInvisibleSlash = projectile.skill.name === "无形剑斩";
    const isRailgun = projectile.skill.name === "超电磁炮";
    const isTimeBullet = projectile.skill.name.includes("刻刻帝") || projectile.skill.name.includes("十二之弹");
    const isHopeArrow = projectile.skill.name === "希望之箭";
    const isFlowerHand = projectile.skill.name === "二轮花·掌握";
    const isMace = projectile.skill.name === "流星锤·碎击";
    ctx.shadowColor = isExcalibur ? "#fff6d8" : isRailgun ? "#38bdf8" : color;
    ctx.shadowBlur = isExcalibur || isRailgun ? 42 : projectile.skill.kind === "void" ? 34 : projectile.skill.kind === "burn" ? 28 : 20;
    ctx.fillStyle = color;
    ctx.beginPath();
    if (isExcalibur) {
      const age = t - projectile.born;
      const length = 150 + age * 220;
      ctx.fillStyle = "#fff6d8";
      ctx.ellipse(0, 0, length, projectile.radius * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(projectile.radius * 0.9, 0, length * 0.72, projectile.radius * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      this.drawSwordGlyph(ctx, {
        kind: "sword",
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        angle: 0,
        scale: 0.72,
        color: owner.fighter.palette.secondary,
        secondary: "#fff6d8",
        born: projectile.born,
        life: projectile.life
      });
    } else if (isBeeNeedle) {
      this.drawBeeGlyph(ctx, {
        kind: "bee",
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        angle: 0,
        scale: 1,
        color: "#f472b6",
        secondary: "#fef08a",
        born: projectile.born,
        life: projectile.life
      });
    } else if (isInvisibleSlash) {
      this.drawSwordGlyph(ctx, {
        kind: "wind-sword",
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        angle: 0,
        scale: 0.74,
        color: "#dbeafe",
        secondary: "#8fc7ff",
        born: projectile.born,
        life: projectile.life
      });
    } else if (isRailgun) {
      ctx.fillStyle = "#38bdf8";
      ctx.ellipse(0, 0, projectile.radius * 2.4, projectile.radius * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(projectile.radius * 0.9, 0, projectile.radius * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff7b0";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-projectile.radius * 2.7, -projectile.radius * 0.5);
      ctx.lineTo(projectile.radius * 2.2, 0);
      ctx.lineTo(-projectile.radius * 2.7, projectile.radius * 0.5);
      ctx.stroke();
    } else if (isTimeBullet) {
      this.drawClockGlyph(ctx, projectile.radius * 1.35, color, t - projectile.born);
    } else if (isHopeArrow) {
      this.drawStarArrow(ctx, projectile.radius, color);
    } else if (isFlowerHand) {
      this.drawFlowerHandGlyph(ctx, projectile.radius, color);
    } else if (isMace) {
      this.drawMaceGlyph(ctx, projectile.radius, color);
    } else if (projectile.skill.kind === "ice") {
      ctx.moveTo(projectile.radius * 1.5, 0);
      ctx.lineTo(0, -projectile.radius * 0.9);
      ctx.lineTo(-projectile.radius * 1.25, 0);
      ctx.lineTo(0, projectile.radius * 0.9);
      ctx.closePath();
    } else if (projectile.skill.kind === "void") {
      ctx.arc(0, 0, projectile.radius * 0.94, 0, Math.PI * 2);
    } else if (projectile.skill.kind === "storm") {
      ctx.moveTo(projectile.radius * 1.55, 0);
      ctx.quadraticCurveTo(0, -projectile.radius * 1.1, -projectile.radius * 1.35, -projectile.radius * 0.3);
      ctx.quadraticCurveTo(-projectile.radius * 0.25, 0, -projectile.radius * 1.35, projectile.radius * 0.3);
      ctx.quadraticCurveTo(0, projectile.radius * 1.1, projectile.radius * 1.55, 0);
    } else {
      ctx.ellipse(0, 0, projectile.radius * 1.45, projectile.radius * 0.72, 0, 0, Math.PI * 2);
    }
    if (!isExcalibur && !isBeeNeedle && !isInvisibleSlash && !isRailgun && !isTimeBullet && !isHopeArrow && !isFlowerHand && !isMace) {
      ctx.fill();
      ctx.fillStyle = projectile.skill.kind === "void" ? "#140822" : "#fff6dc";
      ctx.beginPath();
      ctx.arc(projectile.radius * 0.26, -projectile.radius * 0.14, projectile.radius * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
    if (projectile.skill.kind === "burn" || projectile.skill.kind === "storm") {
      ctx.strokeStyle = "#fff6dc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-projectile.radius * 1.8, -projectile.radius * 0.58);
      ctx.quadraticCurveTo(-projectile.radius * 0.7, 0, -projectile.radius * 1.8, projectile.radius * 0.58);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawProjectileTrail(ctx: CanvasRenderingContext2D, projectile: Projectile, color: string, t: number) {
    if (projectile.trail.length < 2) {
      return;
    }
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = color;
    ctx.shadowBlur = projectile.skill.kind === "void" ? 24 : 16;
    for (let i = 1; i < projectile.trail.length; i += 1) {
      const a = projectile.trail[i - 1];
      const b = projectile.trail[i];
      const age = t - b.t;
      const p = i / projectile.trail.length;
      const alpha = clamp((1 - age / 0.62) * p, 0, 1);
      if (alpha <= 0) {
        continue;
      }
      ctx.globalAlpha = alpha * (projectile.skill.kind === "void" ? 0.78 : 0.58);
      ctx.strokeStyle = projectile.skill.kind === "ice" ? "#eaffff" : color;
      ctx.lineWidth = projectile.skill.kind === "storm" ? 8 + p * 10 : projectile.skill.kind === "burn" ? 10 + p * 12 : 5 + p * 8;
      ctx.beginPath();
      if (projectile.skill.kind === "storm") {
        const wobble = Math.sin(t * 10 + i + projectile.wave) * 10;
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) / 2 + wobble, (a.y + b.y) / 2 - wobble, b.x, b.y);
      } else {
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
      if (projectile.skill.kind === "void" && i % 3 === 0) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 5 + p * 8, 0, Math.PI * 2);
        ctx.fillStyle = "#140822";
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawClockGlyph(ctx: CanvasRenderingContext2D, radius: number, color: string, age: number) {
    ctx.save();
    ctx.rotate(age * 2.6);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i += 1) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 12);
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.lineTo(0, -radius * 0.78);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(radius * 0.72, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius * 0.58);
    ctx.stroke();
    ctx.restore();
  }

  private drawStarArrow(ctx: CanvasRenderingContext2D, radius: number, color: string) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(radius * 1.7, 0);
    ctx.lineTo(-radius * 0.7, -radius * 0.58);
    ctx.lineTo(-radius * 0.2, 0);
    ctx.lineTo(-radius * 0.7, radius * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff7ed";
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-radius * (0.6 + i * 0.38), 0, radius * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawFlowerHandGlyph(ctx: CanvasRenderingContext2D, radius: number, color: string) {
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(-radius * 0.6 + i * radius * 0.28, -radius * 0.22, radius * 0.16, radius * 0.42, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = withAlpha("#fff7ed", 0.72);
    ctx.beginPath();
    ctx.ellipse(radius * 0.45, radius * 0.08, radius * 0.72, radius * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawMaceGlyph(ctx: CanvasRenderingContext2D, radius: number, color: string) {
    ctx.save();
    ctx.strokeStyle = "#dbeafe";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-radius * 2.1, 0);
    ctx.lineTo(-radius * 0.35, 0);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(radius * 0.35, 0, radius * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#eef2ff";
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 8);
      ctx.beginPath();
      ctx.moveTo(radius * 0.68, 0);
      ctx.lineTo(radius * 1.05, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawSkillGlyph(ctx: CanvasRenderingContext2D, glyph: SkillGlyph, t: number) {
    const age = t - glyph.born;
    const p = clamp(age / glyph.life, 0, 1);
    const alpha = Math.sin(p * Math.PI);
    if (alpha <= 0) {
      return;
    }
    ctx.save();
    ctx.translate(glyph.x, glyph.y);
    ctx.rotate(glyph.angle + Math.sin(t * 8 + glyph.scale) * 0.08);
    ctx.scale(glyph.scale, glyph.scale);
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = alpha;
    ctx.shadowColor = glyph.secondary;
    ctx.shadowBlur = glyph.kind === "sword" ? 30 : 18;
    if (glyph.kind === "bee") {
      this.drawBeeGlyph(ctx, glyph);
    } else if (glyph.kind === "butterfly") {
      this.drawButterflyGlyph(ctx, glyph, t);
    } else if (glyph.kind === "dragonfly") {
      this.drawDragonflyGlyph(ctx, glyph, t);
    } else if (glyph.kind === "centipede") {
      this.drawCentipedeGlyph(ctx, glyph, t);
    } else if (glyph.kind === "heart") {
      this.drawHeartGlyph(ctx, glyph, t);
    } else {
      this.drawSwordGlyph(ctx, glyph);
    }
    ctx.restore();
  }

  private drawBeeGlyph(ctx: CanvasRenderingContext2D, glyph: SkillGlyph) {
    ctx.fillStyle = glyph.secondary;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = glyph.color;
    for (let i = -1; i <= 1; i += 1) {
      ctx.fillRect(-10 + i * 8, -8, 4, 16);
    }
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.beginPath();
    ctx.ellipse(-4, -13, 15, 7, -0.45, 0, Math.PI * 2);
    ctx.ellipse(-4, 13, 15, 7, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f5d0fe";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(48, 0);
    ctx.stroke();
    ctx.fillStyle = "#f5d0fe";
    ctx.beginPath();
    ctx.moveTo(54, 0);
    ctx.lineTo(40, -6);
    ctx.lineTo(40, 6);
    ctx.closePath();
    ctx.fill();
  }

  private drawButterflyGlyph(ctx: CanvasRenderingContext2D, glyph: SkillGlyph, t: number) {
    const flap = 0.82 + Math.sin(t * 18) * 0.18;
    ctx.fillStyle = withAlpha(glyph.color, 0.72);
    ctx.beginPath();
    ctx.ellipse(-8, -13, 20 * flap, 13, -0.62, 0, Math.PI * 2);
    ctx.ellipse(-8, 13, 20 * flap, 13, 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = withAlpha(glyph.secondary, 0.64);
    ctx.beginPath();
    ctx.ellipse(11, -9, 14 * flap, 9, 0.42, 0, Math.PI * 2);
    ctx.ellipse(11, 9, 14 * flap, 9, -0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f5d0fe";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();
  }

  private drawDragonflyGlyph(ctx: CanvasRenderingContext2D, glyph: SkillGlyph, t: number) {
    const shimmer = 0.8 + Math.sin(t * 14) * 0.2;
    ctx.strokeStyle = glyph.secondary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(34, 0);
    ctx.stroke();
    ctx.fillStyle = glyph.color;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-18 + i * 10, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = withAlpha("#e9d5ff", 0.62);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(-5, side * 12, 24 * shimmer, 7, side * 0.28, 0, Math.PI * 2);
      ctx.ellipse(14, side * 10, 22 * shimmer, 6, -side * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCentipedeGlyph(ctx: CanvasRenderingContext2D, glyph: SkillGlyph, t: number) {
    ctx.strokeStyle = glyph.secondary;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const x = -42 + i * 12;
      const y = Math.sin(t * 10 + i) * 5;
      ctx.fillStyle = i % 2 ? glyph.color : glyph.secondary;
      ctx.beginPath();
      ctx.ellipse(x, y, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x - 7, y - 13);
      ctx.moveTo(x, y + 5);
      ctx.lineTo(x - 7, y + 13);
      ctx.stroke();
    }
    ctx.strokeStyle = "#f5d0fe";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(68, 0);
    ctx.stroke();
  }

  private drawHeartGlyph(ctx: CanvasRenderingContext2D, glyph: SkillGlyph, t: number) {
    const beat = 1 + Math.sin(t * 16 + glyph.scale) * 0.08;
    ctx.scale(beat, beat);
    const gradient = ctx.createRadialGradient(-8, -10, 4, 0, 0, 34);
    gradient.addColorStop(0, "#fff1f2");
    gradient.addColorStop(0.48, glyph.color);
    gradient.addColorStop(1, glyph.secondary);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.bezierCurveTo(-40, 4, -34, -24, -10, -17);
    ctx.bezierCurveTo(-2, -15, 0, -7, 0, -7);
    ctx.bezierCurveTo(0, -7, 2, -15, 10, -17);
    ctx.bezierCurveTo(34, -24, 40, 4, 0, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#fff1f2";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  private drawSwordGlyph(ctx: CanvasRenderingContext2D, glyph: SkillGlyph) {
    const isGold = glyph.kind === "sword";
    const length = glyph.kind === "lance" ? 96 : isGold ? 118 : 78;
    const bladeWidth = isGold ? 13 : 8;
    const gradient = ctx.createLinearGradient(-length * 0.35, 0, length * 0.72, 0);
    gradient.addColorStop(0, withAlpha(glyph.secondary, 0.1));
    gradient.addColorStop(0.4, glyph.secondary);
    gradient.addColorStop(1, glyph.color);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(length * 0.72, 0);
    ctx.lineTo(length * 0.22, -bladeWidth);
    ctx.lineTo(-length * 0.38, -bladeWidth * 0.42);
    ctx.lineTo(-length * 0.38, bladeWidth * 0.42);
    ctx.lineTo(length * 0.22, bladeWidth);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isGold ? "#fff6d8" : glyph.secondary;
    ctx.lineWidth = isGold ? 4 : 3;
    ctx.stroke();
    ctx.fillStyle = isGold ? "#fff6d8" : "#dbeafe";
    ctx.fillRect(-length * 0.48, -bladeWidth * 1.25, 16, bladeWidth * 2.5);
    ctx.fillRect(-length * 0.62, -3, 30, 6);
    if (isGold) {
      ctx.globalAlpha *= 0.5;
      ctx.fillStyle = "#f2d46b";
      ctx.beginPath();
      ctx.ellipse(12, 0, length * 0.72, bladeWidth * 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawBeam(ctx: CanvasRenderingContext2D, beam: BeamEffect, t: number) {
    const age = t - beam.born;
    const alpha = clamp(1 - age / beam.life, 0, 1);
    if (beam.points.length < 2) {
      return;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = beam.color;
    ctx.lineWidth = beam.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = beam.color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(beam.points[0].x, beam.points[0].y);
    for (let i = 1; i < beam.points.length; i += 1) {
      ctx.lineTo(beam.points[i].x, beam.points[i].y);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawParticle(ctx: CanvasRenderingContext2D, particle: Particle, t: number) {
    const age = t - particle.born;
    const alpha = clamp(1 - age / particle.life, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius * (0.6 + alpha), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawDamageNumber(ctx: CanvasRenderingContext2D, number: DamageNumber, t: number) {
    const age = t - number.born;
    const p = clamp(age / number.life, 0, 1);
    const alpha = clamp(1 - p, 0, 1);
    const scale = number.critical ? 1.16 + (1 - p) * 0.22 : 1 + (1 - p) * 0.12;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(number.x, number.y);
    ctx.scale(scale, scale);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${number.critical ? 900 : 800} ${number.critical ? 52 : 40}px Arial, sans-serif`;
    ctx.lineWidth = number.critical ? 9 : 7;
    ctx.strokeStyle = "rgba(0,0,0,0.78)";
    ctx.shadowColor = number.color;
    ctx.shadowBlur = number.critical ? 18 : 12;
    ctx.strokeText(`-${number.value}`, 0, 0);
    ctx.fillStyle = number.color;
    ctx.fillText(`-${number.value}`, 0, 0);
    ctx.restore();
  }

  private drawRing(ctx: CanvasRenderingContext2D, ring: RingEffect, t: number) {
    const age = t - ring.born;
    const p = clamp(age / ring.life, 0, 1);
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.width * (1 - p * 0.5);
    ctx.shadowColor = ring.color;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.maxRadius * p, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawDashGhost(ctx: CanvasRenderingContext2D, ghost: DashGhost, t: number) {
    const age = t - ghost.born;
    const p = clamp(age / ghost.life, 0, 1);
    const alpha = (1 - p) * 0.38;
    if (alpha <= 0) {
      return;
    }
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = alpha;
    ctx.translate(ghost.x, ghost.y);
    ctx.rotate(ghost.angle);
    ctx.scale(1 + p * 0.28, 1 - p * 0.08);
    ctx.shadowColor = ghost.color;
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(0, 0, ghost.radius, 0, Math.PI * 2);
    ctx.fillStyle = withAlpha(ghost.color, 0.34);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, ghost.radius * 0.72, 0, Math.PI * 2);
    ctx.strokeStyle = withAlpha("#fff6d8", 0.48);
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  private drawUi(t: number) {
    const ctx = this.ctx;
    this.drawUiGradients(ctx);
    this.drawFighterHud(ctx, this.match.left, this.state.left, 54, 174, "left");
    this.drawFighterHud(ctx, this.match.right, this.state.right, CAPTURE_WIDTH - 454, 174, "right");
    this.drawSkillStrip(ctx, this.match.left, "left", 58, 326);
    this.drawSkillStrip(ctx, this.match.right, "right", CAPTURE_WIDTH - 402, 326);
    this.drawRollPanel(ctx, "left", 60, 430);
    this.drawRollPanel(ctx, "right", CAPTURE_WIDTH - 330, 430);
    this.drawFinalCharge(ctx, t);
    this.drawBottomBattleText(ctx, t);
    this.drawResult(ctx, t);
    this.drawVfxOverlay(ctx);
  }

  private drawUiGradients(ctx: CanvasRenderingContext2D) {
    const top = ctx.createLinearGradient(0, 0, 0, 360);
    top.addColorStop(0, "rgba(7,6,5,0.62)");
    top.addColorStop(1, "rgba(7,6,5,0)");
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, CAPTURE_WIDTH, 360);
    const bottom = ctx.createLinearGradient(0, CAPTURE_HEIGHT - 320, 0, CAPTURE_HEIGHT);
    bottom.addColorStop(0, "rgba(7,6,5,0)");
    bottom.addColorStop(1, "rgba(7,6,5,0.46)");
    ctx.fillStyle = bottom;
    ctx.fillRect(0, CAPTURE_HEIGHT - 320, CAPTURE_WIDTH, 320);
  }

  private drawFighterHud(
    ctx: CanvasRenderingContext2D,
    fighter: Fighter,
    state: FighterState,
    x: number,
    y: number,
    align: Side
  ) {
    const width = 400;
    const displayedHp = state.hp <= 0 ? 0 : state.displayedHp;
    const hpRatio = clamp(displayedHp / fighter.hp, 0, 1);
    const shieldRatio = clamp(state.shield / fighter.hp, 0, 1);
    const barX = x;
    const barY = y;
    const roll = this.rolls[align];
    const currentSkill = state.activeSkill?.name ?? roll?.skill.name ?? "等待掷骰";
    const mechanicText = this.mechanicHudText(align);
    const ball = this.getBall(align);
    ctx.save();
    ctx.globalAlpha = 0.9;
    const textAlign: CanvasTextAlign = align === "left" ? "left" : "right";
    const textX = align === "left" ? barX : barX + width;
    this.drawSafeHudText(ctx, fighter.name, textX, barY - 64, {
      align: textAlign,
      baseline: "top",
      font: "900 39px Arial, sans-serif",
      fill: fighter.palette.text,
      stroke: "rgba(0,0,0,0.62)",
      maxWidth: 380,
      shadow: fighter.palette.glow,
      shadowBlur: 14
    });
    this.drawSafeHudText(ctx, `${fighter.series} · ${fighter.title}`, textX, barY - 24, {
      align: textAlign,
      baseline: "top",
      font: "800 22px Arial, sans-serif",
      fill: "rgba(255,246,226,0.82)",
      stroke: "rgba(0,0,0,0.58)",
      maxWidth: 390
    });
    this.roundRect(ctx, barX, barY, width, 34, 17);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fill();
    this.roundRect(ctx, barX, barY, width * hpRatio, 34, 17);
    const gradient = ctx.createLinearGradient(barX, 0, barX + width, 0);
    gradient.addColorStop(0, fighter.palette.primary);
    gradient.addColorStop(1, fighter.palette.secondary);
    ctx.fillStyle = gradient;
    ctx.fill();
    if (state.shield > 0) {
      this.roundRect(ctx, barX, barY - 10, width * shieldRatio, 8, 4);
      ctx.fillStyle = "rgba(255,246,216,0.72)";
      ctx.fill();
      ctx.shadowColor = "#fff6d8";
      ctx.shadowBlur = 12;
      ctx.strokeStyle = "rgba(255,246,216,0.9)";
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, barX, barY - 10, width * shieldRatio, 8, 4);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.shadowColor = fighter.palette.glow;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = withAlpha(fighter.palette.secondary, 0.62);
    ctx.lineWidth = 2;
    this.roundRect(ctx, barX, barY, width, 34, 17);
    ctx.stroke();
    const shieldText = state.shield > 0 ? ` · 护盾 ${Math.ceil(state.shield)}` : "";
    this.drawSafeHudText(ctx, `${Math.ceil(displayedHp)} / ${fighter.hp} HP${shieldText}`, textX, barY + 46, {
      align: textAlign,
      baseline: "top",
      font: "900 26px Arial, sans-serif",
      fill: "#fff6df",
      stroke: "rgba(0,0,0,0.62)",
      maxWidth: 320
    });
    this.drawSafeHudText(ctx, currentSkill, textX, barY + 78, {
      align: textAlign,
      baseline: "top",
      font: "900 28px Arial, sans-serif",
      fill: fighter.palette.secondary,
      stroke: "rgba(0,0,0,0.68)",
      maxWidth: 360,
      shadow: fighter.palette.glow,
      shadowBlur: 10
    });
    if (mechanicText) {
      this.drawSafeHudText(ctx, mechanicText, textX, barY + 108, {
        align: textAlign,
        baseline: "top",
        font: "900 22px Arial, sans-serif",
        fill: "rgba(255,246,226,0.88)",
        stroke: "rgba(0,0,0,0.62)",
        maxWidth: 360
      });
    }

    const orbX = align === "left" ? barX - 26 : barX + width + 26;
    ctx.beginPath();
    ctx.arc(orbX, barY + 17, 18, 0, Math.PI * 2);
    ctx.fillStyle = fighter.palette.secondary;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.62)";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (ball.shieldUntil > this.elapsed || ball.counterUntil > this.elapsed) {
      ctx.beginPath();
      ctx.arc(orbX, barY + 17, 30 + Math.sin(this.elapsed * 7) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = withAlpha(fighter.palette.glow, 0.8);
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();
  }

  private mechanicHudText(side: Side) {
    const fighter = this.getBall(side).fighter;
    const mechanic = this.mechanics[side];
    if (fighter.mechanic === "wisteria-poison") {
      const target = this.mechanics[this.opponent(side)];
      return `紫藤毒 ${target.poisonStacks} 层 · 无上限`;
    }
    if (fighter.mechanic === "holy-sword") {
      const guard = this.mechanics[side].windBarrierUntil > this.elapsed ? " · 结界" : "";
      const counter = this.mechanics[side].counterReadyUntil > this.elapsed ? " · 反击" : "";
      const reduction = Math.round(this.swordChargeDamageReduction(side) * 100);
      return `圣剑 ${mechanic.excaliburStacks} 层 · 蓄势 ${mechanic.swordCharge} 层 · 减伤 ${reduction}%${guard}${counter}`;
    }
    if (fighter.mechanic === "spirit-blade") {
      if (mechanic.murasameReleased) {
        const missingHpRatio = 1 - this.state[side].hp / Math.max(1, fighter.hp);
        const damageBoost = Math.round(missingHpRatio * 65);
        return `杀伐形态 · 双骰 · 减伤60% · 残血增伤 ${damageBoost}%`;
      }
      return `守御形态 · 神力 ${Math.round(mechanic.murasamePower)}/100`;
    }
    if (fighter.mechanic === "railgun") {
      const nodeCount = this.activeRailgunNodes(this.elapsed, side).length;
      const target = this.mechanics[this.opponent(side)];
      const shocked = target.railgunElectrifiedUntil > this.elapsed ? " · 感电" : "";
      const capped = nodeCount >= RAILGUN_NODE_MAX ? " · 轮爆待发" : "";
      return `电磁节点 ${nodeCount}/${RAILGUN_NODE_MAX}${shocked}${capped}`;
    }
    if (fighter.mechanic === "love-breath") {
      const target = this.mechanics[this.opponent(side)];
      const state = this.isMitsuriFrenzied(side)
        ? "炽狂"
        : this.isMitsuriCherished(side)
          ? "炽恋"
          : "柔刃";
      const reduction = Math.round(this.recoveryReduction(this.opponent(side)) * 100);
      return `${state} · 撕裂 ${target.mitsuriRendStacks} 层 · 回血${this.mitsuriHealingMultiplierLabel(side)} · 回复/盾 -${reduction}%`;
    }
    if (fighter.mechanic) {
      return `${mechanicLabel(fighter.mechanic)} ${mechanic.swordCharge} 层`;
    }
    return "";
  }

  private skillEffectSummary(skill: Skill) {
    switch (skill.name) {
      case "蜂牙之舞·真靡":
        return "三枚蜂针 · 命中叠毒";
      case "蜻蛉之舞·复眼六角":
        return "贴边六转 · 撞击叠毒";
      case "蝶之舞·戏弄":
        return "蝶群高速 · 过程免伤";
      case "百足蛇腹·紫藤终毒":
        return "+1毒 · 毒层2倍";
      case "无形剑斩":
        return "隐形剑风 · 远程斩击";
      case "风王结界":
        return "剑风护体 · 获得护盾";
      case "魔力放出·骑士突击":
        return "直线冲刺 · 边界剑气";
      case "直感反击":
        return "停步防反 · 50%减伤";
      case "誓约胜利之剑":
        return "每次释放都会变强";
      case "神依·清守":
        return "净化负面 · 盾血神力";
      case "霞隐虚化":
        return "完全免伤 · 获得神力";
      case "祓除结界":
        return "净化削能 · 结界击退";
      case "神刀·疾":
        return "高速斩击 · 破盾追击";
      case "神刀·断":
        return "重斩破盾 · 杀伐爆发";
      case "神步·闪":
        return "瞬步贴脸 · 短暂无伤";
      case "神刀解放·丛雨丸":
        return "残血增幅 · 破半护盾";
      case "电击之枪":
        return "命中布点 · 施加感电";
      case "铁砂护幕":
        return "护盾吸弹 · 转化节点";
      case "磁力滑步":
        return "滑步布点 · 下次增幅";
      case "超电磁炮":
        return "沿节点弹射爆炸";
      case "恋之呼吸·猫足恋风":
        return "叠1撕裂 · 根号回血";
      case "恋之呼吸·摇摆的恋情":
        return "根号回血 · 牵引叠裂";
      case "恋之呼吸·恋猫时雨":
        return "叠2撕裂 · 雨幕柔刃";
      case "恋之呼吸·猫足狂恋":
        return "撕裂公式 · 螺旋乱舞";
      case "双刃速斩":
        return "近身双斩 · 钩索蓄积";
      case "钢索回避":
        return "停步回避 · 反制窗口";
      case "立体机动·回旋突袭":
        return "钩索回旋 · 短暂无伤";
      case "阿克曼觉醒·断颈连斩":
        return "高速处决 · 多段切入";
      case "短刀·一闪":
        return "短刀刺切 · 死线蓄积";
      case "直死凝视":
        return "看穿死线 · 防反窗口";
      case "死线切断":
        return "断线斩击 · 拉扯压制";
      case "无垢识·万物之死":
        return "死线终切 · 残血处决";
      case "刻刻帝·一之弹":
        return "时间弹 · 命中减速";
      case "四之弹·回溯":
        return "时间回溯 · 恢复生命";
      case "七之弹·定身":
        return "时停领域 · 定身控制";
      case "十二之弹·轮回狙杀":
        return "时间狙击 · 命中定身";
      case "希望之箭":
        return "粉光箭矢 · 希望护盾";
      case "治愈祈愿":
        return "祈愿回血 · 希望蓄积";
      case "星光跃迁":
        return "星轨闪避 · 贴身反击";
      case "圆环之理·净化箭雨":
        return "箭雨净化 · 希望增幅";
      case "二轮花·掌握":
        return "手臂抓取 · 短暂定身";
      case "防御之花":
        return "花臂护墙 · 获得护盾";
      case "百花缭乱·翼":
        return "花翼位移 · 切入压制";
      case "巨大树·万紫千红":
        return "巨手绞杀 · 花臂定身";
      case "雷云电击":
        return "小雷云 · 天候追击";
      case "海市蜃楼":
        return "幻象闪避 · 防反窗口";
      case "风结推进":
        return "气流滑步 · 快速切入";
      case "宙斯·雷霆天候":
        return "大雷云 · 天候增伤";
      case "流星锤·碎击":
        return "铁球重击 · 强力击退";
      case "女仆急救":
        return "坚韧回血 · 鬼力蓄积";
      case "鬼化突进":
        return "鬼力冲撞 · 高击退";
      case "鬼神乱舞·铁球风暴":
        return "铁球风暴 · 鬼力爆发";
      default:
        return skill.caption;
    }
  }

  private drawSkillStrip(ctx: CanvasRenderingContext2D, fighter: Fighter, side: Side, x: number, y: number) {
    this.currentSkills(side).forEach((skill, index) => {
      const size = 38;
      const gap = 10;
      const xx = x + index * (size + gap);
      const active = this.state[side].activeSkill === skill;
      const roll = this.rolls[side];
      const activeAge = active && roll ? clamp((this.elapsed - roll.born) / 2.2, 0, 1) : 0;
      ctx.save();
      ctx.globalAlpha = active ? 0.95 : 0.34;
      ctx.shadowColor = active ? fighter.palette.glow : "transparent";
      ctx.shadowBlur = active ? 18 : 0;
      ctx.beginPath();
      ctx.arc(xx + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
      ctx.fillStyle = active ? fighter.palette.secondary : "rgba(255,255,255,0.16)";
      ctx.fill();
      ctx.strokeStyle = active ? "rgba(255,255,255,0.78)" : "rgba(255,255,255,0.2)";
      ctx.lineWidth = active ? 3 : 1;
      ctx.stroke();
      this.drawSafeHudText(ctx, skill.mark, xx + size / 2, y + size / 2, {
        align: "center",
        baseline: "middle",
        font: "900 21px Arial, sans-serif",
        fill: active ? "#1a1208" : "rgba(255,246,226,0.72)",
        stroke: active ? "rgba(255,255,255,0.56)" : "rgba(0,0,0,0.45)",
        maxWidth: 28
      });
      if (active) {
        ctx.beginPath();
        ctx.arc(xx + size / 2, y + size / 2, size * (0.74 + activeAge * 0.62), 0, Math.PI * 2);
        ctx.strokeStyle = withAlpha(fighter.palette.glow, 1 - activeAge * 0.7);
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  private drawRollPanel(ctx: CanvasRenderingContext2D, side: Side, x: number, y: number) {
    const roll = this.rolls[side];
    const ball = this.getBall(side);
    const progress = roll ? clamp((this.elapsed - roll.born) / 2.35, 0, 1) : 0;
    const panelWidth = 270;
    const panelHeight = 154;
    const textX = x + 104;
    ctx.save();
    ctx.globalAlpha = roll ? 0.94 : 0.44;
    this.roundRect(ctx, x, y, panelWidth, panelHeight, 18);
    ctx.fillStyle = withAlpha(ball.fighter.palette.dark, 0.58);
    ctx.fill();
    ctx.strokeStyle = withAlpha(ball.fighter.palette.secondary, roll ? 0.62 : 0.26);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.translate(x + 46, y + 36);
    ctx.shadowColor = ball.fighter.palette.glow;
    ctx.shadowBlur = roll ? 18 : 8;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fillStyle = withAlpha(ball.fighter.palette.dark, 0.86);
    ctx.fill();
    ctx.strokeStyle = ball.fighter.palette.secondary;
    ctx.lineWidth = 4;
    ctx.stroke();
    if (roll) {
      ctx.beginPath();
      ctx.arc(0, 0, 44 + Math.sin(this.elapsed * 8) * 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.strokeStyle = ball.fighter.palette.glow;
      ctx.lineWidth = 6;
      ctx.stroke();
      for (let i = 0; i < roll.roll; i += 1) {
        const angle = (i / roll.diceSides) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * 18, Math.sin(angle) * 18, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = "#fff6df";
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.save();
    this.drawSafeHudText(ctx, side === "left" ? "左侧出招" : "右侧出招", textX, y + 18, {
      align: "left",
      baseline: "top",
      font: "900 21px Arial, sans-serif",
      fill: "rgba(255,246,226,0.72)",
      stroke: "rgba(0,0,0,0.56)",
      maxWidth: 150
    });
    this.drawSafeHudText(ctx, roll?.skill.name ?? "等待掷骰", textX, y + 48, {
      align: "left",
      baseline: "top",
      font: "900 29px Arial, sans-serif",
      fill: ball.fighter.palette.secondary,
      stroke: "rgba(0,0,0,0.70)",
      maxWidth: 152,
      shadow: ball.fighter.palette.glow,
      shadowBlur: roll ? 10 : 0
    });
    this.drawSafeHudText(ctx, roll ? this.skillEffectSummary(roll.skill) : "等待骰子决定技能效果", textX, y + 88, {
      align: "left",
      baseline: "top",
      font: "900 20px Arial, sans-serif",
      fill: "rgba(255,246,226,0.90)",
      stroke: "rgba(0,0,0,0.62)",
      maxWidth: 152
    });
    this.drawSafeHudText(ctx, roll ? `${roll.status} · ${roll.roll}/${roll.diceSides}` : "技能待命", textX, y + 120, {
      align: "left",
      baseline: "top",
      font: "900 20px Arial, sans-serif",
      fill: "#fff6df",
      stroke: "rgba(0,0,0,0.62)",
      maxWidth: 150
    });
    ctx.restore();
  }

  private drawBottomBattleText(ctx: CanvasRenderingContext2D, t: number) {
    if (this.result) {
      return;
    }
    const leader = this.state.left.hp === this.state.right.hp
      ? undefined
      : this.state.left.hp > this.state.right.hp
        ? this.match.left
        : this.match.right;
    const active = [this.rolls.left?.skill.name, this.rolls.right?.skill.name].filter(Boolean).join(" vs ");
    const elapsed = `${Math.floor(t)}s`;
    const line = active
      ? `${elapsed} · ${active}`
      : `${elapsed} · 掷骰碰撞，血量清零才结束`;
    const detail = leader
      ? `${leader.name} 暂时领先 · 最高伤害 ${this.stats.maxDamage || 0}HP · 连击 x${Math.max(1, this.stats.maxCombo)}`
      : `胜负未分 · 最高伤害 ${this.stats.maxDamage || 0}HP · 碰撞伤害 ${this.stats.collisionDamage}`;
    const mechanicLine = this.bottomMechanicLine();
    ctx.save();
    this.roundRect(ctx, 120, 1546, CAPTURE_WIDTH - 240, 122, 26);
    ctx.fillStyle = "rgba(8,7,6,0.42)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,246,226,0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();
    this.drawSafeHudText(ctx, line, CAPTURE_WIDTH / 2, 1572, {
      align: "center",
      baseline: "top",
      font: "900 38px Arial, sans-serif",
      fill: "#fff6df",
      stroke: "rgba(0,0,0,0.72)",
      maxWidth: CAPTURE_WIDTH - 300
    });
    this.drawSafeHudText(ctx, mechanicLine || detail, CAPTURE_WIDTH / 2, 1620, {
      align: "center",
      baseline: "top",
      font: "900 26px Arial, sans-serif",
      fill: "rgba(255,246,226,0.84)",
      stroke: "rgba(0,0,0,0.62)",
      maxWidth: CAPTURE_WIDTH - 320
    });
    ctx.restore();
  }

  private bottomMechanicLine() {
    const parts: string[] = [];
    for (const side of ["left", "right"] as Side[]) {
      const fighter = this.match[side];
      const mechanic = fighter.mechanic;
      if (!mechanic) {
        continue;
      }
      if (mechanic === "wisteria-poison") {
        const targetSide = this.opponent(side);
        parts.push(`紫藤毒 ${this.mechanics[targetSide].poisonStacks} 层 · 无上限`);
      } else if (mechanic === "holy-sword") {
        parts.push(`圣剑 ${this.mechanics[side].excaliburStacks} 层 · 蓄势 ${this.mechanics[side].swordCharge} 层`);
      } else if (mechanic === "spirit-blade") {
        const state = this.mechanics[side];
        if (state.murasameReleased) {
          const missingHpRatio = 1 - this.state[side].hp / Math.max(1, fighter.hp);
          parts.push(`${fighter.name} 杀伐形态 · 双骰 · 减伤60% · 增伤 ${Math.round(missingHpRatio * 65)}%`);
        } else {
          parts.push(`${fighter.name} 守御形态 · 神力 ${Math.round(state.murasamePower)}/100`);
        }
      } else if (mechanic === "railgun") {
        const nodeCount = this.activeRailgunNodes(this.elapsed, side).length;
        const targetState = this.mechanics[this.opponent(side)];
        const shocked = targetState.railgunElectrifiedUntil > this.elapsed ? " · 目标感电" : "";
        parts.push(`${fighter.name} 电磁节点 ${nodeCount}/${RAILGUN_NODE_MAX}${shocked}`);
      } else if (mechanic === "love-breath") {
        const targetSide = this.opponent(side);
        const state = this.isMitsuriFrenzied(side)
          ? "炽狂吸血"
          : this.isMitsuriCherished(side)
            ? "炽恋溢盾"
            : "柔刃缠斗";
        const reduction = Math.round(this.recoveryReduction(targetSide) * 100);
        parts.push(`${fighter.name} ${state} · 目标撕裂 ${this.mechanics[targetSide].mitsuriRendStacks} 层 · 回血${this.mitsuriHealingMultiplierLabel(side)} · 回复/护盾 -${reduction}%`);
      } else {
        parts.push(`${fighter.name} ${mechanicLabel(mechanic)} ${this.mechanics[side].swordCharge} 层`);
      }
    }
    if (parts.length === 0) {
      return "";
    }
    return `${parts.join(" · ")} · 最高伤害 ${this.stats.maxDamage || 0}HP`;
  }

  private drawFinalCharge(ctx: CanvasRenderingContext2D, t: number) {
    if (this.result || this.finalPressure <= 0.03) {
      return;
    }
    const lowHp = this.lowHpPressure();
    if (this.finalPressure <= 0.08 && lowHp <= 0.03) {
      return;
    }
    const p = Math.max(lowHp, this.finalPressure);
    const leader = this.state.left.hp === this.state.right.hp
      ? undefined
      : this.state.left.hp > this.state.right.hp
        ? this.match.left
        : this.match.right;
    const color = leader?.palette.secondary ?? "#ffd166";
    ctx.save();
    ctx.translate(ARENA_CENTER.x, ARENA_CENTER.y);
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.16 + p * 0.34;
    ctx.strokeStyle = color;
    ctx.lineWidth = 6 + p * 10;
    ctx.setLineDash([26, 18]);
    ctx.lineDashOffset = -t * (90 + p * 120);
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS + 42 - p * 42 + Math.sin(t * (10 + p * 5)) * (8 + p * 7), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i += 1) {
      const radius = ARENA_RADIUS * (0.92 - p * 0.34) - i * 44 + Math.sin(t * 4 + i) * 5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 ? "rgba(255,246,216,0.18)" : withAlpha(color, 0.22);
      ctx.lineWidth = 3 + p * 3;
      ctx.stroke();
    }
    ctx.globalAlpha = 0.10 + p * 0.20;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, ARENA_RADIUS * (0.18 + p * 0.82), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.18 + p * 0.22;
    ctx.beginPath();
    ctx.arc(0, 0, 58 + Math.sin(t * 9) * 8 + p * 18, 0, Math.PI * 2);
    ctx.fillStyle = "#fff6d8";
    ctx.fill();
    ctx.restore();
  }

  private drawResult(ctx: CanvasRenderingContext2D, t: number) {
    if (!this.result) {
      return;
    }
    const winner = this.result.winner ? this.getBall(this.result.winner) : undefined;
    const alpha = clamp((t - this.result.born) / 0.6, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    this.drawResultShowdown(ctx, winner, t);
    ctx.restore();
  }

  private drawResultShowdown(
    ctx: CanvasRenderingContext2D,
    winner: AvatarBall | undefined,
    t: number
  ) {
    const leftIsWinner = winner?.side === "left";
    const winnerBall = winner ?? this.balls.left;
    const loserBall = winner
      ? this.getBall(this.opponent(winner.side))
      : this.balls.right;
    const winnerX = leftIsWinner || !winner ? 332 : 748;
    const loserX = leftIsWinner || !winner ? 748 : 332;
    const bob = Math.sin(t * 5.2) * 5;

    ctx.save();
    const glow = ctx.createRadialGradient(CAPTURE_WIDTH / 2, 760, 80, CAPTURE_WIDTH / 2, 760, 520);
    glow.addColorStop(0, withAlpha(winnerBall.fighter.palette.secondary, 0.30));
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 420, CAPTURE_WIDTH, 720);

    ctx.globalAlpha = winner ? 1 : 0.86;
    this.drawResultPortrait(ctx, winnerBall.fighter, winnerX, 748 + bob, 136, winnerBall.fighter.palette.secondary, 1, false);
    this.drawResultPortrait(ctx, loserBall.fighter, loserX, 776 - bob * 0.45, 92, loserBall.fighter.palette.secondary, winner ? 0.54 : 0.86, Boolean(winner));

    this.drawSafeHudText(ctx, winner ? "K.O. 胜利" : "极限平局", CAPTURE_WIDTH / 2, 548, {
      align: "center",
      baseline: "top",
      font: "900 62px Arial, sans-serif",
      fill: "#fff6df",
      stroke: "rgba(0,0,0,0.72)",
      maxWidth: 480,
      shadow: winnerBall.fighter.palette.glow,
      shadowBlur: 18,
      allowResultScene: true
    });
    this.drawSafeHudText(ctx, winnerBall.fighter.name, winnerX, 920 + bob, {
      align: "center",
      baseline: "top",
      font: "900 38px Arial, sans-serif",
      fill: winnerBall.fighter.palette.text,
      stroke: "rgba(0,0,0,0.68)",
      maxWidth: 260,
      shadow: winnerBall.fighter.palette.glow,
      shadowBlur: 10,
      allowResultScene: true
    });
    this.drawSafeHudText(ctx, loserBall.fighter.name, loserX, 910 - bob * 0.45, {
      align: "center",
      baseline: "top",
      font: "900 28px Arial, sans-serif",
      fill: "rgba(255,246,226,0.62)",
      stroke: "rgba(0,0,0,0.64)",
      maxWidth: 230,
      allowResultScene: true
    });
    this.drawSafeHudText(ctx, `${this.result?.reason ?? "结束"} · ${Math.max(0, this.result?.born ?? t).toFixed(1)}s`, CAPTURE_WIDTH / 2, 1018, {
      align: "center",
      baseline: "top",
      font: "900 29px Arial, sans-serif",
      fill: "rgba(255,246,226,0.86)",
      stroke: "rgba(0,0,0,0.64)",
      maxWidth: 420,
      allowResultScene: true
    });

    ctx.globalAlpha = 0.78;
    ctx.strokeStyle = withAlpha(winnerBall.fighter.palette.secondary, 0.72);
    ctx.lineWidth = 8;
    ctx.setLineDash([24, 18]);
    ctx.lineDashOffset = -t * 80;
    ctx.beginPath();
    ctx.arc(CAPTURE_WIDTH / 2, 762, 104 + Math.sin(t * 6) * 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawResultPortrait(
    ctx: CanvasRenderingContext2D,
    fighter: Fighter,
    x: number,
    y: number,
    radius: number,
    color: string,
    alpha: number,
    muted: boolean
  ) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.shadowColor = color;
    ctx.shadowBlur = muted ? 18 : 42;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 24, 0, Math.PI * 2);
    ctx.fillStyle = withAlpha(color, muted ? 0.10 : 0.24);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = fighter.palette.dark;
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 8, 0, Math.PI * 2);
    ctx.clip();
    this.drawAnimeAvatar(ctx, fighter, radius, muted);
    ctx.restore();
    ctx.strokeStyle = muted ? withAlpha(color, 0.42) : color;
    ctx.lineWidth = muted ? 5 : 9;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawSafeHudText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, options: SafeHudTextOptions = {}) {
    if (!options.allowResultScene && !this.isSafeHudTextPosition(x, y)) {
      return;
    }
    ctx.save();
    ctx.font = options.font ?? "800 24px Arial, sans-serif";
    ctx.textAlign = options.align ?? "left";
    ctx.textBaseline = options.baseline ?? "alphabetic";
    ctx.lineJoin = "round";
    if (options.shadow) {
      ctx.shadowColor = options.shadow;
      ctx.shadowBlur = options.shadowBlur ?? 8;
    }
    if (options.stroke) {
      ctx.strokeStyle = options.stroke;
      ctx.lineWidth = 5;
      ctx.strokeText(text, x, y, options.maxWidth);
    }
    ctx.fillStyle = options.fill ?? "#fff6df";
    ctx.fillText(text, x, y, options.maxWidth);
    ctx.restore();
  }

  private isSafeHudTextPosition(x: number, y: number) {
    return y <= SAFE_TEXT_TOP_MAX_Y
      || y >= SAFE_TEXT_BOTTOM_MIN_Y
      || x <= SAFE_TEXT_SIDE_MAX_X
      || x >= SAFE_TEXT_SIDE_MIN_X;
  }

  private drawVfxOverlay(ctx: CanvasRenderingContext2D) {
    this.screenPulses.forEach((pulse) => this.drawScreenPulse(ctx, pulse));
    if (this.vignette > 0) {
      ctx.save();
      ctx.globalAlpha = this.vignette;
      const radial = ctx.createRadialGradient(CAPTURE_WIDTH / 2, CAPTURE_HEIGHT / 2, 210, CAPTURE_WIDTH / 2, CAPTURE_HEIGHT / 2, 900);
      radial.addColorStop(0, "rgba(255,255,255,0)");
      radial.addColorStop(0.72, "rgba(255,92,54,0.05)");
      radial.addColorStop(1, "rgba(255,20,20,0.46)");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
      ctx.restore();
    }
    if (this.finaleFlash > 0) {
      ctx.save();
      ctx.globalAlpha = this.finaleFlash * 0.34;
      ctx.fillStyle = "#fff4cf";
      ctx.fillRect(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
      ctx.restore();
    }
  }

  private drawScreenPulse(ctx: CanvasRenderingContext2D, pulse: ScreenPulse) {
    const age = this.elapsed - pulse.born;
    const p = clamp(age / pulse.life, 0, 1);
    const alpha = Math.sin(p * Math.PI) * pulse.strength;
    if (alpha <= 0) {
      return;
    }

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const radial = ctx.createRadialGradient(
      ARENA_CENTER.x,
      ARENA_CENTER.y,
      80,
      ARENA_CENTER.x,
      ARENA_CENTER.y,
      780
    );
    radial.addColorStop(0, withAlpha(pulse.color, 0.12 * alpha));
    radial.addColorStop(0.56, withAlpha(pulse.color, 0.05 * alpha));
    radial.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);

    ctx.globalAlpha = Math.min(0.42, alpha * 0.26);
    ctx.translate(CAPTURE_WIDTH / 2, CAPTURE_HEIGHT / 2);
    ctx.rotate((pulse.kind === "comeback" ? -1 : 1) * (0.18 + p * 0.22));
    const bandWidth = pulse.kind === "ko" ? 220 : 120;
    const sweep = ctx.createLinearGradient(-CAPTURE_WIDTH, 0, CAPTURE_WIDTH, 0);
    sweep.addColorStop(0, "rgba(0,0,0,0)");
    sweep.addColorStop(0.5, pulse.color);
    sweep.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sweep;
    ctx.fillRect(-CAPTURE_WIDTH, -bandWidth / 2, CAPTURE_WIDTH * 2, bandWidth);
    ctx.restore();
  }

  private drawArcEffect(ctx: CanvasRenderingContext2D, arc: ArcEffect, t: number) {
    const age = t - arc.born;
    const p = clamp(age / arc.life, 0, 1);
    const alpha = Math.sin(p * Math.PI);
    const radius = arc.radius * (0.55 + p * 0.62);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = alpha;
    ctx.translate(arc.x, arc.y);
    ctx.rotate(arc.angle + arc.spin * p);
    ctx.shadowColor = arc.color;
    ctx.shadowBlur = arc.kind === "void" ? 28 : 20;
    ctx.strokeStyle = arc.color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (arc.kind === "storm" || arc.kind === "void") {
      for (let i = 0; i < arc.count; i += 1) {
        const turn = i / arc.count;
        ctx.beginPath();
        ctx.lineWidth = arc.kind === "void" ? 5 : 4;
        for (let j = 0; j < 18; j += 1) {
          const q = j / 17;
          const a = turn * Math.PI * 2 + q * Math.PI * (arc.kind === "void" ? 1.8 : 2.7);
          const r = radius * (0.16 + q * 0.82);
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (j === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }
    } else if (arc.kind === "ice") {
      for (let i = 0; i < arc.count; i += 1) {
        const a = (i / arc.count) * Math.PI * 2;
        ctx.beginPath();
        ctx.lineWidth = 3;
        ctx.moveTo(Math.cos(a) * radius * 0.18, Math.sin(a) * radius * 0.18);
        ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.64, Math.sin(a) * radius * 0.64);
        ctx.lineTo(Math.cos(a + 0.18) * radius * 0.78, Math.sin(a + 0.18) * radius * 0.78);
        ctx.stroke();
      }
    } else if (arc.kind === "flame") {
      for (let i = 0; i < arc.count; i += 1) {
        const a = -0.95 + (i / Math.max(1, arc.count - 1)) * 1.9;
        ctx.beginPath();
        ctx.lineWidth = 8 - i * 0.35;
        ctx.arc(0, 0, radius * (0.48 + i * 0.045), a, a + 0.56 + p * 0.24);
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < arc.count; i += 1) {
        const offset = (i - (arc.count - 1) / 2) * 0.18;
        ctx.beginPath();
        ctx.lineWidth = arc.kind === "shield" ? 5 : 7;
        ctx.arc(0, 0, radius * (0.72 + i * 0.045), -0.94 + offset, 0.94 + offset);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private markRoll(side: Side, status: RollDisplay["status"]) {
    const roll = this.rolls[side];
    if (roll) {
      roll.status = status;
    }
    if (status === "落空") {
      this.hitStreak[side] = { count: 0, lastAt: -99 };
    }
  }

  private registerHit(side: Side, t: number) {
    const streak = this.hitStreak[side];
    streak.count = t - streak.lastAt < 6 ? streak.count + 1 : 1;
    streak.lastAt = t;
    return streak.count;
  }

  private recordSkillHit(actor: AvatarBall, skill: Skill, damage: number, hitStreak: number) {
    if (damage > this.stats.maxDamage) {
      this.stats.maxDamage = damage;
      this.stats.maxDamageSkill = skill.name;
      this.stats.maxDamageDealer = actor.fighter.name;
    }
    if (hitStreak > this.stats.maxCombo) {
      this.stats.maxCombo = hitStreak;
      this.stats.maxComboFighter = actor.fighter.name;
    }
  }

  private addClipMoment(t: number, kind: ClipMoment["kind"], title: string, detail: string) {
    const time = Math.max(0, Math.round(t * 10) / 10);
    const duplicate = this.stats.clipMoments.some((moment) => (
      moment.kind === kind && Math.abs(moment.time - time) < 0.55
    ));
    if (duplicate) {
      return;
    }
    this.stats.clipMoments.push({ time, kind, title, detail });
    this.stats.clipMoments.sort((a, b) => {
      const priority = clipMomentPriority(b.kind) - clipMomentPriority(a.kind);
      return priority || a.time - b.time;
    });
    this.stats.clipMoments = this.stats.clipMoments.slice(0, 8).sort((a, b) => a.time - b.time);
  }

  private emitSound(kind: ArenaSoundKind, x: number, intensity: number) {
    const detail: ArenaSoundDetail = {
      kind,
      intensity,
      pan: clamp((x - CAPTURE_WIDTH / 2) / (CAPTURE_WIDTH / 2), -1, 1)
    };
    this.canvas.dispatchEvent(new CustomEvent<ArenaSoundDetail>("arena-sound", { detail }));
  }

  private emitFinished(reason: string, winner?: Side) {
    const detail: MatchEndDetail = {
      matchId: this.match.id,
      winner,
      reason,
      highlight: this.getHighlight()
    };
    this.canvas.dispatchEvent(new CustomEvent<MatchEndDetail>("arena-finished", { detail }));
  }

  private spawnBurst(x: number, y: number, color: string, count: number, t: number, power: number) {
    for (let i = 0; i < count; i += 1) {
      const angle = this.random() * Math.PI * 2;
      const speed = power * (0.22 + this.random() * 0.85);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 3 + this.random() * 8,
        color,
        born: t,
        life: 0.46 + this.random() * 0.55
      });
    }
  }

  private spawnDamageNumber(x: number, y: number, value: number, t: number, color: string) {
    const critical = value >= HEAVY_HIT_DAMAGE;
    const angle = -Math.PI / 2 + (this.random() - 0.5) * 0.54;
    const speed = critical ? 118 + this.random() * 36 : 82 + this.random() * 28;
    this.damageNumbers.push({
      x: x + (this.random() - 0.5) * 28,
      y: y - 28 - this.random() * 18,
      value,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: critical ? "#ffd166" : color,
      born: t,
      life: critical ? 1.06 : 0.88,
      critical
    });
    this.damageNumbers = this.damageNumbers.slice(-36);
  }

  private spawnRing(x: number, y: number, color: string, t: number, maxRadius: number, width: number) {
    this.rings.push({ x, y, color, born: t, life: 0.72, maxRadius, width });
  }

  private spawnArcEffect(
    kind: ArcEffect["kind"],
    x: number,
    y: number,
    color: string,
    t: number,
    radius: number,
    angle: number,
    spin: number,
    count: number
  ) {
    this.arcs.push({
      kind,
      x,
      y,
      color,
      born: t,
      life: kind === "void" || kind === "storm" ? 0.86 : 0.58,
      radius,
      angle,
      spin,
      count
    });
    this.arcs = this.arcs.slice(-18);
  }

  private spawnNearMissVfx(x: number, y: number, tangent: Vec2, t: number) {
    this.spawnArcEffect("slash", x, y, "#fff6d8", t, 118, Math.atan2(tangent.y, tangent.x), 0.7, 3);
    this.spawnJaggedBeam(
      { x: x - tangent.x * 76, y: y - tangent.y * 76 },
      { x: x + tangent.x * 76, y: y + tangent.y * 76 },
      "#fff2d1",
      t,
      5
    );
    this.spawnBurst(x, y, "#fff6d8", 12, t, 250);
    this.shake = Math.max(this.shake, 0.12);
    this.zoomKick = Math.max(this.zoomKick, 0.14);
    this.emitSound("miss", x, 0.5);
  }

  private spawnBoundaryReboundVfx(ball: AvatarBall, normal: Vec2, speed: number, t: number) {
    const tangent = { x: -normal.y, y: normal.x };
    const strength = clamp(speed / MAX_SPEED, 0.32, 1);
    const color = ball.fighter.palette.glow;
    this.spawnArcEffect("shield", ball.x, ball.y, color, t, 138 + strength * 92, Math.atan2(tangent.y, tangent.x), ball.side === "left" ? 1.1 : -1.1, 4);
    this.spawnJaggedBeam(
      { x: ball.x - tangent.x * 96, y: ball.y - tangent.y * 96 },
      { x: ball.x + tangent.x * 96, y: ball.y + tangent.y * 96 },
      color,
      t,
      4 + strength * 4
    );
    this.spawnBurst(ball.x, ball.y, "#fff6d8", 8 + Math.round(strength * 12), t, 180 + strength * 250);
    this.zoomKick = Math.max(this.zoomKick, 0.16 + strength * 0.16);
    this.focusCamera(ball.x, ball.y, t, 0.18 + strength * 0.16, 0.24);
  }

  private spawnCollisionShearVfx(x: number, y: number, tangent: Vec2, t: number) {
    this.spawnArcEffect("slash", x, y, "#fff2d1", t, 142, Math.atan2(tangent.y, tangent.x), 1.2, 4);
    this.spawnJaggedBeam(
      { x: x - tangent.x * 108, y: y - tangent.y * 108 },
      { x: x + tangent.x * 108, y: y + tangent.y * 108 },
      "#fff2d1",
      t,
      6
    );
  }

  private spawnDashGhosts(ball: AvatarBall, direction: Vec2, t: number, count: number, color: string) {
    const angle = Math.atan2(direction.y, direction.x);
    for (let i = 0; i < count; i += 1) {
      const back = 36 + i * 30;
      this.dashGhosts.push({
        side: ball.side,
        fighter: ball.fighter,
        x: ball.x - direction.x * back + (this.random() - 0.5) * 12,
        y: ball.y - direction.y * back + (this.random() - 0.5) * 12,
        radius: ball.r * (0.86 - i * 0.045),
        born: t + i * 0.018,
        life: 0.34 + i * 0.025,
        angle,
        color
      });
    }
    this.dashGhosts = this.dashGhosts.slice(-30);
  }

  private spawnDashFollowThrough(actor: AvatarBall, target: AvatarBall, hitPoint: Vec2, direction: Vec2, t: number) {
    this.spawnDashGhosts(actor, direction, t, 7, actor.fighter.palette.secondary);
    this.spawnJaggedBeam(
      { x: actor.x - direction.x * 150, y: actor.y - direction.y * 150 },
      { x: target.x + direction.x * 120, y: target.y + direction.y * 120 },
      actor.fighter.palette.glow,
      t,
      9
    );
    this.spawnArcEffect("slash", hitPoint.x, hitPoint.y, actor.fighter.palette.secondary, t, 238, Math.atan2(direction.y, direction.x), 2.2, 5);
    this.zoomKick = Math.max(this.zoomKick, 0.36);
  }

  private spawnMirrorCut(actor: AvatarBall, target: AvatarBall, hitPoint: Vec2, sideNormal: Vec2, t: number) {
    this.spawnDashGhosts(actor, sideNormal, t, 5, "#f8f7ff");
    this.spawnDashGhosts(actor, { x: -sideNormal.x, y: -sideNormal.y }, t + 0.03, 5, actor.fighter.palette.glow);
    this.spawnJaggedBeam(
      { x: target.x - sideNormal.x * 130, y: target.y - sideNormal.y * 130 },
      { x: target.x + sideNormal.x * 130, y: target.y + sideNormal.y * 130 },
      "#f8f7ff",
      t,
      7
    );
    this.spawnArcEffect("slash", hitPoint.x, hitPoint.y, "#f8f7ff", t, 220, Math.atan2(sideNormal.y, sideNormal.x), 2.6, 6);
  }

  private spawnCounterStrike(actor: AvatarBall, target: AvatarBall, hitPoint: Vec2, direction: Vec2, t: number) {
    this.spawnRing(actor.x, actor.y, "#fff6d8", t, 190, 8);
    this.spawnArcEffect("shield", actor.x, actor.y, actor.fighter.palette.glow, t, 210, t, -2.0, 6);
    this.spawnJaggedBeam(actor, target, "#fff6d8", t, 10);
    this.spawnBurst(hitPoint.x, hitPoint.y, "#fff6d8", 28, t, 520);
    this.focusCamera(hitPoint.x + direction.x * 30, hitPoint.y + direction.y * 30, t, 0.48, 0.38);
  }

  private startDragonflyEdgeOrbit(actor: AvatarBall, t: number) {
    const angle = Math.atan2(actor.y - ARENA_CENTER.y, actor.x - ARENA_CENTER.x);
    actor.edgeOrbitStartedAt = t;
    actor.edgeOrbitUntil = t + 2.65;
    actor.edgeOrbitStartAngle = angle;
    actor.edgeOrbitLastHitAt = -1;
    actor.edgeOrbitLastGlyphAt = -1;
    actor.edgeOrbitDirection = actor.side === "left" ? 1 : -1;
    actor.shieldUntil = t + 1.6;
    const radius = ARENA_RADIUS - actor.r - 12;
    actor.x = ARENA_CENTER.x + Math.cos(angle) * radius;
    actor.y = ARENA_CENTER.y + Math.sin(angle) * radius;
    this.applyDragonflyHexGuard(actor, t);
    this.spawnScreenPulse("combo", "#c084fc", t, 0.42);
    this.addClipMoment(t, "combo", `${actor.fighter.name} 蜻蛉六转`, "贴边高速旋转六圈");
  }

  private spawnSaberRushRebound(actor: AvatarBall, normal: Vec2, t: number) {
    const enemy = this.getBall(this.opponent(actor.side));
    const direction = this.normalize({ x: enemy.x - actor.x - normal.x * 90, y: enemy.y - actor.y - normal.y * 90 });
    const start = {
      x: actor.x - normal.x * 16,
      y: actor.y - normal.y * 16
    };
    this.projectiles.push({
      owner: actor.side,
      target: enemy.side,
      skill: {
        name: "金蓝剑气反弹",
        mark: "返",
        kind: "projectile",
        mode: "projectile",
        caption: "边界剑气",
        damage: 9,
        speed: 760,
        accuracy: 0.78
      },
      x: start.x,
      y: start.y,
      vx: direction.x * 760,
      vy: direction.y * 760,
      radius: 24,
      born: t,
      life: 1.15,
      roll: 1,
      origin: start,
      wave: this.random() * Math.PI * 2,
      trail: [{ x: start.x, y: start.y, t }]
    });
    this.spawnSwordGlyph(start.x, start.y, direction, t, "lance", 1.35);
    this.spawnJaggedBeam(start, { x: start.x + direction.x * 160, y: start.y + direction.y * 160 }, "#fff6d8", t, 9);
    this.spawnRing(start.x, start.y, "#f2d46b", t, 180, 8);
    this.addClipMoment(t, "collision", `${actor.fighter.name} 边界反弹`, "金蓝剑气弹返");
  }

  private spawnShieldPressure(actor: AvatarBall, t: number) {
    const enemy = this.getBall(this.opponent(actor.side));
    const away = this.normalize({ x: enemy.x - actor.x, y: enemy.y - actor.y });
    enemy.vx += away.x * 160;
    enemy.vy += away.y * 160;
    this.spawnRing(actor.x, actor.y, actor.fighter.palette.glow, t, 265, 10);
    this.spawnArcEffect("shield", actor.x, actor.y, actor.fighter.palette.glow, t, 260, t, 1.8, 8);
    this.spawnBurst(actor.x, actor.y, "#fff6d8", 18, t, 260);
    this.focusCamera(actor.x, actor.y, t, 0.32, 0.34);
  }

  private spawnCounterFlash(actor: AvatarBall, t: number) {
    this.spawnRing(actor.x, actor.y, "#fff6d8", t, 220, 8);
    this.spawnArcEffect("shield", actor.x, actor.y, "#fff6d8", t, 225, t, -2.2, 7);
    this.spawnDashGhosts(actor, this.normalize({ x: actor.vx, y: actor.vy }), t, 4, "#fff6d8");
    this.zoomKick = Math.max(this.zoomKick, 0.22);
  }

  private spawnHealRipple(ball: AvatarBall, t: number) {
    this.spawnRing(ball.x, ball.y, "#caff9b", t, 218, 8);
    this.spawnArcEffect("heal", ball.x, ball.y, "#caff9b", t, 230, t, 2.3, 8);
    this.spawnArcEffect("shield", ball.x, ball.y, "#f4ffd8", t + 0.03, 188, t, -1.6, 5);
    ball.vx *= 0.72;
    ball.vy *= 0.72;
  }

  private applyDragonflyHexGuard(actor: AvatarBall, t: number) {
    const enemy = this.getBall(this.opponent(actor.side));
    const away = this.normalize({ x: enemy.x - actor.x, y: enemy.y - actor.y });
    enemy.vx += away.x * 120;
    enemy.vy += away.y * 120;
    this.fields.push({
      owner: actor.side,
      kind: "slow",
      x: actor.x,
      y: actor.y,
      radius: 228,
      strength: 0.52,
      color: "#c084fc",
      born: t,
      life: 1.45,
      label: "复眼六角"
    });
    this.spawnRing(actor.x, actor.y, "#c084fc", t, 242, 8);
    this.spawnDragonflyHex(actor, t);
  }

  private spawnSkillGlyphForCast(actor: AvatarBall, target: AvatarBall, skill: Skill, aim: Vec2, t: number) {
    const direction = this.normalize({ x: aim.x - actor.x, y: aim.y - actor.y });
    if (skill.name === "蜂牙之舞·真靡") {
      this.spawnBeeGlyph(actor.x + direction.x * 94, actor.y + direction.y * 94, direction, t, 1.18);
    } else if (skill.name === "无形剑斩") {
      this.spawnSwordGlyph(actor.x + direction.x * 104, actor.y + direction.y * 104, direction, t, "wind-sword", 1.15);
    } else if (skill.name === "誓约胜利之剑") {
      this.spawnSwordGlyph(actor.x + direction.x * 76, actor.y + direction.y * 76, direction, t, "sword", 2.15);
      this.spawnSwordGlyph(target.x - direction.x * 80, target.y - direction.y * 80, direction, t + 0.08, "sword", 1.7);
    } else if (actor.fighter.mechanic === "love-breath" && skill.name.includes("恋之呼吸")) {
      this.skillGlyphs.push({
        kind: "heart",
        x: actor.x + direction.x * 92,
        y: actor.y + direction.y * 92,
        vx: direction.x * 160,
        vy: direction.y * 160 - 24,
        angle: Math.atan2(direction.y, direction.x),
        scale: skill.ultimate ? 0.82 : 0.52,
        color: "#fb7185",
        secondary: "#a7f3d0",
        born: t,
        life: skill.ultimate ? 0.9 : 0.64
      });
    }
  }

  private spawnBeeGlyph(x: number, y: number, direction: Vec2, t: number, scale: number) {
    this.skillGlyphs.push({
      kind: "bee",
      x,
      y,
      vx: direction.x * 260,
      vy: direction.y * 260,
      angle: Math.atan2(direction.y, direction.x),
      scale,
      color: "#f472b6",
      secondary: "#fef08a",
      born: t,
      life: 0.68
    });
  }

  private spawnSwordGlyph(x: number, y: number, direction: Vec2, t: number, kind: "sword" | "wind-sword" | "lance", scale: number) {
    this.skillGlyphs.push({
      kind,
      x,
      y,
      vx: direction.x * 180,
      vy: direction.y * 180,
      angle: Math.atan2(direction.y, direction.x),
      scale,
      color: kind === "sword" ? "#f2d46b" : "#dbeafe",
      secondary: kind === "sword" ? "#fff6d8" : "#8fc7ff",
      born: t,
      life: kind === "sword" ? 0.82 : 0.48
    });
  }

  private spawnButterflySwarm(actor: AvatarBall, direction: Vec2, t: number, count: number) {
    for (let i = 0; i < count; i += 1) {
      const offset = (i - (count - 1) / 2) * 24;
      const side = { x: -direction.y, y: direction.x };
      this.skillGlyphs.push({
        kind: "butterfly",
        x: actor.x - direction.x * (28 + i * 8) + side.x * offset,
        y: actor.y - direction.y * (28 + i * 8) + side.y * offset,
        vx: direction.x * (130 + i * 18) + side.x * (this.random() - 0.5) * 90,
        vy: direction.y * (130 + i * 18) + side.y * (this.random() - 0.5) * 90,
        angle: Math.atan2(direction.y, direction.x) + (this.random() - 0.5) * 0.8,
        scale: 0.8 + this.random() * 0.5,
        color: i % 2 ? "#f0abfc" : "#f472b6",
        secondary: "#e9d5ff",
        born: t + i * 0.015,
        life: 0.62 + i * 0.025
      });
    }
    this.skillGlyphs = this.skillGlyphs.slice(-80);
  }

  private spawnDragonflyHex(actor: AvatarBall, t: number) {
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      this.skillGlyphs.push({
        kind: "dragonfly",
        x: actor.x + Math.cos(angle) * 108,
        y: actor.y + Math.sin(angle) * 108,
        vx: -Math.sin(angle) * 90,
        vy: Math.cos(angle) * 90,
        angle: angle + Math.PI / 2,
        scale: 0.95,
        color: "#c084fc",
        secondary: "#a7f3d0",
        born: t + i * 0.02,
        life: 1.05
      });
    }
  }

  private spawnPoisonStackVfx(ball: AvatarBall, t: number) {
    const stacks = this.mechanics[ball.side].poisonStacks;
    if (stacks <= 0) {
      return;
    }
    this.spawnRing(ball.x, ball.y, "#d946ef", t, ball.r + 24 + stacks * 13, 4 + Math.min(5, stacks));
    this.spawnArcEffect("void", ball.x, ball.y, "#c084fc", t, 122 + stacks * 16, t, 1.4 + stacks * 0.15, 4 + Math.min(4, stacks));
    for (let i = 0; i < stacks; i += 1) {
      const angle = (i / stacks) * Math.PI * 2 + t * 1.7;
      this.spawnWisteriaMotes(
        ball.x + Math.cos(angle) * (ball.r + 18),
        ball.y + Math.sin(angle) * (ball.r + 18),
        t + i * 0.006,
        1
      );
    }
  }

  private spawnWisteriaMotes(x: number, y: number, t: number, count: number) {
    for (let i = 0; i < count; i += 1) {
      const angle = this.random() * Math.PI * 2;
      const speed = 70 + this.random() * 230;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 26,
        radius: 2 + this.random() * 5,
        color: this.random() > 0.48 ? "#d946ef" : "#f0abfc",
        born: t,
        life: 0.5 + this.random() * 0.55
      });
    }
  }

  private spawnWisteriaDetonation(actor: AvatarBall, target: AvatarBall, hitPoint: Vec2, t: number, stacks: number) {
    const burst = 54 + stacks * 12;
    this.spawnScreenPulse("ultimate", "#d946ef", t, 0.88 + stacks * 0.06);
    this.spawnRing(target.x, target.y, "#f0abfc", t, 230 + stacks * 28, 10);
    this.spawnRing(hitPoint.x, hitPoint.y, "#d946ef", t, 170 + stacks * 24, 8);
    this.spawnArcEffect("void", target.x, target.y, "#d946ef", t, 240 + stacks * 18, t, -3.1, 8);
    this.spawnArcEffect("slash", hitPoint.x, hitPoint.y, "#f5d0fe", t, 210 + stacks * 10, Math.atan2(target.y - actor.y, target.x - actor.x), 2.2, 7);
    this.spawnBurst(target.x, target.y, "#f0abfc", burst, t, 650 + stacks * 40);
    this.spawnBurst(hitPoint.x, hitPoint.y, "#d946ef", Math.floor(burst * 0.7), t, 560 + stacks * 38);
    this.spawnJaggedBeam(actor, target, "#f5d0fe", t, 10 + stacks);
    this.focusCamera(hitPoint.x, hitPoint.y, t, 0.84, 0.72);
    this.triggerCameraImpact(0.92 + stacks * 0.05, 0.11);
  }

  private spawnCentipedePierce(actor: AvatarBall, target: AvatarBall, hitPoint: Vec2, direction: Vec2, t: number, count: number) {
    const sideNormal = { x: -direction.y, y: direction.x };
    for (let i = 0; i < count; i += 1) {
      const offset = (i - (count - 1) / 2) * 34;
      const p = i / Math.max(1, count - 1);
      const from = {
        x: actor.x - direction.x * (150 + i * 14) + sideNormal.x * offset,
        y: actor.y - direction.y * (150 + i * 14) + sideNormal.y * offset
      };
      const to = {
        x: target.x + direction.x * (100 + i * 18) - sideNormal.x * offset * 0.45,
        y: target.y + direction.y * (100 + i * 18) - sideNormal.y * offset * 0.45
      };
      this.skillGlyphs.push({
        kind: "centipede",
        x: lerp(from.x, to.x, 0.5),
        y: lerp(from.y, to.y, 0.5),
        vx: direction.x * (120 + i * 10),
        vy: direction.y * (120 + i * 10),
        angle: Math.atan2(direction.y, direction.x) + Math.sin(i) * 0.18,
        scale: 0.84 + i * 0.08,
        color: "#d946ef",
        secondary: "#f5d0fe",
        born: t + p * 0.026,
        life: 0.72 + p * 0.18
      });
      this.spawnJaggedBeam(from, to, i % 2 ? "#f0abfc" : "#d946ef", t + p * 0.028, 6 + i);
      this.spawnDashGhosts(actor, direction, t + p * 0.012, 2, "#f0abfc");
    }
    this.spawnArcEffect("void", hitPoint.x, hitPoint.y, "#d946ef", t, 270, Math.atan2(direction.y, direction.x), -2.8, 9);
  }

  private spawnHeartWhip(actor: AvatarBall, target: AvatarBall, t: number, count: number) {
    const direction = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
    const side = { x: -direction.y, y: direction.x };
    for (let i = 0; i < count; i += 1) {
      const p = i / Math.max(1, count - 1);
      const wave = Math.sin(p * Math.PI * 2) * 70;
      const point = {
        x: lerp(actor.x, target.x, p) + side.x * wave,
        y: lerp(actor.y, target.y, p) + side.y * wave
      };
      this.spawnRing(point.x, point.y, i % 2 ? "#fb7185" : "#a7f3d0", t + p * 0.025, 38 + p * 56, 4);
      this.spawnBurst(point.x, point.y, "#fecdd3", 4, t + p * 0.025, 120);
    }
    this.spawnJaggedBeam(actor, target, "#fb7185", t, 7);
  }

  private spawnMitsuriRibbonTrail(actor: AvatarBall, target: AvatarBall, t: number, ribbons: number, width: number, reach = 1) {
    const direction = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
    const side = { x: -direction.y, y: direction.x };
    for (let ribbon = 0; ribbon < ribbons; ribbon += 1) {
      const phase = (ribbon / Math.max(1, ribbons)) * Math.PI * 2;
      const points: Vec2[] = [];
      const highlight: Vec2[] = [];
      for (let i = 0; i <= 18; i += 1) {
        const p = i / 18;
        const wave = Math.sin(p * Math.PI * (2.4 + ribbon * 0.18) + phase) * Math.sin(p * Math.PI) * (74 + ribbon * 18) * reach;
        const curl = Math.sin(p * Math.PI * 2 + phase) * 16;
        points.push({
          x: lerp(actor.x, target.x, p) + side.x * wave - direction.x * curl,
          y: lerp(actor.y, target.y, p) + side.y * wave - direction.y * curl
        });
        highlight.push({
          x: lerp(actor.x, target.x, p) + side.x * (wave * 0.62 + (ribbon % 2 ? 11 : -11)),
          y: lerp(actor.y, target.y, p) + side.y * (wave * 0.62 + (ribbon % 2 ? 11 : -11))
        });
      }
      const color = ribbon % 2 ? "#fb7185" : "#a7f3d0";
      this.beams.push({ points, color, born: t + ribbon * 0.018, life: 0.54, width: width + ribbon * 1.2 });
      this.beams.push({ points: highlight, color: "#fff1f2", born: t + ribbon * 0.018 + 0.02, life: 0.34, width: Math.max(2, width * 0.34) });
    }
    this.beams = this.beams.slice(-44);
  }

  private spawnMitsuriCatPawCuts(center: Vec2, direction: Vec2, t: number, count: number, scale: number) {
    const side = { x: -direction.y, y: direction.x };
    for (let i = 0; i < count; i += 1) {
      const offset = (i - (count - 1) / 2) * 26 * scale;
      const from = {
        x: center.x - direction.x * 92 * scale + side.x * offset,
        y: center.y - direction.y * 92 * scale + side.y * offset
      };
      const to = {
        x: center.x + direction.x * 116 * scale + side.x * (offset * 0.38 + Math.sin(i) * 15),
        y: center.y + direction.y * 116 * scale + side.y * (offset * 0.38 + Math.sin(i) * 15)
      };
      this.spawnJaggedBeam(from, to, i % 2 ? "#a7f3d0" : "#fb7185", t + i * 0.012, 5 + scale * 4);
      this.spawnArcEffect("slash", center.x + side.x * offset * 0.28, center.y + side.y * offset * 0.28, "#fecdd3", t + i * 0.01, 125 + scale * 52, Math.atan2(direction.y, direction.x), i % 2 ? 1.4 : -1.3, 3);
    }
  }

  private spawnMitsuriLoveMotes(x: number, y: number, t: number, count: number, force: number) {
    for (let i = 0; i < count; i += 1) {
      const angle = this.random() * Math.PI * 2;
      const speed = force * (0.48 + this.random() * 0.78);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 38,
        radius: 2 + this.random() * 4,
        color: this.random() > 0.42 ? "#fb7185" : "#a7f3d0",
        born: t,
        life: 0.42 + this.random() * 0.5
      });
    }
  }

  private spawnMitsuriWhipBloom(actor: AvatarBall, target: AvatarBall, t: number, count: number) {
    const direction = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
    this.spawnMitsuriRibbonTrail(actor, target, t, Math.max(2, Math.ceil(count / 5)), count >= 14 ? 13 : 9, count >= 14 ? 1.15 : 0.9);
    for (let i = 0; i < count; i += 1) {
      const p = i / Math.max(1, count - 1);
      const side = { x: -direction.y, y: direction.x };
      const wave = Math.sin(p * Math.PI * 3.2) * (58 + p * 18);
      const point = {
        x: lerp(actor.x, target.x, p) + side.x * wave,
        y: lerp(actor.y, target.y, p) + side.y * wave
      };
      const angle = Math.atan2(direction.y, direction.x) + Math.sin(p * Math.PI * 2) * 0.42;
      this.spawnArcEffect("slash", point.x, point.y, i % 2 ? "#fb7185" : "#a7f3d0", t + p * 0.018, 82 + p * 48, angle, i % 2 ? 1.6 : -1.4, 4);
      if (i % 3 === 0) {
        this.skillGlyphs.push({
          kind: "heart",
          x: point.x,
          y: point.y,
          vx: direction.x * (80 + i * 6),
          vy: direction.y * (80 + i * 6) - 24,
          angle,
          scale: 0.38 + p * 0.22,
          color: "#fb7185",
          secondary: "#a7f3d0",
          born: t + p * 0.02,
          life: 0.72
        });
      }
    }
    this.spawnMitsuriLoveMotes(target.x, target.y, t, count >= 14 ? 24 : 12, count >= 14 ? 260 : 180);
    this.skillGlyphs = this.skillGlyphs.slice(-100);
  }

  private spawnMitsuriRendVfx(target: AvatarBall, hitPoint: Vec2, t: number, added: number, total: number) {
    const visible = Math.min(18, total);
    const radius = target.r + 28 + Math.min(88, total * 4);
    this.spawnRing(target.x, target.y, "#fb7185", t, radius, 5 + Math.min(6, total));
    this.spawnRing(target.x, target.y, "#fff1f2", t + 0.04, radius * 0.74, 3 + Math.min(4, added));
    this.spawnRing(hitPoint.x, hitPoint.y, "#a7f3d0", t, 110 + Math.min(110, total * 5), 5);
    this.spawnArcEffect("slash", hitPoint.x, hitPoint.y, "#fb7185", t, 180 + Math.min(130, total * 6), t, 2.4, 7);
    for (let i = 0; i < visible; i += 1) {
      const angle = (i / visible) * Math.PI * 2 + t * 0.8 + (i % 3) * 0.08;
      const from = {
        x: target.x + Math.cos(angle - 0.18) * (target.r + 5),
        y: target.y + Math.sin(angle - 0.18) * (target.r + 5)
      };
      const to = {
        x: target.x + Math.cos(angle + 0.22) * (target.r + 62 + Math.min(48, total * 2)),
        y: target.y + Math.sin(angle + 0.22) * (target.r + 62 + Math.min(48, total * 2))
      };
      this.spawnJaggedBeam(from, to, i % 2 ? "#a7f3d0" : "#fb7185", t + i * 0.006, 3 + (i % 4));
    }
    this.spawnMitsuriLoveMotes(hitPoint.x, hitPoint.y, t, 8 + added * 5, 250);
  }

  private spawnMitsuriLifestealVfx(actor: AvatarBall, hitPoint: Vec2, t: number, restored: number, frenzied: boolean) {
    if (restored <= 0) {
      return;
    }
    const color = frenzied ? "#fb7185" : "#a7f3d0";
    const secondary = frenzied ? "#fecdd3" : "#fb7185";
    const points: Vec2[] = [];
    const direction = this.normalize({ x: actor.x - hitPoint.x, y: actor.y - hitPoint.y });
    const side = { x: -direction.y, y: direction.x };
    for (let i = 0; i <= 10; i += 1) {
      const p = i / 10;
      const wave = Math.sin(p * Math.PI * 2.2) * Math.sin(p * Math.PI) * (frenzied ? 52 : 36);
      points.push({
        x: lerp(hitPoint.x, actor.x, p) + side.x * wave,
        y: lerp(hitPoint.y, actor.y, p) + side.y * wave
      });
    }
    this.beams.push({ points, color, born: t + 0.02, life: 0.5, width: frenzied ? 11 : 7 });
    this.spawnRing(actor.x, actor.y, color, t, 120 + Math.min(120, restored * 4), frenzied ? 8 : 5);
    this.spawnBurst(actor.x, actor.y, secondary, 8 + Math.min(18, restored), t, 180 + restored * 5);
    for (let i = 0; i < 4; i += 1) {
      const p = (i + 1) / 5;
      this.skillGlyphs.push({
        kind: "heart",
        x: lerp(hitPoint.x, actor.x, p),
        y: lerp(hitPoint.y, actor.y, p),
        vx: (actor.x - hitPoint.x) * 0.18,
        vy: (actor.y - hitPoint.y) * 0.18 - 20,
        angle: Math.atan2(actor.y - hitPoint.y, actor.x - hitPoint.x),
        scale: frenzied ? 0.56 : 0.42,
        color: secondary,
        secondary: color,
        born: t + i * 0.025,
        life: 0.64
      });
    }
    this.skillGlyphs = this.skillGlyphs.slice(-100);
  }

  private spawnMitsuriSwayVfx(actor: AvatarBall, target: AvatarBall, t: number, restored: number) {
    const direction = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
    const side = { x: -direction.y, y: direction.x };
    this.spawnRing(actor.x, actor.y, "#a7f3d0", t, 185, 7);
    this.spawnRing(actor.x, actor.y, "#fb7185", t + 0.05, 136, 4);
    this.spawnArcEffect("heal", actor.x, actor.y, "#a7f3d0", t, 215, t, 2.1, 7);
    this.spawnArcEffect("slash", actor.x + direction.x * 82, actor.y + direction.y * 82, "#fb7185", t + 0.03, 170, Math.atan2(direction.y, direction.x), 1.8, 5);
    this.spawnMitsuriRibbonTrail(actor, target, t, 2, restored > 0 ? 8 : 6, 0.72);
    this.spawnMitsuriCatPawCuts({ x: actor.x + direction.x * 86, y: actor.y + direction.y * 86 }, direction, t + 0.04, 3, 0.72);
    for (let i = 0; i < 5; i += 1) {
      const p = i / 4;
      const wave = Math.sin(p * Math.PI) * 74;
      this.skillGlyphs.push({
        kind: "heart",
        x: lerp(actor.x, target.x, p) + side.x * wave,
        y: lerp(actor.y, target.y, p) + side.y * wave,
        vx: direction.x * 80,
        vy: direction.y * 80 - 18,
        angle: Math.atan2(direction.y, direction.x),
        scale: 0.34 + p * 0.16,
        color: "#fb7185",
        secondary: "#a7f3d0",
        born: t + i * 0.018,
        life: 0.7
      });
    }
    this.skillGlyphs = this.skillGlyphs.slice(-100);
  }

  private spawnMitsuriHitVfx(actor: AvatarBall, target: AvatarBall, hitPoint: Vec2, direction: Vec2, t: number, skill: Skill, rendStacks: number) {
    if (skill.name === "恋之呼吸·猫足恋风") {
      this.spawnMitsuriWhipBloom(actor, target, t, 9);
      this.spawnMitsuriCatPawCuts(hitPoint, direction, t, 4, 0.92);
      this.spawnArcEffect("slash", hitPoint.x, hitPoint.y, "#fb7185", t, 220, Math.atan2(direction.y, direction.x), 2.0, 6);
    } else if (skill.name === "恋之呼吸·恋猫时雨") {
      const count = 16;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + t * 0.7;
        const from = {
          x: target.x + Math.cos(angle) * (target.r + 210),
          y: target.y + Math.sin(angle) * (target.r + 210)
        };
        const to = {
          x: target.x - Math.cos(angle + 0.34) * (target.r + 36),
          y: target.y - Math.sin(angle + 0.34) * (target.r + 36)
        };
        this.beams.push({
          points: [from, { x: lerp(from.x, to.x, 0.45) + Math.cos(angle + Math.PI / 2) * 38, y: lerp(from.y, to.y, 0.45) + Math.sin(angle + Math.PI / 2) * 38 }, to],
          color: i % 2 ? "#fb7185" : "#a7f3d0",
          born: t + i * 0.01,
          life: 0.48,
          width: 5 + (i % 4)
        });
      }
      this.spawnArcEffect("storm", target.x, target.y, "#fecdd3", t, 292, t, 3.4, 10);
      this.spawnRing(target.x, target.y, "#a7f3d0", t, 275, 7);
      this.spawnMitsuriLoveMotes(target.x, target.y, t, 22, 230);
    } else if (skill.name === "恋之呼吸·猫足狂恋") {
      const visual = Math.min(14, rendStacks);
      this.spawnMitsuriWhipBloom(actor, target, t, 20);
      for (let i = 0; i < 7; i += 1) {
        const angle = (i / 7) * Math.PI * 2 + t;
        const from = {
          x: target.x + Math.cos(angle) * 260,
          y: target.y + Math.sin(angle) * 260
        };
        const to = {
          x: target.x + Math.cos(angle + Math.PI * 0.86) * 92,
          y: target.y + Math.sin(angle + Math.PI * 0.86) * 92
        };
        this.beams.push({
          points: [from, { x: target.x + Math.cos(angle + 0.9) * 42, y: target.y + Math.sin(angle + 0.9) * 42 }, to],
          color: i % 2 ? "#a7f3d0" : "#fb7185",
          born: t + i * 0.024,
          life: 0.62,
          width: 12 + i
        });
      }
      this.spawnMitsuriCatPawCuts(hitPoint, direction, t + 0.05, 7, 1.35);
      this.spawnScreenPulse("ultimate", "#fb7185", t, 1.04 + visual * 0.04);
      this.spawnRing(hitPoint.x, hitPoint.y, "#fb7185", t, 290 + visual * 14, 12);
      this.spawnRing(target.x, target.y, "#a7f3d0", t + 0.04, 230 + visual * 12, 9);
      this.spawnArcEffect("slash", hitPoint.x, hitPoint.y, "#fecdd3", t, 330 + visual * 8, Math.atan2(direction.y, direction.x), 3.8, 12);
      this.spawnBurst(hitPoint.x, hitPoint.y, "#fb7185", 52 + visual * 3, t, 640 + visual * 34);
      this.spawnMitsuriLoveMotes(hitPoint.x, hitPoint.y, t, 34, 340);
      this.focusCamera(hitPoint.x, hitPoint.y, t, 0.84, 0.6);
      this.triggerCameraImpact(0.9 + visual * 0.025, 0.1);
    }
    this.beams = this.beams.slice(-54);
  }

  private spawnStarTrail(actor: AvatarBall, direction: Vec2, t: number, count: number) {
    const side = { x: -direction.y, y: direction.x };
    for (let i = 0; i < count; i += 1) {
      const offset = (this.random() - 0.5) * 120;
      const point = {
        x: actor.x - direction.x * (40 + i * 24) + side.x * offset,
        y: actor.y - direction.y * (40 + i * 24) + side.y * offset
      };
      this.spawnBurst(point.x, point.y, i % 2 ? "#f9a8d4" : "#fef3c7", 3, t + i * 0.012, 120);
      this.spawnRing(point.x, point.y, "#fbcfe8", t + i * 0.012, 32, 3);
    }
  }

  private spawnFlowerArms(x: number, y: number, color: string, t: number, count: number) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + t;
      const from = {
        x: x + Math.cos(angle) * 190,
        y: y + Math.sin(angle) * 190
      };
      const to = {
        x: x + Math.cos(angle + Math.PI) * 42,
        y: y + Math.sin(angle + Math.PI) * 42
      };
      this.spawnJaggedBeam(from, to, i % 2 ? color : "#f0abfc", t + i * 0.016, 7);
      this.spawnRing(to.x, to.y, "#e9d5ff", t + i * 0.014, 46, 4);
    }
    this.spawnArcEffect("void", x, y, color, t, 240, t, 1.8, 8);
  }

  private spawnDeathLines(x: number, y: number, color: string, t: number, count: number) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + this.random() * 0.35;
      const from = { x: x + Math.cos(angle) * 210, y: y + Math.sin(angle) * 210 };
      const to = { x: x - Math.cos(angle) * 120, y: y - Math.sin(angle) * 120 };
      this.spawnJaggedBeam(from, to, i % 2 ? color : "#0f172a", t + i * 0.012, 5);
    }
    this.spawnScreenPulse("ultimate", color, t, 0.7);
  }

  private spawnSpiritBladeFan(actor: AvatarBall, target: AvatarBall, t: number, count: number) {
    const direction = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
    for (let i = 0; i < count; i += 1) {
      const rotated = this.rotateVec(direction, (i - (count - 1) / 2) * 0.18);
      this.spawnSwordGlyph(actor.x + rotated.x * 90, actor.y + rotated.y * 90, rotated, t + i * 0.018, "wind-sword", 1.0 + i * 0.08);
      this.spawnJaggedBeam(
        { x: actor.x + rotated.x * 50, y: actor.y + rotated.y * 50 },
        { x: target.x + rotated.x * 120, y: target.y + rotated.y * 120 },
        i % 2 ? "#bbf7d0" : "#f8fafc",
        t + i * 0.018,
        5 + i
      );
    }
  }

  private spawnMurasameGuardVfx(actor: AvatarBall, t: number) {
    this.spawnScreenPulse("combo", "#bbf7d0", t, 0.34);
    this.spawnRing(actor.x, actor.y, "#bbf7d0", t, 230, 8);
    this.spawnRing(actor.x, actor.y, "#f8fafc", t + 0.04, 282, 6);
    this.spawnArcEffect("shield", actor.x, actor.y, "#bbf7d0", t, 240, t, 2.4, 8);
    this.spawnArcEffect("void", actor.x, actor.y, "#f8fafc", t + 0.03, 176, t, -1.8, 5);
    for (let i = 0; i < 4; i += 1) {
      const angle = Math.PI / 4 + i * Math.PI / 2;
      const inner = { x: actor.x + Math.cos(angle) * 72, y: actor.y + Math.sin(angle) * 72 };
      const outer = { x: actor.x + Math.cos(angle) * 168, y: actor.y + Math.sin(angle) * 168 };
      this.spawnJaggedBeam(inner, outer, i % 2 ? "#bbf7d0" : "#f8fafc", t + i * 0.025, 5);
      this.spawnBurst(outer.x, outer.y, "#f8fafc", 5, t + i * 0.025, 120);
    }
    this.focusCamera(actor.x, actor.y, t, 0.32, 0.34);
  }

  private spawnMurasameVoidVfx(actor: AvatarBall, t: number) {
    this.spawnScreenPulse("combo", "#6ee7b7", t, 0.28);
    this.spawnRing(actor.x, actor.y, "#6ee7b7", t, 210, 7);
    this.spawnRing(actor.x, actor.y, "#f8fafc", t + 0.06, 296, 5);
    this.spawnArcEffect("void", actor.x, actor.y, "#bbf7d0", t, 260, t, -3.2, 10);
    this.spawnDashGhosts(actor, this.normalize({ x: actor.vx || 1, y: actor.vy || 0.2 }), t, 8, "#bbf7d0");
    for (let i = 0; i < 10; i += 1) {
      const angle = this.random() * Math.PI * 2;
      const from = { x: actor.x + Math.cos(angle) * 28, y: actor.y + Math.sin(angle) * 28 };
      const to = { x: actor.x + Math.cos(angle) * (140 + this.random() * 80), y: actor.y + Math.sin(angle) * (140 + this.random() * 80) };
      this.spawnJaggedBeam(from, to, i % 2 ? "#bbf7d0" : "#f8fafc", t + i * 0.012, 4 + (i % 3));
    }
    this.focusCamera(actor.x, actor.y, t, 0.26, 0.3);
  }

  private spawnMurasamePurificationVfx(actor: AvatarBall, target: AvatarBall, t: number) {
    this.spawnScreenPulse("combo", "#f8fafc", t, 0.38);
    this.spawnRing(actor.x, actor.y, "#f8fafc", t, 285, 9);
    this.spawnRing(actor.x, actor.y, "#bbf7d0", t + 0.05, 226, 7);
    this.spawnArcEffect("shield", actor.x, actor.y, "#bbf7d0", t, 268, t, 1.7, 9);
    this.spawnArcEffect("void", actor.x, actor.y, "#f8fafc", t + 0.04, 188, t, -2.2, 7);
    for (let i = 0; i < 6; i += 1) {
      const angle = i * Math.PI / 3 + t * 0.3;
      const point = { x: actor.x + Math.cos(angle) * 190, y: actor.y + Math.sin(angle) * 190 };
      this.spawnSwordGlyph(point.x, point.y, this.normalize({ x: actor.x - point.x, y: actor.y - point.y }), t + i * 0.025, "wind-sword", 0.86);
      this.spawnJaggedBeam(point, actor, i % 2 ? "#bbf7d0" : "#f8fafc", t + i * 0.025, 5);
    }
    this.spawnJaggedBeam(actor, target, "#bbf7d0", t, 8);
    this.focusCamera(actor.x, actor.y, t, 0.36, 0.36);
  }

  private spawnMurasameTransformVfx(actor: AvatarBall, t: number) {
    this.spawnScreenPulse("ultimate", "#bbf7d0", t, 1.05);
    this.spawnBurst(actor.x, actor.y, "#f8fafc", 90, t, 520);
    this.spawnBurst(actor.x, actor.y, "#6ee7b7", 54, t, 460);
    this.spawnRing(actor.x, actor.y, "#f8fafc", t, 360, 13);
    this.spawnRing(actor.x, actor.y, "#bbf7d0", t + 0.08, 470, 9);
    this.spawnArcEffect("void", actor.x, actor.y, "#bbf7d0", t, 360, t, -3.6, 14);
    this.spawnArcEffect("slash", actor.x, actor.y, "#f8fafc", t + 0.05, 285, t, 3.2, 10);
    for (let i = 0; i < 12; i += 1) {
      const angle = (Math.PI * 2 * i) / 12;
      const from = { x: actor.x + Math.cos(angle) * 52, y: actor.y + Math.sin(angle) * 52 };
      const to = { x: actor.x + Math.cos(angle) * 320, y: actor.y + Math.sin(angle) * 320 };
      this.spawnJaggedBeam(from, to, i % 2 ? "#bbf7d0" : "#f8fafc", t + i * 0.014, 7 + (i % 4));
      this.spawnSwordGlyph(actor.x + Math.cos(angle) * 112, actor.y + Math.sin(angle) * 112, { x: Math.cos(angle), y: Math.sin(angle) }, t + i * 0.018, "wind-sword", 1.15);
    }
    this.shake = Math.max(this.shake, 0.58);
    this.zoomKick = Math.max(this.zoomKick, 0.54);
  }

  private spawnMurasameSlayingDashVfx(actor: AvatarBall, target: AvatarBall, direction: Vec2, t: number, skill: Skill) {
    const side = { x: -direction.y, y: direction.x };
    const count = skill.name === "神步·闪" ? 9 : 6;
    this.spawnDashGhosts(actor, direction, t, count, "#bbf7d0");
    this.spawnJaggedBeam(
      { x: actor.x - direction.x * 120 + side.x * 26, y: actor.y - direction.y * 120 + side.y * 26 },
      { x: target.x + direction.x * 120 - side.x * 26, y: target.y + direction.y * 120 - side.y * 26 },
      "#f8fafc",
      t,
      skill.name === "神步·闪" ? 11 : 8
    );
    this.spawnSwordGlyph(actor.x + direction.x * 86, actor.y + direction.y * 86, direction, t, "wind-sword", skill.name === "神步·闪" ? 1.25 : 1.05);
    this.spawnArcEffect("slash", target.x, target.y, "#bbf7d0", t, skill.name === "神步·闪" ? 220 : 170, Math.atan2(direction.y, direction.x), 2.6, 7);
  }

  private spawnMurasameSlayingCopyVfx(actor: AvatarBall, target: AvatarBall, t: number, skill: Skill) {
    const count = skill.name === "神刀解放·丛雨丸" ? 12 : skill.pierceCount ?? 5;
    this.spawnSpiritBladeFan(actor, target, t, count);
    this.spawnArcEffect("slash", target.x, target.y, "#f8fafc", t, skill.ultimate ? 330 : 220, t, skill.ultimate ? 4.2 : 2.6, skill.ultimate ? 12 : 8);
    this.spawnArcEffect("void", target.x, target.y, "#bbf7d0", t + 0.04, skill.ultimate ? 260 : 170, t, -2.6, skill.ultimate ? 10 : 6);
    if (skill.ultimate) {
      this.spawnScreenPulse("ultimate", "#bbf7d0", t, 0.9);
      this.shake = Math.max(this.shake, 0.38);
      this.zoomKick = Math.max(this.zoomKick, 0.36);
    }
  }

  private spawnMurasameSlayingHitVfx(actor: AvatarBall, target: AvatarBall, hitPoint: Vec2, direction: Vec2, t: number, skill: Skill) {
    const side = { x: -direction.y, y: direction.x };
    const radius = skill.ultimate ? 310 : skill.name === "神刀·断" ? 230 : 180;
    this.spawnRing(hitPoint.x, hitPoint.y, "#f8fafc", t, radius, skill.ultimate ? 10 : 7);
    this.spawnRing(hitPoint.x, hitPoint.y, "#bbf7d0", t + 0.04, radius * 0.72, 5);
    this.spawnJaggedBeam(
      { x: actor.x - direction.x * 130 + side.x * 48, y: actor.y - direction.y * 130 + side.y * 48 },
      { x: target.x + direction.x * 150 - side.x * 48, y: target.y + direction.y * 150 - side.y * 48 },
      skill.ultimate ? "#f8fafc" : "#bbf7d0",
      t,
      skill.ultimate ? 14 : 9
    );
    if (skill.name === "神刀解放·丛雨丸") {
      this.spawnBurst(hitPoint.x, hitPoint.y, "#f8fafc", 46, t, 500);
      this.spawnScreenPulse("heavy", "#f8fafc", t, 0.72);
    }
  }

  private spawnClockSeal(x: number, y: number, color: string, t: number, radius: number) {
    this.spawnRing(x, y, color, t, radius, 6);
    this.spawnArcEffect("void", x, y, color, t, radius + 70, t, -2.6, 12);
    for (let i = 0; i < 12; i += 1) {
      const angle = (Math.PI * 2 * i) / 12;
      this.spawnBurst(x + Math.cos(angle) * radius * 0.75, y + Math.sin(angle) * radius * 0.75, color, 2, t + i * 0.008, 90);
    }
  }

  private spawnLightningForks(x: number, y: number, color: string, t: number, count: number) {
    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (i - (count - 1) / 2) * 0.28;
      const from = { x: x + Math.cos(angle) * 24, y: y + Math.sin(angle) * 24 };
      const to = { x: x + Math.cos(angle) * (120 + this.random() * 90), y: y + Math.sin(angle) * (120 + this.random() * 90) };
      this.spawnJaggedBeam(from, to, i % 2 ? color : "#fef08a", t + i * 0.01, 5);
    }
    this.spawnScreenPulse("combo", color, t, 0.46);
  }

  private spawnOniHornBurst(actor: AvatarBall, t: number) {
    this.spawnRing(actor.x, actor.y, "#bfdbfe", t, 180, 7);
    this.spawnArcEffect("ice", actor.x, actor.y, actor.fighter.palette.secondary, t, 210, t, 1.5, 7);
    this.spawnBurst(actor.x, actor.y, "#e0f2fe", 24, t, 360);
  }

  private spawnRailgunNodeVfx(actor: AvatarBall, point: Vec2, t: number, nodeCount: number) {
    this.spawnRing(point.x, point.y, "#38bdf8", t, 116 + nodeCount * 18, 5);
    this.spawnRing(point.x, point.y, "#facc15", t, 72 + nodeCount * 10, 4);
    this.spawnBurst(point.x, point.y, "#38bdf8", 14 + nodeCount * 2, t, 220 + nodeCount * 26);
    this.spawnJaggedBeam(actor, point, "#38bdf8", t, 4 + nodeCount);
  }

  private spawnRailgunNodeDetonationVfx(actor: AvatarBall, target: AvatarBall, node: ElectroNode, t: number) {
    const remainingNodes = this.activeRailgunNodes(t, actor.side);
    this.spawnScreenPulse("ultimate", "#38bdf8", t, 1.08);
    this.spawnRing(node.x, node.y, "#38bdf8", t, 360, 14);
    this.spawnRing(node.x, node.y, "#facc15", t, 248, 10);
    this.spawnArcEffect("storm", node.x, node.y, "#38bdf8", t, 300, t, 4.4, 11);
    for (const other of remainingNodes) {
      this.spawnJaggedBeam(other, node, "#38bdf8", t + this.random() * 0.05, 8);
    }
    this.spawnJaggedBeam(actor, node, "#fef08a", t + 0.02, 12);
    this.spawnJaggedBeam(node, target, "#fef08a", t + 0.06, 16);
    this.spawnLightningForks(node.x, node.y, "#38bdf8", t, 13);
    this.spawnBurst(node.x, node.y, "#facc15", 46, t, 620);
    this.spawnBurst(node.x, node.y, "#38bdf8", 64, t, 760);
    this.triggerCameraImpact(1.02, 0.12);
    this.focusCamera(node.x, node.y, t, 0.92, 0.62);
  }

  private spawnRailgunRicochetVfx(actor: AvatarBall, point: Vec2, t: number, hop: number) {
    this.spawnRing(point.x, point.y, "#facc15", t, 118 + hop * 18, 5);
    this.spawnRing(point.x, point.y, "#38bdf8", t, 172 + hop * 20, 6);
    this.spawnArcEffect("storm", point.x, point.y, "#38bdf8", t, 150 + hop * 14, t + hop, 3.6, 7);
    this.spawnBurst(point.x, point.y, "#facc15", 12 + hop * 2, t, 250 + hop * 28);
    this.spawnLightningForks(point.x, point.y, actor.fighter.palette.secondary, t, 4 + Math.min(4, hop));
  }

  private spawnIronSandVfx(actor: AvatarBall, t: number) {
    this.spawnRing(actor.x, actor.y, "#0f172a", t, 190, 9);
    this.spawnRing(actor.x, actor.y, "#38bdf8", t, 146, 5);
    this.spawnArcEffect("shield", actor.x, actor.y, "#38bdf8", t, 210, t, 2.1, 7);
    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18 + this.random() * 0.22;
      const radius = 42 + this.random() * 82;
      this.spawnBurst(
        actor.x + Math.cos(angle) * radius,
        actor.y + Math.sin(angle) * radius,
        i % 2 ? "#0f172a" : "#38bdf8",
        1,
        t + i * 0.006,
        70 + this.random() * 90
      );
    }
  }

  private spawnIronSandAbsorbVfx(defender: AvatarBall, projectile: Projectile, t: number) {
    this.spawnRing(projectile.x, projectile.y, "#0f172a", t, 170, 8);
    this.spawnRing(projectile.x, projectile.y, "#38bdf8", t, 122, 5);
    this.spawnJaggedBeam(defender, { x: projectile.x, y: projectile.y }, "#38bdf8", t, 8);
    this.spawnBurst(projectile.x, projectile.y, "#0f172a", 20, t, 280);
    this.spawnBurst(projectile.x, projectile.y, "#38bdf8", 14, t, 230);
  }

  private spawnMagnetSlideVfx(actor: AvatarBall, direction: Vec2, t: number) {
    const side = { x: -direction.y, y: direction.x };
    for (let i = 0; i < 4; i += 1) {
      const from = {
        x: actor.x - direction.x * (46 + i * 24) + side.x * (i % 2 ? 24 : -24),
        y: actor.y - direction.y * (46 + i * 24) + side.y * (i % 2 ? 24 : -24)
      };
      const to = {
        x: actor.x + direction.x * (80 + i * 18) + side.x * (i % 2 ? -18 : 18),
        y: actor.y + direction.y * (80 + i * 18) + side.y * (i % 2 ? -18 : 18)
      };
      this.spawnJaggedBeam(from, to, i % 2 ? "#facc15" : "#38bdf8", t + i * 0.018, 5);
    }
    this.spawnRing(actor.x, actor.y, "#38bdf8", t, 138, 5);
  }

  private spawnRailgunChainVfx(actor: AvatarBall, target: AvatarBall, hitPoint: Vec2, t: number, nodeCount: number) {
    const nodes = this.activeRailgunNodes(t, actor.side);
    let previous = { x: actor.x, y: actor.y };
    for (const node of nodes) {
      this.spawnJaggedBeam(previous, node, "#38bdf8", t + this.random() * 0.045, 8);
      this.spawnRing(node.x, node.y, "#facc15", t, 108, 5);
      this.spawnBurst(node.x, node.y, "#38bdf8", 10, t, 220);
      previous = node;
    }
    this.spawnJaggedBeam(previous, hitPoint, "#fef08a", t + 0.06, 11 + nodeCount * 2);
    this.spawnLightningForks(hitPoint.x, hitPoint.y, "#38bdf8", t, 7 + nodeCount);
  }

  private spawnRailgunVfx(actor: AvatarBall, target: AvatarBall, hitPoint: Vec2, direction: Vec2, t: number, charge: number) {
    const width = 12 + Math.min(10, charge) * 3;
    this.spawnJaggedBeam(
      { x: actor.x - direction.x * 110, y: actor.y - direction.y * 110 },
      { x: target.x + direction.x * 240, y: target.y + direction.y * 240 },
      "#38bdf8",
      t,
      width
    );
    this.spawnRing(hitPoint.x, hitPoint.y, "#facc15", t, 210 + charge * 8, 8);
    this.spawnLightningForks(hitPoint.x, hitPoint.y, "#38bdf8", t, 7);
    this.spawnScreenPulse("ultimate", "#38bdf8", t, 0.86);
  }

  private spawnWindBarrierVfx(actor: AvatarBall, t: number) {
    this.spawnScreenPulse("combo", actor.fighter.palette.glow, t, 0.36);
    this.spawnArcEffect("storm", actor.x, actor.y, "#dbeafe", t, 270, t, 3.2, 8);
    this.spawnArcEffect("shield", actor.x, actor.y, "#fff6d8", t + 0.05, 234, t, -1.9, 7);
    this.focusCamera(actor.x, actor.y, t, 0.4, 0.36);
  }

  private spawnSaberCounterVfx(actor: AvatarBall, t: number) {
    const enemy = this.getBall(this.opponent(actor.side));
    this.spawnJaggedBeam(actor, enemy, "#fff6d8", t, 9);
    this.spawnArcEffect("slash", actor.x, actor.y, actor.fighter.palette.secondary, t, 238, Math.atan2(enemy.y - actor.y, enemy.x - actor.x), 2.1, 6);
    this.spawnBurst(actor.x, actor.y, "#fff6d8", 24, t, 350);
  }

  private spawnExcaliburVfx(actor: AvatarBall, origin: Vec2, t: number, releaseStack: number, charge: number) {
    const target = this.getBall(this.opponent(actor.side));
    const direction = this.normalize({ x: target.x - actor.x, y: target.y - actor.y });
    const visualStack = Math.min(EXCALIBUR_VISUAL_CAP, releaseStack);
    const visualCharge = Math.min(SWORD_CHARGE_VISUAL_CAP, charge);
    const width = 18 + visualStack * 8 + visualCharge * 3;
    this.spawnSwordGlyph(
      lerp(actor.x, target.x, 0.42),
      lerp(actor.y, target.y, 0.42),
      direction,
      t,
      "sword",
      2.25 + visualStack * 0.34 + visualCharge * 0.08
    );
    this.spawnScreenPulse("ultimate", actor.fighter.palette.secondary, t, 1.0 + visualStack * 0.12);
    this.spawnRing(actor.x, actor.y, "#fff6d8", t, 190 + visualStack * 34 + visualCharge * 10, 9);
    this.spawnRing(origin.x, origin.y, actor.fighter.palette.secondary, t, 230 + visualStack * 46 + visualCharge * 12, 12);
    this.spawnArcEffect("slash", origin.x, origin.y, "#fff6d8", t, 310 + visualStack * 28, Math.atan2(direction.y, direction.x), 2.7, 9);
    this.spawnJaggedBeam(
      { x: actor.x - direction.x * 120, y: actor.y - direction.y * 120 },
      { x: target.x + direction.x * 260, y: target.y + direction.y * 260 },
      "#fff6d8",
      t,
      width
    );
    this.spawnJaggedBeam(
      { x: actor.x - direction.x * 90, y: actor.y - direction.y * 90 },
      { x: target.x + direction.x * 230, y: target.y + direction.y * 230 },
      actor.fighter.palette.secondary,
      t + 0.03,
      Math.max(10, width - 6)
    );
    this.spawnBurst(origin.x, origin.y, "#fff6d8", 56 + visualStack * 18 + visualCharge * 6, t, 740 + visualStack * 90);
    this.triggerCameraImpact(1.02 + visualStack * 0.09 + visualCharge * 0.025, 0.12 + visualStack * 0.012);
    this.focusCamera(origin.x, origin.y, t, 0.95, 0.78);
  }

  private spawnMissSkid(actor: AvatarBall, direction: Vec2, t: number) {
    const skidPoint = { x: actor.x + direction.x * 116, y: actor.y + direction.y * 116 };
    this.spawnJaggedBeam(
      { x: skidPoint.x - direction.y * 72, y: skidPoint.y + direction.x * 72 },
      { x: skidPoint.x + direction.y * 72, y: skidPoint.y - direction.x * 72 },
      actor.fighter.palette.secondary,
      t,
      5
    );
    this.spawnBurst(skidPoint.x, skidPoint.y, actor.fighter.palette.secondary, 12, t, 240);
  }

  private spawnEngagementPulse(t: number) {
    const x = (this.balls.left.x + this.balls.right.x) / 2;
    const y = (this.balls.left.y + this.balls.right.y) / 2;
    const color = this.state.left.hp >= this.state.right.hp
      ? this.balls.left.fighter.palette.glow
      : this.balls.right.fighter.palette.glow;
    this.spawnRing(ARENA_CENTER.x, ARENA_CENTER.y, "#37f0cf", t, ARENA_RADIUS + 20, 7);
    this.spawnRing(x, y, color, t, 230, 7);
    this.spawnArcEffect("storm", x, y, color, t, 210, t, 2.2, 6);
    this.spawnBurst(x, y, "#fff2d1", 16, t, 210);
    this.zoomKick = Math.max(this.zoomKick, 0.18);
    this.focusCamera(x, y, t, 0.24, 0.34);
  }

  private spawnClutchPulse(t: number) {
    const leader = this.state.left.hp === this.state.right.hp
      ? undefined
      : this.state.left.hp > this.state.right.hp
        ? this.balls.left
        : this.balls.right;
    const color = leader?.fighter.palette.secondary ?? "#ffd166";
    const midpoint = {
      x: (this.balls.left.x + this.balls.right.x) / 2,
      y: (this.balls.left.y + this.balls.right.y) / 2
    };
    this.spawnScreenPulse("final", color, t, 0.5 + this.finalPressure * 0.42);
    this.spawnRing(ARENA_CENTER.x, ARENA_CENTER.y, color, t, ARENA_RADIUS + 28 - this.finalPressure * 52, 9);
    this.spawnRing(midpoint.x, midpoint.y, "#fff6d8", t, 190 + this.finalPressure * 110, 7);
    this.spawnArcEffect("storm", midpoint.x, midpoint.y, color, t, 210 + this.finalPressure * 80, t, 2.6, 7);
    this.zoomKick = Math.max(this.zoomKick, 0.20 + this.finalPressure * 0.16);
    this.focusCamera(midpoint.x, midpoint.y, t, 0.36 + this.finalPressure * 0.24, 0.42);
  }

  private spawnUltimateVfx(
    actor: AvatarBall,
    target: AvatarBall,
    skill: Skill,
    hitPoint: Vec2,
    toTarget: Vec2,
    t: number,
    damage: number
  ) {
    const color = skillVfxColor(skill, actor.fighter.palette.secondary);
    const coreRadius = 300 + Math.min(90, damage * 2.6);
    const angle = Math.atan2(toTarget.y, toTarget.x);
    this.spawnScreenPulse("ultimate", color, t, 1.35);
    this.spawnRing(hitPoint.x, hitPoint.y, "#fff6d8", t, coreRadius, 14);
    this.spawnRing(hitPoint.x, hitPoint.y, color, t, coreRadius * 0.72, 10);
    this.spawnArcEffect(skill.kind === "void" ? "void" : skill.kind === "storm" ? "storm" : "slash", hitPoint.x, hitPoint.y, color, t, coreRadius * 0.62, angle, 2.6, 8);
    this.spawnJaggedBeam(
      { x: actor.x - toTarget.x * 120, y: actor.y - toTarget.y * 120 },
      { x: target.x + toTarget.x * 140, y: target.y + toTarget.y * 140 },
      "#fff6d8",
      t,
      16
    );
    this.spawnBurst(hitPoint.x, hitPoint.y, "#fff6d8", 72, t, 760);
    this.spawnBurst(hitPoint.x, hitPoint.y, color, 64, t, 680);
    this.triggerCameraImpact(1.16, 0.14);
    this.focusCamera(hitPoint.x, hitPoint.y, t, 0.95, 0.68);
  }

  private spawnEmbers(x: number, y: number, color: string, t: number, count: number) {
    for (let i = 0; i < count; i += 1) {
      const angle = this.random() * Math.PI * 2;
      const speed = 180 + this.random() * 420;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 80,
        radius: 2 + this.random() * 5,
        color,
        born: t,
        life: 0.48 + this.random() * 0.56
      });
    }
  }

  private spawnCrystalShards(x: number, y: number, color: string, t: number, count: number) {
    for (let i = 0; i < count; i += 1) {
      const angle = (i / Math.max(1, count)) * Math.PI * 2 + this.random() * 0.24;
      const speed = 160 + this.random() * 360;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + this.random() * 4,
        color,
        born: t,
        life: 0.38 + this.random() * 0.46
      });
    }
  }

  private spawnJaggedBeam(from: Vec2, to: Vec2, color: string, t: number, width: number) {
    const points: Vec2[] = [];
    const segments = 9;
    for (let i = 0; i <= segments; i += 1) {
      const p = i / segments;
      const jitter = Math.sin(p * Math.PI) * 42;
      points.push({
        x: lerp(from.x, to.x, p) + (this.random() - 0.5) * jitter,
        y: lerp(from.y, to.y, p) + (this.random() - 0.5) * jitter
      });
    }
    this.beams.push({ points, color, born: t, life: 0.36, width });
  }

  private maybeAnnounceFinalWindow(t: number) {
    if (this.finalWindowAnnounced || this.result) {
      return;
    }
    if (this.finalPressure <= 0.5 && this.lowHpPressure() <= 0.5) {
      return;
    }
    this.finalWindowAnnounced = true;
    const leader = this.state.left.hp === this.state.right.hp
      ? undefined
      : this.state.left.hp > this.state.right.hp
        ? this.match.left
        : this.match.right;
    const color = leader?.palette.secondary ?? "#ffd166";
    this.spawnScreenPulse("final", color, t, 0.72);
    this.spawnRing(ARENA_CENTER.x, ARENA_CENTER.y, color, t, ARENA_RADIUS + 68, 10);
  }

  private spawnScreenPulse(kind: ScreenPulse["kind"], color: string, t: number, strength: number) {
    this.screenPulses.push({
      kind,
      color,
      born: t,
      life: kind === "ko" ? 1.45 : kind === "final" ? 1.0 : 0.74,
      strength
    });
    this.screenPulses = this.screenPulses.slice(-5);
  }

  private triggerCameraImpact(shake: number, stop: number) {
    this.shake = Math.max(this.shake, shake);
    this.hitStop = Math.max(this.hitStop, stop);
    this.zoomKick = Math.max(this.zoomKick, 1);
  }

  private focusCamera(x: number, y: number, t: number, strength: number, duration: number) {
    this.camera.focusX = clamp(x, ARENA_CENTER.x - ARENA_RADIUS, ARENA_CENTER.x + ARENA_RADIUS);
    this.camera.focusY = clamp(y, ARENA_CENTER.y - ARENA_RADIUS, ARENA_CENTER.y + ARENA_RADIUS);
    this.camera.focusStrength = Math.max(this.camera.focusStrength, strength);
    this.camera.focusUntil = Math.max(this.camera.focusUntil, t + duration);
  }

  private spawnGhostTrail(ball: AvatarBall, t: number) {
    ball.trail.slice(-8).forEach((point, index) => {
      this.spawnRing(point.x, point.y, ball.fighter.palette.secondary, t + index * 0.012, 72 + index * 10, 4);
    });
  }

  private pointInsideArena(point: Vec2) {
    return Math.hypot(point.x - ARENA_CENTER.x, point.y - ARENA_CENTER.y) <= ARENA_RADIUS + 80;
  }

  private clampPointInsideArena(point: Vec2, margin: number) {
    const dx = point.x - ARENA_CENTER.x;
    const dy = point.y - ARENA_CENTER.y;
    const distance = Math.hypot(dx, dy);
    const maxDistance = ARENA_RADIUS - margin;
    if (distance <= maxDistance || distance < 0.001) {
      return point;
    }
    const scale = maxDistance / distance;
    return {
      x: ARENA_CENTER.x + dx * scale,
      y: ARENA_CENTER.y + dy * scale
    };
  }

  private getBall(side: Side) {
    return this.balls[side];
  }

  private opponent(side: Side): Side {
    return side === "left" ? "right" : "left";
  }

  private normalize(vector: Vec2): Vec2 {
    const length = Math.hypot(vector.x, vector.y);
    if (length < 0.001) {
      return { x: 1, y: 0 };
    }
    return { x: vector.x / length, y: vector.y / length };
  }

  private rotateVec(vector: Vec2, angle: number): Vec2 {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return {
      x: vector.x * c - vector.y * s,
      y: vector.x * s + vector.y * c
    };
  }

  private random() {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  private makeRng(seedText: string) {
    let seed = this.hashSeed(seedText);
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  private hashSeed(text: string) {
    let hash = 2166136261;
    for (const char of text) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  private pill(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    fill: string,
    stroke: string
  ) {
    ctx.save();
    ctx.shadowColor = stroke;
    ctx.shadowBlur = 12;
    this.roundRect(ctx, x, y, width, height, Math.min(32, height / 2));
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function closestPointOnSegment(point: Vec2, a: Vec2, b: Vec2): Vec2 {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lengthSquared = abx * abx + aby * aby;
  if (lengthSquared < 0.001) {
    return a;
  }
  const p = clamp(((point.x - a.x) * abx + (point.y - a.y) * aby) / lengthSquared, 0, 1);
  return {
    x: a.x + abx * p,
    y: a.y + aby * p
  };
}

function lerp(a: number, b: number, p: number) {
  return a + (b - a) * p;
}

function withAlpha(color: string, alpha: number) {
  if (!color.startsWith("#") || (color.length !== 7 && color.length !== 4)) {
    return color;
  }
  const normalized = color.length === 4
    ? `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`
    : color;
  const r = Number.parseInt(normalized.slice(1, 3), 16);
  const g = Number.parseInt(normalized.slice(3, 5), 16);
  const b = Number.parseInt(normalized.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function skillVfxColor(skill: Skill, fallback: string) {
  if (skill.name.includes("恋之呼吸")) {
    return "#fb7185";
  }
  if (skill.name === "电击之枪" || skill.name === "超电磁炮" || skill.name === "磁力滑步") {
    return "#38bdf8";
  }
  if (skill.kind === "burn") {
    return "#ff6a35";
  }
  if (skill.kind === "ice") {
    return "#b9f8ff";
  }
  if (skill.kind === "storm") {
    return "#e7dcff";
  }
  if (skill.kind === "void") {
    return "#8d7cff";
  }
  if (skill.kind === "heal") {
    return "#caff9b";
  }
  return fallback;
}

function mechanicLabel(mechanic: NonNullable<Fighter["mechanic"]>) {
  switch (mechanic) {
    case "spirit-blade":
      return "神气";
    case "railgun":
      return "电磁节点";
    case "love-breath":
      return "撕裂";
    case "odm-gear":
      return "钩索";
    case "mystic-eyes":
      return "死线";
    case "time-clock":
      return "刻度";
    case "hope-magic":
      return "希望";
    case "flower-arms":
      return "花臂";
    case "weather-art":
      return "天候";
    case "oni-maid":
      return "鬼力";
    case "holy-sword":
      return "蓄势";
    case "wisteria-poison":
      return "紫藤毒";
  }
}

function clipMomentPriority(kind: ClipMoment["kind"]) {
  if (kind === "ko") {
    return 6;
  }
  if (kind === "heavy") {
    return 5;
  }
  if (kind === "comeback") {
    return 4;
  }
  if (kind === "low-hp") {
    return 3;
  }
  if (kind === "combo") {
    return 2;
  }
  return 1;
}
