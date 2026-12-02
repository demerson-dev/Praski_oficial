"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CardProduto from "@/components/CardProduto";
import { api } from "@/lib/front";
import type { Categoria } from "@/types/Categoria";
import type { Produto } from "@/types/Produto";

// Página inicial: categorias e os 4 produtos com mais estoque
export default function PaginaInicial() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [destaques, setDestaques] = useState<Produto[]>([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api("/categorias").then(setCategorias).catch((e) => setErro(e.message));
    api("/produtos")
      .then((produtos: Produto[]) => setDestaques(produtos.sort((a, b) => b.estoque - a.estoque).slice(0, 4)))
      .catch((e) => setErro(e.message));
  }, []);

  return (
    <div className="space-y-10">
      <section className="rounded-lg bg-green-200 p-10 text-center">
        <h1 className="text-4xl font-bold text-green-900">Bem-vindo ao Praski</h1>
        <p className="my-3 text-green-800">Sementes e fertilizantes para o seu jardim e a sua horta.</p>
        <Link href="/produtos" className="botao inline-block">Ver produtos</Link>
      </section>

      {erro && <p className="erro">{erro}</p>}

      <section>
        <h2 className="subtitulo">Categorias</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {categorias.map((c) => (
            <Link key={c.id} href="/produtos" className="caixa text-center hover:bg-green-100">{c.nome}</Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="subtitulo">Destaques</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {destaques.map((p) => <CardProduto key={p.id} produto={p} />)}
        </div>
      </section>
    </div>
  );
}
