"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  UtensilsCrossed,
  ShoppingCart,
  Store,
  Upload,
  Loader2,
  X,
  MapPin,
  Camera,
} from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { vendorSchema, VendorSchemaInput } from "@/lib/validations/vendorSchema";
import { useOnboardingStore } from "@/store/onboardingStore";
import { uploadImage } from "@/services/onboardingService";
import { VendorType } from "@/types";
import { cn } from "@/lib/utils";

const vendorTypes: { type: VendorType; label: string; icon: React.ElementType }[] = [
  { type: "restaurant", label: "Restaurant", icon: UtensilsCrossed },
  { type: "superette", label: "Epicerie", icon: ShoppingCart },
  { type: "boutique", label: "Commerce", icon: Store },
];

const quartiers = [
  "Plateau",
  "Medina",
  "Fann",
  "Mermoz",
  "Sacre Coeur",
  "Almadies",
  "Ouakam",
  "Yoff",
  "Parcelles Assainies",
  "Grand Dakar",
  "Pikine",
  "Guediawaye",
  "Rufisque",
  "Thiaroye",
  "Keur Massar",
];

export function Step1VendorInfo() {
  const { vendor, setVendor, nextStep, initializeCategoriesFromTemplate } =
    useOnboardingStore();
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<VendorSchemaInput>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      name: vendor.name,
      vendorType: vendor.vendorType || undefined,
      phone: vendor.phone,
      address: vendor.address,
      latitude: vendor.latitude,
      longitude: vendor.longitude,
      logoUrl: vendor.logoUrl,
      coverUrl: vendor.coverUrl,
    },
  });

  // Format phone for display
  const formatPhoneDisplay = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 2) return digits;
    if (digits.length <= 5) return `${digits.slice(0, 2)} ${digits.slice(2)}`;
    if (digits.length <= 7)
      return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
    return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 9);
    form.setValue("phone", value);
  };

  async function handleImageUpload(file: File) {
    setIsUploadingLogo(true);
    try {
      const url = await uploadImage(file, "vendor-assets", "onboarding/logos");
      setVendor({ logoUrl: url });
      form.setValue("logoUrl", url);
      toast.success("Logo uploade");
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'upload");
    } finally {
      setIsUploadingLogo(false);
    }
  }

  async function handleGetLocation() {
    if (!navigator.geolocation) {
      toast.error("Geolocalisation non supportee");
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setVendor({ latitude, longitude });
        form.setValue("latitude", latitude);
        form.setValue("longitude", longitude);
        toast.success("Position recuperee");
        setIsGettingLocation(false);
      },
      (error) => {
        console.error(error);
        toast.error("Impossible de recuperer la position");
        setIsGettingLocation(false);
      }
    );
  }

  function onSubmit(data: VendorSchemaInput) {
    setVendor({
      ...data,
      logoUrl: vendor.logoUrl,
    });

    // Initialize category templates based on vendor type
    if (data.vendorType) {
      initializeCategoriesFromTemplate(data.vendorType);
    }

    nextStep();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {/* Vendor Type Selection */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <Label className="text-base font-semibold mb-4 block">
          Type d'etablissement
        </Label>
        <div className="grid grid-cols-3 gap-3">
          {vendorTypes.map(({ type, label, icon: Icon }) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                form.setValue("vendorType", type);
                setVendor({ vendorType: type });
              }}
              className={cn(
                "p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all",
                form.watch("vendorType") === type
                  ? "border-primary bg-green-50"
                  : "border-border hover:border-primary/50 bg-white"
              )}
            >
              <Icon
                className={cn(
                  "h-8 w-8",
                  form.watch("vendorType") === type
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              />
              <span
                className={cn(
                  "text-sm font-medium",
                  form.watch("vendorType") === type
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                {label}
              </span>
            </button>
          ))}
        </div>
        {form.formState.errors.vendorType && (
          <p className="text-red-500 text-sm mt-2">
            {form.formState.errors.vendorType.message}
          </p>
        )}
      </div>

      {/* General Info */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <Label className="text-base font-semibold mb-4 block">
          Informations generales
        </Label>

        <div className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Nom de l'etablissement</Label>
            <Input
              id="name"
              {...form.register("name")}
              placeholder="Ex: Chez Mamadou"
              className="h-12 rounded-xl"
            />
            {form.formState.errors.name && (
              <p className="text-red-500 text-sm">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label>Telephone du vendeur</Label>
            <div className="flex items-center border rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary">
              <div className="flex items-center gap-1 px-3 py-3 bg-muted border-r text-sm">
                <span>+221</span>
              </div>
              <Input
                type="tel"
                value={formatPhoneDisplay(form.watch("phone") || "")}
                onChange={handlePhoneChange}
                placeholder="77 000 00 00"
                className="border-0 focus-visible:ring-0 h-12"
              />
            </div>
            {form.formState.errors.phone && (
              <p className="text-red-500 text-sm">
                {form.formState.errors.phone.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <Label className="text-base font-semibold mb-4 block">Localisation</Label>

        <div className="space-y-4">
          {/* GPS Button */}
          <Button
            type="button"
            variant="outline"
            onClick={handleGetLocation}
            disabled={isGettingLocation}
            className="w-full h-12 rounded-xl bg-green-50 border-green-200 text-primary hover:bg-green-100"
          >
            {isGettingLocation ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <MapPin className="h-5 w-5 mr-2" />
            )}
            Utiliser ma position actuelle
          </Button>

          {vendor.latitude && vendor.longitude && (
            <p className="text-sm text-green-600 text-center">
              Position enregistree
            </p>
          )}

          {/* Quartier */}
          <div className="space-y-2">
            <Label>Quartier</Label>
            <Select
              value={form.watch("address") || ""}
              onValueChange={(value) => {
                form.setValue("address", value);
                setVendor({ address: value });
              }}
            >
              <SelectTrigger className="h-12 rounded-xl">
                <SelectValue placeholder="Selectionner un quartier" />
              </SelectTrigger>
              <SelectContent>
                {quartiers.map((quartier) => (
                  <SelectItem key={quartier} value={quartier}>
                    {quartier}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.address && (
              <p className="text-red-500 text-sm">
                {form.formState.errors.address.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Visual Identity */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <Label className="text-base font-semibold mb-4 block">
          Identite visuelle
        </Label>

        <input
          ref={logoInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImageUpload(file);
          }}
        />

        {vendor.logoUrl ? (
          <div className="relative w-full h-32 rounded-xl overflow-hidden border-2 border-dashed border-green-200 bg-green-50">
            <Image
              src={vendor.logoUrl}
              alt="Logo"
              fill
              className="object-contain p-4"
            />
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-8 w-8"
              onClick={() => {
                setVendor({ logoUrl: null });
                form.setValue("logoUrl", null);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => logoInputRef.current?.click()}
            disabled={isUploadingLogo}
            className="w-full h-32 border-2 border-dashed border-muted-foreground/30 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-green-50/50 transition-colors"
          >
            {isUploadingLogo ? (
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            ) : (
              <>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Camera className="h-6 w-6 text-primary" />
                </div>
                <span className="text-sm font-medium">Ajouter un logo</span>
                <span className="text-xs text-muted-foreground">
                  PNG, JPG jusqu'a 5MB
                </span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Submit */}
      <Button type="submit" className="w-full h-14 text-base rounded-xl">
        Suivant
      </Button>

      {/* Help Link */}
      <p className="text-center">
        <a href="#" className="text-sm text-primary hover:underline">
          Besoin d'aide ?
        </a>
      </p>
    </form>
  );
}
