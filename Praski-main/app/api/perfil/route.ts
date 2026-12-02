import bcrypt from "bcryptjs";
import { exigirLogin, iniciarSessao } from "@/lib/auth";
import { ErroApi, rota } from "@/lib/http";
import { esquemaPerfil } from "@/lib/validators/usuario";
import { atualizarUsuario, buscarUsuarioPorEmail, buscarUsuarioPorId } from "@/repositories/usuarioRepository";

// GET /api/perfil — dados do usuário logado (sem a senha)
export const GET = rota(async () => {
  const usuario = await buscarUsuarioPorId((await exigirLogin()).id);
  if (!usuario) throw new ErroApi(404, "Usuário não encontrado.");

  const { id, nome, email, tipo, criado_em } = usuario;
  return Response.json({ id, nome, email, tipo, criado_em });
});

// PUT /api/perfil — edita nome e e-mail e, se nova_senha vier preenchida, troca a senha
export const PUT = rota(async (req) => {
  const { id, tipo } = await exigirLogin();
  const { nome, email, senha_atual, nova_senha } = esquemaPerfil.parse(await req.json());

  const dono = await buscarUsuarioPorEmail(email);
  if (dono && dono.id !== id) throw new ErroApi(409, "Esse e-mail já está em uso.");

  let novoHash = null;
  if (nova_senha) {
    const usuario = await buscarUsuarioPorId(id);
    if (!(await bcrypt.compare(senha_atual ?? "", usuario.senha_hash))) throw new ErroApi(401, "A senha atual está incorreta.");
    novoHash = await bcrypt.hash(nova_senha, 10);
  }

  await atualizarUsuario(id, nome, email, novoHash);
  await iniciarSessao({ id, nome, tipo }); // token novo, porque o nome pode ter mudado
  return Response.json({ id, nome, email });
});
