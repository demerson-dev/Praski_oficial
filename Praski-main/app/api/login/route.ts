import bcrypt from "bcryptjs";
import { iniciarSessao } from "@/lib/auth";
import { ErroApi, rota } from "@/lib/http";
import { esquemaLogin } from "@/lib/validators/usuario";
import { buscarUsuarioPorEmail } from "@/repositories/usuarioRepository";

// POST /api/login — confere e-mail e senha e devolve o token no cookie "token"
export const POST = rota(async (req) => {
  const { email, senha } = esquemaLogin.parse(await req.json());
  const usuario = await buscarUsuarioPorEmail(email);
  const senhaCerta = usuario && (await bcrypt.compare(senha, usuario.senha_hash));
  if (!senhaCerta) throw new ErroApi(401, "E-mail ou senha incorretos.");

  const sessao = { id: usuario.id, nome: usuario.nome, tipo: usuario.tipo };
  await iniciarSessao(sessao);
  return Response.json(sessao);
});
