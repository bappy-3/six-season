import { Building2, ClipboardCheck, FileBadge, MapPinned } from "lucide-react";
import { verificationItems } from "@/data/verification";

const checkIcons: Record<string, typeof Building2> = {
  registration: Building2,
  site: MapPinned,
  export: FileBadge,
  product: ClipboardCheck,
};

export const verificationChecks = verificationItems.map((item) => ({
  ...item,
  icon: checkIcons[item.id] ?? ClipboardCheck,
}));
