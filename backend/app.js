const express = require('express');
const cors = require('cors');
const path = require('path');

// Inicializa banco de dados
require('./database/db');

// Controllers
const fornecedorController = require('./controllers/fornecedorController');
const produtoController = require('./controllers/produtoController');
const associacaoController = require('./controllers/associacaoController');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rota raiz inicial (Conforme Roteiro da Gran: Olá, Mundo!)
app.get('/', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Olá, Mundo! API do Sistema de Controle de Estoque rodando com sucesso.');
});

// ================= ROTAS DE FORNECEDORES =================
app.get('/api/fornecedores', fornecedorController.listarFornecedores);
app.get('/api/fornecedores/:id', fornecedorController.obterFornecedorPorId);
app.post('/api/fornecedores', fornecedorController.cadastrarFornecedor);
app.put('/api/fornecedores/:id', fornecedorController.atualizarFornecedor);
app.delete('/api/fornecedores/:id', fornecedorController.deletarFornecedor);

// ================= ROTAS DE PRODUTOS =================
// Rotas específicas primeiro (antes de :id)
app.get('/api/produtos/alertas/estoque-baixo', produtoController.alertasEstoqueBaixo);
app.get('/api/produtos/:id/movimentacoes', produtoController.listarMovimentacoes);
app.post('/api/produtos/:id/movimentacoes', produtoController.registrarMovimentacao);

app.get('/api/produtos', produtoController.listarProdutos);
app.get('/api/produtos/:id', produtoController.obterProdutoPorId);
app.post('/api/produtos', produtoController.cadastrarProduto);
app.put('/api/produtos/:id', produtoController.atualizarProduto);
app.delete('/api/produtos/:id', produtoController.deletarProduto);

// ================= ROTAS DE ASSOCIAÇÃO PRODUTO / FORNECEDOR =================
app.get('/api/produtos/:id/fornecedores', associacaoController.listarFornecedoresDoProduto);
app.get('/api/fornecedores/:id/produtos', associacaoController.listarProdutosDoFornecedor);
app.post('/api/produtos/:id/fornecedores', associacaoController.associarFornecedorAoProduto);
app.delete('/api/produtos/:id/fornecedores/:fornecedorId', associacaoController.desassociarFornecedorDoProduto);

// Inicia o servidor
const HOST = '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Servidor rodando na porta ${PORT} (host: ${HOST})`);
});

module.exports = app;
