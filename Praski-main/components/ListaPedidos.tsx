"use client";

import { useEffect, useState } from "react";
import { api, dinheiro, useFormulario } from "@/lib/front";
import { STATUS, type Pedido } from "@/types/Pedido";

const SEM_FILTROS = { status: "", de: "", ate: "" };

const CORES: Record<string, string> = {
  pendente: "bg-yellow-100 text-yellow-800",
  pago: "bg-blue-100 text-blue-800",
  enviado: "bg-green-100 text-green-800",
  cancelado: "bg-red-100 text-red-800",
};

// Lista de pedidos com filtros de status e data. Usada em dois lugares:
// - cliente (/pedidos): GET /api/pedidos, só os pedidos dele
// - admin (aba Pedidos): GET /api/admin/pedidos, todos os pedidos, e pode mudar o status
export default function ListaPedidos({ admin = false }: { admin?: boolean }) {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [erro, setErro] = useState("");
  const { form: filtros, setForm: setFiltros, mudar } = useFormulario(SEM_FILTROS);

  // Busca de novo sempre que um filtro muda
  useEffect(() => {
    const url = (admin ? "/admin/pedidos?" : "/pedidos?") + new URLSearchParams(filtros);
    api(url)
      .then((lista) => {
        setPedidos(lista);
        setErro("");
      })
      .catch((e) => setErro(e.message));
  }, [admin, filtros]);

  // Admin: PUT /api/admin/pedidos/{id}. Se der certo, atualiza o status só na tela.
  function mudarStatus(id: number, status: string) {
    setErro("");
    api(`/admin/pedidos/${id}`, "PUT", { status })
      .then(() => setPedidos(pedidos.map((p) => (p.id === id ? { ...p, status } : p))))
      .catch((e) => setErro(e.message));
  }

  return (
    <div className="space-y-4">
      <div className="caixa grid gap-4 md:grid-cols-4">
        <select className="campo" name="status" value={filtros.status} onChange={mudar}>
          <option value="">Todos os status</option>
          {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm">
          De <input className="campo" name="de" type="date" value={filtros.de} onChange={mudar} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          Até <input className="campo" name="ate" type="date" value={filtros.ate} onChange={mudar} />
        </label>
        <button className="link" onClick={() => setFiltros(SEM_FILTROS)}>Limpar filtros</button>
      </div>

      <p>{pedidos.length} pedido(s) encontrado(s)</p>
      {erro && <p className="erro">{erro}</p>}

      {pedidos.map((p) => (
        <div key={p.id} className="caixa">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">Pedido nº {p.id}</p>
              <p className="text-sm text-gray-600">
                {admin && `${p.cliente} (${p.email}) · `}
                {new Date(p.criado_em).toLocaleString("pt-BR")}
              </p>
            </div>
            {admin ? (
              <select className="campo w-auto" value={p.status} onChange={(e) => mudarStatus(p.id, e.target.value)}>
                {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            ) : (
              <span className={`rounded px-3 py-1 text-sm ${CORES[p.status]}`}>{p.status}</span>
            )}
          </div>

          <ul className="mt-3 divide-y text-sm">
            {p.itens.map((item, n) => (
              <li key={n} className="flex justify-between py-1">
                <span>{item.quantidade} × {item.nome}</span>
                <span>{dinheiro(Number(item.preco_unitario) * item.quantidade)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-right text-lg font-bold text-green-700">Total: {dinheiro(p.total)}</p>
        </div>
      ))}
    </div>
  );
}
