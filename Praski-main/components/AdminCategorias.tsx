"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/front";
import type { Categoria } from "@/types/Categoria";

// Admin › Categorias: criar, renomear e excluir
export default function AdminCategorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nome, setNome] = useState("");
  const [editandoId, setEditandoId] = useState(0); // 0 = criando uma categoria nova
  const [aviso, setAviso] = useState({ tipo: "", texto: "" }); // tipo = classe CSS: "erro" ou "sucesso"
  const [versao, setVersao] = useState(0); // muda depois de salvar ou excluir, para recarregar a lista

  useEffect(() => {
    api("/categorias").then(setCategorias);
  }, [versao]);

  // Executa a ação na API, mostra o resultado, limpa o formulário e recarrega a lista
  function executar(acao: Promise<unknown>, mensagem: string) {
    acao
      .then(() => {
        setAviso({ tipo: "sucesso", texto: mensagem });
        setEditandoId(0);
        setNome("");
        setVersao(versao + 1);
      })
      .catch((e) => setAviso({ tipo: "erro", texto: e.message }));
  }

  function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    if (editandoId) executar(api(`/categorias/${editandoId}`, "PUT", { nome }), "Categoria atualizada.");
    else executar(api("/categorias", "POST", { nome }), "Categoria criada.");
  }

  function excluir(c: Categoria) {
    if (confirm(`Excluir a categoria "${c.nome}"?`)) executar(api(`/categorias/${c.id}`, "DELETE"), "Categoria excluída.");
  }

  return (
    <div className="space-y-6">
      <form onSubmit={salvar} className="caixa space-y-3">
        <h2 className="subtitulo">{editandoId ? "Editando categoria" : "Nova categoria"}</h2>
        <div className="flex gap-3">
          <input className="campo" placeholder="Nome da categoria" minLength={2} required value={nome} onChange={(e) => setNome(e.target.value)} />
          <button className="botao">{editandoId ? "Salvar" : "Criar"}</button>
          {editandoId > 0 && <button type="button" className="link" onClick={() => { setEditandoId(0); setNome(""); }}>Cancelar</button>}
        </div>
        {aviso.texto && <p className={aviso.tipo}>{aviso.texto}</p>}
      </form>

      <div className="caixa overflow-x-auto">
        <table className="tabela">
          <thead>
            <tr><th>Nome</th><th>Ações</th></tr>
          </thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id}>
                <td>{c.nome}</td>
                <td className="space-x-3">
                  <button className="link" onClick={() => { setEditandoId(c.id); setNome(c.nome); }}>Editar</button>
                  <button className="text-red-700 underline" onClick={() => excluir(c)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
