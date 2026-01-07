"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Camera, Loader2, Check, Package } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOnboardingStore } from "@/store/onboardingStore";
import { uploadImage } from "@/services/onboardingService";

export function Step3Products() {
  const {
    categories,
    products,
    addProduct,
    removeProduct,
    nextStep,
    prevStep,
  } = useOnboardingStore();

  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productImageUrl, setProductImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const selectedCategories = categories.filter((c) => c.selected);

  async function handleImageUpload(file: File) {
    setIsUploading(true);
    try {
      const url = await uploadImage(file, "product-images", "onboarding");
      setProductImageUrl(url);
      toast.success("Image uploadee");
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'upload");
    } finally {
      setIsUploading(false);
    }
  }

  function handleAddProduct() {
    if (!selectedCategoryId || !productName.trim() || !productPrice) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }

    addProduct({
      categoryId: selectedCategoryId,
      name: productName.trim(),
      description: "",
      price: parseFloat(productPrice),
      unit: "unite",
      imageUrl: productImageUrl,
    });

    // Reset form
    setProductName("");
    setProductPrice("");
    setProductImageUrl(null);
    toast.success("Produit ajoute");
  }

  // Group products by category
  const productsByCategory = selectedCategories.reduce(
    (acc, cat) => {
      acc[cat.id] = products.filter((p) => p.categoryId === cat.id);
      return acc;
    },
    {} as Record<string, typeof products>
  );

  return (
    <div className="space-y-6">
      {/* Add Product Form */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
            <Plus className="h-4 w-4 text-white" />
          </div>
          <h3 className="font-semibold">Ajouter un produit</h3>
        </div>

        <div className="space-y-4">
          {/* Category Select */}
          <div className="space-y-2">
            <Label>Categorie</Label>
            <Select
              value={selectedCategoryId}
              onValueChange={setSelectedCategoryId}
            >
              <SelectTrigger className="h-12 rounded-xl">
                <SelectValue placeholder="Selectionner une categorie" />
              </SelectTrigger>
              <SelectContent>
                {selectedCategories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Photo and Name Row */}
          <div className="flex gap-4">
            {/* Photo */}
            <div className="space-y-2">
              <Label>Photo</Label>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
              {productImageUrl ? (
                <div className="relative w-20 h-20 rounded-xl overflow-hidden border">
                  <Image
                    src={productImageUrl}
                    alt="Product"
                    fill
                    className="object-cover"
                  />
                  <button
                    onClick={() => setProductImageUrl(null)}
                    className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                  >
                    <Trash2 className="h-3 w-3 text-white" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => imageInputRef.current?.click()}
                  disabled={isUploading}
                  className="w-20 h-20 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-1 hover:border-primary hover:bg-green-50/50 transition-colors"
                >
                  {isUploading ? (
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  ) : (
                    <>
                      <Camera className="h-5 w-5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        Ajouter
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Name and Price */}
            <div className="flex-1 space-y-3">
              <div className="space-y-1">
                <Label>Nom du produit</Label>
                <Input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Ex: Coca Cola 33cl"
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <Label>Prix</Label>
                <div className="relative">
                  <Input
                    type="number"
                    value={productPrice}
                    onChange={(e) => setProductPrice(e.target.value)}
                    placeholder="0"
                    className="h-10 rounded-xl pr-16"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                    FCFA
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Add Button */}
          <Button
            onClick={handleAddProduct}
            disabled={!selectedCategoryId || !productName.trim() || !productPrice}
            className="w-full h-12 rounded-xl"
          >
            <Check className="h-4 w-4 mr-2" />
            Ajouter
          </Button>
        </div>
      </div>

      {/* Products List */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Produits ajoutes</h3>
          <Badge variant="secondary" className="rounded-full">
            {products.length}
          </Badge>
        </div>

        {products.length > 0 ? (
          <div className="space-y-6">
            {selectedCategories.map((category) => {
              const categoryProducts = productsByCategory[category.id] || [];
              if (categoryProducts.length === 0) return null;

              return (
                <div key={category.id}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    {category.name}
                  </p>
                  <div className="space-y-2">
                    {categoryProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-muted/50"
                      >
                        {product.imageUrl ? (
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                            <Image
                              src={product.imageUrl}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                            <Package className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{product.name}</p>
                          <p className="text-sm text-primary font-semibold">
                            {product.price.toLocaleString()} FCFA
                          </p>
                        </div>

                        <button
                          onClick={() => removeProduct(product.id)}
                          className="p-2 text-muted-foreground hover:text-destructive rounded-lg hover:bg-destructive/10 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Aucun produit ajoute</p>
            <p className="text-sm">Ajoutez des produits ci-dessus</p>
          </div>
        )}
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
          onClick={nextStep}
          className="flex-1 h-14 rounded-xl"
        >
          {products.length === 0 ? "Passer" : "Suivant"}
        </Button>
      </div>
    </div>
  );
}
