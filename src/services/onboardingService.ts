import { createClient } from "@/lib/supabase/client";
import {
  VendorFormData,
  CategoryFormData,
  ProductFormData,
} from "@/types";

interface SubmitOnboardingResult {
  vendorId: string;
  categoriesCreated: number;
  productsCreated: number;
}

export async function submitOnboarding(
  vendor: VendorFormData,
  categories: CategoryFormData[],
  products: ProductFormData[],
  createdBy: string
): Promise<SubmitOnboardingResult> {
  const supabase = createClient();

  // 1. Create the vendor
  const { data: vendorData, error: vendorError } = await supabase
    .from("vendors")
    .insert({
      name: vendor.name,
      vendor_type: vendor.vendorType,
      phone: vendor.phone,
      address: vendor.address,
      latitude: vendor.latitude,
      longitude: vendor.longitude,
      logo_url: vendor.logoUrl,
      cover_url: vendor.coverUrl,
      created_by: createdBy,
      is_active: true,
    })
    .select("id")
    .single();

  if (vendorError) {
    throw new Error(`Erreur lors de la creation du vendeur: ${vendorError.message}`);
  }

  const vendorId = vendorData.id;

  // 2. Create selected categories
  const selectedCategories = categories.filter((c) => c.selected);
  const categoryMapping: Record<string, string> = {}; // old ID -> new ID

  if (selectedCategories.length > 0) {
    const categoriesData = selectedCategories.map((cat, index) => ({
      vendor_id: vendorId,
      name: cat.name,
      description: cat.description || null,
      display_order: index,
    }));

    const { data: createdCategories, error: catError } = await supabase
      .from("vendor_categories")
      .insert(categoriesData)
      .select("id, name");

    if (catError) {
      throw new Error(`Erreur lors de la creation des categories: ${catError.message}`);
    }

    // Map old category IDs to new database IDs
    selectedCategories.forEach((oldCat, index) => {
      if (createdCategories[index]) {
        categoryMapping[oldCat.id] = createdCategories[index].id;
      }
    });
  }

  // 3. Create products
  let productsCreated = 0;

  if (products.length > 0) {
    const productsData = products
      .filter((p) => categoryMapping[p.categoryId]) // Only products with valid categories
      .map((p) => ({
        vendor_id: vendorId,
        vendor_category_id: categoryMapping[p.categoryId],
        name: p.name,
        description: p.description || null,
        price: p.price,
        unit: p.unit,
        image_url: p.imageUrl,
        is_active: true,
      }));

    if (productsData.length > 0) {
      const { error: prodError } = await supabase
        .from("products")
        .insert(productsData);

      if (prodError) {
        throw new Error(`Erreur lors de la creation des produits: ${prodError.message}`);
      }

      productsCreated = productsData.length;
    }
  }

  return {
    vendorId,
    categoriesCreated: selectedCategories.length,
    productsCreated,
  };
}

// Upload image to storage
export async function uploadImage(
  file: File,
  bucket: string,
  path: string
): Promise<string> {
  const supabase = createClient();

  const fileExt = file.name.split(".").pop();
  const fileName = `${path}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Erreur d'upload: ${uploadError.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(fileName);

  return publicUrl;
}
