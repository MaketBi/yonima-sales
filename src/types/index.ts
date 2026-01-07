// Vendor types
export type VendorType = "restaurant" | "boutique" | "superette" | "pharmacie" | "boulangerie";

export interface VendorFormData {
  name: string;
  vendorType: VendorType | null;
  phone: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  logoUrl: string | null;
  coverUrl: string | null;
}

export interface CategoryTemplate {
  name: string;
  description?: string;
}

export interface CategoryFormData {
  id: string;
  name: string;
  description: string;
  selected: boolean;
}

export interface ProductFormData {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  imageUrl: string | null;
}

// Database types
export interface Vendor {
  id: string;
  name: string;
  vendor_type: VendorType;
  phone: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  logo_url: string | null;
  cover_url: string | null;
  created_at: string;
  created_by: string;
  is_active: boolean;
}

export interface VendorCategory {
  id: string;
  vendor_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  vendor_id: string;
  vendor_category_id: string | null;
  name: string;
  description: string | null;
  price: number;
  unit: string;
  image_url: string | null;
  is_active: boolean;
  stock_quantity: number | null;
  created_at: string;
}

// Category templates per vendor type
export const CATEGORY_TEMPLATES: Record<VendorType, CategoryTemplate[]> = {
  restaurant: [
    { name: "Entrees", description: "Plats servis en debut de repas" },
    { name: "Plats principaux", description: "Plats de resistance" },
    { name: "Accompagnements", description: "Garnitures et accompagnements" },
    { name: "Desserts", description: "Douceurs sucrées" },
    { name: "Boissons", description: "Boissons fraiches et chaudes" },
    { name: "Menus", description: "Formules et menus complets" },
  ],
  boutique: [
    { name: "Vetements", description: "Habillements" },
    { name: "Chaussures", description: "Tous types de chaussures" },
    { name: "Accessoires", description: "Sacs, ceintures, bijoux" },
    { name: "Nouveautes", description: "Derniers arrivages" },
    { name: "Promotions", description: "Articles en promotion" },
  ],
  superette: [
    { name: "Epicerie", description: "Produits alimentaires de base" },
    { name: "Boissons", description: "Eaux, jus, sodas" },
    { name: "Produits frais", description: "Fruits, legumes, viandes" },
    { name: "Produits laitiers", description: "Laits, yaourts, fromages" },
    { name: "Hygiene", description: "Produits d'hygiene corporelle" },
    { name: "Entretien", description: "Produits menagers" },
  ],
  pharmacie: [
    { name: "Medicaments", description: "Medicaments sans ordonnance" },
    { name: "Parapharmacie", description: "Soins et cosmetiques" },
    { name: "Hygiene", description: "Produits d'hygiene" },
    { name: "Bebe", description: "Produits pour bebe" },
    { name: "Materiel medical", description: "Equipements medicaux" },
  ],
  boulangerie: [
    { name: "Pains", description: "Pains traditionnels et speciaux" },
    { name: "Viennoiseries", description: "Croissants, pains au chocolat" },
    { name: "Patisseries", description: "Gateaux et tartes" },
    { name: "Sandwiches", description: "Sandwiches frais" },
    { name: "Boissons", description: "Boissons chaudes et fraiches" },
  ],
};

// Unit options for products
export const UNIT_OPTIONS = [
  { value: "unite", label: "Unite" },
  { value: "kg", label: "Kilogramme" },
  { value: "litre", label: "Litre" },
  { value: "portion", label: "Portion" },
  { value: "plat", label: "Plat" },
  { value: "piece", label: "Piece" },
];
