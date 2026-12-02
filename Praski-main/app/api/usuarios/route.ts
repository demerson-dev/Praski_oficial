import bcrypt from "bcryptjs";
import { ErroApi, rota } from "@/lib/http";
import { esquemaCadastro } from "@/lib/validators/usuario";
import { buscarUsuarioPorEmail, criarUsuario } from "@/repositories/usuarioRepository";

// POST /api/usuarios — cadastro (público). A senha é gravada criptografada com bcrypt.
export const POST = rota(async (req) => {
  const { nome, email, senha } = esquemaCadastro.parse(await req.json());
  if (await buscarUsuarioPorEmail(email)) throw new ErroApi(409, "Já existe um usuário com esse e-mail.");

  const id = await criarUsuario(nome, email, await bcrypt.hash(senha, 10));
  return Response.json({ id, nome, email }, { status: 201 });
});
