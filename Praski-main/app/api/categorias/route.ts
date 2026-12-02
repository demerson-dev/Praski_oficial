import { exigirAdmin } from "@/lib/auth";
import { ErroApi, rota } from "@/lib/http";
import { esquemaCategoria } from "@/lib/validators/categoria";
import { buscarCategoriaPorNome, criarCategoria, listarCategorias } from "@/repositories/categoriaRepository";

// GET /api/categorias — lista (público)
export const GET = rota(async () => {
  return Response.json(await listarCategorias());
});

// POST /api/categorias — cadastra (só admin). O nome não pode se repetir.
export const POST = rota(async (req) => {
  await exigirAdmin();
  const { nome } = esquemaCategoria.parse(await req.json());
  if (await buscarCategoriaPorNome(nome)) throw new ErroApi(409, "Já existe uma categoria com esse nome.");

  const id = await criarCategoria(nome);
  return Response.json({ id, nome }, { status: 201 });
});
