import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Register() {
  const [, navigate] = useLocation();
  const [discordNick, setDiscordNick] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const registerMutation = trpc.auth.register.useMutation();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem");
      return;
    }

    setLoading(true);

    try {
      await registerMutation.mutateAsync({
        discordNick,
        email,
        password,
        confirmPassword,
      });
      toast.success("Cadastro realizado com sucesso!");
      navigate("/login");
    } catch (error: any) {
      toast.error(error.message || "Erro ao fazer cadastro");
    } finally {
      setLoading(false);
    }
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
          <nav className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigate("/login")}
            >
              Login
            </Button>
          </nav>
        </div>
      </header>

      {/* Register Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-20">
        <Card className="w-full max-w-md p-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Cadastro</h2>
          <p className="text-slate-600 mb-8">Crie sua conta JVN MAX</p>

          <form onSubmit={handleRegister} className="space-y-6">
            <div>
              <Label htmlFor="discordNick" className="text-slate-700 font-medium">
                Nick do Discord
              </Label>
              <Input
                id="discordNick"
                type="text"
                placeholder="Seu nick no Discord"
                value={discordNick}
                onChange={(e) => setDiscordNick(e.target.value)}
                required
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-slate-700 font-medium">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-slate-700 font-medium">
                Senha
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="text-slate-700 font-medium">
                Confirmar Senha
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="mt-2"
              />
            </div>

            <Button
              type="submit"
              disabled={loading || registerMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading || registerMutation.isPending ? "Cadastrando..." : "Cadastrar"}
            </Button>
          </form>

          <p className="text-center text-slate-600 mt-6">
            Já tem conta?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Faça login
            </button>
          </p>
        </Card>
      </div>
    </div>
  );
}
