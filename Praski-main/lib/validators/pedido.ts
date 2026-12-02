import { z } from "zod";
import { STATUS } from "@/types/Pedido";

const status = z.enum(STATUS, "Status inválido.");
const data = z.iso.date("Data inválida."); // formato AAAA-MM-DD

// POST /api/pedidos
export const esquemaPedido = z.object({
  itens: z
    .array(
      z.object({
        produto_id: z.coerce.number("Produto inválido.").int("Produto inválido.").positive("Produto inválido."),
        quantidade: z.coerce.number("Quantidade inválida.").int("Quantidade inválida.").min(1, "A quantidade mínima é 1."),
      }),
      "Envie a lista de itens.",
    )
    .min(1, "O pedido precisa ter pelo menos um item."),
});

// PUT /api/admin/pedidos/{id}
export const esquemaStatus = z.object({ status });

// Filtros de GET /api/pedidos e GET /api/admin/pedidos (todos opcionais)
export const filtroPedidos = z.object({
  status: status.optional(),
  de: data.optional(),
  ate: data.optional(),
});

export type FiltroPedidos = z.infer<typeof filtroPedidos>;
