# FACULDADE GRAN (https://faculdade.grancursosonline.com.br/)
## Projeto Disciplina Projeto Integrador: Full Stack

**Aluno:** Diego Piovesan  
**Curso:** Tecnologia em Desenvolvimento Full Stack  
**Instituição:** Gran Faculdade  
**Tema:** Sistema de Controle de Estoque (Produtos, Fornecedores e Associação N:N)

---

## 📌 Sobre o Projeto

O **Sistema de Controle de Estoque** foi desenvolvido como parte das atividades práticas do Projeto Integrador. Ele atende às necessidades empresariais modernas de rastreabilidade, cadastro e gestão de mercadorias e seus respectivos fornecedores através de uma arquitetura limpa, desacoplada e baseada em microsserviços/APIs REST.

O sistema é dividido em duas frentes:
1. **Backend:** Desenvolvido em **Node.js** com **Express** e banco de dados relacional **SQLite**, expondo uma API RESTful completa com validações de regras de negócio e cenários BDD.
2. **Frontend:** Desenvolvido em **React.js** (com Vite), trazendo uma interface moderna, responsiva e intuitiva dividida nas 3 páginas especificadas nos protótipos da disciplina.

---

## 🚀 Funcionalidades e Histórias de Usuário (BDD)

### 1. Feature: Cadastro de Fornecedor
* **1º cenário (Sucesso):** Ao preencher os dados válidos e clicar em *Cadastrar*, o fornecedor é adicionado ao banco e a mensagem `"Fornecedor cadastrado com sucesso!"` é exibida.
* **2º cenário (Duplicidade):** Tentativa de cadastrar um fornecedor com CNPJ já existente exibe o alerta: `"Fornecedor com esse CNPJ já está cadastrado!"`.
* **3º cenário (Validação):** Tentativa de envio com dados incompletos ou obrigatórios em branco bloqueia o envio e exibe mensagens de erro ao lado dos campos inválidos.

### 2. Feature: Cadastro de Produtos
* **1º cenário (Sucesso):** Cadastro de produto válido com mensagem `"Produto cadastrado com sucesso!"`.
* **2º cenário (Duplicidade):** Caso o código de barras informado já exista, bloqueia e exibe `"Produto com este código de barras já está cadastrado!"`.
* **3º cenário (Validação):** Campos obrigatórios (Nome, Descrição, Categoria) são estritamente validados.

### 3. Feature: Associação de Fornecedor a Produto (Muitos para Muitos - $N:N$)
* **1º cenário (Sucesso):** Seleciona um fornecedor para o produto ativo e clica em *Associar Fornecedor*, exibindo `"Fornecedor associado com sucesso ao produto!"`.
* **2º cenário (Duplicidade):** Tentativa de associar um fornecedor que já está vinculado ao produto exibe `"Fornecedor já está associado a este produto!"`.
* **3º cenário (Desassociação):** Permite desvincular o fornecedor do produto exibindo `"Fornecedor desassociado com sucesso!"`.

---

## 🛠️ Tecnologias Utilizadas

### Backend
* **Node.js**: Ambiente de execução JavaScript server-side.
* **Express.js**: Framework para construção de rotas e middlewares RESTful.
* **SQLite3**: Banco de dados relacional embutido e veloz.
* **CORS**: Habilitação de requisições cross-origin para o frontend.

### Frontend
* **React.js 18**: Biblioteca para construção de interfaces declarativas em componentes.
* **Vite**: Ferramenta de build de alta performance.
* **CSS Moderno**: Layout responsivo com Flexbox, Grid e variáveis CSS nativas.

---

## 📂 Estrutura de Pastas

```text
projeto-integrador-estoque/
├── README.md                          # Documentação oficial do projeto
├── .gitignore                         # Exclusão de dependências e arquivos locais
├── backend/
│   ├── package.json                   # Dependências do backend
│   ├── app.js                         # Ponto de entrada da API Node.js
│   ├── database/
│   │   └── db.js                      # Configuração e tabelas do SQLite
│   └── controllers/
│       ├── produtoController.js       # CRUD de Produtos
│       ├── fornecedorController.js    # CRUD de Fornecedores
│       └── associacaoController.js    # Relação N:N e desassociação
└── frontend/
    ├── package.json                   # Dependências do frontend React
    ├── vite.config.js                 # Configuração do Vite
    ├── index.html                     # HTML raiz da aplicação
    └── src/
        ├── App.jsx                    # Estrutura principal e abas de navegação
        ├── index.css                  # Estilização global
        ├── main.jsx                   # Ponto de entrada React
        └── pages/
            ├── Produtos.jsx           # Tela de Cadastro de Produtos
            ├── Fornecedores.jsx       # Tela de Cadastro de Fornecedores
            └── Associacao.jsx         # Tela de Associação Fornecedor x Produto
```

---

## 🌐 Acesso em Nuvem (Deploy Ativo)

Para testes imediatos sem necessidade de instalação local, a API REST já está hospedada e em execução contínua em ambiente de nuvem:
* **URL Base da API:** `https://projeto-integrador-gran-faculdade-production.up.railway.app`
* **Teste Raiz (Status):** [https://projeto-integrador-gran-faculdade-production.up.railway.app/](https://projeto-integrador-gran-faculdade-production.up.railway.app/)
* **Pronto para testes via:** Insomnia, Postman ou cURL (sem necessidade de autenticação).

---

## 🔧 Como Executar o Projeto Localmente

### Pré-requisitos
* **Node.js** instalado (versão LTS recomendada).
* **Git** instalado.

---

### 1. Executando o Backend
Abra um terminal, navegue até a pasta `backend` e instale as dependências:

```bash
cd backend
npm install
npm start
```
* O servidor iniciará em: `http://localhost:3000/`
* Ao abrir `http://localhost:3000/` no navegador, verá a mensagem de boas-vindas:  
  `Olá, Mundo! API do Sistema de Controle de Estoque rodando com sucesso.`

---

### 2. Executando o Frontend
Em outro terminal, acesse a pasta `frontend` e execute:

```bash
cd frontend
npm install
npm run dev
```
* A aplicação abrirá em: `http://localhost:5173/`

---

## 📡 Endpoints da API REST

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/` | Rota inicial de teste ("Olá, Mundo!") |
| `GET` | `/api/fornecedores` | Lista todos os fornecedores |
| `POST` | `/api/fornecedores` | Cadastra um novo fornecedor (valida CNPJ) |
| `PUT` | `/api/fornecedores/:id` | Atualiza dados do fornecedor |
| `DELETE` | `/api/fornecedores/:id` | Remove um fornecedor |
| `GET` | `/api/produtos` | Lista todos os produtos |
| `POST` | `/api/produtos` | Cadastra um produto (valida código de barras) |
| `PUT` | `/api/produtos/:id` | Atualiza dados do produto |
| `DELETE` | `/api/produtos/:id` | Remove um produto |
| `GET` | `/api/produtos/:id/fornecedores` | Lista fornecedores de um produto |
| `GET` | `/api/fornecedores/:id/produtos` | Lista todos os produtos fornecidos por um determinado fornecedor |
| `POST` | `/api/produtos/:id/fornecedores` | Associa fornecedor a um produto |
| `DELETE` | `/api/produtos/:id/fornecedores/:fornecedorId` | Desassocia fornecedor do produto |
| `GET` | `/api/produtos/alertas/estoque-baixo` | **[Novo]** Alerta de estoque baixo / ruptura para compras (query `?limite=10`) |
| `POST` | `/api/produtos/:id/movimentacoes` | **[Novo]** Registra entrada/saída de estoque e atualiza saldo auditável |
| `GET` | `/api/produtos/:id/movimentacoes` | **[Novo]** Consulta histórico de movimentações do produto |
