import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShoppingBag, Settings, Trophy, Medal } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

export default function Ranking() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { data: topBuyers = [], isLoading } = trpc.ranking.topBuyers.useQuery({ limit: 100 });

  const getMedalIcon = (position: number) => {
    if (position === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (position === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (position === 3) return <Medal className="w-5 h-5 text-orange-600" />;
    return null;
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
              className="text-slate-700 hover:text-blue-600 font-medium transition"
            >
              Catálogo
            </button>
            <button
              onClick={() => navigate("/ranking")}
              className="text-blue-600 font-medium transition"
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

      {/* Ranking Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12">
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-slate-900 mb-2">Ranking de Compradores</h2>
          <p className="text-slate-600">Os 100 maiores compradores da plataforma JVN MAX</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-slate-600">Carregando ranking...</p>
            </div>
          </div>
        ) : topBuyers.length === 0 ? (
          <Card className="p-8 text-center">
            <Trophy className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 text-lg">Nenhum comprador registrado ainda</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {topBuyers.map((buyer, index) => (
              <Card
                key={buyer.id}
                className={`p-4 flex items-center justify-between hover:shadow-md transition ${
                  index < 3 ? "bg-gradient-to-r from-yellow-50 to-transparent border-yellow-200" : ""
                }`}
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="flex items-center gap-3 min-w-fit">
                    {getMedalIcon(index + 1)}
                    <span className="text-2xl font-bold text-slate-900 w-12 text-center">
                      #{index + 1}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900">{buyer.discordNick}</p>
                    <p className="text-sm text-slate-500">ID: {buyer.customId}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">{buyer.purchaseCount}</p>
                  <p className="text-sm text-slate-500">
                    {buyer.purchaseCount === 1 ? "compra" : "compras"}
                  </p>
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
