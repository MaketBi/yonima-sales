"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Store,
  CheckCircle,
  Clock,
  ArrowLeft,
  Eye,
  Edit,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";

interface Vendor {
  id: string;
  name: string;
  phone: string;
  address: string;
  vendor_type: string;
  is_active: boolean;
  created_at: string;
}

export default function VendorsPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    async function loadVendors() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data: vendorsData } = await supabase
        .from("vendors")
        .select("id, name, phone, address, vendor_type, is_active, created_at")
        .order("created_at", { ascending: false });

      if (vendorsData) {
        setVendors(vendorsData);
        setFilteredVendors(vendorsData);
      }

      setIsLoading(false);
    }

    loadVendors();
  }, [router]);

  useEffect(() => {
    let filtered = vendors;

    if (searchQuery) {
      filtered = filtered.filter(
        (v) =>
          v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.phone.includes(searchQuery) ||
          v.address?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((v) =>
        statusFilter === "active" ? v.is_active : !v.is_active
      );
    }

    setFilteredVendors(filtered);
  }, [searchQuery, statusFilter, vendors]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="p-2 -ml-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <span className="font-semibold">Vendeurs</span>
          </div>
          <Button asChild size="sm" className="rounded-xl">
            <Link href="/onboarding">
              <Plus className="h-4 w-4 mr-2" />
              Nouveau
            </Link>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-6">
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher un vendeur..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-xl"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40 rounded-xl">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="active">Actifs</SelectItem>
              <SelectItem value="pending">En attente</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 border text-center">
            <p className="text-2xl font-bold">{vendors.length}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
          <div className="bg-white rounded-xl p-4 border text-center">
            <p className="text-2xl font-bold text-green-600">
              {vendors.filter((v) => v.is_active).length}
            </p>
            <p className="text-xs text-muted-foreground">Actifs</p>
          </div>
          <div className="bg-white rounded-xl p-4 border text-center">
            <p className="text-2xl font-bold text-orange-600">
              {vendors.filter((v) => !v.is_active).length}
            </p>
            <p className="text-xs text-muted-foreground">En attente</p>
          </div>
        </div>

        {/* Vendors List */}
        {filteredVendors.length > 0 ? (
          <div className="bg-white rounded-2xl border divide-y">
            {filteredVendors.map((vendor) => (
              <div
                key={vendor.id}
                className="p-4 flex items-center gap-4 hover:bg-muted/50"
              >
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center font-medium text-lg">
                  {vendor.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium truncate">{vendor.name}</p>
                    <Badge
                      variant={vendor.is_active ? "default" : "secondary"}
                      className={`text-xs ${
                        vendor.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {vendor.is_active ? "ACTIF" : "EN ATTENTE"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {vendor.phone} • {vendor.address || "Adresse non renseignee"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {vendor.vendor_type && (
                      <span className="capitalize">{vendor.vendor_type} • </span>
                    )}
                    Cree le{" "}
                    {new Date(vendor.created_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/vendors/${vendor.id}`}>
                        <Eye className="h-4 w-4 mr-2" />
                        Voir
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/vendors/${vendor.id}/edit`}>
                        <Edit className="h-4 w-4 mr-2" />
                        Modifier
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-red-600">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Supprimer
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border p-8 text-center">
            <Store className="h-12 w-12 mx-auto mb-2 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground mb-4">
              {searchQuery || statusFilter !== "all"
                ? "Aucun vendeur ne correspond a votre recherche"
                : "Aucun vendeur cree pour le moment"}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <Button asChild className="rounded-xl">
                <Link href="/onboarding">
                  <Plus className="h-4 w-4 mr-2" />
                  Creer un vendeur
                </Link>
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
