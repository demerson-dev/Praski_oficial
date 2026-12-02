"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useCarrinho } from "@/lib/carrinho";
import { api, dinheiro } from "@/lib/front";

// Carrinho: qualquer um pode montar, mas para finalizar (POST /api/pedidos) precisa estar logado
export default function PaginaCarrinho() {
  const { itens, total, mudarQuantidade, limpar } = useCarrinho();
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pedidoId, setPedidoId] = useState(0);
  const router = useRouter();

  function finalizar() {
    setEnviando(true);
    api("/pedidos", "POST", { itens: itens.map((i) => ({ produto_id: i.id, quantidade: i.quantidade })) })
      .then((pedido) => {
        limpar();
        setPedidoId(pedido.id);
      })
      .catch((e) => (e.cause === 401 ? router.push("/login") : setErro(e.message))) // 401 = não está logado
      .finally(() => setEnviando(false));
  }

  if (pedidoId) {
    return (
      <div className="caixa mx-auto max-w-md space-y-3 text-center">
        <h1 className="titulo">Pedido realizado!</h1>
        <p>Seu pedido número {pedidoId} foi registrado.</p>
        <Link href="/pedidos" className="botao inline-block">Ver meus pedidos</Link>
      </div>
    );
  }

  if (itens.length === 0) {
    return (
      <div className="caixa space-y-3 text-center">
        <h1 className="titulo">Carrinho</h1>
        <p>Seu carrinho está vazio.</p>
        <Link href="/produtos" className="link">Ver produtos</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="titulo">Carrinho</h1>

      {itens.map((i) => (
        <div key={i.id} className="caixa flex items-center gap-4">
          <Image src={`/img/${i.imagem}`} alt={i.nome} width={80} height={80} className="h-20 w-20 rounded object-cover" />
          <div className="flex-1">
            <p className="font-semibold">{i.nome}</p>
            <p className="text-sm text-gray-600">{dinheiro(i.preco)} cada</p>
          </div>
          <button className="h-8 w-8 rounded border" onClick={() => mudarQuantidade(i, i.quantidade - 1)}>-</button>
          <span className="w-6 text-center">{i.quantidade}</span>
          <button className="h-8 w-8 rounded border disabled:opacity-40" disabled={i.quantidade >= i.estoque} onClick={() => mudarQuantidade(i, i.quantidade + 1)}>+</button>
          <p className="w-24 text-right font-semibold text-green-700">{dinheiro(Number(i.preco) * i.quantidade)}</p>
          <button className="text-sm text-red-700 underline" onClick={() => mudarQuantidade(i, 0)}>Remover</button>
        </div>
      ))}

      <div className="caixa space-y-3">
        <p className="text-xl font-bold">Total: {dinheiro(total)}</p>
        {erro && <p className="erro">{erro}</p>}
        <div className="flex gap-4">
          <button className="botao" disabled={enviando} onClick={finalizar}>{enviando ? "Enviando..." : "Finalizar pedido"}</button>
          <button className="link" onClick={limpar}>Esvaziar carrinho</button>
        </div>
      </div>
    </div>
  );
}
