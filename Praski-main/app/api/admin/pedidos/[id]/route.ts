import { exigirAdmin } from "@/lib/auth";
import { lerId, rota } from "@/lib/http";
import { esquemaStatus } from "@/lib/validators/pedido";
import { mudarStatusPedido } from "@/repositories/pedidoRepository";

// PUT /api/admin/pedidos/{id} — muda o status (só admin). Cancelar devolve os itens ao estoque.
export const PUT = rota(async (req, ctx) => {
  await exigirAdmin();
  const id = await lerId(ctx);
  const { status } = esquemaStatus.parse(await req.json());

  await mudarStatusPedido(id, status);
  return Response.json({ id, status });
});
