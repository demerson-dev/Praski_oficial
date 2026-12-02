import { exigirAdmin } from "@/lib/auth";
import { lerFiltros, rota } from "@/lib/http";
import { filtroPedidos } from "@/lib/validators/pedido";
import { listarPedidos } from "@/repositories/pedidoRepository";

// GET /api/admin/pedidos — pedidos de todos os clientes (só admin). Mesmos filtros de /api/pedidos.
export const GET = rota(async (req) => {
  await exigirAdmin();
  const filtros = filtroPedidos.parse(lerFiltros(req));
  return Response.json(await listarPedidos(filtros));
});
