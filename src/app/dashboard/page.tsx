"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  Plus,
  Rocket,
  Users,
  CheckCircle,
  Clock,
  ArrowRight,
  Search,
  Bell,
  Settings,
  HelpCircle,
  LayoutDashboard,
  Store,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";

interface DashboardStats {
  totalVendors: number;
  activeVendors: number;
  pendingVendors: number;
}

interface RecentVendor {
  id: string;
  name: string;
  status: "active" | "pending" | "draft";
  progress: number;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [stats, setStats] = useState<DashboardStats>({
    totalVendors: 0,
    activeVendors: 0,
    pendingVendors: 0,
  });
  const [recentVendors, setRecentVendors] = useState<RecentVendor[]>([]);

  useEffect(() => {
    async function loadDashboard() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      // Get user from users table
      const { data: userData } = await supabase
        .from("users")
        .select("full_name, role, phone")
        .eq("id", user.id)
        .single();

      // Use full_name from users table, or extract name from email, or default
      let displayName = "Commercial";

      // Check if full_name is a valid name (not a phone number)
      const isPhoneNumber = (str: string) => /^[\d\s\+\-\(\)]+$/.test(str);

      if (userData?.full_name && !isPhoneNumber(userData.full_name)) {
        displayName = userData.full_name;
      } else if (user.email) {
        // Use email prefix as name, capitalize first letter
        const emailName = user.email.split("@")[0];
        displayName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
      }
      setUserName(displayName);

      // Get all vendors (for now, show all - later filter by created_by if needed)
      const { data: vendors } = await supabase
        .from("vendors")
        .select("id, name, is_active, created_at")
        .order("created_at", { ascending: false })
        .limit(20);

      if (vendors) {
        const active = vendors.filter((v) => v.is_active).length;
        const pending = vendors.filter((v) => !v.is_active).length;

        setStats({
          totalVendors: vendors.length,
          activeVendors: active,
          pendingVendors: pending,
        });

        // Map to recent vendors format
        setRecentVendors(
          vendors.slice(0, 4).map((v) => ({
            id: v.id,
            name: v.name,
            status: v.is_active ? "active" : "pending",
            progress: v.is_active ? 100 : 60,
            createdAt: new Date(v.created_at).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
            }),
          }))
        );
      }

      setIsLoading(false);
    }

    loadDashboard();
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r">
        {/* Logo */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Rocket className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg">SalesApp</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2 rounded-lg bg-green-50 text-primary font-medium"
          >
            <LayoutDashboard className="h-5 w-5" />
            Tableau de bord
          </Link>
          <Link
            href="/dashboard/vendors"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted"
          >
            <Store className="h-5 w-5" />
            Vendeurs
          </Link>
          <Link
            href="/dashboard/settings"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted"
          >
            <Settings className="h-5 w-5" />
            Parametres
          </Link>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t space-y-2">
          <Link
            href="#"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-muted"
          >
            <HelpCircle className="h-5 w-5" />
            Aide
          </Link>
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-medium">
              {userName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userName}</p>
              <p className="text-xs text-muted-foreground">Commercial</p>
            </div>
          </div>
          <button
            onClick={async () => {
              const supabase = createClient();
              await supabase.auth.signOut();
              router.push("/login");
            }}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-red-500 hover:bg-red-50 w-full"
          >
            <LogOut className="h-5 w-5" />
            Deconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un vendeur, un dossier..."
              className="pl-10 rounded-full bg-muted border-0"
            />
          </div>
          <Button variant="ghost" size="icon" className="rounded-full">
            <Bell className="h-5 w-5" />
          </Button>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-auto">
          {/* Welcome */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold">Bonjour, {userName} 👋</h1>
            <p className="text-muted-foreground">
              Voici vos performances et taches pour aujourd'hui.
            </p>
          </div>

          {/* CTA Card */}
          <div className="bg-gradient-to-r from-primary to-green-500 rounded-2xl p-6 mb-8 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-xl font-bold mb-2">Nouvel Onboarding</h2>
              <p className="text-white/80 mb-4 max-w-md">
                Demarrez l'inscription d'un nouveau vendeur et suivez sa
                progression en temps reel.
              </p>
              <Button
                asChild
                variant="secondary"
                className="bg-white text-primary hover:bg-white/90 rounded-xl"
              >
                <Link href="/onboarding">
                  <Plus className="h-4 w-4 mr-2" />
                  Creer un nouveau vendeur
                </Link>
              </Button>
            </div>
            <div className="absolute right-6 top-1/2 -translate-y-1/2">
              <Rocket className="h-24 w-24 text-white/20" />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-2xl p-6 border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Vendeurs Crees</p>
                  <p className="text-3xl font-bold mt-1">
                    {stats.totalVendors}
                    {stats.totalVendors > 0 && (
                      <span className="text-sm font-normal text-primary ml-2">
                        +2 auj.
                      </span>
                    )}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Actifs</p>
                  <p className="text-3xl font-bold mt-1">{stats.activeVendors}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">En attente</p>
                  <p className="text-3xl font-bold mt-1">{stats.pendingVendors}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Recent Vendors */}
          <div className="bg-white rounded-2xl border">
            <div className="p-6 border-b flex items-center justify-between">
              <div>
                <h3 className="font-semibold">En cours</h3>
                <p className="text-sm text-muted-foreground">
                  {recentVendors.length} dossiers
                </p>
              </div>
              <Link
                href="/dashboard/vendors"
                className="text-sm text-primary hover:underline"
              >
                Voir tout
              </Link>
            </div>

            {recentVendors.length > 0 ? (
              <div className="divide-y">
                {recentVendors.map((vendor) => (
                  <div
                    key={vendor.id}
                    className="p-4 flex items-center gap-4 hover:bg-muted/50"
                  >
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-medium">
                      {vendor.name
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">{vendor.name}</p>
                        <Badge
                          variant={
                            vendor.status === "active" ? "default" : "secondary"
                          }
                          className={`text-xs ${
                            vendor.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {vendor.status === "active"
                            ? "ACTIF"
                            : "VERIFICATION"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Demarre {vendor.createdAt}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-primary">{vendor.progress}%</p>
                      <div className="w-24 h-1.5 bg-muted rounded-full mt-1">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${vendor.progress}%` }}
                        />
                      </div>
                    </div>
                    <Link
                      href={`/dashboard/vendors/${vendor.id}`}
                      className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                      Continuer
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <Store className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Aucun vendeur cree pour le moment</p>
                <Button asChild className="mt-4 rounded-xl">
                  <Link href="/onboarding">
                    <Plus className="h-4 w-4 mr-2" />
                    Creer un vendeur
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
