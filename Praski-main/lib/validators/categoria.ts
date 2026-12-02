import { z } from "zod";

// POST e PUT de /api/categorias
export const esquemaCategoria = z.object({
  nome: z.string("Informe o nome.").trim().min(2, "O nome precisa ter pelo menos 2 letras."),
});
