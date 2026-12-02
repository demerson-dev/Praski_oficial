import { exigirLogin } from "@/lib/auth";
import { rota } from "@/lib/http";

// GET /api/sessao — quem está logado (o menu usa para mostrar "Olá, fulano")
export const GET = rota(async () => {
  const { id, nome, tipo } = await exigirLogin();
  return Response.json({ id, nome, tipo });
});
