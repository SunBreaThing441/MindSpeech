import {
  Cloud,
  Sun,
  Heart,
  Hand,
  Star,
  Moon,
  Volume2,
  Home,
  Utensils,
  Smile,
  HelpCircle,
  CheckCircle2,
  Clock,
  BookOpen,
  Music,
  ShieldCheck,
  Sparkles,
  Users,
  MessageCircle,
  Eye,
  Thermometer,
  Droplets,
  Coffee,
  Bell,
  ThumbsUp,
} from "lucide-react";

/**
 * 25 AAC symbols ordered so 3x3 (9), 4x4 (16), and 5x5 (25) grids
 * progressively expose core daily communication needs.
 * `pattern` supports color-blind pattern mode.
 */
export const PICTURE_CATALOG = [
  { label: "Water", Icon: Droplets, tone: "blue", pattern: "dots" },
  { label: "Happy", Icon: Sun, tone: "warm", pattern: "rays" },
  { label: "Love", Icon: Heart, tone: "coral", pattern: "hearts" },
  { label: "Help", Icon: Hand, tone: "amber", pattern: "stripes" },
  { label: "More", Icon: Star, tone: "green", pattern: "grid" },
  { label: "Rest", Icon: Moon, tone: "blue", pattern: "waves" },
  { label: "Food", Icon: Utensils, tone: "warm", pattern: "dots" },
  { label: "Yes", Icon: ThumbsUp, tone: "green", pattern: "check" },
  { label: "Done", Icon: CheckCircle2, tone: "green", pattern: "stripes" },
  // 4x4 (items 10-16)
  { label: "Home", Icon: Home, tone: "blue", pattern: "grid" },
  { label: "Talk", Icon: MessageCircle, tone: "blue", pattern: "waves" },
  { label: "Quiet", Icon: Volume2, tone: "sand", pattern: "dots" },
  { label: "Wait", Icon: Clock, tone: "amber", pattern: "stripes" },
  { label: "Friends", Icon: Users, tone: "green", pattern: "rays" },
  { label: "Question", Icon: HelpCircle, tone: "amber", pattern: "grid" },
  { label: "Calm", Icon: Cloud, tone: "blue", pattern: "waves" },
  // 5x5 (items 17-25)
  { label: "Warm", Icon: Thermometer, tone: "coral", pattern: "rays" },
  { label: "Drink", Icon: Coffee, tone: "warm", pattern: "dots" },
  { label: "Look", Icon: Eye, tone: "blue", pattern: "check" },
  { label: "Read", Icon: BookOpen, tone: "green", pattern: "stripes" },
  { label: "Music", Icon: Music, tone: "blue", pattern: "waves" },
  { label: "Safe", Icon: ShieldCheck, tone: "green", pattern: "grid" },
  { label: "Alert", Icon: Bell, tone: "coral", pattern: "stripes" },
  { label: "Smile", Icon: Smile, tone: "warm", pattern: "rays" },
  { label: "Great", Icon: Sparkles, tone: "green", pattern: "check" },
];

export const GRID_DIMENSIONS = {
  "3x3": { cols: 3, count: 9 },
  "4x4": { cols: 4, count: 16 },
  "5x5": { cols: 5, count: 25 },
};
