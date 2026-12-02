// Produto como a API devolve (GET /api/produtos)
export type Produto = {
  id: number;
  nome: string;
  descricao: string;
  preco: string; // o MySQL devolve DECIMAL como texto, ex.: "12.00"
  embalagem: string;
  estoque: number;
  imagem: string; // nome do arquivo dentro de public/img
  categoria_id: number;
  categoria: string; // nome da categoria (vem do JOIN com a tabela categorias)
};
