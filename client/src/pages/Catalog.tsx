import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShoppingBag, Users, Settings } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Catalog() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { data: products = [], isLoading } = trpc.products.list.useQuery();
  const { data: paymentApiUrl } = trpc.settings.getPaymentApi.useQuery();

  const handleBuy = (productId: number, productName: string) => {
    if (!isAuthenticated) {
      toast.error("Você precisa estar logado para comprar");
      navigate("/login");
      return;
    }

    if (!paymentApiUrl) {
      toast.error("API de pagamento não configurada");
      return;
    }

    // Redirect to payment API
    window.location.href = `${paymentApiUrl}?product=${productId}&user=${user?.id}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 hover:opacity-80 transition"
          >
            <ShoppingBag className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">JVN MAX</h1>
          </button>
          <nav className="flex items-center gap-6">
            <button
              onClick={() => navigate("/catalog")}
              className="text-blue-600 font-medium transition"
            >
              Catálogo
            </button>
            <button
              onClick={() => navigate("/ranking")}
              className="text-slate-700 hover:text-blue-600 font-medium transition"
            >
              Ranking
            </button>
            {isAuthenticated && user?.role === "admin" && (
              <button
                onClick={() => navigate("/admin")}
                className="text-slate-700 hover:text-blue-600 font-medium transition flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Admin
              </button>
            )}
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-600">{user?.name || user?.email}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    window.location.href = "/api/auth/logout";
                  }}
                >
                  Sair
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("/login")}
                >
                  Login
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate("/register")}
                >
                  Cadastro
                </Button>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Discord Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-6 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.445.864-.607 1.25a18.27 18.27 0 0 0-5.487 0c-.162-.386-.395-.875-.607-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.042-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.294.075.075 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.075.075 0 0 1 .079.009c.12.098.246.198.373.294a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.076.076 0 0 0-.041.107c.352.699.764 1.365 1.225 1.994a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.057c.5-4.761-.838-8.898-3.549-12.55a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-.965-2.157-2.156 0-1.193.964-2.157 2.157-2.157 1.193 0 2.156.964 2.156 2.157 0 1.19-.963 2.156-2.156 2.156zm7.975 0c-1.183 0-2.157-.965-2.157-2.156 0-1.193.964-2.157 2.157-2.157 1.193 0 2.157.964 2.157 2.157 0 1.19-.964 2.156-2.157 2.156z" />
            </svg>
            <div>
              <p className="font-semibold">Junte-se à nossa comunidade Discord</p>
              <p className="text-sm opacity-90">Conecte-se com outros usuários e fique por dentro das novidades</p>
            </div>
          </div>
          <a
            href="https://discord.gg/uZaYSU6u3G"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-blue-600 hover:bg-slate-100 px-6 py-2 rounded-lg font-semibold transition"
          >
            Entrar no Discord
          </a>
        </div>
      </div>

      {/* Products Grid */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-12">
        <h2 className="text-3xl font-bold text-slate-900 mb-8">Catálogo de Produtos</h2>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-slate-600">Carregando produtos...</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 text-lg">Nenhum produto disponível no momento</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-lg transition">
                {product.imageUrl && (
                  <div className="w-full h-48 bg-slate-200 overflow-hidden">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition"
                    />
                  </div>
                )}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{product.name}</h3>
                  <p className="text-slate-600 text-sm mb-4 line-clamp-3">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-blue-600">
                      R$ {parseFloat(product.price as any).toFixed(2)}
                    </span>
                    <Button
                      onClick={() => handleBuy(product.id, product.name)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Comprar
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4">
        <div className="max-w-7xl mx-auto text-center text-slate-600 text-sm">
          <p>&copy; 2024 JVN MAX Sales. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
