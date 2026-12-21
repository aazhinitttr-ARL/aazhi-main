export interface StickySectionNavItem {
  label: string;
  id: string;
  icon?: React.ComponentType<{ className?: string }>;
  count?: number;
  theme?: "sky" | "indigo" | "teal" | "emerald" | "cyan" | "violet" | "blue" | "primary" | "slate";
}

interface StickySectionNavProps {
  items: StickySectionNavItem[];
  onItemClick?: (id: string) => void;
}

export function StickySectionNav(_props: StickySectionNavProps) {
  return null;
}
