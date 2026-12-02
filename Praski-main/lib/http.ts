import { ZodError } from "zod";

// Erro com código HTTP. Uso: throw new ErroApi(404, "Produto não encontrado.")
export class ErroApi extends Error {
  status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

type Contexto = { params: Promise<{ id?: string }> };

// Toda rota da API passa por aqui. Se qualquer linha da rota lançar um erro,
// a resposta sai no formato { "erro": "mensagem" } com o código HTTP certo.
export function rota(funcao: (req: Request, ctx: Contexto) => Promise<Response>) {
  return async (req: Request, ctx: Contexto) => {
    try {
      return await funcao(req, ctx);
    } catch (erro) {
      if (erro instanceof ErroApi) return Response.json({ erro: erro.message }, { status: erro.status });
      if (erro instanceof ZodError) return Response.json({ erro: erro.issues[0].message }, { status: 400 });
      if (erro instanceof SyntaxError) return Response.json({ erro: "Corpo da requisição inválido." }, { status: 400 });
      console.error(erro);
      return Response.json({ erro: "Erro interno no servidor." }, { status: 500 });
    }
  };
}

// Lê o {id} da URL (ex.: /api/produtos/3 → 3) e confere se é um número válido
export async function lerId(ctx: Contexto) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id < 1) throw new ErroApi(400, "Código inválido.");
  return id;
}

// Lê os filtros da URL (ex.: ?status=pago&de=2026-11-01), ignorando os que vieram vazios
export function lerFiltros(req: Request) {
  const filtros = [...new URL(req.url).searchParams].filter(([, valor]) => valor !== "");
  return Object.fromEntries(filtros);
}
