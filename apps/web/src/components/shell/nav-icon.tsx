import {
  Circle,
  AudioLines,
  BookX,
  Bot,
  ChartColumn,
  FileCheck,
  GraduationCap,
  Headphones,
  Languages,
  LayoutDashboard,
  Library,
  ListChecks,
  MessageCircle,
  MessageSquareText,
  Mic,
  PenLine,
  Route,
  SpellCheck,
  Wrench,
  Zap,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  AudioLines,
  BookX,
  Bot,
  ChartColumn,
  FileCheck,
  GraduationCap,
  Headphones,
  Languages,
  LayoutDashboard,
  Library,
  ListChecks,
  MessageCircle,
  MessageSquareText,
  Mic,
  PenLine,
  Route,
  SpellCheck,
  Wrench,
  Zap,
};

export function NavIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[name] ?? Circle;
  return <Icon aria-hidden {...props} />;
}
