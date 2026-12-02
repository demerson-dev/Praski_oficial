"use client";

import { useEffect, useState } from "react";
import { api, dinheiro, useFormulario } from "@/lib/front";
import type { Categoria } from "@/types/Categoria";
import type { Produto } from "@/types/Produto";

const VAZIO = { nome: "", descricao: "", preco: "", embalagem: "", estoque: "", imagem: "", categoria_id: "" };

// Admin › Produtos: formulário (cadastrar ou editar) e tabela (editar ou excluir)
export default function AdminProdutos() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [editandoId, setEditandoId] = useState(0); // 0 = cadastrando um produto novo
  const [aviso, setAviso] = useState({ tipo: "", texto: "" }); // tipo = classe CSS: "erro" ou "sucesso"
  const [versao, setVersao] = useState(0); // muda depois de salvar ou excluir, para recarregar a lista
  const { form, setForm, mudar } = useFormulario(VAZIO);

  useEffect(() => {
    api("/produtos").then(setProdutos);
    api("/categorias").then(setCategorias);
  }, [versao]);

  // Executa a ação na API, mostra o resultado, limpa o formulário e recarrega a lista
  function executar(acao: Promise<unknown>, mensagem: string) {
    acao
      .then(() => {
        setAviso({ tipo: "sucesso", texto: mensagem });
        cancelar();
        setVersao(versao + 1);
      })
      .catch((e) => setAviso({ tipo: "erro", texto: e.message }));
  }

  function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    if (editandoId) executar(api(`/produtos/${editandoId}`, "PUT", form), "Produto atualizado.");
    else executar(api("/produtos", "POST", form), "Produto cadastrado.");
  }

  function excluir(p: Produto) {
    if (confirm(`Excluir o produto "${p.nome}"?`)) executar(api(`/produtos/${p.id}`, "DELETE"), "Produto excluído.");
  }

  function editar(p: Produto) {
    setEditandoId(p.id);
    setForm({
      nome: p.nome,
      descricao: p.descricao,
      preco: p.preco,
      embalagem: p.embalagem,
      estoque: String(p.estoque),
      imagem: p.imagem,
      categoria_id: String(p.categoria_id),
    });
    window.scrollTo(0, 0);
  }

  function cancelar() {
    setEditandoId(0);
    setForm(VAZIO);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={salvar} className="caixa space-y-3">
        <h2 className="subtitulo">{editandoId ? `Editando produto nº ${editandoId}` : "Novo produto"}</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <input className="campo" name="nome" placeholder="Nome" required value={form.nome} onChange={mudar} />
          <select className="campo" name="categoria_id" required value={form.categoria_id} onChange={mudar}>
            <option value="">Escolha a categoria</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
          <input className="campo" name="preco" type="number" step="0.01" min="0.01" placeholder="Preço (ex.: 12.50)" required value={form.preco} onChange={mudar} />
          <input className="campo" name="embalagem" placeholder="Embalagem (ex.: 250g)" required value={form.embalagem} onChange={mudar} />
          <input className="campo" name="estoque" type="number" min="0" placeholder="Estoque" required value={form.estoque} onChange={mudar} />
          <input className="campo" name="imagem" placeholder="Arquivo em public/img (ex.: cosmos.png)" required value={form.imagem} onChange={mudar} />
        </div>
        <textarea className="campo" name="descricao" rows={3} placeholder="Descrição" value={form.descricao} onChange={mudar} />
        {aviso.texto && <p className={aviso.tipo}>{aviso.texto}</p>}
        <div className="flex gap-4">
          <button className="botao">{editandoId ? "Salvar alterações" : "Cadastrar"}</button>
          {editandoId > 0 && <button type="button" className="link" onClick={cancelar}>Cancelar edição</button>}
        </div>
      </form>

      <div className="caixa overflow-x-auto">
        <table className="tabela">
          <thead>
            <tr><th>Nome</th><th>Categoria</th><th>Preço</th><th>Estoque</th><th>Ações</th></tr>
          </thead>
          <tbody>
            {produtos.map((p) => (
              <tr key={p.id}>
                <td>{p.nome}</td>
                <td>{p.categoria}</td>
                <td>{dinheiro(p.preco)}</td>
                <td>{p.estoque}</td>
                <td className="space-x-3">
                  <button className="link" onClick={() => editar(p)}>Editar</button>
                  <button className="text-red-700 underline" onClick={() => excluir(p)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
