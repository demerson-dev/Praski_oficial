import { encerrarSessao } from "@/lib/auth";
import { rota } from "@/lib/http";

// POST /api/logout — apaga o cookie do token
export const POST = rota(async () => {
  await encerrarSessao();
  return Response.json({ ok: true });
});
