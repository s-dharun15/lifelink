"use client";


import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  HeartHandshake,
  LayoutDashboard,
  HandHelping,
  PlusCircle,
  Users,
  Droplet,
  Building2,
  MessageSquare,
  Bell,
  ShieldAlert,
  LogOut,
  MapPin,
  Menu,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface AppShellProps {
  userName: string;
  district: string;
  roles: string[];
  children: React.ReactNode;
}

export function AppShell({ userName, district, roles, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const fetchUnread = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) return;

      const { count } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false);

      if (active) setUnreadCount(count || 0);
    };

    fetchUnread();

    const channel = supabase
      .channel("unread-notifications")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, fetchUnread)
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);


  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/requests/new", label: "Request Help", icon: PlusCircle },
    { href: "/requests/mine", label: "My Requests", icon: HandHelping },
    { href: "/help", label: "Explore Map & Feed", icon: MapPin },
    { href: "/volunteer/dashboard", label: "Volunteer Hub", icon: Users },
    { href: "/blood-donors", label: "Blood Donor Connect", icon: Droplet },
    { href: "/organization/dashboard", label: "Organization Portal", icon: Building2 },
    { href: "/messages", label: "Messages", icon: MessageSquare },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ];

  if (roles.includes("admin")) {
    navItems.push({ href: "/admin", label: "Admin Console", icon: ShieldAlert });
  }

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
              active
                ? "bg-[#13B8A6]/12 text-[#0D9488] font-semibold"
                : "text-[#5A6B82] hover:bg-[#F4F7FB] hover:text-[#101D32]"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F7FB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-[#E7EDF4] justify-between p-4 sticky top-0 h-screen">
        <div>
          <Link href="/" className="flex items-center gap-2.5 px-3 py-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#101D32] flex items-center justify-center text-[#13B8A6]">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg text-[#101D32]">LifeLink</span>
          </Link>
          <NavLinks />
        </div>

        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#101D32]/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[80vw] bg-white h-full p-4 flex flex-col justify-between z-10 shadow-xl">
            <div>
              <div className="flex items-center justify-between px-2 py-2 mb-5">
                <Link href="/" className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#101D32] flex items-center justify-center text-[#13B8A6]">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-base text-[#101D32]">LifeLink</span>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg text-[#5A6B82] hover:bg-[#F4F7FB]"
                  aria-label="Close Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Right Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#E7EDF4] px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E7EDF4] text-[#101D32] hover:bg-[#F4F7FB]"
              aria-label="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-medium text-[#5A6B82]">
              <MapPin className="w-4 h-4 text-[#13B8A6]" />
              <span>{district}, Tamil Nadu</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
                        <Link
              href="/notifications"
              className="relative p-2 rounded-xl border border-[#E7EDF4] text-[#5A6B82] hover:text-[#101D32] transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>

            <div className="flex items-center gap-2.5 pl-2.5 pr-3.5 py-1.5 rounded-full border border-[#E7EDF4] bg-[#F4F7FB]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-[#101D32]">{userName}</span>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-7xl w-full mx-auto flex-1">{children}</main>
      </div>
    </div>
  );
}
