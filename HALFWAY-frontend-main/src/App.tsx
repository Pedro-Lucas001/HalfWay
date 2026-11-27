import { useState } from 'react';
import { AppProvider, useApp } from './store';
import { Navbar, type Page } from './components/Navbar';
import { ToastHost } from './components/ToastHost';
import { Login } from './views/Login';
import { VisualizarVagas } from './views/VisualizarVagas';
import { CriarNovaVaga } from './views/CriarNovaVaga';
import { SuaEmpresa } from './views/SuaEmpresa';
import { QuemSomos } from './views/QuemSomos';
import { Configuracoes } from './views/Configuracoes';

function AppContent() {
  const { user } = useApp();
  const [page, setPage] = useState<Page>('visualizar-vagas');

  if (!user) {
    return (
      <>
        <Login />
        <ToastHost />
      </>
    );
  }

  function renderPage() {
    switch (page) {
      case 'visualizar-vagas': return <VisualizarVagas goToCriarVaga={() => setPage('criar-vaga')} />;
      case 'criar-vaga': return <CriarNovaVaga goToVisualizar={() => setPage('visualizar-vagas')} />;
      case 'sua-empresa': return <SuaEmpresa />;
      case 'quem-somos': return <QuemSomos />;
      case 'configuracoes': return <Configuracoes />;
      default: return <VisualizarVagas goToCriarVaga={() => setPage('criar-vaga')} />;
    }
  }

  return (
    <div className="min-h-screen bg-canvas pb-16 md:pb-0">
      <Navbar page={page} setPage={setPage} />
      <main key={page} className="anim-view">
        {renderPage()}
      </main>
      <ToastHost />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
