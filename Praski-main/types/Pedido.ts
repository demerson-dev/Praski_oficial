// Status que um pedido pode ter (usado na validação da API e nos filtros da tela)
export const STATUS = ["pendente", "pago", "enviado", "cancelado"] as const;

// Pedido como a API devolve (GET /api/pedidos), já com a lista de itens
export type Pedido = {
  id: number;
  status: string;
  total: string;
  criado_em: string;
  cliente: string;
  email: string;
  itens: ItemPedido[];
};

export type ItemPedido = {
  produto_id: number;
  nome: string;
  quantidade: number;
  preco_unitario: string; // preço do produto no momento da compra
};
