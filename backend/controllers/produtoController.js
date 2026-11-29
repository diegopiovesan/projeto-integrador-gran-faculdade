const db = require('../database/db');

// Listar todos os produtos
exports.listarProdutos = (req, res) => {
  db.all('SELECT * FROM produtos ORDER BY id DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao consultar produtos', detalhes: err.message });
    }
    res.json(rows);
  });
};

// Obter detalhes de um produto por ID
exports.obterProdutoPorId = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM produtos WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao buscar produto', detalhes: err.message });
    }
    if (!row) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    res.json(row);
  });
};

// Cadastrar novo produto
exports.cadastrarProduto = (req, res) => {
  const {
    nome,
    codigo_barras,
    descricao,
    quantidade,
    categoria,
    data_validade,
    imagem_url,
    preco
  } = req.body;

  // Validação de campos obrigatórios (Cenário 3 BDD)
  const erros = {};
  if (!nome || !nome.trim()) erros.nome = 'Nome do produto é obrigatório';
  if (!descricao || !descricao.trim()) erros.descricao = 'Descrição é obrigatória';
  if (!categoria || !categoria.trim()) erros.categoria = 'Categoria é obrigatória';

  if (Object.keys(erros).length > 0) {
    return res.status(400).json({
      mensagem: 'Por favor, preencha todos os campos obrigatórios.',
      erros
    });
  }

  const codBarrasFormatado = codigo_barras && codigo_barras.trim() !== '' ? codigo_barras.trim() : null;

  const salvarProduto = () => {
    const sql = `
      INSERT INTO produtos (nome, codigo_barras, descricao, quantidade, categoria, data_validade, imagem_url, preco)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      nome.trim(),
      codBarrasFormatado,
      descricao.trim(),
      Number(quantidade) || 0,
      categoria.trim(),
      data_validade || null,
      imagem_url || null,
      Number(preco) || 0.0
    ];

    db.run(sql, params, function (err) {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao cadastrar produto', detalhes: err.message });
      }

      // Cenário 1 BDD: Sucesso
      res.status(201).json({
        id: this.lastID,
        mensagem: 'Produto cadastrado com sucesso!'
      });
    });
  };

  // Se código de barras foi fornecido, verificar duplicidade (Cenário 2 BDD)
  if (codBarrasFormatado) {
    db.get('SELECT id FROM produtos WHERE codigo_barras = ?', [codBarrasFormatado], (err, existing) => {
      if (err) {
        return res.status(500).json({ erro: 'Erro ao verificar código de barras' });
      }
      if (existing) {
        return res.status(400).json({
          mensagem: 'Produto com este código de barras já está cadastrado!'
        });
      }
      salvarProduto();
    });
  } else {
    salvarProduto();
  }
};

// Atualizar produto
exports.atualizarProduto = (req, res) => {
  const { id } = req.params;
  const {
    nome,
    codigo_barras,
    descricao,
    quantidade,
    categoria,
    data_validade,
    imagem_url,
    preco
  } = req.body;

  const sql = `
    UPDATE produtos
    SET nome = ?, codigo_barras = ?, descricao = ?, quantidade = ?, categoria = ?, data_validade = ?, imagem_url = ?, preco = ?
    WHERE id = ?
  `;
  const params = [
    nome,
    codigo_barras || null,
    descricao,
    Number(quantidade) || 0,
    categoria,
    data_validade || null,
    imagem_url || null,
    Number(preco) || 0.0,
    id
  ];

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao atualizar produto', detalhes: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    res.json({ mensagem: 'Produto atualizado com sucesso!' });
  });
};

// Deletar produto
exports.deletarProduto = (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM produtos WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao deletar produto', detalhes: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }
    res.json({ mensagem: 'Produto removido com sucesso!' });
  });
};

// ================= NOVOS ENDPOINTS EXTENSIONISTAS (PROAGRO AGRONEGÓCIOS) =================

// 1. Endpoint: Alerta de Estoque Mínimo / Ruptura (GET /api/produtos/alertas/estoque-baixo)
// Retorna produtos com quantidade abaixo do limite de segurança (default: 10 ou query param ?limite=)
exports.alertasEstoqueBaixo = (req, res) => {
  const limite = Number(req.query.limite) || 10;

  const sql = `
    SELECT id, nome, codigo_barras, categoria, quantidade, preco,
           CASE 
             WHEN quantidade = 0 THEN 'RUPTURA_CRITICA'
             WHEN quantidade <= 5 THEN 'URGENCIA_ALTA'
             ELSE 'ATENCAO'
           END AS status_alerta
    FROM produtos 
    WHERE quantidade <= ? 
    ORDER BY quantidade ASC
  `;

  db.all(sql, [limite], (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao consultar alerta de estoque baixo', detalhes: err.message });
    }
    res.json({
      criterio_limite: limite,
      total_produtos_criticos: rows.length,
      produtos: rows
    });
  });
};

// 2. Endpoint: Registro de Movimentações de Entrada e Saída (POST /api/produtos/:id/movimentacoes)
// Atualiza a quantidade do produto e gera o registro histórico auditável
exports.registrarMovimentacao = (req, res) => {
  const { id } = req.params;
  const { tipo, quantidade, motivo } = req.body;

  if (!tipo || !['ENTRADA', 'SAIDA'].includes(tipo.toUpperCase())) {
    return res.status(400).json({ erro: "O campo 'tipo' deve ser 'ENTRADA' ou 'SAIDA'." });
  }

  const qtdNumero = Number(quantidade);
  if (!qtdNumero || qtdNumero <= 0) {
    return res.status(400).json({ erro: 'A quantidade deve ser um número inteiro maior que zero.' });
  }

  // Verificar se o produto existe
  db.get('SELECT id, nome, quantidade FROM produtos WHERE id = ?', [id], (err, produto) => {
    if (err || !produto) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    const tipoNormalizado = tipo.toUpperCase();
    let novaQuantidade = produto.quantidade;

    if (tipoNormalizado === 'ENTRADA') {
      novaQuantidade += qtdNumero;
    } else {
      // Saída: validar saldo suficiente
      if (produto.quantidade < qtdNumero) {
        return res.status(400).json({
          erro: `Estoque insuficiente para saída. Saldo atual: ${produto.quantidade}, solicitado: ${qtdNumero}.`
        });
      }
      novaQuantidade -= qtdNumero;
    }

    // Atualizar quantidade do produto
    db.run('UPDATE produtos SET quantidade = ? WHERE id = ?', [novaQuantidade, id], function (errUpdate) {
      if (errUpdate) {
        return res.status(500).json({ erro: 'Erro ao atualizar saldo de estoque.', detalhes: errUpdate.message });
      }

      // Gravar histórico na tabela de movimentações
      const insertSql = `
        INSERT INTO movimentacoes_estoque (produto_id, tipo, quantidade, motivo)
        VALUES (?, ?, ?, ?)
      `;
      const motivoFormatado = motivo && motivo.trim() !== '' ? motivo.trim() : (tipoNormalizado === 'ENTRADA' ? 'Entrada de mercadoria' : 'Saída no balcão');

      db.run(insertSql, [id, tipoNormalizado, qtdNumero, motivoFormatado], function (errMov) {
        if (errMov) {
          return res.status(500).json({ erro: 'Erro ao registrar histórico de movimentação.', detalhes: errMov.message });
        }

        res.status(201).json({
          mensagem: `Movimentação de ${tipoNormalizado} registrada com sucesso!`,
          movimentacao_id: this.lastID,
          produto: {
            id: produto.id,
            nome: produto.nome,
            saldo_anterior: produto.quantidade,
            quantidade_movimentada: qtdNumero,
            novo_saldo: novaQuantidade,
            motivo: motivoFormatado
          }
        });
      });
    });
  });
};

// Consultar histórico de movimentações de um produto
exports.listarMovimentacoes = (req, res) => {
  const { id } = req.params;
  const sql = `
    SELECT * FROM movimentacoes_estoque
    WHERE produto_id = ?
    ORDER BY id DESC
  `;
  db.all(sql, [id], (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao consultar movimentações.', detalhes: err.message });
    }
    res.json(rows);
  });
};
