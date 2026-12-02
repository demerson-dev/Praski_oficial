"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useCarrinho } from "@/lib/carrinho";
import { api, dinheiro } from "@/lib/front";
import type { Produto } from "@/types/Produto";

// Detalhes de um produto: GET /api/produtos/{id}, com o {id} lido da URL
export default function PaginaProduto() {
  const { id } = useParams<{ id: string }>();
  const { adicionar, quantidadeDe } = useCarrinho();
  const [produto, setProduto] = useState<Produto | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api(`/produtos/${id}`).then(setProduto).catch((e) => setErro(e.message));
  }, [id]);

  if (erro) return <p className="erro">{erro} <Link href="/produtos" className="underline">Voltar para os produtos</Link></p>;
  if (!produto) return <p>Carregando...</p>;

  const noCarrinho = quantidadeDe(produto.id);

  return (
    <div className="space-y-4">
      <Link href="/produtos" className="link">← Voltar para os produtos</Link>
      <div className="caixa grid gap-6 md:grid-cols-2">
        <Image src={`/img/${produto.imagem}`} alt={produto.nome} width={600} height={450} className="h-80 w-full rounded bg-green-100 object-cover" />
        <div className="flex flex-col gap-3">
          <p className="text-sm text-green-700">{produto.categoria}</p>
          <h1 className="titulo">{produto.nome}</h1>
          <p>{produto.descricao}</p>
          <p className="text-sm">Embalagem: {produto.embalagem} · Estoque: {produto.estoque} unidade(s)</p>
          <p className="text-3xl font-bold text-green-700">{dinheiro(produto.preco)}</p>
          <button className="botao" disabled={noCarrinho >= produto.estoque} onClick={() => adicionar(produto)}>
            {produto.estoque < 1 ? "Sem estoque" : "Adicionar ao carrinho"}
          </button>
          {noCarrinho > 0 && (
            <p className="sucesso">
              {noCarrinho} unidade(s) no carrinho. <Link href="/carrinho" className="underline">Ir para o carrinho</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
