export type Side = "left" | "right";

export type SkillKind =
  | "dash"
  | "projectile"
  | "area"
  | "shield"
  | "reflect"
  | "burn"
  | "ice"
  | "storm"
  | "void"
  | "heal"
  | "copy";

export type SkillMode = "melee" | "projectile" | "area" | "self";

export interface Palette {
  primary: string;
  secondary: string;
  dark: string;
  glow: string;
  text: string;
}

export interface Skill {
  name: string;
  mark: string;
  kind: SkillKind;
  mode: SkillMode;
  caption: string;
  damage?: number;
  heal?: number;
  windup?: number;
  radius?: number;
  speed?: number;
  accuracy?: number;
  ultimate?: boolean;
  poison?: number;
  charge?: number;
  pierceCount?: number;
}

export interface AvatarImage {
  src: string;
  focusX: number;
  focusY: number;
  scale: number;
}

export type AvatarAccessory =
  | "headband"
  | "strawhat"
  | "blindfold"
  | "earrings"
  | "scarf"
  | "halfice"
  | "aura"
  | "cape"
  | "chainsaw"
  | "sparkle"
  | "coin"
  | "ribbon"
  | "clock"
  | "flower"
  | "horn"
  | "gear"
  | "katana"
  | "wand";

export interface AvatarStyle {
  image?: AvatarImage;
  face: string;
  hair: string;
  hairShadow: string;
  eyes: string;
  outfit: string;
  accessory: AvatarAccessory;
}

export interface Fighter {
  id: string;
  name: string;
  series: string;
  title: string;
  hp: number;
  mechanic?:
    | "wisteria-poison"
    | "holy-sword"
    | "spirit-blade"
    | "railgun"
    | "love-breath"
    | "odm-gear"
    | "mystic-eyes"
    | "time-clock"
    | "hope-magic"
    | "flower-arms"
    | "weather-art"
    | "oni-maid";
  palette: Palette;
  avatar: AvatarStyle;
  skills: Skill[];
}

export interface MatchConfig {
  id: string;
  title: string;
  left: Fighter;
  right: Fighter;
  duration: number;
  seed: number;
  pressureBoost?: number;
}

export interface FighterState {
  hp: number;
  displayedHp: number;
  shield: number;
  activeSkill?: Skill;
  lastRoll?: number;
}

export interface ClipMoment {
  time: number;
  kind: "heavy" | "combo" | "low-hp" | "comeback" | "collision" | "ko";
  title: string;
  detail: string;
}

export interface MatchHighlight {
  finished: boolean;
  headline: string;
  detail: string;
  winner?: string;
  winnerId?: string;
  reason?: string;
  maxDamage: number;
  maxDamageSkill?: string;
  maxDamageDealer?: string;
  maxCombo: number;
  maxComboFighter?: string;
  heavyHits: number;
  lowHpMoments: number;
  collisionDamage: number;
  clipMoments: ClipMoment[];
  viralityScore: number;
  publishHook: string;
  elapsed: number;
  remaining: number;
  leftHp: number;
  rightHp: number;
  leftMaxHp: number;
  rightMaxHp: number;
}

export interface MatchEndDetail {
  matchId: string;
  winner?: Side;
  reason: string;
  highlight: MatchHighlight;
}
