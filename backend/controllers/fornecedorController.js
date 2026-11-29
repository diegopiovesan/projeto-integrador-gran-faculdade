const db = require('../database/db');

// Listar todos os fornecedores
exports.listarFornecedores = (req, res) => {
  db.all('SELECT * FROM fornecedores ORDER BY id DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao consultar fornecedores', detalhes: err.message });
    }
    res.json(rows);
  });
};

// Obter fornecedor por ID
exports.obterFornecedorPorId = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM fornecedores WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao buscar fornecedor', detalhes: err.message });
    }
    if (!row) {
      return res.status(404).json({ erro: 'Fornecedor não encontrado' });
    }
    res.json(row);
  });
};

// Cadastrar novo fornecedor
exports.cadastrarFornecedor = (req, res) => {
  const { nome, cnpj, endereco, telefone, email, contato_principal } = req.body;

  // Validação de campos obrigatórios (Cenário 3 BDD)
  const erros = {};
  if (!nome || !nome.trim()) erros.nome = 'Nome da empresa é obrigatório';
  if (!cnpj || !cnpj.trim()) erros.cnpj = 'CNPJ é obrigatório';
  if (!endereco || !endereco.trim()) erros.endereco = 'Endereço é obrigatório';
  if (!telefone || !telefone.trim()) erros.telefone = 'Telefone é obrigatório';
  if (!email || !email.trim()) erros.email = 'E-mail é obrigatório';
  if (!contato_principal || !contato_principal.trim()) erros.contato_principal = 'Contato principal é obrigatório';

  if (Object.keys(erros).length > 0) {
    return res.status(400).json({
      mensagem: 'Por favor, preencha todos os campos obrigatórios corretamente.',
      erros
    });
  }

  // Verificar se CNPJ já existe (Cenário 2 BDD)
  db.get('SELECT id FROM fornecedores WHERE cnpj = ?', [cnpj.trim()], (err, existing) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao verificar duplicidade de CNPJ' });
    }
    if (existing) {
      return res.status(400).json({
        mensagem: 'Fornecedor com esse CNPJ já está cadastrado!'
      });
    }

    const sql = `
      INSERT INTO fornecedores (nome, cnpj, endereco, telefone, email, contato_principal)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const params = [
      nome.trim(),
      cnpj.trim(),
      endereco.trim(),
      telefone.trim(),
      email.trim(),
      contato_principal.trim()
    ];

    db.run(sql, params, function (err) {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao cadastrar fornecedor', detalhes: err.message });
      }

      // Cenário 1 BDD: Sucesso
      res.status(201).json({
        id: this.lastID,
        mensagem: 'Fornecedor cadastrado com sucesso!'
      });
    });
  });
};

// Atualizar fornecedor
exports.atualizarFornecedor = (req, res) => {
  const { id } = req.params;
  const { nome, cnpj, endereco, telefone, email, contato_principal } = req.body;

  const sql = `
    UPDATE fornecedores
    SET nome = ?, cnpj = ?, endereco = ?, telefone = ?, email = ?, contato_principal = ?
    WHERE id = ?
  `;
  const params = [nome, cnpj, endereco, telefone, email, contato_principal, id];

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao atualizar fornecedor', detalhes: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ erro: 'Fornecedor não encontrado' });
    }
    res.json({ mensagem: 'Fornecedor atualizado com sucesso!' });
  });
};

// Deletar fornecedor
exports.deletarFornecedor = (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM fornecedores WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao deletar fornecedor', detalhes: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ erro: 'Fornecedor não encontrado' });
    }
    res.json({ mensagem: 'Fornecedor removido com sucesso!' });
  });
};
