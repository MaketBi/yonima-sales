import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  VendorFormData,
  CategoryFormData,
  ProductFormData,
  VendorType,
  CATEGORY_TEMPLATES,
} from "@/types";

interface OnboardingState {
  // Current step (1-4)
  currentStep: number;

  // Step 1: Vendor info
  vendor: VendorFormData;

  // Step 2: Categories
  categories: CategoryFormData[];

  // Step 3: Products
  products: ProductFormData[];

  // Submission status
  isSubmitting: boolean;
  createdVendorId: string | null;

  // Actions
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  // Vendor actions
  setVendor: (data: Partial<VendorFormData>) => void;

  // Category actions
  initializeCategoriesFromTemplate: (vendorType: VendorType) => void;
  toggleCategory: (categoryId: string) => void;
  updateCategory: (categoryId: string, data: Partial<CategoryFormData>) => void;
  addCustomCategory: (name: string, description?: string) => void;
  removeCategory: (categoryId: string) => void;

  // Product actions
  addProduct: (product: Omit<ProductFormData, "id">) => void;
  updateProduct: (productId: string, data: Partial<ProductFormData>) => void;
  removeProduct: (productId: string) => void;
  getProductsByCategory: (categoryId: string) => ProductFormData[];

  // Submission
  setIsSubmitting: (isSubmitting: boolean) => void;
  setCreatedVendorId: (id: string | null) => void;

  // Reset
  reset: () => void;
}

const initialVendor: VendorFormData = {
  name: "",
  vendorType: null,
  phone: "",
  address: "",
  latitude: null,
  longitude: null,
  logoUrl: null,
  coverUrl: null,
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      currentStep: 1,
      vendor: initialVendor,
      categories: [],
      products: [],
      isSubmitting: false,
      createdVendorId: null,

      setCurrentStep: (step) => set({ currentStep: step }),

      nextStep: () =>
        set((state) => ({
          currentStep: Math.min(state.currentStep + 1, 4),
        })),

      prevStep: () =>
        set((state) => ({
          currentStep: Math.max(state.currentStep - 1, 1),
        })),

      setVendor: (data) =>
        set((state) => ({
          vendor: { ...state.vendor, ...data },
        })),

      initializeCategoriesFromTemplate: (vendorType) => {
        const templates = CATEGORY_TEMPLATES[vendorType] || [];
        const categories: CategoryFormData[] = templates.map((t, index) => ({
          id: `template-${index}`,
          name: t.name,
          description: t.description || "",
          selected: true,
        }));
        set({ categories });
      },

      toggleCategory: (categoryId) =>
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === categoryId ? { ...cat, selected: !cat.selected } : cat
          ),
        })),

      updateCategory: (categoryId, data) =>
        set((state) => ({
          categories: state.categories.map((cat) =>
            cat.id === categoryId ? { ...cat, ...data } : cat
          ),
        })),

      addCustomCategory: (name, description = "") =>
        set((state) => ({
          categories: [
            ...state.categories,
            {
              id: `custom-${Date.now()}`,
              name,
              description,
              selected: true,
            },
          ],
        })),

      removeCategory: (categoryId) =>
        set((state) => ({
          categories: state.categories.filter((cat) => cat.id !== categoryId),
          // Also remove products in this category
          products: state.products.filter((p) => p.categoryId !== categoryId),
        })),

      addProduct: (product) =>
        set((state) => ({
          products: [
            ...state.products,
            {
              ...product,
              id: `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            },
          ],
        })),

      updateProduct: (productId, data) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === productId ? { ...p, ...data } : p
          ),
        })),

      removeProduct: (productId) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== productId),
        })),

      getProductsByCategory: (categoryId) => {
        return get().products.filter((p) => p.categoryId === categoryId);
      },

      setIsSubmitting: (isSubmitting) => set({ isSubmitting }),

      setCreatedVendorId: (id) => set({ createdVendorId: id }),

      reset: () =>
        set({
          currentStep: 1,
          vendor: initialVendor,
          categories: [],
          products: [],
          isSubmitting: false,
          createdVendorId: null,
        }),
    }),
    {
      name: "onboarding-storage",
      partialize: (state) => ({
        currentStep: state.currentStep,
        vendor: state.vendor,
        categories: state.categories,
        products: state.products,
      }),
    }
  )
);
