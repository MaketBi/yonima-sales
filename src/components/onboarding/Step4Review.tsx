"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Loader2,
  Check,
  MapPin,
  Phone,
  FolderOpen,
  Package,
  Pencil,
  Rocket,
  AlertCircle,
} from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useOnboardingStore } from "@/store/onboardingStore";
import { submitOnboarding } from "@/services/onboardingService";

interface Step4ReviewProps {
  userId: string;
}

export function Step4Review({ userId }: Step4ReviewProps) {
  const {
    vendor,
    categories,
    products,
    prevStep,
    setCurrentStep,
    isSubmitting,
    setIsSubmitting,
    setCreatedVendorId,
    reset,
  } = useOnboardingStore();

  const [isSuccess, setIsSuccess] = useState(false);
  const [sendWelcomeSms, setSendWelcomeSms] = useState(true);

  const selectedCategories = categories.filter((c) => c.selected);

  async function handleSubmit() {
    setIsSubmitting(true);

    try {
      const result = await submitOnboarding(vendor, categories, products, userId);

      setCreatedVendorId(result.vendorId);
      setIsSuccess(true);
      toast.success("Etablissement cree avec succes!");
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de la creation"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleNewVendor() {
    reset();
  }

  if (isSuccess) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="h-12 w-12 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Etablissement cree!</h2>
        <p className="text-muted-foreground mb-8">
          L'etablissement "{vendor.name}" a ete cree avec succes.
        </p>
        <div className="bg-muted/50 rounded-2xl p-6 max-w-sm mx-auto mb-8">
          <div className="space-y-2 text-sm">
            <p className="flex justify-between">
              <span className="text-muted-foreground">Categories</span>
              <span className="font-medium">{selectedCategories.length}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-muted-foreground">Produits</span>
              <span className="font-medium">{products.length}</span>
            </p>
          </div>
        </div>
        <Button onClick={handleNewVendor} size="lg" className="rounded-xl">
          <Rocket className="h-5 w-5 mr-2" />
          Creer un autre etablissement
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="text-center py-6">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold">Pret a creer !</h2>
        <p className="text-muted-foreground mt-2">
          Veuillez verifier les informations ci-dessous avant de valider la
          creation du compte vendeur.
        </p>
      </div>

      {/* Vendor Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <div className="flex items-start gap-4">
          {/* Logo */}
          <div className="w-16 h-16 rounded-full bg-green-900 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {vendor.logoUrl ? (
              <Image
                src={vendor.logoUrl}
                alt={vendor.name}
                width={64}
                height={64}
                className="object-cover"
              />
            ) : (
              <span className="text-2xl font-bold text-white">
                {vendor.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold">{vendor.name}</h3>
              <button
                onClick={() => setCurrentStep(1)}
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-primary">Vendeur #{Math.floor(Math.random() * 9000) + 1000}</p>

            <div className="mt-3 space-y-1">
              <p className="text-sm flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {vendor.address || "Non defini"}
              </p>
              <p className="text-sm flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                +221 {vendor.phone}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <FolderOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-semibold">{selectedCategories.length}</p>
              <p className="text-xs text-muted-foreground">Categories</p>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <Package className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="font-semibold">{products.length}</p>
                <p className="text-xs text-muted-foreground">Produits</p>
              </div>
            </div>
          </div>
        </div>

        {/* Categories list */}
        <div className="mt-4">
          <p className="text-sm text-muted-foreground mb-2">Categories:</p>
          <ul className="list-disc list-inside text-sm space-y-1">
            {selectedCategories.slice(0, 4).map((cat) => (
              <li key={cat.id}>{cat.name}</li>
            ))}
            {selectedCategories.length > 4 && (
              <li className="text-muted-foreground">
                +{selectedCategories.length - 4} autres
              </li>
            )}
          </ul>
        </div>

        {/* Products preview */}
        {products.length > 0 && (
          <div className="mt-4">
            <p className="text-sm text-muted-foreground mb-2">Produits:</p>
            <div className="flex flex-wrap gap-2">
              {products.slice(0, 3).map((product) => (
                <Badge key={product.id} variant="outline" className="rounded-full">
                  {product.name}
                </Badge>
              ))}
              {products.length > 3 && (
                <Badge variant="secondary" className="rounded-full">
                  +{products.length - 3} autres
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Send SMS Option */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border">
        <label className="flex items-start gap-3 cursor-pointer">
          <Checkbox
            checked={sendWelcomeSms}
            onCheckedChange={(checked) => setSendWelcomeSms(checked as boolean)}
            className="mt-0.5"
          />
          <div>
            <p className="font-medium flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              Envoyer SMS de bienvenue au vendeur
            </p>
            <p className="text-sm text-muted-foreground">
              Le vendeur recevra ses identifiants de connexion temporaires
              immediatement.
            </p>
          </div>
        </label>
      </div>

      {/* Warning */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-amber-800">Validation requise</p>
            <p className="text-sm text-amber-700">
              Le compte vendeur sera cree avec le statut{" "}
              <strong>inactif</strong>. Il ne sera visible sur la plateforme
              qu'apres validation par un administrateur regional.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={prevStep}
          disabled={isSubmitting}
          className="flex-1 h-14 rounded-xl"
        >
          Precedent
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex-1 h-14 rounded-xl"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Creation...
            </>
          ) : (
            <>
              Creer le vendeur
              <Rocket className="h-5 w-5 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
