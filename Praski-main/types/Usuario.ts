// Usuário como a API devolve (GET /api/sessao e GET /api/perfil). A senha nunca sai da API.
export type Usuario = {
  id: number;
  nome: string;
  email?: string;
  tipo: "cliente" | "admin";
};
