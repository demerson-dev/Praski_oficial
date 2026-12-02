import { useSyncExternalStore } from "react";
import type { Produto } from "@/types/Produto";

// O carrinho fica salvo no navegador (localStorage), então não se perde ao recarregar a página.
// Todo componente que usa useCarrinho() é atualizado quando o carrinho muda (evento "carrinho").

export type ItemCarrinho = Produto & { quantidade: number };

function assinar(avisar: () => void) {
  window.addEventListener("carrinho", avisar);
  return () => window.removeEventListener("carrinho", avisar);
}

function salvar(itens: ItemCarrinho[]) {
  localStorage.setItem("carrinho", JSON.stringify(itens));
  window.dispatchEvent(new Event("carrinho"));
}

export function useCarrinho() {
  // No servidor não existe localStorage, então lá o carrinho começa vazio ("[]")
  const texto = useSyncExternalStore(assinar, () => localStorage.getItem("carrinho") ?? "[]", () => "[]");
  const itens: ItemCarrinho[] = JSON.parse(texto);

  const quantidadeDe = (id: number) => itens.find((i) => i.id === id)?.quantidade ?? 0;

  // Define a quantidade de um produto: 0 tira do carrinho e nunca passa do estoque
  function mudarQuantidade(produto: Produto, quantidade: number) {
    const qtd = Math.min(quantidade, produto.estoque);
    const novos = quantidadeDe(produto.id)
      ? itens.map((i) => (i.id === produto.id ? { ...i, quantidade: qtd } : i))
      : [...itens, { ...produto, quantidade: qtd }];
    salvar(novos.filter((i) => i.quantidade > 0));
  }

  return {
    itens,
    quantidadeDe,
    mudarQuantidade,
    adicionar: (produto: Produto) => mudarQuantidade(produto, quantidadeDe(produto.id) + 1),
    limpar: () => salvar([]),
    totalItens: itens.reduce((soma, i) => soma + i.quantidade, 0),
    total: itens.reduce((soma, i) => soma + Number(i.preco) * i.quantidade, 0),
  };
}
