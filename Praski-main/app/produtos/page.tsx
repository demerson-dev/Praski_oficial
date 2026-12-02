"use client";

import { useEffect, useState } from "react";
import CardProduto from "@/components/CardProduto";
import { api, useFormulario } from "@/lib/front";
import type { Categoria } from "@/types/Categoria";
import type { Produto } from "@/types/Produto";

const SEM_FILTROS = { busca: "", categoria: "", preco_max: "", estoque_baixo: "" };

// Lista de produtos com filtros. Cada filtro vira um parâmetro de GET /api/produtos
export default function PaginaProdutos() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [erro, setErro] = useState("");
  const { form: filtros, setForm: setFiltros, mudar } = useFormulario(SEM_FILTROS);

  useEffect(() => {
    api("/categorias").then(setCategorias).catch((e) => setErro(e.message));
  }, []);

  // Busca sempre que um filtro muda. Ex.: /api/produtos?busca=milho&categoria=2
  useEffect(() => {
    api("/produtos?" + new URLSearchParams(filtros))
      .then((lista) => {
        setProdutos(lista);
        setErro("");
      })
      .catch((e) => setErro(e.message));
  }, [filtros]);

  return (
    <div className="space-y-6">
      <h1 className="titulo">Produtos</h1>

      <div className="caixa grid gap-4 md:grid-cols-4">
        <input className="campo" name="busca" placeholder="Buscar pelo nome" value={filtros.busca} onChange={mudar} />
        <select className="campo" name="categoria" value={filtros.categoria} onChange={mudar}>
          <option value="">Todas as categorias</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
        <input className="campo" name="preco_max" type="number" min="0" placeholder="Preço máximo (R$)" value={filtros.preco_max} onChange={mudar} />
        <select className="campo" name="estoque_baixo" value={filtros.estoque_baixo} onChange={mudar}>
          <option value="">Qualquer estoque</option>
          <option value="true">Só estoque baixo (até 10)</option>
        </select>
      </div>

      <div className="flex justify-between">
        <p>{produtos.length} produto(s) encontrado(s)</p>
        <button className="link" onClick={() => setFiltros(SEM_FILTROS)}>Limpar filtros</button>
      </div>
      {erro && <p className="erro">{erro}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {produtos.map((p) => <CardProduto key={p.id} produto={p} />)}
      </div>
    </div>
  );
}
