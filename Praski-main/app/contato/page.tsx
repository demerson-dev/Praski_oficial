const EQUIPE = [
  { nome: "Demerson A. Sembraski", email: "dsembraski@gmail.com", telefone: "(42) 98844-6781" },
  { nome: "João V. da Silva", email: "joaovdso26@gmail.com", telefone: "(42) 98851-8388" },
  { nome: "Phellipe R. Conceição", email: "phellipe.rodrigues.con@gmail.com", telefone: "(42) 99115-1897" },
  { nome: "Victor L. da Silva", email: "vs0500229@gmail.com", telefone: "(42) 99806-0650" },
];

// Contato da equipe (página fixa, não usa a API)
export default function PaginaContato() {
  return (
    <div className="space-y-6">
      <h1 className="titulo">Contato</h1>
      <p>Fale com a equipe do Praski. Tire dúvidas, faça sugestões ou peça informações sobre os produtos.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {EQUIPE.map((pessoa) => (
          <div key={pessoa.email} className="caixa text-sm">
            <p className="text-lg font-semibold">{pessoa.nome}</p>
            <p className="mt-2">
              E-mail: <a href={`mailto:${pessoa.email}`} className="link">{pessoa.email}</a>
            </p>
            <p>
              WhatsApp:{" "}
              <a href={`https://wa.me/55${pessoa.telefone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="link">
                {pessoa.telefone}
              </a>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
