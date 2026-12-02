import { executar, selecionar, selecionarUm } from "@/lib/db";
import type { FiltroProdutos, ProdutoEntrada } from "@/lib/validators/produto";

// Todo o SQL da tabela "produtos". O JOIN traz junto o nome da categoria.
const SELECT_PRODUTOS = "SELECT p.*, c.nome AS categoria FROM produtos p JOIN categorias c ON c.id = p.categoria_id";

// Cada filtro preenchido acrescenta um "AND" no WHERE
export function listarProdutos(filtros: FiltroProdutos) {
  let sql = SELECT_PRODUTOS + " WHERE 1 = 1";
  const valores: unknown[] = [];
  if (filtros.busca) { sql += " AND p.nome LIKE ?"; valores.push(`%${filtros.busca}%`); }
  if (filtros.categoria) { sql += " AND p.categoria_id = ?"; valores.push(filtros.categoria); }
  if (filtros.preco_max) { sql += " AND p.preco <= ?"; valores.push(filtros.preco_max); }
  if (filtros.estoque_baixo === "true") sql += " AND p.estoque <= 10";
  return selecionar(sql + " ORDER BY p.nome", valores);
}

export function buscarProduto(id: number) {
  return selecionarUm(SELECT_PRODUTOS + " WHERE p.id = ?", [id]);
}

export async function criarProduto(p: ProdutoEntrada) {
  const resultado = await executar(
    "INSERT INTO produtos (nome, descricao, preco, embalagem, estoque, imagem, categoria_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [p.nome, p.descricao, p.preco, p.embalagem, p.estoque, p.imagem, p.categoria_id],
  );
  return resultado.insertId;
}

export async function atualizarProduto(id: number, p: ProdutoEntrada) {
  await executar(
    "UPDATE produtos SET nome = ?, descricao = ?, preco = ?, embalagem = ?, estoque = ?, imagem = ?, categoria_id = ? WHERE id = ?",
    [p.nome, p.descricao, p.preco, p.embalagem, p.estoque, p.imagem, p.categoria_id, id],
  );
}

export async function excluirProduto(id: number) {
  await executar("DELETE FROM produtos WHERE id = ?", [id]);
}

// Regra de exclusão: um produto que já aparece em algum pedido não pode ser apagado
export async function produtoFoiVendido(id: number) {
  const item = await selecionarUm("SELECT id FROM itens_pedido WHERE produto_id = ? LIMIT 1", [id]);
  return item !== undefined;
}
