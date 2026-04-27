# JVMAXX Sales Platform - TODO

## Banco de Dados e Autenticação
- [x] Criar tabelas: users, products, purchases, banned_users, admin_settings
- [x] Implementar geração de ID único aleatório para usuários
- [x] Criar admin padrão com ID jvn1316, email admin@adm.com, senha JVN241
- [x] Implementar autenticação com JWT/Cookie persistente
- [x] Validar email na criação de conta (verificar se existe)
- [x] Implementar sistema de banimento (bloquear acesso de usuários banidos)

## Autenticação e Cadastro
- [x] Página de cadastro com campos: nick Discord, email, senha, confirmar senha
- [x] Validação de email (verificar existência)
- [x] Validação de senhas iguais
- [x] Página de login com email e senha
- [x] Sessão persistente com JWT/Cookie
- [x] Logout funcional

## Catálogo Público
- [x] Página inicial com banner do Discord (ícone + link https://discord.gg/uZaYSU6u3G)
- [x] Listagem de produtos com imagem, nome, preço e descrição
- [x] Botão "Comprar" que redireciona para URL da API de pagamento
- [x] Design elegante e sofisticado

## Painel Administrativo
- [x] Página de login admin (admin@adm.com / JVN241)
- [x] Dashboard admin com navegação
- [x] Criar produtos (nome, preço, descrição, upload de imagem)
- [x] Listar produtos criados
- [x] Deletar produtos
- [x] Visualizar vendas completas
- [x] Aba de configurações para URL da API de pagamento

## Ranking de Compradores
- [x] Página pública de ranking
- [x] Exibir top 100 compradores
- [x] Mostrar posição, nick Discord e quantidade de compras

## Sistema de Banimento
- [x] Página de gerenciamento de banimentos no admin
- [x] Barra de pesquisa por nome ou ID
- [x] Exibir ID único e nick Discord do usuário
- [x] Botão de banir
- [x] Bloquear acesso de usuários banidos

## Armazenamento de Imagens
- [x] Upload de imagens de produtos pelo admin
- [x] Armazenamento seguro em S3
- [x] Servir imagens no catálogo

## Design e UX
- [x] Design elegante e sofisticado em todas as páginas
- [x] Responsividade mobile
- [x] Temas de cores refinados
- [x] Componentes UI consistentes

## Atualizações Solicitadas
- [x] Atualizar nome de "JVMAXX" para "JVN MAX" em todas as páginas
- [x] Atualizar nome na área de cadastro
- [x] Atualizar nome na área de produtos
- [x] Atualizar nome na tela de carregamento
