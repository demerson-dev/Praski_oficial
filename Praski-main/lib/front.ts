import { useState } from "react";

// Funções de apoio usadas pelas páginas (front-end)

// Chama a nossa API e devolve o JSON da resposta. Ex.: api("/produtos") ou api("/login", "POST", { email, senha })
// Se a API responder com erro, lança um Error com a mensagem dela (e o código HTTP em "cause").
export async function api(url: string, metodo = "GET", corpo?: object) {
  const resposta = await fetch("/api" + url, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: corpo && JSON.stringify(corpo),
  });
  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro, { cause: resposta.status });
  return dados;
}

// 12.5 → "R$ 12,50"
export function dinheiro(valor: number | string) {
  return "R$ " + Number(valor).toFixed(2).replace(".", ",");
}

// Guarda os campos de um formulário em um objeto só.
// A função "mudar" atualiza o campo certo usando o atributo name do input.
export function useFormulario(inicial: Record<string, string>) {
  const [form, setForm] = useState(inicial);
  function mudar(e: { target: { name: string; value: string } }) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  return { form, setForm, mudar };
}
