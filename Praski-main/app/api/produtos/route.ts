import { exigirAdmin } from "@/lib/auth";
import { ErroApi, lerFiltros, rota } from "@/lib/http";
import { esquemaProduto, filtroProdutos } from "@/lib/validators/produto";
import { buscarCategoria } from "@/repositories/categoriaRepository";
import { criarProduto, listarProdutos } from "@/repositories/produtoRepository";

// GET /api/produtos — lista com filtros (público). Ex.: ?busca=milho&categoria=2&preco_max=15&estoque_baixo=true
export const GET = rota(async (req) => {
  const filtros = filtroProdutos.parse(lerFiltros(req));
  return Response.json(await listarProdutos(filtros));
});

// POST /api/produtos — cadastra (só admin)
export const POST = rota(async (req) => {
  await exigirAdmin();
  const produto = esquemaProduto.parse(await req.json());
  if (!(await buscarCategoria(produto.categoria_id))) throw new ErroApi(400, "Essa categoria não existe.");

  const id = await criarProduto(produto);
  return Response.json({ id, ...produto }, { status: 201 });
});
