/**
 * Vuesax / Iconsax icon library exposed with the icon names used across the app.
 * Single source of truth for iconography — swap a mapping here to restyle globally.
 */
import {
  Activity as SaxActivity,
  Add as SaxAdd,
  ArrowDown2 as SaxArrowDown2,
  ArrowLeft as SaxArrowLeft,
  ArrowLeft2 as SaxArrowLeft2,
  ArrowRight as SaxArrowRight,
  ArrowRight2 as SaxArrowRight2,
  ArrowUp2 as SaxArrowUp2,
  Box as SaxBox,
  Briefcase as SaxBriefcase,
  Calendar as SaxCalendar,
  Call as SaxCall,
  ChartSquare as SaxChartSquare,
  ClipboardTick as SaxClipboardTick,
  Clock as SaxClock,
  CloseCircle as SaxCloseCircle,
  Command as SaxCommand,
  Cup as SaxCup,
  Danger as SaxDanger,
  DirectInbox as SaxDirectInbox,
  DocumentDownload as SaxDocumentDownload,
  DocumentText as SaxDocumentText,
  DocumentUpload as SaxDocumentUpload,
  DollarCircle as SaxDollarCircle,
  Edit as SaxEdit,
  Edit2 as SaxEdit2,
  Element3 as SaxElement3,
  Element4 as SaxElement4,
  Export as SaxExport,
  Eye as SaxEye,
  Flash as SaxFlash,
  Folder as SaxFolder,
  FolderFavorite as SaxFolderFavorite,
  Gift as SaxGift,
  Gps as SaxGps,
  Grid2 as SaxGrid2,
  HambergerMenu as SaxHambergerMenu,
  Hierarchy as SaxHierarchy,
  InfoCircle as SaxInfoCircle,
  Link2 as SaxLink2,
  Lock as SaxLock,
  Logout as SaxLogout,
  Magicpen as SaxMagicpen,
  Message as SaxMessage,
  MinusCirlce as SaxMinusCirlce,
  Moon as SaxMoon,
  More as SaxMore,
  Notification as SaxNotification,
  Paperclip as SaxPaperclip,
  People as SaxPeople,
  Personalcard as SaxPersonalcard,
  Profile2User as SaxProfile2User,
  Record as SaxRecord,
  SearchNormal1 as SaxSearchNormal1,
  Send2 as SaxSend2,
  Setting4 as SaxSetting4,
  ShieldCross as SaxShieldCross,
  Sms as SaxSms,
  Star1 as SaxStar1,
  Sun as SaxSun,
  TextalignJustifycenter as SaxTextalignJustifycenter,
  TickSquare as SaxTickSquare,
  ToggleOffCircle as SaxToggleOffCircle,
  Trash as SaxTrash,
  TrendDown as SaxTrendDown,
  TrendUp as SaxTrendUp,
  UserAdd as SaxUserAdd,
  UserTick as SaxUserTick,
  Wallet as SaxWallet,
  Wallet2 as SaxWallet2,
} from "iconsax-react";
import { SOLAR, type SolarName } from "@/lib/solar-icons";
import { X as LucideX, Check as LucideCheck, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
export { ChevronsDownUp, ChevronsUpDown };
import type { SVGProps } from "react";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  strokeWidth?: number | string;
  isActive?: boolean;
};

type SaxComponent = typeof SaxActivity;

/** Solar Linear icon from the bundled set in src/lib/solar-icons.ts. */
function solar(name: SolarName) {
  const Component = ({ size, isActive: _isActive, strokeWidth: _sw, ...rest }: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size ?? 20}
      height={size ?? 20}
      aria-hidden
      {...rest}
      dangerouslySetInnerHTML={{ __html: SOLAR[name] }}
    />
  );
  Component.displayName = `Solar(${name})`;
  return Component;
}

/** Wrap an Iconsax (vuesax) icon so it accepts the lucide-style prop shape. */
function sax(Base: SaxComponent, name: string) {
  const Component = ({ size, strokeWidth, color, ...rest }: IconProps) => (
    <Base
      variant="Linear"
      size={(size as number) ?? 20}
      color={(color as string) ?? "currentColor"}
      {...(strokeWidth !== undefined ? { strokeWidth: Number(strokeWidth) } : {})}
      {...(rest as Record<string, unknown>)}
    />
  );
  Component.displayName = `Vuesax(${name})`;
  return Component;
}

export const Activity = sax(SaxActivity, "Activity");
export const AlertTriangle = sax(SaxDanger, "Danger");
export const ArrowLeft = sax(SaxArrowLeft, "ArrowLeft");
export const ArrowRight = sax(SaxArrowRight, "ArrowRight");
export const Bell = sax(SaxNotification, "Notification");
export const Briefcase = sax(SaxBriefcase, "Briefcase");
export const IdCard = sax(SaxPersonalcard, "Personalcard");

/** Sidebar and header icons, Solar shapes. */
export const NavForms = solar("document-text");
export const ArrowDownSmall = solar("alt-arrow-down");
export const Flag = solar("flag");
export const MenuIcon = solar("hamburger-menu");
export const SunIcon = solar("sun-2");
export const MoonIcon = solar("moon");
export const CopyIcon = solar("copy");
export const HashIcon = solar("hashtag");
export const RulerIcon = solar("ruler");
export const TextFieldIcon = solar("text-field");
export const LongTextIcon = solar("align-left");
export const HistoryIcon = solar("history");
export const ExportIcon = solar("import");
export const YesNoIcon = solar("check-circle");
export const MenuDots = solar("menu-dots");
export const HelpCircle = solar("question-circle");
export const ChecklistIcon = solar("checklist-minimalistic");
export const DateFieldIcon = solar("calendar");
export const TimeFieldIcon = solar("clock-circle");
export const FileFieldIcon = solar("paperclip");
export const MultiSelectIcon = solar("check-square");
export const UploadIcon = solar("upload");
export const LocationIcon = solar("map-point");
export const LayersIcon = solar("layers");
export const TagIcon = solar("tag");
export const PersonIcon = solar("user-rounded");
export const StartIcon = solar("play-circle");
export const EndIcon = solar("stop-circle");
export const ToolboxIcon = solar("suitcase-lines");
export const NavJobs = solar("sort-from-top-to-bottom");
export const SystemIcon = solar("case-minimalistic");
export const CalendarDays = sax(SaxCalendar, "Calendar");
export const CalendarIcon = CalendarDays;
export const Calendar = CalendarDays;
/**
 * Plain checkmark — no circle. The system's only done/confirm/apply mark;
 * a check must never be drawn inside a ring anywhere in the app.
 */
export const Check = ({ strokeWidth = 2.25, isActive: _isActive, ...rest }: IconProps) => (
  <LucideCheck strokeWidth={Number(strokeWidth)} {...(rest as Record<string, unknown>)} />
);
Check.displayName = "PlainCheck";
/** Legacy name kept as an alias so every existing call site renders the plain mark. */
export const CheckCircle2 = Check;
export const Info = sax(SaxInfoCircle, "InfoCircle");
export const CheckSquare = sax(SaxTickSquare, "TickSquare");
export const ChevronDown = sax(SaxArrowDown2, "ArrowDown2");
export const ChevronDownIcon = ChevronDown;
export const ChevronUp = sax(SaxArrowUp2, "ArrowUp2");
export const ChevronUpIcon = ChevronUp;
export const ChevronLeft = sax(SaxArrowLeft2, "ArrowLeft2");
export const ChevronLeftIcon = ChevronLeft;
export const ChevronRight = sax(SaxArrowRight2, "ArrowRight2");
export const ChevronRightIcon = ChevronRight;
export const Circle = sax(SaxRecord, "Record");
export const CircleIcon = Circle;
export const ClipboardCheck = sax(SaxClipboardTick, "ClipboardTick");
export const Clock = sax(SaxClock, "Clock");
export const Columns3 = sax(SaxGrid2, "Grid2");
export const Command = sax(SaxCommand, "Command");
export const Diamond = sax(SaxRecord, "Record");
export const DollarSign = sax(SaxDollarCircle, "DollarCircle");
export const Download = sax(SaxDocumentDownload, "DocumentDownload");
export const Eye = sax(SaxEye, "Eye");
export const FileSpreadsheet = sax(SaxDocumentText, "DocumentText");
export const FileText = sax(SaxDocumentText, "DocumentText");
export const FileUp = sax(SaxDocumentUpload, "DocumentUpload");
export const Filter = sax(SaxSetting4, "Setting4");
/** Table row actions — Edit / Delete buttons. */
export const EditAction = sax(SaxEdit2, "Edit2");
export const DeleteAction = sax(SaxTrash, "Trash");
export const Flame = sax(SaxFlash, "Flash");
export const Folder = sax(SaxFolder, "Folder");
export const FolderFavorite = sax(SaxFolderFavorite, "FolderFavorite");
export const GanttChartSquare = sax(SaxChartSquare, "ChartSquare");
export const GitBranch = sax(SaxHierarchy, "Hierarchy");
/** Six dots: the handle of a card that can be dragged. */
export const GripVertical = ({
  size = 20,
  strokeWidth: _sw,
  isActive: _isActive,
  ...rest
}: IconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden {...rest}>
    {[6, 12, 18].flatMap((y) =>
      [9, 15].map((x) => <circle key={x + "-" + y} cx={x} cy={y} r="1.6" />),
    )}
  </svg>
);
export const Handshake = sax(SaxPeople, "People");
export const Inbox = sax(SaxDirectInbox, "DirectInbox");
export const LayoutDashboard = sax(SaxElement4, "Element4");
export const LayoutGrid = sax(SaxElement3, "Element3");
export const Link2 = sax(SaxLink2, "Link2");
export const List = sax(SaxTextalignJustifycenter, "TextalignJustifycenter");
export const Lock = sax(SaxLock, "Lock");
export const LogOut = sax(SaxLogout, "Logout");
export const Mail = sax(SaxSms, "Sms");
export const MessageSquare = sax(SaxMessage, "Message");
export const Minus = sax(SaxMinusCirlce, "MinusCirlce");
export const Moon = sax(SaxMoon, "Moon");
/**
 * Leave / day-off marker — a beach umbrella. The Iconsax sun glyph reads as a
 * snowflake at 12-16px, so leave gets its own unambiguous, offline-drawn mark.
 */
export const Umbrella = ({ size = 20, ...rest }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    {...(rest as Record<string, unknown>)}
  >
    <path
      fill="currentColor"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M11.5238 1.25C5.84974 1.25 1.25 5.84974 1.25 11.5238C1.25 12.201 1.79898 12.75 2.47619 12.75H11.25V20C11.25 20.6904 10.6904 21.25 10 21.25C9.30964 21.25 8.75 20.6904 8.75 20V19C8.75 18.5858 8.41421 18.25 8 18.25C7.58579 18.25 7.25 18.5858 7.25 19V20C7.25 21.5188 8.48122 22.75 10 22.75C11.5188 22.75 12.75 21.5188 12.75 20V12.75H21.5238C22.201 12.75 22.75 12.201 22.75 11.5238C22.75 5.84974 18.1503 1.25 12.4762 1.25H11.5238ZM8.84386 3.16683C5.39174 4.27297 2.87041 7.4588 2.75419 11.25H6.41544C6.59146 9.80771 6.94148 7.65426 7.60615 5.73755C7.92504 4.81796 8.32834 3.91674 8.84386 3.16683ZM7.92709 11.25C8.10314 9.86814 8.43343 7.93018 9.02335 6.229C9.38457 5.18734 9.82539 4.28791 10.3479 3.66173C10.8617 3.04589 11.4026 2.75 12 2.75C12.5974 2.75 13.1383 3.04589 13.6521 3.66173C14.1746 4.28791 14.6154 5.18734 14.9767 6.229C15.5666 7.93018 15.8969 9.86814 16.0729 11.25H7.92709ZM17.5846 11.25C17.4086 9.80771 17.0585 7.65426 16.3939 5.73755C16.075 4.81796 15.6717 3.91675 15.1562 3.16684C18.6083 4.27298 21.1296 7.45881 21.2458 11.25H17.5846Z"
    />
  </svg>
);
Umbrella.displayName = "Umbrella";
export const Sun = sax(SaxSun, "Sun");
export const MoreHorizontal = sax(SaxMore, "More");
export const MoreHorizontalIcon = MoreHorizontal;
export const Package = sax(SaxBox, "Box");
export const PanelLeft = sax(SaxHambergerMenu, "HambergerMenu");
export const PanelLeftClose = PanelLeft;
export const PanelLeftOpen = PanelLeft;
export const Paperclip = sax(SaxPaperclip, "Paperclip");
export const PartyPopper = sax(SaxGift, "Gift");
export const Pencil = sax(SaxEdit, "Edit");
export const Phone = sax(SaxCall, "Call");
export const PiggyBank = sax(SaxWallet2, "Wallet2");
export const Power = sax(SaxToggleOffCircle, "ToggleOffCircle");
/** Activate / deactivate toggle used by table row actions + confirm popups. */
/** Pill switch (knob on the right when active) — clearer than the circle variant at 16px. */
export const ToggleActive = ({ size = 20, ...rest }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    {...(rest as Record<string, unknown>)}
  >
    <rect x="2" y="6" width="20" height="12" rx="6" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="16" cy="12" r="3" fill="currentColor" />
  </svg>
);
ToggleActive.displayName = "ToggleActive";
export const Plus = sax(SaxAdd, "Add");
export const Search = sax(SaxSearchNormal1, "SearchNormal1");
export const SearchIcon = Search;
export const Send = sax(SaxSend2, "Send2");
export const ShieldAlert = sax(SaxShieldCross, "ShieldCross");
export const Sparkles = sax(SaxMagicpen, "Magicpen");
export const Star = sax(SaxStar1, "Star1");
export const Target = sax(SaxGps, "Gps");
export const Trash2 = sax(SaxTrash, "Trash");
export const TrendingUp = sax(SaxTrendUp, "TrendUp");
export const TrendingDown = sax(SaxTrendDown, "TrendDown");
export const Trophy = sax(SaxCup, "Cup");
export const Upload = sax(SaxExport, "Export");
export const UserCheck = sax(SaxUserTick, "UserTick");
export const UserPlus = sax(SaxUserAdd, "UserAdd");
export const Users = sax(SaxProfile2User, "Profile2User");
export const Wallet = sax(SaxWallet, "Wallet");
/** Close (✕) — plain thin X used by every dialog/sheet/chip close button. */
export const X = ({ strokeWidth = 1.5, ...rest }: IconProps) => (
  <LucideX strokeWidth={Number(strokeWidth)} {...(rest as Record<string, unknown>)} />
);
X.displayName = "CloseX";
/** Plain checkmark (no circle) — checkbox indicator. */
export const CheckMark = LucideCheck;
export const XIcon = X;
export const XCircle = sax(SaxCloseCircle, "CloseCircle");
export const Zap = sax(SaxFlash, "Flash");
