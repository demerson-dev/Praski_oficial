import { exigirAdmin } from "@/lib/auth";
import { ErroApi, lerId, rota } from "@/lib/http";
import { esquemaCategoria } from "@/lib/validators/categoria";
import {
  atualizarCategoria,
  buscarCategoria,
  buscarCategoriaPorNome,
  categoriaTemProdutos,
  excluirCategoria,
} from "@/repositories/categoriaRepository";

// PUT /api/categorias/{id} — renomeia (só admin)
export const PUT = rota(async (req, ctx) => {
  await exigirAdmin();
  const id = await lerId(ctx);
  const { nome } = esquemaCategoria.parse(await req.json());
  if (!(await buscarCategoria(id))) throw new ErroApi(404, "Categoria não encontrada.");

  const mesmoNome = await buscarCategoriaPorNome(nome);
  if (mesmoNome && mesmoNome.id !== id) throw new ErroApi(409, "Já existe uma categoria com esse nome.");

  await atualizarCategoria(id, nome);
  return Response.json({ id, nome });
});

// DELETE /api/categorias/{id} — exclui (só admin), desde que não tenha produtos
export const DELETE = rota(async (req, ctx) => {
  await exigirAdmin();
  const id = await lerId(ctx);
  if (!(await buscarCategoria(id))) throw new ErroApi(404, "Categoria não encontrada.");
  if (await categoriaTemProdutos(id)) throw new ErroApi(409, "Essa categoria ainda tem produtos e não pode ser excluída.");

  await excluirCategoria(id);
  return Response.json({ ok: true });
});
