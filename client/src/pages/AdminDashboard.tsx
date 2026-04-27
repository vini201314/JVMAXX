import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingBag, Settings, Trash2, Plus, LogOut } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("products");
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productImage, setProductImage] = useState<File | null>(null);
  const [paymentApiUrl, setPaymentApiUrl] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const { data: products = [], isLoading: productsLoading, refetch: refetchProducts } = trpc.products.list.useQuery();
  const { data: purchases = [], isLoading: purchasesLoading } = trpc.purchases.list.useQuery();
  const { data: currentPaymentApi } = trpc.settings.getPaymentApi.useQuery();

  const createProductMutation = trpc.products.create.useMutation();
  const deleteProductMutation = trpc.products.delete.useMutation();
  const setPaymentApiMutation = trpc.settings.setPaymentApi.useMutation();
  const banUserMutation = trpc.bans.ban.useMutation();
  const searchUsersQuery = trpc.bans.search.useQuery({ query: searchQuery }, { enabled: false });
  const searchUsersMutation = trpc.bans.search.useQuery({ query: searchQuery }, { enabled: false });

  // Check if user is admin
  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Acesso Negado</h2>
          <p className="text-slate-600 mb-6">Você não tem permissão para acessar o painel administrativo.</p>
          <Button onClick={() => navigate("/")} className="w-full">
            Voltar para Home
          </Button>
        </Card>
      </div>
    );
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let imageUrl = "";
      let imageKey = "";

      if (productImage) {
        const formData = new FormData();
        formData.append("file", productImage);
        formData.append("filename", productImage.name);
        const uploadResponse = await fetch("/api/trpc/uploads.uploadProductImage", {
          method: "POST",
          body: formData,
        });
        if (uploadResponse.ok) {
          const data = await uploadResponse.json();
          imageUrl = data.url;
          imageKey = data.key;
        }
      }

      await createProductMutation.mutateAsync({
        name: productName,
        price: productPrice,
        description: productDescription,
        imageUrl: imageUrl,
        imageKey: imageKey,
      });
      toast.success("Produto criado com sucesso!");
      setProductName("");
      setProductPrice("");
      setProductDescription("");
      setProductImage(null);
      refetchProducts();
    } catch (error) {
      toast.error("Erro ao criar produto");
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm("Tem certeza que deseja deletar este produto?")) return;
    try {
      await deleteProductMutation.mutateAsync({ id: productId });
      toast.success("Produto deletado com sucesso!");
      refetchProducts();
    } catch (error) {
      toast.error("Erro ao deletar produto");
    }
  };

  const handleSearchUsers = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      // Simulate search by filtering local results
      // In a real app, this would call the backend
      setSearchResults([]);
      toast.info("Funcionalidade de busca em desenvolvimento");
    } catch (error) {
      toast.error("Erro ao pesquisar usuários");
    } finally {
      setSearching(false);
    }
  };

  const handleBanUser = async (userId: number) => {
    if (!confirm("Tem certeza que deseja banir este usuário?")) return;
    try {
      await banUserMutation.mutateAsync({ userId, reason: "Banido pelo admin" });
      toast.success("Usuário banido com sucesso!");
      setSearchResults([]);
      setSearchQuery("");
    } catch (error) {
      toast.error("Erro ao banir usuário");
    }
  };

  const handleSetPaymentApi = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setPaymentApiMutation.mutateAsync({ url: paymentApiUrl });
      toast.success("API de pagamento configurada com sucesso!");
      setPaymentApiUrl("");
    } catch (error) {
      toast.error("Erro ao configurar API de pagamento");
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
            <h1 className="text-2xl font-bold text-slate-900">JVN MAX Admin</h1>
          </button>
          <Button
            variant="outline"
            onClick={() => {
              window.location.href = "/api/auth/logout";
            }}
            className="flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </Button>
        </div>
      </header>

      {/* Admin Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Painel Administrativo</h2>
          <p className="text-slate-600">Gerenciar produtos, vendas e configurações</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="products">Produtos</TabsTrigger>
            <TabsTrigger value="sales">Vendas</TabsTrigger>
            <TabsTrigger value="bans">Banimentos</TabsTrigger>
            <TabsTrigger value="settings">Configurações</TabsTrigger>
          </TabsList>

          {/* Produtos Tab */}
          <TabsContent value="products" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Criar Novo Produto</h3>
              <form onSubmit={handleCreateProduct} className="space-y-4">
                <div>
                  <Label htmlFor="productName" className="text-slate-700 font-medium">
                    Nome do Produto
                  </Label>
                  <Input
                    id="productName"
                    type="text"
                    placeholder="Nome do produto"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                    className="mt-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productPrice" className="text-slate-700 font-medium">
                      Preço (R$)
                    </Label>
                    <Input
                      id="productPrice"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      required
                      className="mt-2"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="productDescription" className="text-slate-700 font-medium">
                    Descrição
                  </Label>
                  <textarea
                    id="productDescription"
                    placeholder="Descrição do produto"
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value)}
                    required
                    className="mt-2 w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="productImage" className="text-slate-700 font-medium">
                    Imagem do Produto
                  </Label>
                  <Input
                    id="productImage"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProductImage(e.target.files?.[0] || null)}
                    className="mt-2"
                  />
                  {productImage && (
                    <p className="text-sm text-slate-600 mt-2">Arquivo selecionado: {productImage.name}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={createProductMutation.isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {createProductMutation.isPending ? "Criando..." : "Criar Produto"}
                </Button>
              </form>
            </Card>

            <Card className="p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Produtos Criados ({products.length})</h3>
              {productsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : products.length === 0 ? (
                <p className="text-slate-600">Nenhum produto criado ainda</p>
              ) : (
                <div className="space-y-3">
                  {products.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{product.name}</p>
                        <p className="text-sm text-slate-600">{product.description}</p>
                        <p className="text-lg font-bold text-blue-600 mt-2">R$ {parseFloat(product.price as any).toFixed(2)}</p>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteProduct(product.id)}
                        className="flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Deletar
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Vendas Tab */}
          <TabsContent value="sales">
            <Card className="p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Vendas Completas ({purchases.length})</h3>
              {purchasesLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : purchases.length === 0 ? (
                <p className="text-slate-600">Nenhuma venda registrada</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-3 px-4 font-semibold text-slate-900">ID</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-900">Usuário</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-900">Produto</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-900">Quantidade</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-900">Total</th>
                        <th className="text-left py-3 px-4 font-semibold text-slate-900">Data</th>
                      </tr>
                    </thead>
                    <tbody>
                      {purchases.map((purchase) => (
                        <tr key={purchase.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="py-3 px-4 text-slate-900">#{purchase.id}</td>
                          <td className="py-3 px-4 text-slate-900">Usuário #{purchase.userId}</td>
                          <td className="py-3 px-4 text-slate-900">Produto #{purchase.productId}</td>
                          <td className="py-3 px-4 text-slate-900">{purchase.quantity}</td>
                          <td className="py-3 px-4 font-bold text-blue-600">R$ {parseFloat(purchase.totalPrice as any).toFixed(2)}</td>
                          <td className="py-3 px-4 text-slate-600 text-sm">
                            {new Date(purchase.createdAt).toLocaleDateString("pt-BR")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Banimentos Tab */}
          <TabsContent value="bans">
            <Card className="p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Gerenciar Banimentos</h3>
              <form onSubmit={handleSearchUsers} className="space-y-4">
                <div>
                  <Label htmlFor="searchUser" className="text-slate-700 font-medium">
                    Pesquisar Usuário
                  </Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      id="searchUser"
                      type="text"
                      placeholder="Procure por nome ou ID (ex: jvn1234)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Button
                      type="submit"
                      disabled={searching}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Pesquisar
                    </Button>
                  </div>
                </div>
              </form>

              {searchResults.length > 0 && (
                <div className="mt-6 space-y-3">
                  <h4 className="font-semibold text-slate-900">Resultados da Pesquisa:</h4>
                  {searchResults.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                      <div>
                        <p className="font-semibold text-slate-900">{user.discordNick}</p>
                        <p className="text-sm text-slate-600">ID: {user.customId}</p>
                      </div>
                      <Button
                        variant="destructive"
                        onClick={() => handleBanUser(user.userId)}
                        disabled={banUserMutation.isPending}
                      >
                        {banUserMutation.isPending ? "Banindo..." : "Banir"}
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {searchQuery && searchResults.length === 0 && !searching && (
                <p className="text-slate-600 text-sm mt-4">Nenhum usuário encontrado</p>
              )}
            </Card>
          </TabsContent>

          {/* Configurações Tab */}
          <TabsContent value="settings">
            <Card className="p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Configurações</h3>
              <form onSubmit={handleSetPaymentApi} className="space-y-4">
                <div>
                  <Label htmlFor="paymentApi" className="text-slate-700 font-medium">
                    URL da API de Pagamento
                  </Label>
                  <Input
                    id="paymentApi"
                    type="url"
                    placeholder="https://api.exemplo.com/pay"
                    value={paymentApiUrl || currentPaymentApi || ""}
                    onChange={(e) => setPaymentApiUrl(e.target.value)}
                    className="mt-2"
                  />
                  <p className="text-slate-600 text-sm mt-2">
                    Esta URL será usada quando clientes clicarem no botão "Comprar"
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={setPaymentApiMutation.isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  {setPaymentApiMutation.isPending ? "Salvando..." : "Salvar Configurações"}
                </Button>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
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
