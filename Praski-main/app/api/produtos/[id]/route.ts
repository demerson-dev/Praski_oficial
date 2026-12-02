import { exigirAdmin } from "@/lib/auth";
import { ErroApi, lerId, rota } from "@/lib/http";
import { esquemaProduto } from "@/lib/validators/produto";
import { buscarCategoria } from "@/repositories/categoriaRepository";
import { atualizarProduto, buscarProduto, excluirProduto, produtoFoiVendido } from "@/repositories/produtoRepository";

// GET /api/produtos/{id} — consulta um produto (público)
export const GET = rota(async (req, ctx) => {
  const produto = await buscarProduto(await lerId(ctx));
  if (!produto) throw new ErroApi(404, "Produto não encontrado.");
  return Response.json(produto);
});

// PUT /api/produtos/{id} — edita (só admin)
export const PUT = rota(async (req, ctx) => {
  await exigirAdmin();
  const id = await lerId(ctx);
  const produto = esquemaProduto.parse(await req.json());
  if (!(await buscarProduto(id))) throw new ErroApi(404, "Produto não encontrado.");
  if (!(await buscarCategoria(produto.categoria_id))) throw new ErroApi(400, "Essa categoria não existe.");

  await atualizarProduto(id, produto);
  return Response.json({ id, ...produto });
});

// DELETE /api/produtos/{id} — exclui (só admin), desde que nunca tenha sido vendido
export const DELETE = rota(async (req, ctx) => {
  await exigirAdmin();
  const id = await lerId(ctx);
  if (!(await buscarProduto(id))) throw new ErroApi(404, "Produto não encontrado.");
  if (await produtoFoiVendido(id)) throw new ErroApi(409, "Este produto já foi vendido e não pode ser excluído.");

  await excluirProduto(id);
  return Response.json({ ok: true });
});
