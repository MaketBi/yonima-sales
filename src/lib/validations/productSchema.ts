import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caracteres")
    .max(100, "Le nom ne peut pas depasser 100 caracteres"),
  description: z.string().max(500, "La description ne peut pas depasser 500 caracteres").optional(),
  price: z
    .number({ message: "Le prix est requis" })
    .min(0, "Le prix doit etre positif"),
  unit: z.string(),
  categoryId: z.string().min(1, "Veuillez selectionner une categorie"),
  imageUrl: z.string().nullable().optional(),
});

export type ProductSchemaInput = z.infer<typeof productSchema>;
