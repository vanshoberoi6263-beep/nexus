import {
  MonitorSmartphone, Search, Code2, ShoppingBag, Cloud, Lightbulb, Rocket, Smartphone, Megaphone, PenTool,
  ShieldCheck, BarChart3, Globe, Layers, Palette, Server, Database, Zap, Target, TrendingUp, Users, Headphones,
  Cpu, Workflow, Sparkles, LineChart, Mail, Phone, MapPin, Clock, MessageCircle, ArrowUpRight, ArrowRight, Check,
  Star, Gauge, LayoutGrid, Bot, Wrench, Lock, FileText, Settings, Eye, MousePointerClick, Timer, Share2, Copy,
  Calendar, Tag, Award, Briefcase, Building2, Brain, Boxes, PieChart, Activity, Wand2, Camera, Video, Cog,
  CircleCheck, HeartHandshake, Handshake, Store, Truck, CreditCard, Newspaper, BookOpen, GraduationCap, Stethoscope,
  Plane, Home, Utensils, Factory, Leaf, Infinity as InfinityIcon, Link2, Waves, Maximize2, Type, HelpCircle,
  FileSearch, ChevronRight, ChevronDown, Menu, X, Send, Quote, ArrowUp, Play,
} from "lucide-react";

// Curated, premium icon set. Admin picks from these names.
export const ICONS = {
  MonitorSmartphone, Search, Code2, ShoppingBag, Cloud, Lightbulb, Rocket, Smartphone, Megaphone, PenTool,
  ShieldCheck, BarChart3, Globe, Layers, Palette, Server, Database, Zap, Target, TrendingUp, Users, Headphones,
  Cpu, Workflow, Sparkles, LineChart, Gauge, LayoutGrid, Bot, Wrench, Lock, FileText, Settings, Eye,
  MousePointerClick, Timer, Award, Briefcase, Building2, Brain, Boxes, PieChart, Activity, Wand2, Camera, Video, Cog,
  HeartHandshake, Handshake, Store, Truck, CreditCard, Newspaper, BookOpen, GraduationCap, Stethoscope, Plane, Home,
  Utensils, Factory, Leaf, Infinity: InfinityIcon, Link2, Star,
};
export const ICON_NAMES = Object.keys(ICONS);

// UI icons used around the site (not in the picker)
export const UI = {
  Mail, Phone, MapPin, Clock, MessageCircle, ArrowUpRight, ArrowRight, Check, CircleCheck, Share2, Copy, Calendar,
  Tag, Timer, Waves, Maximize2, Type, HelpCircle, FileSearch, ChevronRight, ChevronDown, Menu, X, Send, Quote,
  ArrowUp, Play, Sparkles, Star, Newspaper, Eye,
};

export default function Icon({ name, size = 24, strokeWidth = 1.75, ...rest }) {
  const C = ICONS[name] || UI[name] || Sparkles;
  return <C size={size} strokeWidth={strokeWidth} aria-hidden="true" {...rest} />;
}

/* Brand icons (Lucide no longer ships logos) */
const brand = (d) =>
  function BrandIcon({ size = 20 }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  };
export const LinkedInIcon = brand("M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 21 11.2 21 14.5V21h-4v-5.8c0-1.4-.03-3.2-1.95-3.2-1.95 0-2.25 1.52-2.25 3.1V21H9z");
export const XIcon = brand("M17.75 3h3.07l-6.72 7.68L22 21h-6.19l-4.85-6.34L5.4 21H2.33l7.19-8.21L2 3h6.35l4.38 5.79zm-1.08 16.2h1.7L7.42 4.71H5.6z");
export const InstagramIcon = brand("M12 2.2c3.2 0 3.58 0 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58 0-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.2 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85C2.42 3.92 3.94 2.37 7.15 2.27 8.42 2.21 8.8 2.2 12 2.2zm0 4.86a4.94 4.94 0 1 0 0 9.88 4.94 4.94 0 0 0 0-9.88zm0 8.15a3.21 3.21 0 1 1 0-6.42 3.21 3.21 0 0 1 0 6.42zm5.14-9.5a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3z");
export const FacebookIcon = brand("M14 8.5V6.6c0-.85.2-1.3 1.53-1.3H17V2.2c-.3-.04-1.3-.13-2.5-.13-2.48 0-4.17 1.5-4.17 4.27V8.5H7.6v3.4h2.73V22H14V11.9h2.73l.42-3.4z");
export const YouTubeIcon = brand("M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6z");
export const WhatsAppIcon = brand("M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.1c-.24.68-1.42 1.3-1.95 1.34-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.93-4.66-4.11-.13-.18-1.1-1.47-1.1-2.8 0-1.33.7-1.99.95-2.26.24-.27.53-.34.71-.34h.51c.16 0 .38-.06.6.46.24.55.8 1.9.87 2.04.07.13.11.3.02.48-.09.18-.13.29-.27.45l-.4.47c-.13.13-.27.28-.12.55.16.27.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.27.13.43.11.58-.07.16-.18.67-.78.85-1.05.18-.27.36-.22.6-.13.24.09 1.56.74 1.83.87.27.13.45.2.51.31.07.11.07.64-.17 1.32z");

export function SocialIcon({ url, size = 18 }) {
  const u = String(url || "").toLowerCase();
  const C = u.includes("linkedin") ? LinkedInIcon
    : u.includes("instagram") ? InstagramIcon
    : u.includes("facebook") ? FacebookIcon
    : u.includes("youtube") ? YouTubeIcon
    : u.includes("x.com") || u.includes("twitter") ? XIcon
    : u.includes("wa.me") || u.includes("whatsapp") ? WhatsAppIcon
    : null;
  if (!C) return <Globe size={size} strokeWidth={1.75} aria-hidden="true" />;
  return <C size={size} />;
}
