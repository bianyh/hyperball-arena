import type { Fighter, MatchConfig } from "./types.js";

export const fighters: Fighter[] = [
  {
    id: "shinobu",
    name: "蝴蝶忍",
    series: "鬼灭之刃",
    title: "虫柱 · 紫藤毒",
    hp: 1040,
    mechanic: "wisteria-poison",
    palette: {
      primary: "#8b5cf6",
      secondary: "#f472b6",
      dark: "#1b102a",
      glow: "#e9d5ff",
      text: "#fff7fb"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/shinobu.png",
        focusX: 0.69,
        focusY: 0.39,
        scale: 3.45
      },
      face: "#edc4ad",
      hair: "#211c2c",
      hairShadow: "#7c4aa2",
      eyes: "#8a6fd6",
      outfit: "#21152d",
      accessory: "sparkle"
    },
    skills: [
      {
        name: "蜂牙之舞·真靡",
        mark: "蜂",
        kind: "projectile",
        mode: "projectile",
        caption: "蜂牙毒针",
        damage: 3,
        windup: 0.36,
        speed: 720,
        accuracy: 0.92,
        poison: 1
      },
      {
        name: "蜻蛉之舞·复眼六角",
        mark: "蜻",
        kind: "dash",
        mode: "self",
        caption: "边缘六转",
        damage: 0,
        windup: 0.28,
        radius: 228,
        poison: 1
      },
      {
        name: "蝶之舞·戏弄",
        mark: "蝶",
        kind: "dash",
        mode: "melee",
        caption: "蝶舞身法",
        damage: 5,
        accuracy: 0.95,
        poison: 1
      },
      {
        name: "百足蛇腹·紫藤终毒",
        mark: "毒",
        kind: "copy",
        mode: "melee",
        caption: "终毒引爆",
        damage: 1,
        windup: 0.82,
        accuracy: 0.9,
        poison: 0,
        pierceCount: 5,
        ultimate: true
      }
    ]
  },
  {
    id: "saber",
    name: "Saber",
    series: "Fate/stay night",
    title: "骑士王 · 圣剑",
    hp: 1320,
    mechanic: "holy-sword",
    palette: {
      primary: "#1f4a8f",
      secondary: "#f2d46b",
      dark: "#0b1730",
      glow: "#8fc7ff",
      text: "#f5f9ff"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/saber.webp",
        focusX: 0.53,
        focusY: 0.43,
        scale: 1.62
      },
      face: "#e9bd96",
      hair: "#f0d35a",
      hairShadow: "#8e6c1f",
      eyes: "#4aa8d8",
      outfit: "#1a3263",
      accessory: "aura"
    },
    skills: [
      {
        name: "风王结界",
        mark: "风",
        kind: "shield",
        mode: "self",
        caption: "隐形剑风",
        damage: 0,
        charge: 1
      },
      {
        name: "魔力放出·骑士突击",
        mark: "骑",
        kind: "dash",
        mode: "melee",
        caption: "魔力突击",
        damage: 12,
        accuracy: 0.86,
        charge: 1
      },
      {
        name: "直感反击",
        mark: "反",
        kind: "reflect",
        mode: "self",
        caption: "直感防反",
        damage: 0,
        windup: 0.2,
        charge: 1
      },
      {
        name: "誓约胜利之剑",
        mark: "剑",
        kind: "projectile",
        mode: "projectile",
        caption: "Excalibur",
        damage: 24,
        windup: 1.08,
        speed: 680,
        accuracy: 0.78,
        charge: 1,
        ultimate: true
      }
    ]
  },
  {
    id: "murasame",
    name: "丛雨",
    series: "千恋万花",
    title: "神刀宿灵 · 祓厄",
    hp: 1160,
    mechanic: "spirit-blade",
    palette: {
      primary: "#6ee7b7",
      secondary: "#f8fafc",
      dark: "#12312c",
      glow: "#bbf7d0",
      text: "#f4fff9"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/murasame-face.png",
        focusX: 0.5,
        focusY: 0.43,
        scale: 1.36
      },
      face: "#f1c4a8",
      hair: "#dff7f1",
      hairShadow: "#66a39b",
      eyes: "#48c7a3",
      outfit: "#183b35",
      accessory: "katana"
    },
    skills: [
      {
        name: "神依·清守",
        mark: "守",
        kind: "shield",
        mode: "self",
        caption: "清守净化",
        damage: 0,
        heal: 28,
        windup: 0.18
      },
      {
        name: "霞隐虚化",
        mark: "霞",
        kind: "void",
        mode: "self",
        caption: "虚化无伤",
        damage: 0,
        windup: 0.12
      },
      {
        name: "祓除结界",
        mark: "祓",
        kind: "void",
        mode: "self",
        caption: "结界净化",
        damage: 10,
        radius: 230,
        windup: 0.28
      }
    ]
  },
  {
    id: "misaka",
    name: "御坂美琴",
    series: "某科学的超电磁炮",
    title: "常盘台王牌 · Level 5",
    hp: 1160,
    mechanic: "railgun",
    palette: {
      primary: "#f59e0b",
      secondary: "#38bdf8",
      dark: "#261906",
      glow: "#fde68a",
      text: "#fff7ed"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/misaka.png",
        focusX: 0.5,
        focusY: 0.3,
        scale: 2.05
      },
      face: "#efc2a5",
      hair: "#8b5a2b",
      hairShadow: "#4a2f17",
      eyes: "#b7791f",
      outfit: "#6b3f1d",
      accessory: "coin"
    },
    skills: [
      {
        name: "电击之枪",
        mark: "电",
        kind: "storm",
        mode: "projectile",
        caption: "命中布点",
        damage: 18,
        windup: 0.34,
        speed: 780,
        accuracy: 0.88
      },
      {
        name: "铁砂护幕",
        mark: "砂",
        kind: "shield",
        mode: "self",
        caption: "吸弹成点",
        damage: 0,
        windup: 0.2
      },
      {
        name: "磁力滑步",
        mark: "磁",
        kind: "dash",
        mode: "melee",
        caption: "滑步布点",
        damage: 16,
        windup: 0.2,
        accuracy: 0.88
      },
      {
        name: "超电磁炮",
        mark: "炮",
        kind: "projectile",
        mode: "projectile",
        caption: "节点弹射",
        damage: 145,
        windup: 1.0,
        speed: 1040,
        accuracy: 0.78,
        ultimate: true
      }
    ]
  },
  {
    id: "mitsuri",
    name: "甘露寺蜜璃",
    series: "鬼灭之刃",
    title: "恋柱 · 柔刃",
    hp: 1280,
    mechanic: "love-breath",
    palette: {
      primary: "#fb7185",
      secondary: "#a7f3d0",
      dark: "#3c1020",
      glow: "#fecdd3",
      text: "#fff1f2"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/mitsuri.png",
        focusX: 0.5,
        focusY: 0.35,
        scale: 1.46
      },
      face: "#f0c0a8",
      hair: "#f7a8b8",
      hairShadow: "#75c79a",
      eyes: "#7fd88d",
      outfit: "#2f1420",
      accessory: "ribbon"
    },
    skills: [
      {
        name: "恋之呼吸·猫足恋风",
        mark: "猫",
        kind: "dash",
        mode: "melee",
        caption: "柔刃叠裂",
        damage: 24,
        accuracy: 0.91
      },
      {
        name: "恋之呼吸·摇摆的恋情",
        mark: "摇",
        kind: "heal",
        mode: "self",
        caption: "回血牵引",
        damage: 12,
        heal: 54,
        radius: 315
      },
      {
        name: "恋之呼吸·恋猫时雨",
        mark: "雨",
        kind: "storm",
        mode: "area",
        caption: "雨幕叠裂",
        damage: 15,
        radius: 245,
        accuracy: 0.86
      },
      {
        name: "恋之呼吸·猫足狂恋",
        mark: "恋",
        kind: "copy",
        mode: "melee",
        caption: "撕裂乱舞",
        damage: 1,
        windup: 0.82,
        accuracy: 0.86,
        pierceCount: 9,
        ultimate: true
      }
    ]
  },
  {
    id: "mikasa",
    name: "三笠",
    series: "进击的巨人",
    title: "调查兵团 · 立体机动",
    hp: 1140,
    mechanic: "odm-gear",
    palette: {
      primary: "#64748b",
      secondary: "#ef4444",
      dark: "#1f2937",
      glow: "#cbd5e1",
      text: "#f8fafc"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/mikasa.png",
        focusX: 0.48,
        focusY: 0.28,
        scale: 1.95
      },
      face: "#e4b49c",
      hair: "#1c1c22",
      hairShadow: "#3f3f46",
      eyes: "#4b5563",
      outfit: "#2f3a36",
      accessory: "scarf"
    },
    skills: [
      {
        name: "双刃速斩",
        mark: "刃",
        kind: "dash",
        mode: "melee",
        caption: "近身双斩",
        damage: 11,
        accuracy: 0.9,
        charge: 1
      },
      {
        name: "钢索回避",
        mark: "索",
        kind: "reflect",
        mode: "self",
        caption: "钩索闪避",
        damage: 0,
        windup: 0.16,
        charge: 1
      },
      {
        name: "立体机动·回旋突袭",
        mark: "旋",
        kind: "storm",
        mode: "area",
        caption: "钩索回旋",
        damage: 12,
        radius: 210,
        accuracy: 0.85,
        charge: 1
      },
      {
        name: "阿克曼觉醒·断颈连斩",
        mark: "觉",
        kind: "copy",
        mode: "melee",
        caption: "高速处决",
        damage: 35,
        windup: 0.7,
        accuracy: 0.84,
        pierceCount: 6,
        ultimate: true
      }
    ]
  },
  {
    id: "shiki",
    name: "两仪式",
    series: "空之境界",
    title: "直死之魔眼 · 空境",
    hp: 1100,
    mechanic: "mystic-eyes",
    palette: {
      primary: "#2563eb",
      secondary: "#f8fafc",
      dark: "#07111f",
      glow: "#93c5fd",
      text: "#eff6ff"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/shiki.png",
        focusX: 0.5,
        focusY: 0.2,
        scale: 2.48
      },
      face: "#e7bda5",
      hair: "#111827",
      hairShadow: "#334155",
      eyes: "#60a5fa",
      outfit: "#0f172a",
      accessory: "katana"
    },
    skills: [
      {
        name: "短刀·一闪",
        mark: "闪",
        kind: "dash",
        mode: "melee",
        caption: "短刀刺切",
        damage: 10,
        accuracy: 0.9,
        charge: 1
      },
      {
        name: "直死凝视",
        mark: "死",
        kind: "reflect",
        mode: "self",
        caption: "看穿死线",
        damage: 0,
        windup: 0.22,
        charge: 1
      },
      {
        name: "死线切断",
        mark: "线",
        kind: "void",
        mode: "projectile",
        caption: "断线斩击",
        damage: 13,
        speed: 700,
        accuracy: 0.86,
        charge: 1
      },
      {
        name: "无垢识·万物之死",
        mark: "境",
        kind: "copy",
        mode: "melee",
        caption: "死线终切",
        damage: 36,
        windup: 0.92,
        accuracy: 0.82,
        pierceCount: 5,
        ultimate: true
      }
    ]
  },
  {
    id: "kurumi",
    name: "时崎狂三",
    series: "约会大作战",
    title: "第三精灵 · 刻刻帝",
    hp: 1080,
    mechanic: "time-clock",
    palette: {
      primary: "#7f1d1d",
      secondary: "#facc15",
      dark: "#16080b",
      glow: "#fecaca",
      text: "#fff7ed"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/kurumi.png",
        focusX: 0.5,
        focusY: 0.28,
        scale: 2.0
      },
      face: "#ecc0a8",
      hair: "#171012",
      hairShadow: "#6b1c25",
      eyes: "#facc15",
      outfit: "#2a0c12",
      accessory: "clock"
    },
    skills: [
      {
        name: "刻刻帝·一之弹",
        mark: "一",
        kind: "projectile",
        mode: "projectile",
        caption: "时间弹",
        damage: 9,
        speed: 720,
        accuracy: 0.87,
        charge: 1
      },
      {
        name: "四之弹·回溯",
        mark: "四",
        kind: "heal",
        mode: "self",
        caption: "时间回溯",
        heal: 54,
        charge: 1
      },
      {
        name: "七之弹·定身",
        mark: "七",
        kind: "void",
        mode: "area",
        caption: "时停领域",
        damage: 11,
        radius: 215,
        accuracy: 0.86,
        charge: 1
      },
      {
        name: "十二之弹·轮回狙杀",
        mark: "刻",
        kind: "projectile",
        mode: "projectile",
        caption: "轮回狙击",
        damage: 35,
        windup: 1.06,
        speed: 860,
        accuracy: 0.8,
        pierceCount: 4,
        ultimate: true
      }
    ]
  },
  {
    id: "madoka",
    name: "小圆",
    series: "魔法少女小圆",
    title: "圆环之理 · 希望弓",
    hp: 1180,
    mechanic: "hope-magic",
    palette: {
      primary: "#f9a8d4",
      secondary: "#fef3c7",
      dark: "#3a1230",
      glow: "#fbcfe8",
      text: "#fff1f2"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/madoka.png",
        focusX: 0.5,
        focusY: 0.24,
        scale: 2.18
      },
      face: "#f1c4ad",
      hair: "#f7a8c8",
      hairShadow: "#db5c96",
      eyes: "#f472b6",
      outfit: "#5b193f",
      accessory: "wand"
    },
    skills: [
      {
        name: "希望之箭",
        mark: "箭",
        kind: "projectile",
        mode: "projectile",
        caption: "粉光箭矢",
        damage: 8,
        speed: 700,
        accuracy: 0.88,
        charge: 1
      },
      {
        name: "治愈祈愿",
        mark: "愈",
        kind: "heal",
        mode: "self",
        caption: "祈愿回血",
        heal: 62,
        charge: 1
      },
      {
        name: "星光跃迁",
        mark: "星",
        kind: "dash",
        mode: "melee",
        caption: "星轨闪避",
        damage: 9,
        accuracy: 0.9,
        charge: 1
      },
      {
        name: "圆环之理·净化箭雨",
        mark: "圆",
        kind: "storm",
        mode: "area",
        caption: "净化箭雨",
        damage: 34,
        radius: 255,
        windup: 1.0,
        accuracy: 0.82,
        ultimate: true
      }
    ]
  },
  {
    id: "robin",
    name: "妮可罗宾",
    series: "海贼王",
    title: "花花果实 · 考古学者",
    hp: 1120,
    mechanic: "flower-arms",
    palette: {
      primary: "#7c3aed",
      secondary: "#f0abfc",
      dark: "#1e1033",
      glow: "#e9d5ff",
      text: "#faf5ff"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/robin.png",
        focusX: 0.49,
        focusY: 0.23,
        scale: 2.36
      },
      face: "#d7a583",
      hair: "#17121a",
      hairShadow: "#43364f",
      eyes: "#60a5fa",
      outfit: "#251345",
      accessory: "flower"
    },
    skills: [
      {
        name: "二轮花·掌握",
        mark: "掌",
        kind: "projectile",
        mode: "projectile",
        caption: "手臂抓取",
        damage: 8,
        speed: 620,
        accuracy: 0.88,
        charge: 1
      },
      {
        name: "防御之花",
        mark: "防",
        kind: "shield",
        mode: "self",
        caption: "手臂护墙",
        damage: 0,
        charge: 1
      },
      {
        name: "百花缭乱·翼",
        mark: "翼",
        kind: "dash",
        mode: "melee",
        caption: "花翼位移",
        damage: 10,
        accuracy: 0.88,
        charge: 1
      },
      {
        name: "巨大树·万紫千红",
        mark: "花",
        kind: "copy",
        mode: "melee",
        caption: "巨手绞杀",
        damage: 34,
        windup: 0.95,
        accuracy: 0.84,
        pierceCount: 8,
        ultimate: true
      }
    ]
  },
  {
    id: "nami",
    name: "娜美",
    series: "海贼王",
    title: "航海士 · 天候棒",
    hp: 1060,
    mechanic: "weather-art",
    palette: {
      primary: "#f97316",
      secondary: "#38bdf8",
      dark: "#2a1506",
      glow: "#bae6fd",
      text: "#fff7ed"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/nami.png",
        focusX: 0.52,
        focusY: 0.3,
        scale: 1.82
      },
      face: "#edb38f",
      hair: "#f97316",
      hairShadow: "#b45309",
      eyes: "#38bdf8",
      outfit: "#1c4a5d",
      accessory: "sparkle"
    },
    skills: [
      {
        name: "雷云电击",
        mark: "雷",
        kind: "storm",
        mode: "projectile",
        caption: "小雷云",
        damage: 9,
        speed: 690,
        accuracy: 0.86,
        charge: 1
      },
      {
        name: "海市蜃楼",
        mark: "幻",
        kind: "reflect",
        mode: "self",
        caption: "幻象闪避",
        damage: 0,
        windup: 0.18,
        charge: 1
      },
      {
        name: "风结推进",
        mark: "风",
        kind: "dash",
        mode: "melee",
        caption: "气流滑步",
        damage: 9,
        accuracy: 0.88,
        charge: 1
      },
      {
        name: "宙斯·雷霆天候",
        mark: "宙",
        kind: "storm",
        mode: "area",
        caption: "大雷云落雷",
        damage: 35,
        radius: 260,
        windup: 0.98,
        accuracy: 0.82,
        ultimate: true
      }
    ]
  },
  {
    id: "rem",
    name: "蕾姆",
    series: "Re:从零开始的异世界生活",
    title: "鬼族女仆 · 流星锤",
    hp: 1240,
    mechanic: "oni-maid",
    palette: {
      primary: "#60a5fa",
      secondary: "#c4b5fd",
      dark: "#0d1b36",
      glow: "#bfdbfe",
      text: "#eff6ff"
    },
    avatar: {
      image: {
        src: "/src/assets/avatars/rem.webp",
        focusX: 0.51,
        focusY: 0.28,
        scale: 1.78
      },
      face: "#e9bea6",
      hair: "#8fc7ff",
      hairShadow: "#315a8f",
      eyes: "#60a5fa",
      outfit: "#101827",
      accessory: "horn"
    },
    skills: [
      {
        name: "流星锤·碎击",
        mark: "锤",
        kind: "projectile",
        mode: "projectile",
        caption: "铁球重击",
        damage: 11,
        speed: 620,
        accuracy: 0.86,
        charge: 1
      },
      {
        name: "女仆急救",
        mark: "愈",
        kind: "heal",
        mode: "self",
        caption: "坚韧回血",
        heal: 50,
        charge: 1
      },
      {
        name: "鬼化突进",
        mark: "鬼",
        kind: "dash",
        mode: "melee",
        caption: "鬼力冲撞",
        damage: 13,
        accuracy: 0.86,
        charge: 1
      },
      {
        name: "鬼神乱舞·铁球风暴",
        mark: "乱",
        kind: "storm",
        mode: "area",
        caption: "铁球风暴",
        damage: 36,
        radius: 245,
        windup: 0.9,
        accuracy: 0.82,
        ultimate: true
      }
    ]
  }
];

export function getFighter(id: string) {
  return fighters.find((fighter) => fighter.id === id) ?? fighters[0];
}

export function createMatch(leftId: string, rightId: string, seed = Date.now()): MatchConfig {
  const left = getFighter(leftId);
  let right = getFighter(rightId);
  if (left.id === right.id) {
    right = fighters.find((fighter) => fighter.id !== left.id) ?? right;
  }
  return {
    id: `${left.id}-vs-${right.id}-${seed}`,
    title: `${left.name} VS ${right.name}`,
    left,
    right,
    duration: 48,
    seed
  };
}

export const defaultMatch = createMatch("shinobu", "saber", 1);
