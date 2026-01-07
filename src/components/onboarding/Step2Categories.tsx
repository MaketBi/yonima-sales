"use client";

import { useState } from "react";
import {
  Plus,
  Check,
  UtensilsCrossed,
  Coffee,
  Salad,
  IceCream,
  Wine,
  Soup,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useOnboardingStore } from "@/store/onboardingStore";

// Category icons mapping
const categoryIcons: Record<string, React.ElementType> = {
  Entrees: Soup,
  "Plats principaux": UtensilsCrossed,
  Accompagnements: Salad,
  Desserts: IceCream,
  Boissons: Coffee,
  Menus: Wine,
};

const getCategoryIcon = (name: string) => {
  return categoryIcons[name] || UtensilsCrossed;
};

export function Step2Categories() {
  const {
    vendor,
    categories,
    toggleCategory,
    addCustomCategory,
    nextStep,
    prevStep,
  } = useOnboardingStore();

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const selectedCategories = categories.filter((c) => c.selected);

  function handleAddCategory() {
    if (newCategoryName.trim()) {
      addCustomCategory(newCategoryName.trim());
      setNewCategoryName("");
      setShowAddDialog(false);
    }
  }

  function handleNext() {
    if (selectedCategories.length === 0) {
      return;
    }
    nextStep();
  }

  return (
    <div className="space-y-6">
      {/* Two Column Layout */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Left: Templates */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <h3 className="font-semibold">Templates suggeres</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Selectionnez les categories standard pour un {vendor.vendorType}.
          </p>

          <div className="space-y-2">
            {categories.map((category) => (
              <label
                key={category.id}
                className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer hover:bg-muted/50 transition-colors"
              >
                <Checkbox
                  checked={category.selected}
                  onCheckedChange={() => toggleCategory(category.id)}
                  className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <span className="font-medium">{category.name}</span>
              </label>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => {
              // Select all
              categories.forEach((cat) => {
                if (!cat.selected) toggleCategory(cat.id);
              });
            }}
            className="w-full mt-4 rounded-xl"
          >
            <Check className="h-4 w-4 mr-2" />
            Appliquer la selection
          </Button>
        </div>

        {/* Right: Selected Categories */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">
              Categories ajoutees ({selectedCategories.length})
            </h3>
            <button
              onClick={() => setShowAddDialog(true)}
              className="text-sm text-primary font-medium hover:underline"
            >
              + Ajouter personnalisee
            </button>
          </div>

          {selectedCategories.length > 0 ? (
            <div className="space-y-3">
              {selectedCategories.map((category) => {
                const Icon = getCategoryIcon(category.name);
                return (
                  <div
                    key={category.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/50"
                  >
                    <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                      <Icon className="h-5 w-5 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{category.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {category.description || "Aucune description"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Aucune categorie selectionnee</p>
            </div>
          )}

          {/* Add custom category inline */}
          <button
            onClick={() => setShowAddDialog(true)}
            className="w-full mt-4 p-4 border-2 border-dashed rounded-xl flex items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Ajouter une categorie personnalisee</span>
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={prevStep}
          className="flex-1 h-14 rounded-xl"
        >
          Precedent
        </Button>
        <Button
          type="button"
          onClick={handleNext}
          disabled={selectedCategories.length === 0}
          className="flex-1 h-14 rounded-xl"
        >
          Suivant
        </Button>
      </div>

      {/* Add Category Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Ajouter une categorie</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="categoryName">Nom de la categorie</Label>
              <Input
                id="categoryName"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Ex: Plats du jour"
                className="h-12 rounded-xl"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCategory();
                  }
                }}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAddDialog(false)}
              className="rounded-xl"
            >
              Annuler
            </Button>
            <Button
              type="button"
              onClick={handleAddCategory}
              disabled={!newCategoryName.trim()}
              className="rounded-xl"
            >
              Ajouter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
