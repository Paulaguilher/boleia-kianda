import { useState, useEffect, useRef } from 'react';
import { 
  MapPin, 
  Search, 
  LogOut, 
  Bell, 
  Globe, 
  Sun, 
  Moon, 
  DollarSign, 
  AlertTriangle, 
  Shield, 
  Car, 
  CreditCard, 
  QrCode,
  Megaphone,
  Users,
  Tag,
  Heart,
  Trash2
} from 'lucide-react';

import { 
  getDB, 
  dbUtilizadores, 
  dbViagens, 
  dbReservas, 
  dbAvaliacoes, 
  dbDenuncias, 
  dbFavoritos, 
  dbAlertas,
  Utilizador, 
  Viagem,
  PROVINCIAS_ANGOLA
} from './database/db';
import { TripMap } from './components/TripMap';
import { translations, Language } from './utils/translations';
import { exportToCSV, exportAdminPDF } from './utils/reports';

export default function App() {
  // ---- Estados de Configuração Geral ----
  const [db, setDb] = useState(getDB());
  const [currentUser, setCurrentUser] = useState<Utilizador | null>(() => {
    const stored = localStorage.getItem('sistema_caronas_user');
    if (stored) {
      try {
        const u = JSON.parse(stored);
        const fresh = getDB().utilizadores.find(x => x.id === u.id);
        return fresh || null;
      } catch {
        return null;
      }
    }
    return null;
  });
  
  // Tema Claro e Escuro
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('sistema_caronas_theme');
    return (saved as 'light' | 'dark') || 'dark';
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('sistema_caronas_lang');
    return (saved as Language) || 'pt';
  });

  // ---- Navegação ----
  const [activeRoute, setActiveRoute] = useState<'home' | 'search' | 'publish' | 'my-trips' | 'earnings' | 'admin' | 'profile' | 'favorites'>('home');
  
  // ---- Autenticação Form ----
  const [authView, setAuthView] = useState<'login' | 'register' | 'recovery'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authNome, setAuthNome] = useState('');
  const [authBio, setAuthBio] = useState('');
  const [authCarModel, setAuthCarModel] = useState('');
  const [authCarPlate, setAuthCarPlate] = useState('');
  const [authUserType, setAuthUserType] = useState<'passageiro' | 'motorista'>('passageiro');
  const [authProvincia, setAuthProvincia] = useState('Luanda');
  const [authAvatarUrl, setAuthAvatarUrl] = useState('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150');

  // Referência para focar o input de e-mail do login
  const loginEmailRef = useRef<HTMLInputElement>(null);

  // ---- Alertas & Toasts ----
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  // ---- Filtros de Pesquisa ----
  const [searchOrigem, setSearchOrigem] = useState('');
  const [searchDestino, setSearchDestino] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterPrice, setFilterPrice] = useState<number>(45000);
  const [filterSeats, setFilterSeats] = useState<number>(1);
  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'time'>('price');

  // ---- Publicar Carona Form ----
  const [pubOrigem, setPubOrigem] = useState('Luanda');
  const [pubDestino, setPubDestino] = useState('Benguela');
  const [pubData, setPubData] = useState('');
  const [pubHora, setPubHora] = useState('');
  const [pubPreco, setPubPreco] = useState<number>(12000);
  const [pubVagas, setPubVagas] = useState<number>(3);
  const [pubRegras, setPubRegras] = useState('');
  const [pubParagens, setPubParagens] = useState('');
  const [pubSelectedCoupon, setPubSelectedCoupon] = useState<string>('ANGOLA10');

  // ---- Detalhes & Reservas ----
  const [selectedTrip, setSelectedTrip] = useState<Viagem | null>(null);
  const [bookingSeats, setBookingSeats] = useState<number>(1);
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState<number>(0);
  const [activeCoupon, setActiveCoupon] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'cartao' | 'saldo'>('pix');
  
  // Formulario de Cartao
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');

  // ---- Denúncias ----
  const [reportingUser, setReportingUser] = useState<Utilizador | null>(null);
  const [reportMotivo, setReportMotivo] = useState('Comportamento inadequado');
  const [reportDescricao, setReportDescricao] = useState('');

  // ---- Notificações Popover ----
  const [showNotifications, setShowNotifications] = useState(false);
  const [userNotifications, setUserNotifications] = useState<Array<{id: string, title: string, message: string, time: string}>>([]);

  // ---- Novo Recurso de Alerta do Condutor ----
  const [driverAlertText, setDriverAlertText] = useState('');

  // ---- Gestão Admin UI ----
  const [adminSearchUser, setAdminSearchUser] = useState('');
  const [adminUserFilter, setAdminUserFilter] = useState<'todos' | 'motorista' | 'passageiro' | 'bloqueado'>('todos');

  // Estado de Processamento Visual (Spinner)
  const [isProcessing, setIsProcessing] = useState(false);

  // Obter tradução ativa
  const t = translations[lang];

  // ---- EFEITOS ----
  useEffect(() => {
    localStorage.setItem('sistema_caronas_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('sistema_caronas_lang', lang);
  }, [lang]);

  // Trigger visual alerts duration
  useEffect(() => {
    if (successToast) {
      const timer = setTimeout(() => setSuccessToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successToast]);

  useEffect(() => {
    if (errorToast) {
      const timer = setTimeout(() => setErrorToast(null), 4500);
      return () => clearTimeout(timer);
    }
  }, [errorToast]);

  // Sync and construct live mock notifications for users
  useEffect(() => {
    if (!currentUser) return;
    
    const freshDb = getDB();
    const list: typeof userNotifications = [];
    
    if (currentUser.tipo === 'motorista') {
      const myTripsIds = freshDb.viagens.filter(v => v.motorista_id === currentUser.id).map(v => v.id);
      const pendingReservas = freshDb.reservas.filter(r => myTripsIds.includes(r.viagem_id) && r.estado === 'pendente');
      
      pendingReservas.forEach(r => {
        const pass = freshDb.utilizadores.find(u => u.id === r.passageiro_id);
        const trip = freshDb.viagens.find(v => v.id === r.viagem_id);
        if (pass && trip) {
          list.push({
            id: r.id,
            title: 'Novo pedido de reserva',
            message: `${pass.nome} quer reservar ${r.vagas_reservadas} lugar(es) na viagem de ${trip.origem} para ${trip.destino}.`,
            time: 'Há momentos'
          });
        }
      });
    } else if (currentUser.tipo === 'passageiro') {
      const myFreshReservas = freshDb.reservas.filter(r => r.passageiro_id === currentUser.id);
      myFreshReservas.forEach(r => {
        const trip = freshDb.viagens.find(v => v.id === r.viagem_id);
        if (trip) {
          const driver = freshDb.utilizadores.find(u => u.id === trip.motorista_id);
          if (r.estado === 'aceite') {
            list.push({
              id: r.id,
              title: 'Reserva Aceite!',
              message: `O motorista ${driver?.nome || 'da carona'} aceitou o seu pedido para ${trip.origem} → ${trip.destino}.`,
              time: 'Aprovada'
            });
          } else if (r.estado === 'rejeitada') {
            list.push({
              id: r.id,
              title: 'Reserva Rejeitada',
              message: `O motorista recusou a reserva para ${trip.origem} → ${trip.destino}. O montante foi devolvido.`,
              time: 'Rejeitada'
            });
          }
        }
      });

      const liveAlerts = freshDb.alertas.filter(al => al.provincia.toLowerCase() === currentUser.provincia_atual.toLowerCase());
      liveAlerts.forEach(al => {
        list.push({
          id: al.id,
          title: `📢 Motorista Disponível em ${al.provincia}!`,
          message: `${al.motorista_nome}: "${al.mensagem}"`,
          time: al.data
        });
      });
    }

    list.push({
      id: 'welcome',
      title: 'Bem-vindo ao BoleiaKianda',
      message: `Olá, ${currentUser.nome}! Desejamos-lhe excelentes viagens seguras pelas 21 províncias.`,
      time: 'BoleiaKianda'
    });

    setUserNotifications(list);
  }, [currentUser, db]);

  // ---- FUNÇÕES DE COMPORTAMENTO ----
  const handleToast = (message: string, isError = false) => {
    if (isError) {
      setErrorToast(message);
    } else {
      setSuccessToast(message);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      handleToast(t.formError, true);
      return;
    }

    const user = dbUtilizadores.obterPorEmail(authEmail);
    if (!user) {
      handleToast('E-mail não registado no sistema do BoleiaKianda.', true);
      return;
    }

    if (user.bloqueado) {
      handleToast('Esta conta está temporariamente bloqueada pelo administrador.', true);
      return;
    }

    if (user.senha_hash !== authPassword) {
      handleToast('Palavra-passe incorreta. Tente novamente.', true);
      return;
    }

    localStorage.setItem('sistema_caronas_user', JSON.stringify(user));
    setCurrentUser(user);
    handleToast(`Bem-vindo de volta, ${user.nome}! Login efetuado na província de ${user.provincia_atual}.`);
    setActiveRoute('home');
    setAuthPassword('');
  };

  // CRIAÇÃO DE CONTA COM REDIRECIONAMENTO DIRETAMENTE AO LOGIN (REQUISITO OBRIGATÓRIO)
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authNome || !authEmail || !authPassword || !authConfirmPassword) {
      handleToast(t.formError, true);
      return;
    }

    if (authPassword !== authConfirmPassword) {
      handleToast(t.passwordsDontMatch, true);
      return;
    }

    if (dbUtilizadores.obterPorEmail(authEmail)) {
      handleToast('Este e-mail já se encontra registado.', true);
      return;
    }

    dbUtilizadores.criar({
      nome: authNome,
      email: authEmail,
      senha_hash: authPassword,
      tipo: authUserType,
      foto: authAvatarUrl,
      bio: authBio,
      provincia_atual: authProvincia,
      carro_modelo: authUserType === 'motorista' ? authCarModel : undefined,
      carro_placa: authUserType === 'motorista' ? authCarPlate : undefined
    });

    // Dericiobar na parte que tem que fazer o login e depois pode entrar!
    handleToast('Conta criada com sucesso! Por favor, introduza as credenciais na tela de Login para aceder à conta.', false);
    
    setAuthView('login');
    setActiveRoute('profile');
    
    setAuthNome('');
    setAuthEmail(authEmail); 
    setAuthPassword('');
    setAuthConfirmPassword('');
    setAuthBio('');
    setAuthCarModel('');
    setAuthCarPlate('');
    
    setDb(getDB());

    setTimeout(() => {
      if (loginEmailRef.current) {
        loginEmailRef.current.focus();
      }
    }, 200);
  };

  const handleLogout = () => {
    localStorage.removeItem('sistema_caronas_user');
    setCurrentUser(null);
    handleToast('Sessão terminada com sucesso.');
    setActiveRoute('home');
  };

  const handleRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail) {
      handleToast(t.formError, true);
      return;
    }
    handleToast(t.recoverySent);
    setAuthView('login');
  };

  // Atualizar Perfil
  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updated = dbUtilizadores.atualizar(currentUser.id, {
      nome: currentUser.nome,
      bio: currentUser.bio,
      foto: currentUser.foto,
      provincia_atual: currentUser.provincia_atual,
      carro_modelo: currentUser.carro_modelo,
      carro_placa: currentUser.carro_placa
    });

    if (updated) {
      setCurrentUser(updated);
      localStorage.setItem('sistema_caronas_user', JSON.stringify(updated));
      handleToast('Perfil de utilizador atualizado com sucesso!');
      setDb(getDB());
    }
  };

  // Pesquisa de viagens
  const filteredViagens = db.viagens.filter(v => {
    const matchOrigem = !searchOrigem || v.origem.toLowerCase().includes(searchOrigem.toLowerCase());
    const matchDestino = !searchDestino || v.destino.toLowerCase().includes(searchDestino.toLowerCase());
    const matchDate = !filterDate || v.data === filterDate;
    const matchPrice = v.preco <= filterPrice;
    const matchSeats = v.vagas_disponiveis >= filterSeats;
    const matchActive = v.estado === 'ativa';
    return matchOrigem && matchDestino && matchDate && matchPrice && matchSeats && matchActive;
  }).sort((a, b) => {
    if (sortBy === 'price') return a.preco - b.preco;
    if (sortBy === 'time') return a.hora.localeCompare(b.hora);
    if (sortBy === 'rating') {
      const motA = db.utilizadores.find(u => u.id === a.motorista_id);
      const motB = db.utilizadores.find(u => u.id === b.motorista_id);
      return (motB?.rating || 0) - (motA?.rating || 0);
    }
    return 0;
  });

  // Criar Nova Viagem
  const handlePublishRide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || currentUser.tipo !== 'motorista') return;

    if (!pubOrigem || !pubDestino || !pubData || !pubHora || pubPreco <= 0 || pubVagas <= 0) {
      handleToast(t.formError, true);
      return;
    }

    const paragensArr = pubParagens ? pubParagens.split(',').map(s => s.trim()).filter(Boolean) : [];

    dbViagens.criar({
      origem: pubOrigem,
      destino: pubDestino,
      data: pubData,
      hora: pubHora,
      preco: Number(pubPreco),
      vagas_totais: Number(pubVagas),
      motorista_id: currentUser.id,
      observacoes: pubRegras,
      paragens: paragensArr,
      cupoes_elegiveis: [pubSelectedCoupon]
    });

    dbUtilizadores.atualizar(currentUser.id, {
      total_viagens: (currentUser.total_viagens || 0) + 1
    });

    handleToast(t.publishSuccess);
    setPubOrigem('Luanda');
    setPubDestino('Benguela');
    setPubData('');
    setPubHora('');
    setPubPreco(12000);
    setPubVagas(3);
    setPubRegras('');
    setPubParagens('');
    
    setDb(getDB());
    setActiveRoute('my-trips');
  };

  // Enviar alerta de disponibilidade
  const handleSendAvailabilityAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || currentUser.tipo !== 'motorista' || !driverAlertText.trim()) return;

    dbAlertas.criar({
      motorista_id: currentUser.id,
      motorista_nome: currentUser.nome,
      provincia: currentUser.provincia_atual,
      mensagem: driverAlertText
    });

    handleToast(`Alerta de disponibilidade enviado aos clientes de ${currentUser.provincia_atual}!`);
    setDriverAlertText('');
    setDb(getDB());
  };

  // RESERVA DE ASSENTO - EXIGÊNCIA DE LOGIN DIRETO + ERRO
  const handleBookClick = (trip: Viagem) => {
    if (!currentUser) {
      handleToast('Faça o login da sua conta para poder prosseguir com a reserva do lugar.', true);
      setAuthView('login');
      setActiveRoute('profile');
      
      setTimeout(() => {
        if (loginEmailRef.current) {
          loginEmailRef.current.focus();
        }
      }, 200);
      return;
    }
    setSelectedTrip(trip);
  };

  // Confirmar e Submeter Reserva
  const handleBookSeat = () => {
    if (!currentUser) {
      handleToast('Faça o login da sua conta para prosseguir.', true);
      setAuthView('login');
      setActiveRoute('profile');
      return;
    }

    if (!selectedTrip) return;

    if (bookingSeats > selectedTrip.vagas_disponiveis) {
      handleToast('Vagas insuficientes para a quantidade selecionada.', true);
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const originalTotal = selectedTrip.preco * bookingSeats;
      const finalTotal = Math.max(500, originalTotal - (originalTotal * (couponDiscount / 100)));

      dbReservas.criar({
        viagem_id: selectedTrip.id,
        passageiro_id: currentUser.id,
        vagas_reservadas: bookingSeats,
        metodo_pagamento: paymentMethod,
        cupao_aplicado: activeCoupon || undefined,
        desconto: couponDiscount,
        preco_total: finalTotal
      });

      dbUtilizadores.atualizar(currentUser.id, {
        total_viagens: (currentUser.total_viagens || 0) + 1
      });

      setIsProcessing(false);
      handleToast(t.bookingSuccess);
      setSelectedTrip(null);
      setCouponCode('');
      setCouponDiscount(0);
      setActiveCoupon(null);
      setDb(getDB());
      setActiveRoute('my-trips');
    }, 1800);
  };

  // Aplicar Cupão
  const handleApplyCoupon = () => {
    const matched = db.cupoes.find(c => c.codigo.toUpperCase() === couponCode.toUpperCase() && c.ativo);
    if (matched) {
      setCouponDiscount(matched.desconto_percent);
      setActiveCoupon(matched.codigo);
      handleToast(t.couponSuccess);
    } else {
      setCouponDiscount(0);
      setActiveCoupon(null);
      handleToast(t.couponError, true);
    }
  };

  // Cancelar Reserva
  const handleCancelReservation = (resId: string) => {
    const confirm = window.confirm('Tem certeza que deseja cancelar esta reserva de boleia?');
    if (!confirm) return;

    dbReservas.atualizar(resId, { estado: 'cancelada' });
    handleToast('Reserva de boleia cancelada.');
    setDb(getDB());
  };

  // Decisão de reserva (Motorista)
  const handleDecisionReservation = (resId: string, aceitar: boolean) => {
    const state = aceitar ? 'aceite' : 'rejeitada';
    const res = dbReservas.obterPorId(resId);
    
    if (!res) return;

    dbReservas.atualizar(resId, { estado: state });

    if (aceitar) {
      const trip = db.viagens.find(v => v.id === res.viagem_id);
      if (trip) {
        const motorista = db.utilizadores.find(u => u.id === trip.motorista_id);
        if (motorista) {
          dbUtilizadores.atualizar(motorista.id, {
            saldo: (motorista.saldo || 0) + res.preco_total
          });
        }
      }
      handleToast('Reserva aceite com sucesso!');
    } else {
      handleToast('Reserva rejeitada.');
    }

    setDb(getDB());
  };

  // Mudar estado da viagem
  const handleUpdateTripState = (tripId: string, novoEstado: 'ativa' | 'concluida' | 'cancelada') => {
    dbViagens.atualizar(tripId, { estado: novoEstado });
    handleToast(t.tripStateUpdated);
    setDb(getDB());
  };

  // Denunciar
  const handleReportUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !reportingUser) return;

    dbDenuncias.criar({
      autor_id: currentUser.id,
      denunciado_id: reportingUser.id,
      motivo: reportMotivo,
      descricao: reportDescricao,
      viagem_id: selectedTrip?.id
    });

    handleToast(t.reportSuccess);
    setReportingUser(null);
    setReportDescricao('');
  };

  const handleToggleFavorite = (viagemId: string) => {
    if (!currentUser) {
      handleToast('Faça o login da sua conta para guardar favoritos.', true);
      return;
    }
    const added = dbFavoritos.toggle(currentUser.id, viagemId);
    handleToast(added ? t.favoriteAdded : t.favoriteRemoved);
    setDb(getDB());
  };

  // EXPORTAÇÕES ADMIN
  const triggerCSVUsers = () => {
    const headers = ['ID', 'Nome', 'Email', 'Tipo', 'Provincia', 'Avaliacao', 'Viagens Efetuadas', 'Bloqueado', 'Data Registo'];
    const rows = db.utilizadores.map(u => [
      u.id, u.nome, u.email, u.tipo, u.provincia_atual, String(u.rating), String(u.total_viagens), u.bloqueado ? 'SIM' : 'NAO', u.data_registo
    ]);
    exportToCSV('utilizadores_sistema.csv', headers, rows);
    handleToast('CSV de Utilizadores descarregado.');
  };

  const triggerCSVTrips = () => {
    const headers = ['ID', 'Origem', 'Destino', 'Data', 'Hora', 'Preco', 'Vagas Totais', 'Estado'];
    const rows = db.viagens.map(v => [
      v.id, v.origem, v.destino, v.data, v.hora, String(v.preco), String(v.vagas_totais), v.estado
    ]);
    exportToCSV('viagens_sistema.csv', headers, rows);
    handleToast('CSV de Viagens descarregado.');
  };

  const triggerPDFReport = () => {
    exportAdminPDF(db.utilizadores, db.viagens, db.reservas);
    handleToast('PDF Relatório gerado.');
  };

  // ADMIN ACTIONS
  const toggleBlockUser = (userId: string) => {
    const u = db.utilizadores.find(x => x.id === userId);
    if (!u) return;
    dbUtilizadores.atualizar(userId, { bloqueado: !u.bloqueado });
    handleToast(t.actionSuccess);
    setDb(getDB());
  };

  const verifyUserAccount = (userId: string) => {
    dbUtilizadores.atualizar(userId, { verificado: true });
    handleToast(t.actionSuccess);
    setDb(getDB());
  };

  const deleteReview = (id: string) => {
    dbAvaliacoes.remover(id);
    handleToast('Avaliação removida.');
    setDb(getDB());
  };

  const resolveReport = (id: string) => {
    dbDenuncias.atualizar(id, { estado: 'resolvida' });
    handleToast('Denúncia resolvida.');
    setDb(getDB());
  };

  const meusFavoritosIds = currentUser ? db.favoritos.filter(f => f.utilizador_id === currentUser.id).map(f => f.viagem_id) : [];

  // --- LÓGICA DE CLIENTES AO REDOR PARA O MOTORISTA ---
  const clientesAoRedor = currentUser?.tipo === 'motorista'
    ? db.utilizadores.filter(u => u.tipo === 'passageiro' && u.provincia_atual.toLowerCase() === currentUser.provincia_atual.toLowerCase())
    : [];

  // ---- DESIGN STYLES DINÂMICOS (MODO ESCURO VS MODO CLARO SUAVE E BONITO SEM CONFUSÕES) ----
  const dynamicBg = theme === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-[#f8fafc] text-slate-800';
  const dynamicHeaderBg = theme === 'dark' ? 'bg-zinc-900 border-b border-zinc-800' : 'bg-white border-b border-slate-200 shadow-xs';
  const dynamicCardBg = theme === 'dark' ? 'bg-zinc-900 border border-zinc-800' : 'bg-white border border-slate-200/85 shadow-xs text-slate-800';
  const dynamicInputBg = theme === 'dark' ? 'bg-zinc-950 border border-zinc-800 text-zinc-100' : 'bg-slate-50 border border-slate-200 text-slate-800 font-medium';
  const dynamicTextPrimary = theme === 'dark' ? 'text-zinc-100' : 'text-slate-800';
  const dynamicTextSecondary = theme === 'dark' ? 'text-zinc-400' : 'text-slate-500';
  const dynamicAlertBg = theme === 'dark' ? 'bg-indigo-950/45 border-indigo-900' : 'bg-indigo-50 border-indigo-200 text-indigo-800';

  return (
    <div className={`${dynamicBg} min-h-screen flex flex-col font-sans transition-colors duration-200 selection:bg-indigo-600 selection:text-white`}>
      
      {/* ---- HEADER ---- */}
      <header className={`${dynamicHeaderBg} sticky top-0 z-40 shadow-lg backdrop-blur-md`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* LOGO */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveRoute('home')}>
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-md shadow-indigo-900/30">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <span className={`font-black text-lg tracking-tight ${theme === 'dark' ? 'text-zinc-100' : 'text-indigo-800'}`}>
                {t.title}
              </span>
              <span className={`block text-[9px] ${dynamicTextSecondary} tracking-widest uppercase font-bold`}>Angola 21 Províncias</span>
            </div>
          </div>

          {/* NAV PRINCIPAL (DESKTOP) */}
          <nav className="hidden md:flex items-center gap-5">
            {currentUser?.tipo !== 'motorista' && (
              <button 
                onClick={() => setActiveRoute('search')}
                className={`text-xs font-bold transition-colors uppercase tracking-wider ${activeRoute === 'search' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-zinc-300 hover:text-indigo-600'}`}
              >
                {t.findRide}
              </button>
            )}
            
            {currentUser?.tipo === 'motorista' && (
              <button 
                onClick={() => setActiveRoute('publish')}
                className={`text-xs font-bold transition-colors uppercase tracking-wider ${activeRoute === 'publish' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-zinc-300 hover:text-indigo-600'}`}
              >
                {t.publishRide}
              </button>
            )}

            {currentUser && (
              <button 
                onClick={() => setActiveRoute('my-trips')}
                className={`text-xs font-bold transition-colors uppercase tracking-wider ${activeRoute === 'my-trips' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-zinc-300 hover:text-indigo-600'}`}
              >
                {t.myTrips}
              </button>
            )}

            {currentUser?.tipo === 'motorista' && (
              <button 
                onClick={() => setActiveRoute('earnings')}
                className={`text-xs font-bold transition-colors uppercase tracking-wider ${activeRoute === 'earnings' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-zinc-300 hover:text-indigo-600'}`}
              >
                {t.earnings}
              </button>
            )}

            {currentUser?.tipo === 'admin' && (
              <button 
                onClick={() => setActiveRoute('admin')}
                className="text-xs font-extrabold text-rose-600 hover:text-rose-700 flex items-center gap-1 uppercase tracking-wider"
              >
                <Shield className="w-3.5 h-3.5" />
                {t.adminPanel}
              </button>
            )}
          </nav>

          {/* CONTROLES DIREITOS */}
          <div className="flex items-center gap-2.5">
            
            {/* IDIOMA */}
            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-2 pointer-events-none" />
              <select 
                value={lang} 
                onChange={(e) => setLang(e.target.value as Language)}
                className={`border rounded-lg pl-6 pr-1.5 py-1 text-[10px] font-bold focus:outline-hidden cursor-pointer ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-slate-50 border-slate-200 text-slate-800'}`}
              >
                <option value="pt">PT-AN</option>
                <option value="en">EN</option>
                <option value="es">ES</option>
              </select>
            </div>

            {/* BOTÃO DE TEMA SOL E LUA PARA ESCURO/CLARO */}
            <button 
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${theme === 'dark' ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              title={theme === 'light' ? 'Mudar para Modo Escuro' : 'Mudar para Modo Claro'}
            >
              {theme === 'light' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>

            {/* NOTIFICAÇÕES */}
            {currentUser && (
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`p-1.5 rounded-lg transition-colors relative cursor-pointer border ${theme === 'dark' ? 'bg-zinc-800 border-zinc-800 text-zinc-300 hover:bg-zinc-800' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'}`}
                >
                  <Bell className="w-4 h-4" />
                  {userNotifications.length > 0 && (
                    <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping"></span>
                  )}
                </button>

                {showNotifications && (
                  <div className={`absolute right-0 mt-2 w-72 border rounded-xl shadow-xl py-2 z-50 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-slate-200 text-slate-800'}`}>
                    <div className="px-3 py-1 border-b flex justify-between items-center border-zinc-800">
                      <span className="font-bold text-[10px]">{t.notifications}</span>
                      <span className="text-[9px] bg-indigo-950 text-indigo-300 px-1.5 py-0.5 rounded font-bold">{userNotifications.length}</span>
                    </div>
                    <div className="max-h-52 overflow-y-auto text-[10px] divide-y divide-zinc-800">
                      {userNotifications.length === 0 ? (
                        <p className="p-3 text-center text-zinc-500">Nenhuma notificação.</p>
                      ) : (
                        userNotifications.map(n => (
                          <div key={n.id} className="p-2.5 hover:bg-zinc-800/45 transition-colors">
                            <p className="font-bold">{n.title}</p>
                            <p className="mt-0.5 opacity-85">{n.message}</p>
                            <span className="text-[8px] text-slate-500 mt-1 block">{n.time}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* USER PROFILE */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <img 
                  src={currentUser.foto} 
                  alt="" 
                  className="w-8 h-8 rounded-full object-cover border border-indigo-500 cursor-pointer"
                  onClick={() => setActiveRoute('profile')}
                />
                <button 
                  onClick={handleLogout}
                  className="p-1.5 rounded-lg hover:bg-rose-950/35 text-rose-400 transition-colors cursor-pointer"
                  title={t.logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => { setAuthView('login'); setActiveRoute('profile'); }}
                className="text-[10px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer uppercase tracking-wide"
              >
                {t.login}
              </button>
            )}

          </div>
        </div>
      </header>

      {/* ---- MAIN WRAPPER ---- */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* VIEW: HOME */}
        {activeRoute === 'home' && (
          <div className="space-y-10 animate-fade-in">
            
            {/* HERO SECTION */}
            <div className="text-center max-w-3xl mx-auto space-y-4 py-4">
              <span className="inline-flex items-center gap-1.5 bg-indigo-950 text-indigo-300 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-indigo-900">
                {t.orgulhoAngolano}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                {t.title}: {t.sloganText} <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent font-extrabold">{t.sloganHighlight}</span>
              </h1>
              <p className={`${dynamicTextSecondary} text-xs sm:text-sm max-w-xl mx-auto leading-relaxed font-bold`}>
                {t.subtitle}
              </p>
            </div>

            {/* QUICK SEARCH WIDGET (PASSAGEIRO) */}
            {currentUser?.tipo !== 'motorista' && (
              <div className={`${dynamicCardBg} rounded-2xl shadow-xl p-5 max-w-4xl mx-auto`}>
                <h3 className={`font-black text-xs uppercase tracking-wider mb-3 flex items-center gap-2 ${theme === 'dark' ? 'text-zinc-305' : 'text-indigo-900'}`}>
                  <Search className="w-4.5 h-4.5 text-indigo-555" />
                  {t.whereToTravel}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Origem */}
                  <div className="relative">
                    <MapPin className="w-4.5 h-4.5 text-slate-500 absolute left-3 top-3" />
                    <select 
                      value={searchOrigem}
                      onChange={(e) => setSearchOrigem(e.target.value)}
                      className={`w-full ${dynamicInputBg} border rounded-xl pl-9 pr-4 py-2.5 text-xs font-bold cursor-pointer focus:ring-2 focus:ring-indigo-500 focus:outline-hidden`}
                    >
                      <option value="">{t.selectPartida}</option>
                      {PROVINCIAS_ANGOLA.map(prov => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>

                  {/* Destino */}
                  <div className="relative">
                    <MapPin className="w-4.5 h-4.5 text-slate-500 absolute left-3 top-3" />
                    <select 
                      value={searchDestino}
                      onChange={(e) => setSearchDestino(e.target.value)}
                      className={`w-full ${dynamicInputBg} border rounded-xl pl-9 pr-4 py-2.5 text-xs font-bold cursor-pointer focus:ring-2 focus:ring-indigo-500 focus:outline-hidden`}
                    >
                      <option value="">{t.selectChegada}</option>
                      {PROVINCIAS_ANGOLA.map(prov => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>

                  {/* Botão */}
                  <button 
                    onClick={() => setActiveRoute('search')}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs py-2.5 px-5 rounded-xl transition-all flex items-center justify-center gap-1.5 uppercase shadow-md cursor-pointer font-black"
                  >
                    <Search className="w-4 h-4" />
                    {t.searchButton}
                  </button>
                </div>

                {/* Atalhos Rápidos (Categorias das Províncias) */}
                <div className="mt-3.5 pt-3.5 border-t border-zinc-800 flex flex-wrap items-center gap-2 text-[9px]">
                  <span className={`${dynamicTextSecondary} font-black uppercase`}>{t.popularRoutes}</span>
                  <button 
                    onClick={() => { setSearchOrigem('Luanda'); setSearchDestino('Benguela'); setActiveRoute('search'); }}
                    className={`${theme === 'dark' ? 'bg-zinc-950 text-zinc-300 border border-zinc-800' : 'bg-slate-100 text-slate-700 border border-slate-200'} px-2.5 py-1 rounded-full hover:text-indigo-400 font-bold cursor-pointer font-black`}
                  >
                    Luanda ➔ Benguela
                  </button>
                  <button 
                    onClick={() => { setSearchOrigem('Luanda'); setSearchDestino('Huambo'); setActiveRoute('search'); }}
                    className={`${theme === 'dark' ? 'bg-zinc-950 text-zinc-300 border border-zinc-800' : 'bg-slate-100 text-slate-700 border border-slate-200'} px-2.5 py-1 rounded-full hover:text-indigo-400 font-bold cursor-pointer font-black`}
                  >
                    Luanda ➔ Huambo
                  </button>
                  <button 
                    onClick={() => { setSearchOrigem('Moxico'); setSearchDestino('Moxico Leste'); setActiveRoute('search'); }}
                    className={`${theme === 'dark' ? 'bg-zinc-950 text-zinc-300 border border-zinc-800' : 'bg-slate-100 text-slate-700 border border-slate-200'} px-2.5 py-1 rounded-full hover:text-indigo-400 font-bold cursor-pointer font-black`}
                  >
                    Moxico ➔ Moxico Leste (Cazombo)
                  </button>
                </div>
              </div>
            )}

            {/* PAINEL EXCLUSIVO PARA CONDUTORES LOGADOS */}
            {currentUser?.tipo === 'motorista' && (
              <div className={`${dynamicCardBg} rounded-3xl p-5 max-w-4xl mx-auto space-y-6 shadow-2xl text-xs`}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <span className="bg-indigo-950 text-indigo-300 text-[9px] font-black px-2.5 py-0.75 rounded-full uppercase tracking-wider flex items-center gap-1.5 w-fit border border-indigo-900">
                      <Megaphone className="w-3.5 h-3.5" /> {t.driverPanelTitle}
                    </span>
                    <h3 className={`text-base font-black ${dynamicTextPrimary} mt-2 uppercase`}>
                      {t.clientsAroundMyRegion} ({currentUser.provincia_atual})
                    </h3>
                    <p className={`${dynamicTextSecondary} text-[11px] mt-0.5 font-bold`}>
                      {t.asDriverSeePassengers}
                    </p>
                  </div>
                  
                  <div className={`${theme === 'dark' ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border border-slate-200'} p-2.5 rounded-xl text-xs flex flex-col gap-0.5 shadow-2xs`}>
                    <span className="text-[9px] text-slate-500 font-bold uppercase">{t.yourCurrentProvince}</span>
                    <span className={`font-black ${dynamicTextPrimary} flex items-center gap-1 text-xs`}>
                      📍 {currentUser.provincia_atual}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* Clientes ao redor da Província do Motorista */}
                  <div className={`${theme === 'dark' ? 'bg-zinc-950 border border-zinc-800 text-zinc-100' : 'bg-slate-50 border border-slate-200 text-slate-800'} rounded-2xl p-4 space-y-3`}>
                    <h4 className={`font-black text-xs uppercase tracking-wider ${dynamicTextPrimary} flex items-center gap-1.5`}>
                      <Users className="w-4 h-4 text-indigo-405" /> {t.passengersInProvinceOf} {currentUser.provincia_atual} ({clientesAoRedor.length})
                    </h4>

                    {clientesAoRedor.length === 0 ? (
                      <p className={`${dynamicTextSecondary} text-xs italic py-3`}>{t.noPassengersInProvince}</p>
                    ) : (
                      <div className="space-y-2.5 divide-y divide-zinc-800">
                        {clientesAoRedor.map(pass => (
                          <div key={pass.id} className="pt-2.5 flex items-center justify-between gap-3 first:pt-0 first:border-t-0">
                            <div className="flex items-center gap-2">
                              <img src={pass.foto} alt="" className="w-7.5 h-7.5 rounded-full object-cover border border-zinc-800 animate-pulse" />
                              <div>
                                <p className={`font-bold text-xs ${dynamicTextPrimary}`}>{pass.nome}</p>
                                <p className={`${dynamicTextSecondary} text-[9px] italic`}>"{pass.bio || 'Disponível para viagem pelas províncias.'}"</p>
                              </div>
                            </div>

                            <span className="bg-zinc-900 text-zinc-300 text-[9px] px-2 py-0.5 rounded font-black uppercase border border-zinc-800">
                              📍 {pass.provincia_atual}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Enviar Alerta & Mostrar Cupões */}
                  <div className={`${theme === 'dark' ? 'bg-zinc-950 border border-zinc-800' : 'bg-slate-50 border border-slate-200'} rounded-2xl p-4 space-y-4 text-xs`}>
                    <h4 className={`font-black text-xs uppercase tracking-wider ${dynamicTextPrimary} flex items-center gap-1.5`}>
                      <Megaphone className="w-4 h-4 text-indigo-400" /> {t.sendAlertToClients}
                    </h4>

                    <form onSubmit={handleSendAvailabilityAlert} className="space-y-3">
                      <p className="text-[10px] text-slate-405 leading-tight">
                        {t.notifyAllClients}
                      </p>
                      <textarea 
                        required
                        rows={2}
                        value={driverAlertText}
                        onChange={(e) => setDriverAlertText(e.target.value)}
                        placeholder="Ex: Saída de Cazombo no final da tarde. Vagas na Land Cruiser!"
                        className={`w-full ${dynamicInputBg} border rounded-lg p-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden`}
                      />
                      <button 
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-[9px] uppercase tracking-wider cursor-pointer font-black"
                      >
                        {t.sendCollectiveAlert}
                      </button>
                    </form>

                    {/* Cupões Elegíveis */}
                    <div className="pt-2 border-t border-zinc-800 space-y-2">
                      <h5 className={`font-black text-[9px] ${dynamicTextPrimary} uppercase tracking-wider flex items-center gap-1`}>
                        <Tag className="w-3.5 h-3.5 text-amber-500" /> Cupões Promocionais Ativos
                      </h5>
                      <div className="space-y-1">
                        {db.cupoes.map(c => (
                          <div key={c.codigo} className="flex items-center justify-between bg-zinc-900 border border-zinc-800 p-1 rounded text-[9px]">
                            <code className="font-mono font-bold text-indigo-400">{c.codigo}</code>
                            <span className="text-amber-400 font-black">-{c.desconto_percent}%</span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* ALERTA EM TEMPO REAL EXIBIDO PARA PASSAGEIROS */}
            {currentUser?.tipo === 'passageiro' && db.alertas.length > 0 && (
              <div className={`${dynamicAlertBg} rounded-2xl p-4 max-w-4xl mx-auto text-xs space-y-2`}>
                <p className="font-black text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                  <Megaphone className="w-4 h-4 animate-bounce text-indigo-400" /> Condutores Disponíveis ao seu redor em Angola
                </p>
                <div className="space-y-2">
                  {db.alertas.map(al => (
                    <div key={al.id} className={`border p-3 rounded-xl flex items-center justify-between gap-3 flex-wrap border-zinc-800 ${dynamicCardBg}`}>
                      <div>
                        <span className={`font-black ${dynamicTextPrimary}`}>{al.motorista_nome}</span>
                        <span className="text-[9px] text-slate-500 ml-2">Província: {al.provincia} • {al.data}</span>
                        <p className={`${dynamicTextSecondary} italic mt-0.5 text-[11px]`}>"{al.mensagem}"</p>
                      </div>
                      <button 
                        onClick={() => {
                          setSearchOrigem(al.provincia);
                          setActiveRoute('search');
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase transition-colors cursor-pointer"
                      >
                        Ver Viagens
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* ROUTE: SEARCH */}
        {activeRoute === 'search' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-wider">Boleias Ativas - 21 Províncias de Angola</h2>
                <p className={`text-[11px] ${dynamicTextSecondary}`}>{filteredViagens.length} boleias disponíveis encontradas</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
              
              {/* Filtros */}
              <div className={`${dynamicCardBg} rounded-2xl p-5 space-y-4 shadow-xl`}>
                <div className="flex justify-between items-center pb-3 border-b border-zinc-800">
                  <h4 className="font-bold text-xs uppercase tracking-wider">Filtros Angola</h4>
                  <button 
                    onClick={() => {
                      setSearchOrigem('');
                      setSearchDestino('');
                      setFilterDate('');
                      setFilterPrice(35000);
                      setFilterSeats(1);
                      setSortBy('price');
                    }}
                    className="text-[9px] font-black text-rose-400 hover:underline uppercase cursor-pointer"
                  >
                    Limpar
                  </button>
                </div>

                {/* ORIGEM */}
                <div className="space-y-1">
                  <label className={`text-[10px] font-bold ${dynamicTextSecondary} uppercase`}>Província de Origem</label>
                  <select 
                    value={searchOrigem}
                    onChange={(e) => setSearchOrigem(e.target.value)}
                    className={`w-full ${dynamicInputBg} border rounded-xl px-3 py-2 text-xs font-bold cursor-pointer`}
                  >
                    <option value="">Todas</option>
                    {PROVINCIAS_ANGOLA.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>

                {/* DESTINO */}
                <div className="space-y-1">
                  <label className={`text-[10px] font-bold ${dynamicTextSecondary} uppercase`}>Província de Destino</label>
                  <select 
                    value={searchDestino}
                    onChange={(e) => setSearchDestino(e.target.value)}
                    className={`w-full ${dynamicInputBg} border rounded-xl px-3 py-2 text-xs font-bold cursor-pointer`}
                  >
                    <option value="">Todas</option>
                    {PROVINCIAS_ANGOLA.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>

                {/* DATA */}
                <div className="space-y-1">
                  <label className={`text-[10px] font-bold ${dynamicTextSecondary} uppercase`}>Data da Viagem</label>
                  <input 
                    type="date" 
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className={`w-full ${dynamicInputBg} border rounded-xl px-3 py-2 text-xs`}
                  />
                </div>

                {/* PREÇO MÁXIMO */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold uppercase">
                    <span>Preço Máximo</span>
                    <span className="text-indigo-400 font-black">{filterPrice.toLocaleString()} Kz</span>
                  </div>
                  <input 
                    type="range" 
                    min="1000" 
                    max="50000"
                    step="500"
                    value={filterPrice}
                    onChange={(e) => setFilterPrice(Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                {/* VAGAS MÍNIMAS */}
                <div className="space-y-1">
                  <label className={`text-[10px] font-bold ${dynamicTextSecondary} uppercase`}>Vagas Mínimas</label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map(num => (
                      <button 
                        key={num}
                        onClick={() => setFilterSeats(num)}
                        className={`flex-1 py-1 rounded-lg text-xs font-bold border border-zinc-800 transition-colors cursor-pointer ${filterSeats === num ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-zinc-950 text-zinc-300'}`}
                      >
                        {num}+
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ordenar */}
                <div className="space-y-1">
                  <label className={`text-[10px] font-bold ${dynamicTextSecondary} uppercase`}>Ordenar</label>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className={`w-full ${dynamicInputBg} border rounded-xl px-3 py-2 text-xs font-bold cursor-pointer`}
                  >
                    <option value="price">Menor Preço</option>
                    <option value="rating">Melhor Avaliado</option>
                    <option value="time">Horário Cedo</option>
                  </select>
                </div>
              </div>

              {/* Resultados */}
              <div className="lg:col-span-3 space-y-4">
                {filteredViagens.map(v => {
                  const driver = db.utilizadores.find(u => u.id === v.motorista_id);
                  const favoritado = meusFavoritosIds.includes(v.id);
                  
                  return (
                    <div 
                      key={v.id}
                      className={`${dynamicCardBg} rounded-2xl p-5 hover:border-indigo-500 transition-all duration-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-xl`}
                    >
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <img src={driver?.foto} alt="" className="w-9 h-9 rounded-full object-cover border border-zinc-700" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className={`font-bold text-xs ${dynamicTextPrimary}`}>{driver?.nome}</span>
                              {driver?.verificado && <span className="bg-indigo-950 border border-indigo-900 text-indigo-300 text-[8px] px-1.5 py-0.5 rounded-sm font-black">✓ VERIFICADO</span>}
                            </div>
                            <p className={`${dynamicTextSecondary} text-[10px] font-bold`}>⭐ {driver?.rating.toFixed(1)} • {driver?.total_viagens} boleias</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3.5 pl-1">
                          <div className="flex flex-col items-center mt-1">
                            <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                            <div className="w-0.5 h-6 bg-zinc-800"></div>
                            <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                          </div>
                          <div className={`text-xs space-y-1 ${dynamicTextPrimary} font-bold`}>
                            <p className="font-black">{v.origem} <span className="text-[9px] text-slate-550">Partida: {v.hora}</span></p>
                            <p className="font-black">{v.destino} <span className="text-[9px] text-slate-555">Data: {v.data}</span></p>
                          </div>
                        </div>

                        {v.cupoes_elegiveis && v.cupoes_elegiveis.length > 0 && (
                          <div className="flex flex-wrap gap-1 text-[9px] items-center pt-1">
                            <span className={`${dynamicTextSecondary} font-bold uppercase`}>Cupão disponível:</span>
                            {v.cupoes_elegiveis.map(cod => (
                              <span key={cod} className="bg-zinc-950 text-indigo-300 border border-zinc-800 px-1.5 py-0.5 rounded font-bold font-mono">
                                  {cod}
                                </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex md:flex-col items-end justify-between border-t md:border-t-0 border-zinc-800 pt-3.5 md:pt-0 gap-3 text-right">
                        <div>
                          <p className={`${dynamicTextSecondary} text-[9px] font-bold uppercase tracking-wider`}>Por Lugar</p>
                          <p className="text-base font-black text-indigo-400">{v.preco.toLocaleString()} Kz</p>
                          <p className={`${dynamicTextSecondary} text-[9px] mt-0.5`}>
                            <strong className="text-amber-550 font-black">{v.vagas_disponiveis}</strong> lugar(es) livre(s)
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button 
                            onClick={() => handleToggleFavorite(v.id)}
                            className={`p-2 rounded-xl border border-zinc-800 bg-zinc-950 transition-colors cursor-pointer hover:border-rose-500 ${favoritado ? 'text-rose-400 border-rose-900' : 'text-zinc-500'}`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${favoritado ? 'fill-rose-500 text-rose-500' : ''}`} />
                          </button>

                          <button 
                            onClick={() => handleBookClick(v)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-4 py-2 rounded-xl transition-colors uppercase tracking-wider cursor-pointer font-black"
                          >
                            Reservar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        )}

        {/* ROUTE: MY TRIPS */}
        {activeRoute === 'my-trips' && (
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-4">
              <h3 className={`font-black text-xs ${dynamicTextPrimary} border-b pb-2 border-zinc-800 uppercase tracking-wider`}>
                Boleias Solicitadas (Como Passageiro)
              </h3>

              {db.reservas.filter(r => r.passageiro_id === currentUser?.id).length === 0 ? (
                <p className={`${dynamicTextSecondary} text-xs py-5 text-center ${dynamicCardBg} rounded-2xl`}>
                  Ainda não solicitou nenhuma carona de boleia.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {db.reservas.filter(r => r.passageiro_id === currentUser?.id).map(res => {
                    const trip = db.viagens.find(v => v.id === res.viagem_id);
                    if (!trip) return null;
                    const motorista = db.utilizadores.find(u => u.id === trip.motorista_id);

                    return (
                      <div key={res.id} className={`${dynamicCardBg} rounded-2xl p-4 space-y-3 text-xs shadow-lg`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <p className={`font-black ${dynamicTextPrimary} text-sm`}>
                              {trip.origem} ➔ {trip.destino}
                            </p>
                            <p className="text-[9px] text-zinc-500 mt-0.5">{trip.data} • {trip.hora}</p>
                          </div>
                          <span className="px-2.5 py-0.5 rounded text-[9px] bg-zinc-950 border border-zinc-800 uppercase font-black text-indigo-400">
                            {res.estado}
                          </span>
                        </div>

                        <div className={`flex justify-between items-center ${theme === 'dark' ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-100 border-slate-200'} p-2.5 rounded-lg border`}>
                          <div className="flex items-center gap-2">
                            <img src={motorista?.foto} alt="" className="w-7.5 h-7.5 rounded-full object-cover border border-zinc-800" />
                            <div>
                              <p className={`font-bold ${dynamicTextPrimary}`}>{motorista?.nome}</p>
                              <p className={`${dynamicTextSecondary} text-[9px]`}>{motorista?.carro_modelo}</p>
                            </div>
                          </div>
                        </div>

                        <div className={`flex justify-between text-[10px] font-bold ${dynamicTextPrimary}`}>
                          <span>Lugares: <strong>{res.vagas_reservadas}</strong></span>
                          <span>Total Pago: <strong className="text-emerald-500">{res.preco_total.toLocaleString()} Kz</strong></span>
                        </div>

                        <div className="flex justify-end gap-2 border-t border-zinc-800 pt-2">
                          <button 
                            onClick={() => handleCancelReservation(res.id)}
                            className="bg-rose-900 hover:bg-rose-855 text-white px-2.5 py-1 rounded-lg font-bold text-[9px] uppercase cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* PAINEL DE GESTÃO DE BOLEIAS DISPONÍVEIS DO MOTORISTA */}
            {currentUser?.tipo === 'motorista' && (
              <div className="space-y-4 pt-6 animate-fade-in">
                <h3 className={`font-black text-xs ${dynamicTextPrimary} border-b pb-2 uppercase tracking-wider border-zinc-800`}>
                  Minhas Rotas Publicadas (Como Motorista)
                </h3>

                {db.viagens.filter(v => v.motorista_id === currentUser.id).length === 0 ? (
                  <p className={`${dynamicTextSecondary} text-xs py-4`}>Ainda não criou nenhuma rota de boleia.</p>
                ) : (
                  <div className="space-y-4 text-xs">
                    {db.viagens.filter(v => v.motorista_id === currentUser.id).map(trip => {
                      const reservasDaViagem = db.reservas.filter(r => r.viagem_id === trip.id);

                      return (
                        <div key={trip.id} className={`${dynamicCardBg} rounded-2xl p-5 space-y-3 shadow-lg`}>
                          <div className="flex justify-between items-start flex-wrap gap-2">
                            <div>
                              <h4 className={`font-black ${dynamicTextPrimary} text-sm`}>
                                {trip.origem} ➔ {trip.destino}
                              </h4>
                              <p className={`${dynamicTextSecondary} text-[10px] mt-0.5 font-bold`}>
                                Rota: #{trip.id} • Preço: {trip.preco.toLocaleString()} Kz • {trip.data}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 font-bold capitalize">{trip.estado}</span>
                              
                              {trip.estado === 'ativa' && (
                                <>
                                  <button 
                                    onClick={() => handleUpdateTripState(trip.id, 'concluida')}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-0.5 rounded font-bold text-[10px] uppercase cursor-pointer"
                                  >
                                    Concluir
                                  </button>
                                  <button 
                                    onClick={() => handleUpdateTripState(trip.id, 'cancelada')}
                                    className="bg-rose-800 hover:bg-rose-705 text-white px-2.5 py-0.5 rounded font-bold text-[10px] uppercase cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Gerir Reservas */}
                          <div className="bg-zinc-950 rounded-xl p-3.5 space-y-2 border border-zinc-800 text-zinc-200">
                            <p className="font-bold text-[10px] text-zinc-300 uppercase tracking-wider">
                              Reservas solicitadas ({reservasDaViagem.length})
                            </p>

                            {reservasDaViagem.length === 0 ? (
                              <p className="text-zinc-600 text-[10px] italic">Nenhum pedido até agora.</p>
                            ) : (
                              <div className="space-y-2 divide-y divide-zinc-800">
                                {reservasDaViagem.map(res => {
                                  const passageiro = db.utilizadores.find(u => u.id === res.passageiro_id);
                                  return (
                                    <div key={res.id} className="pt-2.5 flex items-center justify-between gap-3 first:pt-0">
                                      <div>
                                        <p className="font-bold text-zinc-200">{passageiro?.nome}</p>
                                        <p className="text-[9px] text-zinc-400 font-bold">Reservou {res.vagas_reservadas} lugar(es) • Total: {res.preco_total.toLocaleString()} Kz</p>
                                      </div>

                                      <div className="flex items-center gap-1.5">
                                        {res.estado === 'pendente' && (
                                          <>
                                            <button 
                                              onClick={() => handleDecisionReservation(res.id, true)}
                                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2.5 py-1 rounded text-[9px] cursor-pointer"
                                            >
                                              Aceitar
                                            </button>
                                            <button 
                                              onClick={() => handleDecisionReservation(res.id, false)}
                                              className="bg-rose-650 hover:bg-rose-700 text-white font-bold px-2.5 py-1 rounded text-[9px] cursor-pointer"
                                            >
                                              Rejeitar
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ROUTE: PUBLISH */}
        {activeRoute === 'publish' && currentUser?.tipo === 'motorista' && (
          <div className={`${dynamicCardBg} rounded-2xl p-6 sm:p-8 space-y-5 text-xs shadow-xl`}>
            <div>
              <h2 className={`text-xl font-black uppercase tracking-wider ${dynamicTextPrimary}`}>Publicar Nova Rota</h2>
              <p className={`${dynamicTextSecondary} text-xs mt-0.5`}>Defina o trajeto interprovincial e o preço por assento nas 21 províncias.</p>
            </div>

            <form onSubmit={handlePublishRide} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-300">Origem (21 Províncias)</label>
                  <select 
                    value={pubOrigem} 
                    onChange={(e) => setPubOrigem(e.target.value)}
                    className={`w-full ${dynamicInputBg} border rounded-xl p-2 text-xs font-bold cursor-pointer`}
                  >
                    {PROVINCIAS_ANGOLA.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-zinc-300">Destino (21 Províncias)</label>
                  <select 
                    value={pubDestino} 
                    onChange={(e) => setPubDestino(e.target.value)}
                    className={`w-full ${dynamicInputBg} border rounded-xl p-2 text-xs font-bold cursor-pointer`}
                  >
                    {PROVINCIAS_ANGOLA.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-300">Preço por Lugar (Kz)</label>
                  <input type="number" value={pubPreco} onChange={(e) => setPubPreco(Number(e.target.value))} className={`w-full border p-2 rounded-xl ${dynamicInputBg} focus:ring-2 focus:ring-indigo-500 focus:outline-hidden`} min="500" step="500" />
                </div>
                <div>
                  <label className="font-bold text-zinc-300">Vagas Totais</label>
                  <input type="number" value={pubVagas} onChange={(e) => setPubVagas(Number(e.target.value))} className={`w-full border p-2 rounded-xl ${dynamicInputBg} focus:ring-2 focus:ring-indigo-500 focus:outline-hidden`} min="1" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-400">Data da Viagem</label>
                  <input type="date" value={pubData} onChange={(e) => setPubData(e.target.value)} className={`w-full border p-2 rounded-xl ${dynamicInputBg} focus:ring-2 focus:ring-indigo-500 focus:outline-hidden`} required />
                </div>
                <div>
                  <label className="font-bold text-zinc-400">Horário da Viagem</label>
                  <input type="time" value={pubHora} onChange={(e) => setPubHora(e.target.value)} className={`w-full border p-2 rounded-xl ${dynamicInputBg} focus:ring-2 focus:ring-indigo-500 focus:outline-hidden`} required />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-300">Oferecer Cupão Promocional para passageiros</label>
                <select 
                  value={pubSelectedCoupon}
                  onChange={(e) => setPubSelectedCoupon(e.target.value)}
                  className={`w-full ${dynamicInputBg} border rounded-xl p-2 text-xs font-bold cursor-pointer`}
                >
                  {db.cupoes.map(c => (
                    <option key={c.codigo} value={c.codigo}>{c.codigo} (-{c.desconto_percent}% de Desconto)</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-300">Observações / Paragens (separadas por vírgula)</label>
                <input type="text" value={pubParagens} onChange={(e) => setPubParagens(e.target.value)} className={`w-full border p-2 rounded-xl ${dynamicInputBg} focus:ring-2 focus:ring-indigo-500 focus:outline-hidden`} placeholder="Ndalatando, Malanje, etc." />
              </div>

              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-bold uppercase cursor-pointer">Publicar Boleia</button>
            </form>
          </div>
        )}

        {/* ROUTE: PROFILE */}
        {activeRoute === 'profile' && (
          <div className={`${dynamicCardBg} rounded-2xl p-5 space-y-5 text-xs shadow-xl max-w-2xl mx-auto`}>
            
            {!currentUser ? (
              <div className="space-y-4">
                <div className="flex justify-center gap-3 border-b border-zinc-800 pb-2 mb-4">
                  <button 
                    onClick={() => setAuthView('login')} 
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${authView === 'login' ? 'text-indigo-600 border-b-2 border-indigo-500 font-black' : 'text-slate-600 dark:text-slate-400 font-bold'}`}
                  >
                    Entrar / Login
                  </button>
                  <button 
                    onClick={() => setAuthView('register')} 
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${authView === 'register' ? 'text-indigo-600 border-b-2 border-indigo-500 font-black' : 'text-slate-600 dark:text-slate-400 font-bold'}`}
                  >
                    Criar Conta / Registar
                  </button>
                </div>

                {authView === 'login' ? (
                  <form onSubmit={handleLogin} className="space-y-4 text-xs">
                    <div className="space-y-1.5">
                      <label className="font-bold text-[10px] uppercase text-zinc-405">Endereço de E-mail</label>
                      <input 
                        ref={loginEmailRef}
                        type="email" 
                        required
                        placeholder="manuel@boleia.ao"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className={`w-full ${dynamicInputBg} border rounded-xl p-2.5 text-xs font-semibold focus:ring-2 focus:ring-indigo-500`}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between">
                        <label className="font-bold text-[10px] uppercase text-zinc-405">Palavra-passe</label>
                        <button 
                          type="button"
                          onClick={() => setAuthView('recovery')}
                          className="text-[9px] text-indigo-450 font-bold hover:underline font-black cursor-pointer"
                        >
                          Recuperar?
                        </button>
                      </div>
                      <input 
                        type="password" 
                        required
                        placeholder="Digite a palavra-passe"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className={`w-full ${dynamicInputBg} border rounded-xl p-2.5 text-xs`}
                      />
                    </div>

                    <div className="bg-slate-50 dark:bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-[10px] text-zinc-400 font-bold">
                      <p className="font-bold text-zinc-300">💡 Contas de Teste Rápido:</p>
                      <p>Motorista: <code>antonio@boleia.ao</code> / <code>antonio123</code></p>
                      <p>Passageiro: <code>manuel@boleia.ao</code> / <code>manuel123</code></p>
                      <p>Administrador: <code>admin@boleia.ao</code> / <code>admin123</code></p>
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 rounded-xl uppercase tracking-wider transition-colors text-[10px] cursor-pointer"
                    >
                      Entrar na Conta BoleiaKianda
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-3 text-xs">
                    
                    <div className="space-y-1">
                      <label className="font-bold text-zinc-500 text-[10px] uppercase">Nome Completo</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Manuel Domingos"
                        value={authNome}
                        onChange={(e) => setAuthNome(e.target.value)}
                        className={`w-full ${dynamicInputBg} border rounded-xl p-2 font-bold focus:ring-2 focus:ring-indigo-500`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-zinc-500 text-[10px] uppercase">Endereço de E-mail</label>
                      <input 
                        type="email" 
                        required
                        placeholder="manuel@boleia.ao"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className={`w-full ${dynamicInputBg} border rounded-xl p-2`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="font-bold text-zinc-500 text-[9px] uppercase">Senha</label>
                        <input 
                          type="password" 
                          required
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          className={`w-full ${dynamicInputBg} border rounded-xl p-2`}
                        />
                      </div>
                      <div>
                        <label className="font-bold text-zinc-500 text-[9px] uppercase">Confirmar Senha</label>
                        <input 
                          type="password" 
                          required
                          value={authConfirmPassword}
                          onChange={(e) => setAuthConfirmPassword(e.target.value)}
                          className={`w-full ${dynamicInputBg} border rounded-xl p-2`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-zinc-400 text-[9px] uppercase">Tua Província Atual (21 Províncias Oficiais) *</label>
                      <select 
                        value={authProvincia}
                        onChange={(e) => setAuthProvincia(e.target.value)}
                        className={`w-full ${dynamicInputBg} border rounded-xl p-2 font-bold cursor-pointer focus:outline-hidden`}
                      >
                        {PROVINCIAS_ANGOLA.map(prov => (
                          <option key={prov} value={prov}>{prov}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-zinc-500 text-[9px] uppercase text-zinc-300">Avatar de Perfil (URL)</label>
                      <input 
                        type="text" 
                        value={authAvatarUrl}
                        onChange={(e) => setAuthAvatarUrl(e.target.value)}
                        className={`w-full ${dynamicInputBg} border rounded-xl p-2`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-zinc-500 text-[9px] uppercase">Viajar como</label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-1.5 font-bold">
                          <input type="radio" name="utype" checked={authUserType === 'passageiro'} onChange={() => setAuthUserType('passageiro')} /> Passageiro
                        </label>
                        <label className="flex items-center gap-1.5 font-bold">
                          <input type="radio" name="utype" checked={authUserType === 'motorista'} onChange={() => setAuthUserType('motorista')} /> Motorista
                        </label>
                      </div>
                    </div>

                    {authUserType === 'motorista' && (
                      <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-[10px] text-zinc-300">
                        <div>
                          <label>Modelo Veículo</label>
                          <input type="text" value={authCarModel} onChange={(e) => setAuthCarModel(e.target.value)} className={`w-full border border-zinc-800 rounded p-1 mt-0.5 ${dynamicInputBg}`} placeholder="Toyota Hiace" />
                        </div>
                        <div>
                          <label>Matrícula / Placa</label>
                          <input type="text" value={authCarPlate} onChange={(e) => setAuthCarPlate(e.target.value)} className={`w-full border border-zinc-800 rounded p-1 mt-0.5 ${dynamicInputBg}`} placeholder="LD-00-00" />
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="font-bold text-zinc-505 uppercase text-[9px] text-zinc-400">{t.bioLabel}</label>
                      <textarea 
                        placeholder="Adicione uma breve biografia para a comunidade..." 
                        value={authBio}
                        onChange={(e) => setAuthBio(e.target.value)}
                        className={`w-full ${dynamicInputBg} border rounded-xl px-3 py-1.5 text-zinc-200 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden`}
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl uppercase text-[10px] tracking-wider cursor-pointer"
                    >
                      Registar Nova Conta
                    </button>
                  </form>
                )}

                {authView === 'recovery' && (
                  <form onSubmit={handleRecovery} className="space-y-4 text-xs">
                    <input type="email" required placeholder="angola@kianda.ao" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className={`w-full border p-2 rounded-xl ${dynamicInputBg}`} />
                    <button type="submit" className="w-full bg-indigo-600 text-white p-2 rounded-xl font-bold uppercase cursor-pointer">Recuperar Acesso</button>
                  </form>
                )}
              </div>
            ) : (
              <form onSubmit={handleUpdateProfile} className={`space-y-4 text-xs ${theme === 'dark' ? 'text-zinc-200' : 'text-slate-800'}`}>
                <h3 className={`font-black uppercase ${dynamicTextPrimary} text-sm`}>Editar Meu Perfil</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold uppercase text-[9px] text-zinc-400">Nome Completo</label>
                    <input type="text" value={currentUser.nome} onChange={(e) => setCurrentUser({...currentUser, nome: e.target.value})} className={`w-full border p-2 rounded-xl ${dynamicInputBg} focus:ring-2 focus:ring-indigo-500`} />
                  </div>
                  <div>
                    <label className="font-bold uppercase text-[9px] text-zinc-400">Avatar URL</label>
                    <input type="text" value={currentUser.foto} onChange={(e) => setCurrentUser({...currentUser, foto: e.target.value})} className={`w-full border p-2 rounded-xl ${dynamicInputBg} focus:ring-2 focus:ring-indigo-500`} />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold uppercase text-[9px] text-zinc-400">Província de Angola Atual</label>
                  <select 
                    value={currentUser.provincia_atual} 
                    onChange={(e) => setCurrentUser({...currentUser, provincia_atual: e.target.value})}
                    className={`w-full ${dynamicInputBg} border rounded-xl p-2 font-bold text-zinc-200`}
                  >
                    {PROVINCIAS_ANGOLA.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>

                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-xl font-bold uppercase font-black cursor-pointer">Salvar Alterações</button>
              </form>
            )}

          </div>
        )}

        {/* ROUTE: EARNINGS */}
        {activeRoute === 'earnings' && currentUser?.tipo === 'motorista' && (
          <div className={`space-y-6 animate-fade-in ${dynamicCardBg} p-6 rounded-2xl shadow-xl`}>
            <div className="flex justify-between items-center gap-4 flex-wrap">
              <div>
                <h2 className={`text-xl font-black ${dynamicTextPrimary} uppercase tracking-wider font-black`}>Painel de Faturamento</h2>
                <p className={`${dynamicTextSecondary} text-xs`}>Consulte e simule a sua carteira digital BoleiaKianda.</p>
              </div>
              
              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 text-right shadow-2xl">
                <p className="text-[10px] text-zinc-400 font-bold uppercase">Saldo Disponível</p>
                <p className="text-xl font-black text-emerald-400">{currentUser.saldo.toLocaleString()} Kz</p>
              </div>
            </div>
          </div>
        )}

        {/* ROUTE: FAVORITES */}
        {activeRoute === 'favorites' && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-black text-zinc-100 uppercase tracking-wider">Rotas Favoritas</h2>
            {meusFavoritosIds.length === 0 ? (
              <p className="text-xs text-zinc-505 italic">Nenhuma carona favoritada.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {db.viagens.filter(v => meusFavoritosIds.includes(v.id)).map(v => (
                  <div key={v.id} className={`${dynamicCardBg} p-3 rounded-xl flex justify-between items-center shadow-2xs`}>
                    <p className={`font-bold ${dynamicTextPrimary}`}>{v.origem} ➔ {v.destino}</p>
                    <button onClick={() => handleToggleFavorite(v.id)} className="text-rose-400 font-bold cursor-pointer">Remover</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ROUTE: ADMIN */}
        {activeRoute === 'admin' && currentUser?.tipo === 'admin' && (
          <div className="space-y-6 animate-fade-in text-zinc-202">
            <div className="flex justify-between items-center gap-4 flex-wrap">
              <div>
                <h2 className="text-xl font-black text-zinc-105 uppercase tracking-wider flex items-center gap-2">
                  <Shield className="w-5 h-5 text-rose-400" /> Painel de Admin BoleiaKianda
                </h2>
                <p className="text-xs text-zinc-500 font-bold text-[10px] uppercase tracking-widest">Auditorias globais de segurança e exportações para Angola.</p>
              </div>

              <div className="flex gap-2">
                <button onClick={triggerPDFReport} className="bg-rose-600 text-white px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase cursor-pointer">PDF Relatório</button>
                <button onClick={triggerCSVUsers} className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase cursor-pointer">CSV Passageiros</button>
                <button onClick={triggerCSVTrips} className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase cursor-pointer">CSV Boleias</button>
              </div>
            </div>

            {/* GESTÃO DE UTILIZADORES */}
            <div className={`${dynamicCardBg} rounded-2xl p-5 space-y-3 text-xs shadow-xl`}>
              <div className="flex justify-between items-center flex-wrap gap-2">
                <h3 className="font-black text-xs uppercase tracking-wider">Filtros de Administrador</h3>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Pesquisar por nome..." 
                    value={adminSearchUser}
                    onChange={(e) => setAdminSearchUser(e.target.value)}
                    className={`border rounded-lg px-2.5 py-1 text-[11px] ${dynamicInputBg}`}
                  />
                  <select 
                    value={adminUserFilter} 
                    onChange={(e) => setAdminUserFilter(e.target.value as any)}
                    className={`border rounded-lg text-[11px] font-bold ${dynamicInputBg}`}
                  >
                    <option value="todos">Todos</option>
                    <option value="motorista">Motoristas</option>
                    <option value="passageiro">Passageiros</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-left border-collapse text-zinc-300">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500 uppercase text-[9px]">
                      <th className="py-2">Nome</th>
                      <th className="py-2">Email</th>
                      <th className="py-2">Província</th>
                      <th className="py-2">Estado</th>
                      <th className="py-2 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {db.utilizadores
                      .filter(u => {
                        const matchSearch = u.nome.toLowerCase().includes(adminSearchUser.toLowerCase()) || u.email.toLowerCase().includes(adminSearchUser.toLowerCase());
                        const matchType = adminUserFilter === 'todos' || 
                          (adminUserFilter === 'motorista' && u.tipo === 'motorista') ||
                          (adminUserFilter === 'passageiro' && u.tipo === 'passageiro');
                        return matchSearch && matchType;
                      })
                      .map(u => (
                        <tr key={u.id}>
                          <td className="py-3 flex items-center gap-2 font-bold text-zinc-200">
                            <img src={u.foto} alt="" className="w-6 h-6 rounded-full object-cover border border-zinc-800" />
                            <span className={dynamicTextPrimary}>{u.nome}</span>
                          </td>
                          <td className="py-3 text-zinc-400">{u.email}</td>
                          <td className={`py-3 font-bold ${dynamicTextPrimary}`}>📍 {u.provincia_atual}</td>
                          <td className="py-3">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${u.bloqueado ? 'bg-rose-955 text-rose-300 font-black' : 'bg-emerald-950 text-emerald-300 font-black'}`}>
                              {u.bloqueado ? 'Bloqueado' : 'Ativo'}
                            </span>
                          </td>
                          <td className="py-3 text-right space-x-1">
                            {!u.verificado && (
                              <button 
                                onClick={() => verifyUserAccount(u.id)}
                                className="bg-emerald-900/45 hover:bg-emerald-900 text-emerald-300 px-2 py-0.5 rounded text-[9px] font-bold cursor-pointer"
                              >
                                Verificar
                              </button>
                            )}
                            <button 
                              onClick={() => toggleBlockUser(u.id)}
                              className={`px-2 py-0.5 rounded text-[9px] font-bold cursor-pointer ${u.bloqueado ? 'bg-indigo-600 text-white border border-zinc-800' : 'bg-rose-600 text-white'}`}
                            >
                              {u.bloqueado ? 'Desbloquear' : 'Bloquear'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Denúncias e Avaliações */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              <div className={`${dynamicCardBg} rounded-2xl p-5 space-y-3 shadow-xl`}>
                <h4 className="font-black text-xs uppercase tracking-wider text-rose-400 font-black">Denúncias Recebidas</h4>
                <div className="space-y-2">
                  {db.denuncias.map(d => (
                    <div key={d.id} className="p-2.5 border border-zinc-800 rounded-lg bg-zinc-950 text-zinc-100">
                      <p className="font-bold text-zinc-200">{d.motivo}</p>
                      <p className="text-zinc-400">"{d.descricao}"</p>
                      {d.estado === 'pendente' && (
                        <button onClick={() => resolveReport(d.id)} className="text-emerald-400 hover:underline font-bold text-[10px] mt-1 block cursor-pointer">Marcar Resolvida</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${dynamicCardBg} rounded-2xl p-5 space-y-3 shadow-xl`}>
                <h4 className="font-black text-xs uppercase tracking-wider text-amber-500 font-black">Moderação de Avaliações</h4>
                <div className="space-y-2">
                  {db.avaliacoes.map(a => (
                    <div key={a.id} className="p-2.5 border border-zinc-800 rounded-lg text-[11px] bg-zinc-950 text-zinc-100">
                      <p className="font-bold text-zinc-350 font-black font-bold">Nota: ⭐ {a.nota}</p>
                      <p className="text-zinc-400 italic">"{a.comentario}"</p>
                      <button onClick={() => deleteReview(a.id)} className="text-rose-400 hover:underline font-bold text-[10px] flex items-center gap-0.5 mt-1 cursor-pointer"><Trash2 className="w-3 h-3" /> Apagar</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ---- FOOTER ---- */}
      <footer className={`${dynamicCardBg} py-6 mt-10 text-xs font-bold shadow-md`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-400">
          <div className="flex items-center gap-2">
            <div className="w-5.5 h-5.5 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
              K
            </div>
            <span className={`font-black ${dynamicTextPrimary}`}>{t.title}</span>
            <span>&copy; 2026. Ligando as 21 províncias de Angola em segurança.</span>
          </div>

          <div className="flex gap-5 font-bold">
            {currentUser?.tipo !== 'motorista' && (
              <button onClick={() => setActiveRoute('search')} className="hover:underline font-black cursor-pointer text-zinc-405">Procurar Boleias</button>
            )}
            <button onClick={() => setActiveRoute('profile')} className="hover:underline font-black cursor-pointer text-zinc-405">Minha Conta</button>
            {currentUser && (
              <button onClick={() => setActiveRoute('favorites')} className="hover:underline flex items-center gap-1 font-black cursor-pointer text-zinc-405">
                <Heart className="w-3 h-3 fill-rose-500 text-rose-500 font-black" />
                Favoritos
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* ---- MODAL: DETALHES & RESERVA ---- */}
      {selectedTrip && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl max-w-3xl w-full p-6 space-y-5 relative animate-fade-in text-zinc-200">
            
            <button 
              onClick={() => { setSelectedTrip(null); setCouponDiscount(0); setCouponCode(''); setActiveCoupon(null); }}
              className="absolute top-4 right-4 p-2 hover:bg-zinc-800 rounded-full text-zinc-400 cursor-pointer"
            >
              ✕
            </button>

            <div>
              <span className="bg-indigo-950 text-indigo-300 text-[9px] font-black px-2.5 py-1 rounded-full uppercase border border-indigo-800">
                Boleia Confirmada e Segura
              </span>
              <h3 className="text-xl font-black text-zinc-100 mt-2">
                {selectedTrip.origem} ➔ {selectedTrip.destino}
              </h3>
              <p className="text-xs text-zinc-400 font-bold">Partida agendada para {selectedTrip.data} às {selectedTrip.hora}</p>
            </div>

            {/* MAPA DE ANGOLA */}
            <TripMap 
              origem={selectedTrip.origem} 
              destino={selectedTrip.destino} 
              paragens={selectedTrip.paragens} 
            />

            {/* CONDUTOR */}
            {(() => {
              const driver = db.utilizadores.find(u => u.id === selectedTrip.motorista_id);
              return (
                <div className="bg-zinc-950 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs border border-zinc-800">
                  <div className="flex items-center gap-3">
                    <img src={driver?.foto} alt="" className="w-11 h-11 rounded-full object-cover border border-zinc-700" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-zinc-200 text-xs">{driver?.nome}</p>
                        <span className="bg-indigo-950 text-indigo-300 text-[8px] font-black px-1.5 py-0.5 rounded uppercase border border-indigo-900">Condutor Oficial</span>
                      </div>
                      <p className="text-[10px] text-zinc-400">⭐ {driver?.rating.toFixed(1)}/5.0 ({driver?.total_viagens} boleias realizadas)</p>
                      <p className="text-[10px] text-zinc-500 mt-1 italic">"{driver?.bio || 'Olá! Viaje connosco.'}"</p>
                    </div>
                  </div>

                  <div className="bg-zinc-900 p-3 rounded-xl border flex flex-col gap-0.5 border-zinc-800">
                    <p className="text-[9px] text-zinc-500 font-bold uppercase">Veículo</p>
                    <p className="font-bold text-zinc-205">{driver?.carro_modelo || 'Toyota Hiace'}</p>
                    <p className="text-[9px] text-indigo-400 font-mono">Placa: {driver?.carro_placa || 'LD-XX-XX'}</p>
                  </div>
                </div>
              );
            })()}

            {/* EXIBIÇÃO DOS CUPÕES GANHOS AO ACEITAR A CARONA */}
            {selectedTrip.cupoes_elegiveis && selectedTrip.cupoes_elegiveis.length > 0 && (
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3.5 space-y-2 text-xs shadow-2xl text-zinc-200">
                <p className="font-black text-indigo-405 flex items-center gap-1 uppercase tracking-wide text-[10px]">
                  <Tag className="w-4 h-4 text-amber-500" /> Cupões Elegíveis com esta Boleia!
                </p>
                <p className="text-[9px] text-zinc-400 leading-relaxed">
                  O motorista disponibilizou cupões especiais. Clique para aplicar e economizar Kz instantaneamente:
                </p>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {selectedTrip.cupoes_elegiveis.map(cod => {
                    const cData = db.cupoes.find(x => x.codigo === cod);
                    return (
                      <button 
                        key={cod}
                        onClick={() => {
                          setCouponCode(cod);
                          setCouponDiscount(cData?.desconto_percent || 10);
                          setActiveCoupon(cod);
                          handleToast(`Cupão ${cod} aplicado!`);
                        }}
                        className="bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-lg font-bold flex items-center gap-1 text-indigo-400 hover:bg-zinc-800 cursor-pointer"
                      >
                        <span className="font-mono text-[10px]">{cod}</span>
                        <span className="text-[9px] font-black">(-{cData?.desconto_percent || 10}%)</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* FORM RESERVA */}
            <div className="border-t pt-4 space-y-4 text-xs border-zinc-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-zinc-300">Lugares a Reservar</label>
                  <select 
                    value={bookingSeats} 
                    onChange={(e) => setBookingSeats(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 font-bold text-zinc-200 cursor-pointer focus:outline-hidden"
                  >
                    {Array.from({ length: selectedTrip.vagas_disponiveis }, (_, i) => i + 1).map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'lugar' : 'lugares'}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-zinc-305">Inserir Cupão Manuscrito</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Ex: BEMVINDO5" 
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 font-bold uppercase text-zinc-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                    <button 
                      onClick={handleApplyCoupon}
                      className="bg-zinc-800 hover:bg-zinc-750 text-white px-4 py-2 rounded-xl font-bold cursor-pointer"
                    >
                      Aplicar
                    </button>
                  </div>
                </div>
              </div>

              {/* Informações de Pagamento via Cartão */}
              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-3 text-zinc-200">
                <p className="font-bold text-zinc-305 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-indigo-450" /> Dados de Pagamento (Cartão / Express)
                </p>
                
                <div className="space-y-2">
                  <label className="font-bold text-zinc-500 text-[9px] uppercase">Número do Cartão</label>
                  <input 
                    type="text" 
                    placeholder="5061 1234 5678 9012" 
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim().substring(0, 19))}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 font-mono text-zinc-202"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-zinc-500 text-[9px] uppercase">Validade</label>
                    <input 
                      type="text" 
                      placeholder="MM/AA" 
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-202"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-zinc-500 text-[9px] uppercase">Código CVV</label>
                    <input 
                      type="password" 
                      placeholder="***" 
                      value={cardCVV}
                      onChange={(e) => setCardCVV(e.target.value.substring(0, 3))}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-202"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-bold text-zinc-305">Método de Pagamento Selecionado</label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button 
                    onClick={() => setPaymentMethod('pix')}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all font-bold cursor-pointer ${paymentMethod === 'pix' ? 'border-indigo-600 bg-indigo-950/40 text-indigo-400' : 'border-zinc-800 bg-zinc-950 text-zinc-400'}`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span className="text-[9px]">MULTICAIXA Express</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod('cartao')}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all font-bold cursor-pointer ${paymentMethod === 'cartao' ? 'border-indigo-600 bg-indigo-950/40 text-indigo-400' : 'border-zinc-800 bg-zinc-950 text-zinc-400'}`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span className="text-[9px]">Cartão de Crédito</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod('saldo')}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all font-bold cursor-pointer ${paymentMethod === 'saldo' ? 'border-indigo-600 bg-indigo-950/40 text-indigo-400' : 'border-zinc-800 bg-zinc-950 text-zinc-400'}`}
                  >
                    <DollarSign className="w-4 h-4" />
                    <span className="text-[9px]">Saldo Kianda</span>
                  </button>
                </div>
              </div>

              {paymentMethod === 'pix' && (
                <div className="bg-indigo-950/30 p-4 rounded-2xl border border-indigo-900 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <QrCode className="w-12 h-12 text-white" />
                  <div>
                    <p className="font-bold text-indigo-405 font-black">Referência Multicaixa Express</p>
                    <p className="text-[10px]">Digite o seu telemóvel para receber a notificação push.</p>
                    <input 
                      type="text" 
                      placeholder="+244 9XX XXX XXX"
                      className="bg-zinc-950 border border-zinc-800 rounded-lg p-1.5 font-mono text-[11px] mt-1 text-zinc-200 focus:outline-hidden"
                    />
                  </div>
                </div>
              )}

              <div className="bg-zinc-950 p-4 rounded-2xl space-y-1.5 border border-zinc-800 text-[10px]">
                <div className="flex justify-between text-zinc-400">
                  <span>Preço por Assento:</span>
                  <span className="font-bold text-zinc-200">{selectedTrip.preco.toLocaleString()} Kz</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Lugares selecionados:</span>
                  <span className="font-bold text-zinc-200">{bookingSeats} lugar(es)</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-indigo-400 font-bold">
                    <span>Desconto aplicado ({activeCoupon}):</span>
                    <span>-{couponDiscount}%</span>
                  </div>
                )}
                <div className="flex justify-between text-xs font-black pt-2 border-t border-zinc-800">
                  <span>Total a pagar:</span>
                  <span className="text-emerald-405 font-black text-sm">
                    {Math.max(500, (selectedTrip.preco * bookingSeats) - ((selectedTrip.preco * bookingSeats) * (couponDiscount / 100))).toLocaleString()} Kz
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
                <button 
                  type="button"
                  onClick={() => {
                    const driver = db.utilizadores.find(u => u.id === selectedTrip.motorista_id);
                    if (driver) setReportingUser(driver);
                  }}
                  className="border border-zinc-800 text-rose-400 px-4 py-2.5 rounded-xl font-bold hover:bg-rose-950 transition-colors uppercase text-[10px] cursor-pointer"
                >
                  Denunciar
                </button>

                <button 
                  onClick={handleBookSeat}
                  disabled={isProcessing}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl uppercase text-[10px] tracking-wider font-black cursor-pointer"
                >
                  {isProcessing ? 'Processando...' : 'Confirmar e Reservar Lugar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DENÚNCIA */}
      {reportingUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-md w-full p-5 space-y-3 relative animate-fade-in text-zinc-202">
            
            <button 
              onClick={() => setReportingUser(null)}
              className="absolute top-4 right-4 text-slate-455 cursor-pointer"
            >
              ✕
            </button>

            <div>
              <span className="text-[8px] bg-rose-100 dark:bg-rose-950 text-rose-855 dark:text-rose-300 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1 w-fit border border-rose-900">
                <AlertTriangle className="w-3 h-3" />
                Denunciar Condutor
              </span>
              <h4 className="font-black text-sm text-zinc-150 mt-1.5">
                Reportar {reportingUser.nome}
              </h4>
              <p className="text-[10px] text-zinc-400">Sua denúncia será avaliada sigilosamente pela equipe.</p>
            </div>

            <form onSubmit={handleReportUser} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-zinc-400">Motivo da Denúncia</label>
                <select 
                  value={reportMotivo} 
                  onChange={(e) => setReportMotivo(e.target.value)} 
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-200 font-bold cursor-pointer"
                >
                  <option value="Comportamento inadequado">Comportamento inadequado</option>
                  <option value="Condução perigosa">Condução perigosa</option>
                  <option value="Atraso excessivo">Atraso excessivo</option>
                  <option value="Cobrança indevida">Cobrança indevida</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-400">Descrição do Incidente</label>
                <textarea 
                  required
                  rows={3}
                  placeholder="Descreva detalhadamente..."
                  value={reportDescricao}
                  onChange={(e) => setReportDescricao(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-200 bg-zinc-900"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded-xl uppercase cursor-pointer font-black"
              >
                Submeter Auditoria de Segurança
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
