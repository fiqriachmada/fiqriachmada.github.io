import {
  AdjustmentsHorizontalIcon,
  MoonIcon,
  SunIcon,
  SparklesIcon,
} from "@heroicons/react/16/solid";

export interface ThemeOption {
  id: string;
  label: string;
  group: "standard" | "neo";
  icon: typeof SunIcon;
  iconColor: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "light",
    label: "Light",
    group: "standard",
    icon: SunIcon,
    iconColor: "text-amber-500 fill-amber-400",
  },
  {
    id: "dark",
    label: "Dark",
    group: "standard",
    icon: MoonIcon,
    iconColor: "text-indigo-400 fill-indigo-400",
  },
  {
    id: "system",
    label: "System",
    group: "standard",
    icon: AdjustmentsHorizontalIcon,
    iconColor: "text-slate-400 fill-slate-400",
  },
  {
    id: "neo-light",
    label: "Neo Light",
    group: "neo",
    icon: SparklesIcon,
    iconColor: "text-amber-500 fill-amber-400",
  },
  {
    id: "neo-dark",
    label: "Neo Dark",
    group: "neo",
    icon: SparklesIcon,
    iconColor: "text-lime-400 fill-lime-400",
  },
  {
    id: "neo-system",
    label: "Neo System",
    group: "neo",
    icon: SparklesIcon,
    iconColor: "text-pink-500 fill-pink-500",
  },
];
