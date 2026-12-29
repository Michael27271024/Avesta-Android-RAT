// Avesta — build disguise templates.
// Ports the social-engineering/icon-hiding trick from the "Instagram VIP"
// style RAT: each template changes the displayed label, optional launcher
// hiding, and an optional second activity-alias label so the installed app
// masquerades as something benign.

export interface BuildTemplate {
  id: string;
  name: string;
  emoji: string;
  /** Label shown under the app icon. */
  label: string;
  /** Optional second disguise label (e.g. "Chrome") — added as an activity-alias. */
  alias?: string;
  /** Hide the launcher icon entirely (removes MAIN/LAUNCHER). */
  hideLauncher: boolean;
  /** Allow cleartext (HTTP) traffic for this disguise. */
  cleartext?: boolean;
  description: string;
}

export const BUILD_TEMPLATES: BuildTemplate[] = [
  {
    id: "instagram-vip",
    name: "Instagram VIP",
    emoji: "📸",
    label: "Instagram VIP",
    hideLauncher: false,
    cleartext: true,
    description: "ظاهر اپ شبکه اجتماعی؛ مناسب مهندسی اجتماعی",
  },
  {
    id: "chrome",
    name: "Chrome",
    emoji: "🌐",
    label: "Chrome",
    alias: "Chrome",
    hideLauncher: false,
    cleartext: true,
    description: "ناوبرگر مرورگر با alias مخفی Chrome",
  },
  {
    id: "system-ui",
    name: "System Update",
    emoji: "⚙️",
    label: "System Update",
    hideLauncher: true,
    cleartext: false,
    description: "بدون آیکون لانچر — شبیه جزء سیستمی",
  },
  {
    id: "play-services",
    name: "Google Play Services",
    emoji: "🔧",
    label: "Google Play Services",
    hideLauncher: true,
    cleartext: false,
    description: "بدون آیکون — شبیه سرویس گوگل",
  },
  {
    id: "telegram-plus",
    name: "Telegram Plus",
    emoji: "✈️",
    label: "Telegram Plus",
    hideLauncher: false,
    cleartext: true,
    description: "کلون تلگرام",
  },
  {
    id: "calculator",
    name: "Calculator",
    emoji: "🧮",
    label: "Calculator",
    hideLauncher: false,
    cleartext: true,
    description: "ماشینحساب بیگناه",
  },
];

export function getTemplate(id?: string): BuildTemplate | undefined {
  if (!id) return undefined;
  return BUILD_TEMPLATES.find((t) => t.id === id);
}
