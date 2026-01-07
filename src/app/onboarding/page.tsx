"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

import { ProgressBar } from "@/components/onboarding/ProgressBar";
import { Step1VendorInfo } from "@/components/onboarding/Step1VendorInfo";
import { Step2Categories } from "@/components/onboarding/Step2Categories";
import { Step3Products } from "@/components/onboarding/Step3Products";
import { Step4Review } from "@/components/onboarding/Step4Review";
import { useOnboardingStore } from "@/store/onboardingStore";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";

const STEP_TITLES = [
  "Etablissement",
  "Categories",
  "Produits",
  "Recapitulatif",
];

const STEP_SUBTITLES = [
  "Remplissez les informations principales du vendeur.",
  "Configurez les categories de produits pour ce vendeur.",
  "Ajoutez les produits du catalogue.",
  "Verifiez et validez la creation.",
];

export default function OnboardingPage() {
  const router = useRouter();
  const { currentStep, vendor } = useOnboardingStore();
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUserId(user.id);
      setIsLoading(false);
    }

    checkAuth();
  }, [router]);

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
            <span className="font-semibold">Ajouter un vendeur</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
            JS
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-6 max-w-3xl">
        {/* Step Header */}
        <div className="mb-2">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">
              Etape {currentStep}/4 - {STEP_TITLES[currentStep - 1]}
            </h1>
            {vendor.vendorType && currentStep > 1 && (
              <Badge variant="outline" className="rounded-full capitalize">
                {vendor.vendorType}
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-1">
            {STEP_SUBTITLES[currentStep - 1]}
          </p>
        </div>

        {/* Progress Bar */}
        <ProgressBar currentStep={currentStep} totalSteps={4} />

        {/* Step content */}
        <div>
          {currentStep === 1 && <Step1VendorInfo />}
          {currentStep === 2 && <Step2Categories />}
          {currentStep === 3 && <Step3Products />}
          {currentStep === 4 && userId && <Step4Review userId={userId} />}
        </div>
      </main>
    </div>
  );
}
