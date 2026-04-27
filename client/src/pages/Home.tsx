import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { ShoppingBag, Users, Settings } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">JVN MAX</h1>
          </div>
          <nav className="flex items-center gap-6">
            <button
              onClick={() => navigate("/catalog")}
              className="text-slate-700 hover:text-blue-600 font-medium transition"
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
                    // Logout will be handled by the auth hook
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

      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="text-center max-w-2xl">
          <h2 className="text-5xl font-bold text-slate-900 mb-6">
            Bem-vindo à JVN MAX
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            A melhor plataforma de vendas com integração Discord. Explore nosso catálogo, 
            faça suas compras e acompanhe o ranking dos maiores compradores.
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => navigate("/catalog")}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Explorar Catálogo
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/ranking")}
            >
              Ver Ranking
            </Button>
          </div>

          {/* Discord Banner */}
          <div className="mt-16 bg-white rounded-lg shadow-lg p-8 border-2 border-blue-600">
            <p className="text-slate-600 mb-4">Junte-se à nossa comunidade Discord:</p>
            <a
              href="https://discord.gg/uZaYSU6u3G"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.445.864-.607 1.25a18.27 18.27 0 0 0-5.487 0c-.162-.386-.395-.875-.607-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.042-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.294.075.075 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.075.075 0 0 1 .079.009c.12.098.246.198.373.294a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.076.076 0 0 0-.041.107c.352.699.764 1.365 1.225 1.994a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.057c.5-4.761-.838-8.898-3.549-12.55a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-.965-2.157-2.156 0-1.193.964-2.157 2.157-2.157 1.193 0 2.156.964 2.156 2.157 0 1.19-.963 2.156-2.156 2.156zm7.975 0c-1.183 0-2.157-.965-2.157-2.156 0-1.193.964-2.157 2.157-2.157 1.193 0 2.157.964 2.157 2.157 0 1.19-.964 2.156-2.157 2.156z" />
              </svg>
              Entrar no Discord
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4">
        <div className="max-w-7xl mx-auto text-center text-slate-600 text-sm">
          <p>&copy; 2024 JVN MAX Sales. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
