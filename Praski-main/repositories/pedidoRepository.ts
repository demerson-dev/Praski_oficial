import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { selecionar, transacao } from "@/lib/db";
import { ErroApi } from "@/lib/http";
import type { FiltroPedidos } from "@/lib/validators/pedido";

// Todo o SQL das tabelas "pedidos" e "itens_pedido"

// Com usuarioId: só os pedidos daquele cliente. Sem usuarioId: todos (usado pelo admin).
export async function listarPedidos(filtros: FiltroPedidos, usuarioId?: number) {
  let sql = `SELECT p.id, p.status, p.total, p.criado_em, u.nome AS cliente, u.email
             FROM pedidos p JOIN usuarios u ON u.id = p.usuario_id WHERE 1 = 1`;
  const valores: unknown[] = [];
  if (usuarioId) { sql += " AND p.usuario_id = ?"; valores.push(usuarioId); }
  if (filtros.status) { sql += " AND p.status = ?"; valores.push(filtros.status); }
  if (filtros.de) { sql += " AND DATE(p.criado_em) >= ?"; valores.push(filtros.de); }
  if (filtros.ate) { sql += " AND DATE(p.criado_em) <= ?"; valores.push(filtros.ate); }
  const pedidos = await selecionar(sql + " ORDER BY p.criado_em DESC, p.id DESC", valores);
  if (pedidos.length === 0) return [];

  // Busca os itens de todos esses pedidos de uma vez e coloca cada item dentro do seu pedido
  const itens = await selecionar(
    `SELECT i.pedido_id, i.produto_id, pr.nome, i.quantidade, i.preco_unitario
     FROM itens_pedido i JOIN produtos pr ON pr.id = i.produto_id WHERE i.pedido_id IN (?)`,
    [pedidos.map((p) => p.id)],
  );
  return pedidos.map((p) => ({ ...p, itens: itens.filter((i) => i.pedido_id === p.id) }));
}

// Cria o pedido em uma transação. Para cada item: trava o produto (FOR UPDATE), confere o
// estoque, desconta e grava o item com o preço atual. Se algum item falhar, nada é gravado.
export function criarPedido(usuarioId: number, itens: { produto_id: number; quantidade: number }[]) {
  return transacao(async (con) => {
    const [pedido] = await con.query<ResultSetHeader>("INSERT INTO pedidos (usuario_id) VALUES (?)", [usuarioId]);
    let total = 0;

    for (const item of itens) {
      const [linhas] = await con.query<RowDataPacket[]>(
        "SELECT nome, preco, estoque FROM produtos WHERE id = ? FOR UPDATE",
        [item.produto_id],
      );
      const produto = linhas[0];
      if (!produto) throw new ErroApi(404, `Produto ${item.produto_id} não encontrado.`);
      if (produto.estoque < item.quantidade) throw new ErroApi(409, `Estoque insuficiente para ${produto.nome}.`);

      await con.query("UPDATE produtos SET estoque = estoque - ? WHERE id = ?", [item.quantidade, item.produto_id]);
      await con.query(
        "INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)",
        [pedido.insertId, item.produto_id, item.quantidade, produto.preco],
      );
      total += Number(produto.preco) * item.quantidade;
    }

    total = Number(total.toFixed(2));
    await con.query("UPDATE pedidos SET total = ? WHERE id = ?", [total, pedido.insertId]);
    return { id: pedido.insertId, status: "pendente", total };
  });
}

// Muda o status do pedido. Ao cancelar, os itens voltam para o estoque.
export function mudarStatusPedido(id: number, status: string) {
  return transacao(async (con) => {
    const [linhas] = await con.query<RowDataPacket[]>("SELECT status FROM pedidos WHERE id = ? FOR UPDATE", [id]);
    if (!linhas[0]) throw new ErroApi(404, "Pedido não encontrado.");
    if (linhas[0].status === "cancelado") throw new ErroApi(409, "Um pedido cancelado não pode ser reaberto.");

    if (status === "cancelado") {
      await con.query(
        `UPDATE produtos p JOIN itens_pedido i ON i.produto_id = p.id
         SET p.estoque = p.estoque + i.quantidade WHERE i.pedido_id = ?`,
        [id],
      );
    }
    await con.query("UPDATE pedidos SET status = ? WHERE id = ?", [status, id]);
  });
}
