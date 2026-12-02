import { executar, selecionarUm } from "@/lib/db";

// Todo o SQL da tabela "usuarios"

export function buscarUsuarioPorEmail(email: string) {
  return selecionarUm("SELECT * FROM usuarios WHERE email = ?", [email]);
}

export function buscarUsuarioPorId(id: number) {
  return selecionarUm("SELECT * FROM usuarios WHERE id = ?", [id]);
}

export async function criarUsuario(nome: string, email: string, senhaHash: string) {
  const resultado = await executar("INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)", [nome, email, senhaHash]);
  return resultado.insertId;
}

// Se senhaHash for null, o COALESCE mantém a senha que já estava no banco
export async function atualizarUsuario(id: number, nome: string, email: string, senhaHash: string | null) {
  await executar("UPDATE usuarios SET nome = ?, email = ?, senha_hash = COALESCE(?, senha_hash) WHERE id = ?", [
    nome,
    email,
    senhaHash,
    id,
  ]);
}
