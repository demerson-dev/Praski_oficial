import { executar, selecionar, selecionarUm } from "@/lib/db";

// Todo o SQL da tabela "categorias"

export function listarCategorias() {
  return selecionar("SELECT id, nome FROM categorias ORDER BY nome");
}

export function buscarCategoria(id: number) {
  return selecionarUm("SELECT id, nome FROM categorias WHERE id = ?", [id]);
}

export function buscarCategoriaPorNome(nome: string) {
  return selecionarUm("SELECT id, nome FROM categorias WHERE nome = ?", [nome]);
}

export async function criarCategoria(nome: string) {
  const resultado = await executar("INSERT INTO categorias (nome) VALUES (?)", [nome]);
  return resultado.insertId;
}

export async function atualizarCategoria(id: number, nome: string) {
  await executar("UPDATE categorias SET nome = ? WHERE id = ?", [nome, id]);
}

export async function excluirCategoria(id: number) {
  await executar("DELETE FROM categorias WHERE id = ?", [id]);
}

// Regra de exclusão: uma categoria que ainda tem produtos não pode ser apagada
export async function categoriaTemProdutos(id: number) {
  const produto = await selecionarUm("SELECT id FROM produtos WHERE categoria_id = ? LIMIT 1", [id]);
  return produto !== undefined;
}
