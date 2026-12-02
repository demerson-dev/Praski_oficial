"use client";

import { useState } from "react";
import AdminCategorias from "@/components/AdminCategorias";
import AdminProdutos from "@/components/AdminProdutos";
import ListaPedidos from "@/components/ListaPedidos";

const ABAS = ["Produtos", "Categorias", "Pedidos"];

// Área do administrador (o proxy.ts já barra quem não é admin). Cada aba é um componente.
export default function PaginaAdmin() {
  const [aba, setAba] = useState("Produtos");

  return (
    <div className="space-y-6">
      <h1 className="titulo">Administração</h1>
      <div className="flex gap-2">
        {ABAS.map((nome) => (
          <button key={nome} onClick={() => setAba(nome)} className={aba === nome ? "botao" : "rounded bg-white px-6 py-2 text-green-900"}>
            {nome}
          </button>
        ))}
      </div>
      {aba === "Produtos" && <AdminProdutos />}
      {aba === "Categorias" && <AdminCategorias />}
      {aba === "Pedidos" && <ListaPedidos admin />}
    </div>
  );
}
