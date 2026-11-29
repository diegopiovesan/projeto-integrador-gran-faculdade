import React, { useState } from 'react';
import Fornecedores from './pages/Fornecedores';
import Produtos from './pages/Produtos';
import Associacao from './pages/Associacao';

export default function App() {
  const [abaAtiva, setAbaAtiva] = useState('produtos');

  return (
    <div>
      <header className="header-nav">
        <div className="header-container">
          <div className="brand">
            <span>Gran Faculdade • Projeto Integrador</span>
            <h1>Sistema de Controle de Estoque</h1>
          </div>

          <nav className="nav-tabs">
            <button
              className={`nav-btn ${abaAtiva === 'produtos' ? 'active' : ''}`}
              onClick={() => setAbaAtiva('produtos')}
            >
              📦 Cadastro de Produtos
            </button>
            <button
              className={`nav-btn ${abaAtiva === 'fornecedores' ? 'active' : ''}`}
              onClick={() => setAbaAtiva('fornecedores')}
            >
              🏢 Cadastro de Fornecedores
            </button>
            <button
              className={`nav-btn ${abaAtiva === 'associacao' ? 'active' : ''}`}
              onClick={() => setAbaAtiva('associacao')}
            >
              🔗 Associação Produto / Fornecedor
            </button>
          </nav>
        </div>
      </header>

      <main>
        {abaAtiva === 'produtos' && <Produtos />}
        {abaAtiva === 'fornecedores' && <Fornecedores />}
        {abaAtiva === 'associacao' && <Associacao />}
      </main>
    </div>
  );
}
