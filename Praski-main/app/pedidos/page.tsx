import ListaPedidos from "@/components/ListaPedidos";

// Meus pedidos (só logado, o proxy.ts garante). A lista e os filtros ficam no componente ListaPedidos.
export default function PaginaPedidos() {
  return (
    <div className="space-y-6">
      <h1 className="titulo">Meus pedidos</h1>
      <ListaPedidos />
    </div>
  );
}
