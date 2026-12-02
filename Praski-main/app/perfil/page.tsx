"use client";

import { useEffect, useState } from "react";
import { api, useFormulario } from "@/lib/front";

const VAZIO = { nome: "", email: "", senha_atual: "", nova_senha: "", confirmar: "" };

// Meu perfil (só logado, o proxy.ts garante): GET /api/perfil carrega e PUT /api/perfil salva
export default function PaginaPerfil() {
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const { form, setForm, mudar } = useFormulario(VAZIO);

  useEffect(() => {
    api("/perfil")
      .then((usuario) => setForm({ ...VAZIO, nome: usuario.nome, email: usuario.email }))
      .catch((e) => setErro(e.message));
  }, [setForm]);

  function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setErro("");
    setSucesso("");
    if (form.nova_senha !== form.confirmar) return setErro("A nova senha e a confirmação não são iguais.");

    // A senha só é enviada se o usuário quiser trocar
    const dados = { nome: form.nome, email: form.email, senha_atual: form.senha_atual, nova_senha: form.nova_senha || undefined };
    api("/perfil", "PUT", dados)
      .then(() => {
        setSucesso("Dados atualizados com sucesso.");
        setForm({ ...form, senha_atual: "", nova_senha: "", confirmar: "" });
      })
      .catch((e) => setErro(e.message));
  }

  return (
    <form onSubmit={salvar} className="caixa mx-auto max-w-md space-y-3">
      <h1 className="titulo">Meu perfil</h1>
      <label className="block text-sm">
        Nome <input className="campo" name="nome" minLength={2} required value={form.nome} onChange={mudar} />
      </label>
      <label className="block text-sm">
        E-mail <input className="campo" name="email" type="email" required value={form.email} onChange={mudar} />
      </label>
      <p className="pt-2 text-sm font-semibold">Trocar senha (deixe em branco para manter a atual)</p>
      <input className="campo" name="senha_atual" type="password" placeholder="Senha atual" value={form.senha_atual} onChange={mudar} />
      <input className="campo" name="nova_senha" type="password" placeholder="Nova senha (mínimo 6 caracteres)" minLength={6} value={form.nova_senha} onChange={mudar} />
      <input className="campo" name="confirmar" type="password" placeholder="Confirmar nova senha" value={form.confirmar} onChange={mudar} />
      {erro && <p className="erro">{erro}</p>}
      {sucesso && <p className="sucesso">{sucesso}</p>}
      <button className="botao w-full">Salvar alterações</button>
    </form>
  );
}
