import { z } from "zod";

// POST e PUT de /api/produtos. O "coerce" aceita número enviado como texto (ex.: "12.50")
export const esquemaProduto = z.object({
  nome: z.string("Informe o nome.").trim().min(2, "O nome precisa ter pelo menos 2 letras."),
  descricao: z.string("Descrição inválida.").trim().default(""),
  preco: z.coerce.number("Informe um preço válido.").positive("O preço precisa ser maior que zero."),
  embalagem: z.string("Informe a embalagem.").trim().min(1, "Informe a embalagem (ex.: 250g)."),
  estoque: z.coerce
    .number("Informe o estoque.")
    .int("O estoque precisa ser um número inteiro.")
    .min(0, "O estoque não pode ser negativo."),
  imagem: z.string("Informe a imagem.").trim().min(1, "Informe o nome do arquivo da imagem."),
  categoria_id: z.coerce.number("Escolha uma categoria.").int().positive("Escolha uma categoria."),
});

// Filtros de GET /api/produtos (todos opcionais)
export const filtroProdutos = z.object({
  busca: z.string().optional(),
  categoria: z.coerce.number("Categoria inválida.").int().positive("Categoria inválida.").optional(),
  preco_max: z.coerce.number("Preço máximo inválido.").positive("Preço máximo inválido.").optional(),
  estoque_baixo: z.string().optional(),
});

// Tipos gerados a partir das regras acima (usados nos repositories)
export type ProdutoEntrada = z.infer<typeof esquemaProduto>;
export type FiltroProdutos = z.infer<typeof filtroProdutos>;
