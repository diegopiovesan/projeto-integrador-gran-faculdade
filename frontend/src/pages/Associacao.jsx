import React, { useState, useEffect } from 'react';

const API_PRODUTOS = 'http://localhost:3000/api/produtos';
const API_FORNECEDORES = 'http://localhost:3000/api/fornecedores';

export default function Associacao() {
  const [produtos, setProdutos] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
  const [produtoSelecionadoId, setProdutoSelecionadoId] = useState('');
  const [produtoAtual, setProdutoAtual] = useState(null);
  const [fornecedorSelecionadoId, setFornecedorSelecionadoId] = useState('');
  const [fornecedoresAssociados, setFornecedoresAssociados] = useState([]);

  const [mensagemSucesso, setMensagemSucesso] = useState('');
  const [mensagemErro, setMensagemErro] = useState('');

  // Carregar dados iniciais
  useEffect(() => {
    fetch(API_PRODUTOS)
      .then((res) => res.json())
      .then((data) => {
        setProdutos(data);
        if (data.length > 0) {
          setProdutoSelecionadoId(data[0].id);
        }
      })
      .catch(console.error);

    fetch(API_FORNECEDORES)
      .then((res) => res.json())
      .then((data) => setFornecedores(data))
      .catch(console.error);
  }, []);

  // Quando o produto selecionado mudar, carrega os detalhes e os fornecedores associados
  useEffect(() => {
    if (!produtoSelecionadoId) return;

    fetch(`${API_PRODUTOS}/${produtoSelecionadoId}`)
      .then((res) => res.json())
      .then((data) => setProdutoAtual(data))
      .catch(console.error);

    carregarFornecedoresAssociados(produtoSelecionadoId);
  }, [produtoSelecionadoId]);

  const carregarFornecedoresAssociados = async (prodId) => {
    try {
      const res = await fetch(`${API_PRODUTOS}/${prodId}/fornecedores`);
      if (res.ok) {
        const dados = await res.json();
        setFornecedoresAssociados(dados);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 1º e 2º Cenários BDD: Associar fornecedor
  const handleAssociar = async (e) => {
    e.preventDefault();
    setMensagemSucesso('');
    setMensagemErro('');

    if (!fornecedorSelecionadoId) {
      setMensagemErro('Por favor, selecione um fornecedor no menu suspenso.');
      return;
    }

    try {
      const res = await fetch(`${API_PRODUTOS}/${produtoSelecionadoId}/fornecedores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fornecedor_id: Number(fornecedorSelecionadoId) }),
      });

      const data = await res.json();

      if (!res.ok) {
        // 2º Cenário BDD: "Fornecedor já está associado a este produto!"
        setMensagemErro(data.mensagem || 'Erro ao associar fornecedor.');
        return;
      }

      // 1º Cenário BDD: "Fornecedor associado com sucesso ao produto!"
      setMensagemSucesso(data.mensagem || 'Fornecedor associado com sucesso ao produto!');
      setFornecedorSelecionadoId('');
      carregarFornecedoresAssociados(produtoSelecionadoId);
    } catch (err) {
      setMensagemErro('Erro de conexão ao associar fornecedor.');
    }
  };

  // 3º Cenário BDD: Desassociando um fornecedor de um produto
  const handleDesassociar = async (fornecedorId) => {
    setMensagemSucesso('');
    setMensagemErro('');

    try {
      const res = await fetch(`${API_PRODUTOS}/${produtoSelecionadoId}/fornecedores/${fornecedorId}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (!res.ok) {
        setMensagemErro(data.mensagem || 'Erro ao desassociar.');
        return;
      }

      // 3º Cenário BDD: "Fornecedor desassociado com sucesso!"
      setMensagemSucesso(data.mensagem || 'Fornecedor desassociado com sucesso!');
      carregarFornecedoresAssociados(produtoSelecionadoId);
    } catch (err) {
      setMensagemErro('Erro de conexão ao desassociar fornecedor.');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Associação de Fornecedor a Produto</h2>
        </div>

        {mensagemSucesso && <div className="alert alert-success">{mensagemSucesso}</div>}
        {mensagemErro && <div className="alert alert-error">{mensagemErro}</div>}

        {/* Seletor do Produto ativo */}
        <div className="form-group" style={{ marginBottom: '20px' }}>
          <label>Selecione o Produto para Visualizar / Associar:</label>
          <select
            value={produtoSelecionadoId}
            onChange={(e) => setProdutoSelecionadoId(e.target.value)}
          >
            {produtos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} (Cód: {p.codigo_barras || 'Sem código'})
              </option>
            ))}
          </select>
        </div>

        {/* Detalhes do Produto (Somente Leitura) */}
        {produtoAtual && (
          <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid var(--border)', marginBottom: '24px' }}>
            <h4 style={{ marginBottom: '12px', color: '#1e293b' }}>Detalhes do Produto:</h4>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              {produtoAtual.imagem_url ? (
                <img
                  src={produtoAtual.imagem_url}
                  alt={produtoAtual.nome}
                  style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
              ) : (
                <div style={{ width: '80px', height: '80px', background: '#e2e8f0', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                  Sem Imagem
                </div>
              )}
              <div style={{ flex: 1, minWidth: '220px' }}>
                <div style={{ marginBottom: '6px' }}><strong>Nome do Produto:</strong> {produtoAtual.nome}</div>
                <div style={{ marginBottom: '6px' }}><strong>Código de Barras:</strong> {produtoAtual.codigo_barras || 'Não informado'}</div>
                <div style={{ marginBottom: '6px' }}><strong>Descrição:</strong> {produtoAtual.descricao}</div>
                <div><strong>Categoria:</strong> <span className="badge">{produtoAtual.categoria}</span></div>
              </div>
            </div>
          </div>
        )}

        {/* Formulário de Associação de Fornecedor */}
        <form onSubmit={handleAssociar} style={{ marginBottom: '24px' }}>
          <h4 style={{ marginBottom: '12px', color: '#1e293b' }}>Associação de Fornecedor:</h4>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: 1, minWidth: '260px' }}>
              <label>Seleção de Fornecedor:</label>
              <select
                value={fornecedorSelecionadoId}
                onChange={(e) => setFornecedorSelecionadoId(e.target.value)}
              >
                <option value="">Selecione um fornecedor</option>
                {fornecedores.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nome} - CNPJ: {f.cnpj}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary" style={{ height: '42px' }}>
              Associar Fornecedor
            </button>
          </div>
        </form>

        {/* Tabela de Fornecedores Associados */}
        <div>
          <h4 style={{ marginBottom: '12px', color: '#1e293b' }}>
            Fornecedores Associados ({fornecedoresAssociados.length})
          </h4>
          {fornecedoresAssociados.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Nenhum fornecedor associado a este produto ainda.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Nome do Fornecedor</th>
                  <th>CNPJ</th>
                  <th>Contato</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {fornecedoresAssociados.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.nome}</strong></td>
                    <td>{item.cnpj}</td>
                    <td>{item.contato_principal} ({item.telefone})</td>
                    <td>
                      <button
                        onClick={() => handleDesassociar(item.id)}
                        className="btn-danger"
                      >
                        Desassociar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
