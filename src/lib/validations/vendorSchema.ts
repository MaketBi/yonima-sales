import { z } from "zod";

export const vendorSchema = z.object({
  name: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caracteres")
    .max(100, "Le nom ne peut pas depasser 100 caracteres"),
  vendorType: z.enum(["restaurant", "boutique", "superette", "pharmacie", "boulangerie"], {
    message: "Veuillez selectionner un type d'etablissement",
  }),
  phone: z
    .string()
    .min(9, "Le numero de telephone doit contenir au moins 9 chiffres")
    .regex(/^[0-9+\s-]+$/, "Format de telephone invalide"),
  address: z
    .string()
    .min(5, "L'adresse doit contenir au moins 5 caracteres")
    .max(200, "L'adresse ne peut pas depasser 200 caracteres"),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  logoUrl: z.string().nullable(),
  coverUrl: z.string().nullable(),
});

export type VendorSchemaInput = z.infer<typeof vendorSchema>;
