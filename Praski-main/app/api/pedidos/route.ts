import { exigirLogin } from "@/lib/auth";
import { lerFiltros, rota } from "@/lib/http";
import { esquemaPedido, filtroPedidos } from "@/lib/validators/pedido";
import { criarPedido, listarPedidos } from "@/repositories/pedidoRepository";

// GET /api/pedidos — pedidos do usuário logado. Filtros: ?status=pago&de=2026-11-01&ate=2026-11-30
export const GET = rota(async (req) => {
  const { id } = await exigirLogin();
  const filtros = filtroPedidos.parse(lerFiltros(req));
  return Response.json(await listarPedidos(filtros, id));
});

// POST /api/pedidos — cria o pedido com os itens do carrinho (o preço vem do banco, não do cliente)
export const POST = rota(async (req) => {
  const { id } = await exigirLogin();
  const { itens } = esquemaPedido.parse(await req.json());
  return Response.json(await criarPedido(id, itens), { status: 201 });
});
