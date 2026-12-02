"use client";

import Image from "next/image";
import Link from "next/link";
import { useCarrinho } from "@/lib/carrinho";
import { dinheiro } from "@/lib/front";
import type { Produto } from "@/types/Produto";

// Cartão de um produto (usado na página inicial e na lista de produtos)
export default function CardProduto({ produto }: { produto: Produto }) {
  const { adicionar } = useCarrinho();
  const semEstoque = produto.estoque < 1;

  return (
    <div className="caixa flex flex-col">
      <Link href={`/produtos/${produto.id}`}>
        <Image
          src={`/img/${produto.imagem}`}
          alt={produto.nome}
          width={300}
          height={200}
          className="mb-3 h-40 w-full rounded bg-green-100 object-cover"
        />
        <p className="text-xs text-green-700">{produto.categoria}</p>
        <p className="font-semibold text-gray-900">{produto.nome}</p>
      </Link>
      <p className="mt-1 flex-1 text-sm text-gray-600">{produto.descricao}</p>
      <p className="mt-2 text-sm text-gray-500">
        {produto.embalagem} · {produto.estoque} em estoque
      </p>
      <p className="text-lg font-bold text-green-700">{dinheiro(produto.preco)}</p>
      <button className="botao mt-2" disabled={semEstoque} onClick={() => adicionar(produto)}>
        {semEstoque ? "Sem estoque" : "Adicionar ao carrinho"}
      </button>
    </div>
  );
}
