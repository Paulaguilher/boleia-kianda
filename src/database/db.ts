// Mock Relational Database for 'BoleiaKianda' (Sistema de Caronas de Angola - 21 Províncias)

export interface Utilizador {
  id: string;
  nome: string;
  email: string;
  senha_hash: string; // Simulado
  tipo: 'passageiro' | 'motorista' | 'admin';
  foto: string;
  bio?: string;
  carro_modelo?: string;
  carro_placa?: string;
  provincia_atual: string; // Uma das 21 províncias
  rating: number;
  total_viagens: number;
  bloqueado: boolean;
  verificado: boolean;
  saldo: number; // Para ganhos do motorista em Kz
  data_registo: string;
}

export interface Viagem {
  id: string;
  origem: string;
  destino: string;
  data: string;
  hora: string;
  preco: number;
  vagas_totais: number;
  vagas_disponiveis: number;
  motorista_id: string;
  estado: 'ativa' | 'concluida' | 'cancelada';
  observacoes?: string;
  paragens?: string[];
  cupoes_elegiveis?: string[]; // Cupões que o cliente ganha ao aceitar esta boleia
}

export interface Reserva {
  id: string;
  viagem_id: string;
  passageiro_id: string;
  vagas_reservadas: number;
  estado: 'pendente' | 'aceite' | 'rejeitada' | 'cancelada';
  data_reserva: string;
  metodo_pagamento: 'pix' | 'cartao' | 'saldo'; // pix simulado como MULTICAIXA Express
  cupao_aplicado?: string;
  desconto: number;
  preco_total: number;
  avaliado_motorista?: boolean; 
  avaliado_passageiro?: boolean;
}

export interface Avaliacao {
  id: string;
  viagem_id: string;
  autor_id: string;
  destinatario_id: string;
  nota: number; 
  comentario: string;
  data: string;
  papel_autor: 'passageiro' | 'motorista';
}

export interface Mensagem {
  id: string;
  viagem_id: string;
  remetente_id: string;
  destinatario_id: string;
  texto: string;
  data: string;
}

export interface Denuncia {
  id: string;
  autor_id: string;
  denunciado_id: string;
  viagem_id?: string;
  motivo: string;
  descricao: string;
  estado: 'pendente' | 'resolvida';
  data: string;
}

export interface Favorito {
  id: string;
  utilizador_id: string;
  viagem_id: string;
}

export interface Cupao {
  codigo: string;
  desconto_percent: number;
  ativo: boolean;
}

// Simulação de alerta disparado pelo motorista
export interface AlertaDisponibilidade {
  id: string;
  motorista_id: string;
  motorista_nome: string;
  provincia: string;
  mensagem: string;
  data: string;
}

// Lista Oficial das 21 Províncias de Angola
export const PROVINCIAS_ANGOLA = [
  'Cabinda',
  'Zaire',
  'Uíge',
  'Bengo',
  'Luanda',
  'Icolo e Bengo',
  'Cuanza Norte',
  'Cuanza Sul',
  'Malanje',
  'Lunda Norte',
  'Lunda Sul',
  'Moxico',
  'Moxico Leste',
  'Bié',
  'Huambo',
  'Benguela',
  'Namibe',
  'Huíla',
  'Cunene',
  'Cubango',
  'Cuando'
];

const STORAGE_KEY = 'sistema_caronas_db_angola_v21';

const SEED_UTILIZADORES: Utilizador[] = [
  {
    id: 'u-admin',
    nome: 'Adilson Admin Kianda',
    email: 'admin@boleia.ao',
    senha_hash: 'admin123',
    tipo: 'admin',
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    bio: 'Administrador Geral da BoleiaKianda. Focado em conectar as 21 províncias de Angola com segurança.',
    provincia_atual: 'Luanda',
    rating: 5.0,
    total_viagens: 0,
    bloqueado: false,
    verificado: true,
    saldo: 0,
    data_registo: '2026-01-01'
  },
  {
    id: 'u-motorista1',
    nome: 'António Gouveia',
    email: 'antonio@boleia.ao',
    senha_hash: 'antonio123',
    tipo: 'motorista',
    foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    bio: 'Motorista experiente com saídas constantes da Ingombota. Rota Luanda-Benguela.',
    carro_modelo: 'Toyota Land Cruiser (Preto)',
    carro_placa: 'LD-44-92-HH',
    provincia_atual: 'Luanda',
    rating: 4.8,
    total_viagens: 54,
    bloqueado: false,
    verificado: true,
    saldo: 85000,
    data_registo: '2026-01-05'
  },
  {
    id: 'u-motorista2',
    nome: 'Filomena Neto',
    email: 'filomena@boleia.ao',
    senha_hash: 'filomena123',
    tipo: 'motorista',
    foto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    bio: 'Faço viagens regulares entre Luanda e Huambo. Carro espaçoso e com boa música angolana.',
    carro_modelo: 'Hyundai Santa Fe (Prateado)',
    carro_placa: 'HU-12-33-AA',
    provincia_atual: 'Huambo',
    rating: 4.9,
    total_viagens: 92,
    bloqueado: false,
    verificado: true,
    saldo: 120000,
    data_registo: '2026-01-12'
  },
  {
    id: 'u-passageiro1',
    nome: 'Manuel Domingos',
    email: 'manuel@boleia.ao',
    senha_hash: 'manuel123',
    tipo: 'passageiro',
    foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    bio: 'Estudante universitário. Viajo sempre para o Lubango.',
    provincia_atual: 'Luanda',
    rating: 4.7,
    total_viagens: 14,
    bloqueado: false,
    verificado: true,
    saldo: 0,
    data_registo: '2026-01-22'
  },
  {
    id: 'u-passageiro2',
    nome: 'Teresa Kwanza',
    email: 'teresa@boleia.ao',
    senha_hash: 'teresa123',
    tipo: 'passageiro',
    foto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    bio: 'Comerciante de Malanje. À procura de viagens baratas e motoristas de confiança.',
    provincia_atual: 'Malanje',
    rating: 5.0,
    total_viagens: 9,
    bloqueado: false,
    verificado: false,
    saldo: 0,
    data_registo: '2026-02-02'
  },
  {
    id: 'u-passageiro3',
    nome: 'Chico Banza',
    email: 'chico@boleia.ao',
    senha_hash: 'chico123',
    tipo: 'passageiro',
    foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    bio: 'Nativo do Moxico Leste, atualmente a residir e trabalhar em Luanda.',
    provincia_atual: 'Luanda',
    rating: 4.6,
    total_viagens: 2,
    bloqueado: false,
    verificado: false,
    saldo: 0,
    data_registo: '2026-03-01'
  },
  {
    id: 'u-passageiro4',
    nome: 'Maria Cubango',
    email: 'maria@boleia.ao',
    senha_hash: 'maria123',
    tipo: 'passageiro',
    foto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    bio: 'Funcionária pública em Menongue (província do Cubango).',
    provincia_atual: 'Cubango',
    rating: 4.9,
    total_viagens: 6,
    bloqueado: false,
    verificado: true,
    saldo: 0,
    data_registo: '2026-03-10'
  }
];

const SEED_VIAGENS: Viagem[] = [
  {
    id: 'v-1',
    origem: 'Luanda',
    destino: 'Benguela',
    data: '2026-04-12',
    hora: '06:00',
    preco: 12000,
    vagas_totais: 4,
    vagas_disponiveis: 3,
    motorista_id: 'u-motorista1',
    estado: 'ativa',
    observacoes: 'Saída da Ingombota. Permitida uma mala média. Parada rápida no Sumbe.',
    paragens: ['Sumbe', 'Lobito'],
    cupoes_elegiveis: ['BEMVINDO5', 'ANGOLA10']
  },
  {
    id: 'v-2',
    origem: 'Luanda',
    destino: 'Huambo',
    data: '2026-04-15',
    hora: '05:30',
    preco: 15000,
    vagas_totais: 3,
    vagas_disponiveis: 2,
    motorista_id: 'u-motorista2',
    estado: 'ativa',
    observacoes: 'Carro confortável, ar condicionado de primeira. Paragem em Ndalatando.',
    paragens: ['Ndalatando', 'Malanje'],
    cupoes_elegiveis: ['ANGOLA10']
  },
  {
    id: 'v-3',
    origem: 'Lubango',
    destino: 'Namibe',
    data: '2026-04-18',
    hora: '09:00',
    preco: 5000,
    vagas_totais: 4,
    vagas_disponiveis: 4,
    motorista_id: 'u-motorista2',
    estado: 'ativa',
    observacoes: 'Descida fantástica da Serra da Leba!',
    paragens: [],
    cupoes_elegiveis: ['ANGOLA10']
  }
];

const SEED_RESERVAS: Reserva[] = [
  {
    id: 'r-1',
    viagem_id: 'v-1',
    passageiro_id: 'u-passageiro1',
    vagas_reservadas: 1,
    estado: 'aceite',
    data_reserva: '2026-03-28',
    metodo_pagamento: 'pix',
    cupao_aplicado: 'BEMVINDO5',
    desconto: 20,
    preco_total: 9600,
    avaliado_motorista: false,
    avaliado_passageiro: false
  }
];

const SEED_CUPAOS: Cupao[] = [
  { codigo: 'BEMVINDO5', desconto_percent: 20, ativo: true },
  { codigo: 'ANGOLA10', desconto_percent: 10, ativo: true },
  { codigo: 'KIANDA30', desconto_percent: 30, ativo: true }
];

export interface DatabaseState {
  utilizadores: Utilizador[];
  viagens: Viagem[];
  reservas: Reserva[];
  avaliacoes: Avaliacao[];
  mensagens: Mensagem[];
  denuncias: Denuncia[];
  favoritos: Favorito[];
  cupoes: Cupao[];
  alertas: AlertaDisponibilidade[];
}

export function getDB(): DatabaseState {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      if (!parsed.alertas) parsed.alertas = [];
      return parsed;
    } catch (e) {
      console.error('Error reading db, resetting...', e);
    }
  }

  const db: DatabaseState = {
    utilizadores: SEED_UTILIZADORES,
    viagens: SEED_VIAGENS,
    reservas: SEED_RESERVAS,
    avaliacoes: [],
    mensagens: [],
    denuncias: [],
    favoritos: [],
    cupoes: SEED_CUPAOS,
    alertas: []
  };
  saveDB(db);
  return db;
}

export function saveDB(db: DatabaseState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export const dbUtilizadores = {
  criar: (u: Omit<Utilizador, 'id' | 'rating' | 'total_viagens' | 'bloqueado' | 'verificado' | 'saldo' | 'data_registo'>) => {
    const db = getDB();
    const novo: Utilizador = {
      ...u,
      id: 'u-' + Math.random().toString(36).substr(2, 9),
      rating: 5.0,
      total_viagens: 0,
      bloqueado: false,
      verificado: false,
      saldo: 0,
      data_registo: new Date().toISOString().split('T')[0]
    };
    db.utilizadores.push(novo);
    saveDB(db);
    return novo;
  },
  listar: () => getDB().utilizadores,
  obterPorId: (id: string) => getDB().utilizadores.find(u => u.id === id),
  obterPorEmail: (email: string) => getDB().utilizadores.find(u => u.email.toLowerCase() === email.toLowerCase()),
  atualizar: (id: string, dados: Partial<Utilizador>) => {
    const db = getDB();
    const index = db.utilizadores.findIndex(u => u.id === id);
    if (index !== -1) {
      db.utilizadores[index] = { ...db.utilizadores[index], ...dados };
      saveDB(db);
      return db.utilizadores[index];
    }
    return null;
  },
  remover: (id: string) => {
    const db = getDB();
    db.utilizadores = db.utilizadores.filter(u => u.id !== id);
    saveDB(db);
  }
};

export const dbViagens = {
  criar: (v: Omit<Viagem, 'id' | 'vagas_disponiveis' | 'estado'>) => {
    const db = getDB();
    const nova: Viagem = {
      ...v,
      id: 'v-' + Math.random().toString(36).substr(2, 9),
      vagas_disponiveis: v.vagas_totais,
      estado: 'ativa'
    };
    db.viagens.push(nova);
    saveDB(db);
    return nova;
  },
  listar: () => getDB().viagens,
  obterPorId: (id: string) => getDB().viagens.find(v => v.id === id),
  atualizar: (id: string, dados: Partial<Viagem>) => {
    const db = getDB();
    const index = db.viagens.findIndex(v => v.id === id);
    if (index !== -1) {
      db.viagens[index] = { ...db.viagens[index], ...dados };
      saveDB(db);
      return db.viagens[index];
    }
    return null;
  },
  remover: (id: string) => {
    const db = getDB();
    db.viagens = db.viagens.filter(v => v.id !== id);
    db.reservas = db.reservas.filter(r => r.viagem_id !== id);
    saveDB(db);
  }
};

export const dbReservas = {
  criar: (r: Omit<Reserva, 'id' | 'data_reserva' | 'estado'>) => {
    const db = getDB();
    const nova: Reserva = {
      ...r,
      id: 'r-' + Math.random().toString(36).substr(2, 9),
      estado: 'pendente',
      data_reserva: new Date().toISOString().split('T')[0]
    };
    db.reservas.push(nova);
    saveDB(db);
    return nova;
  },
  listar: () => getDB().reservas,
  obterPorId: (id: string) => getDB().reservas.find(r => r.id === id),
  atualizar: (id: string, dados: Partial<Reserva>) => {
    const db = getDB();
    const index = db.reservas.findIndex(r => r.id === id);
    if (index !== -1) {
      const antiga = db.reservas[index];
      const novaReserva = { ...antiga, ...dados };
      
      if (antiga.estado !== 'aceite' && dados.estado === 'aceite') {
        const vIndex = db.viagens.findIndex(v => v.id === antiga.viagem_id);
        if (vIndex !== -1) {
          db.viagens[vIndex].vagas_disponiveis = Math.max(
            0,
            db.viagens[vIndex].vagas_disponiveis - antiga.vagas_reservadas
          );
        }
      }
      
      if (antiga.estado === 'aceite' && (dados.estado === 'cancelada' || dados.estado === 'rejeitada')) {
        const vIndex = db.viagens.findIndex(v => v.id === antiga.viagem_id);
        if (vIndex !== -1) {
          db.viagens[vIndex].vagas_disponiveis = Math.min(
            db.viagens[vIndex].vagas_totais,
            db.viagens[vIndex].vagas_disponiveis + antiga.vagas_reservadas
          );
        }
      }

      db.reservas[index] = novaReserva;
      saveDB(db);
      return db.reservas[index];
    }
    return null;
  },
  remover: (id: string) => {
    const db = getDB();
    const r = db.reservas.find(res => res.id === id);
    if (r && r.estado === 'aceite') {
      const vIndex = db.viagens.findIndex(v => v.id === r.viagem_id);
      if (vIndex !== -1) {
        db.viagens[vIndex].vagas_disponiveis += r.vagas_reservadas;
      }
    }
    db.reservas = db.reservas.filter(res => res.id !== id);
    saveDB(db);
  }
};

export const dbAvaliacoes = {
  criar: (a: Omit<Avaliacao, 'id' | 'data'>) => {
    const db = getDB();
    const nova: Avaliacao = {
      ...a,
      id: 'a-' + Math.random().toString(36).substr(2, 9),
      data: new Date().toISOString().split('T')[0]
    };
    db.avaliacoes.push(nova);

    const destinatarioId = a.destinatario_id;
    const avDestinatario = db.avaliacoes.filter(av => av.destinatario_id === destinatarioId);
    const totalNota = avDestinatario.reduce((sum, current) => sum + current.nota, 0);
    const ratingMedio = parseFloat((totalNota / avDestinatario.length).toFixed(1));

    const uIndex = db.utilizadores.findIndex(u => u.id === destinatarioId);
    if (uIndex !== -1) {
      db.utilizadores[uIndex].rating = ratingMedio;
    }

    saveDB(db);
    return nova;
  },
  listar: () => getDB().avaliacoes,
  remover: (id: string) => {
    const db = getDB();
    db.avaliacoes = db.avaliacoes.filter(a => a.id !== id);
    saveDB(db);
  }
};

export const dbMensagens = {
  criar: (m: Omit<Mensagem, 'id' | 'data'>) => {
    const db = getDB();
    const nova: Mensagem = {
      ...m,
      id: 'm-' + Math.random().toString(36).substr(2, 9),
      data: new Date().toLocaleString()
    };
    db.mensagens.push(nova);
    saveDB(db);
    return nova;
  },
  listarParaViagem: (viagemId: string) => {
    return getDB().mensagens.filter(m => m.viagem_id === viagemId);
  },
  listarConversas: (userId: string) => {
    const db = getDB();
    return db.mensagens.filter(m => m.remetente_id === userId || m.destinatario_id === userId);
  }
};

export const dbDenuncias = {
  criar: (d: Omit<Denuncia, 'id' | 'estado' | 'data'>) => {
    const db = getDB();
    const nova: Denuncia = {
      ...d,
      id: 'd-' + Math.random().toString(36).substr(2, 9),
      estado: 'pendente',
      data: new Date().toISOString().split('T')[0]
    };
    db.denuncias.push(nova);
    saveDB(db);
    return nova;
  },
  listar: () => getDB().denuncias,
  atualizar: (id: string, dados: Partial<Denuncia>) => {
    const db = getDB();
    const index = db.denuncias.findIndex(d => d.id === id);
    if (index !== -1) {
      db.denuncias[index] = { ...db.denuncias[index], ...dados };
      saveDB(db);
      return db.denuncias[index];
    }
    return null;
  }
};

export const dbFavoritos = {
  toggle: (userId: string, viagemId: string) => {
    const db = getDB();
    const index = db.favoritos.findIndex(f => f.utilizador_id === userId && f.viagem_id === viagemId);
    if (index !== -1) {
      db.favoritos.splice(index, 1);
      saveDB(db);
      return false;
    } else {
      db.favoritos.push({
        id: 'f-' + Math.random().toString(36).substr(2, 9),
        utilizador_id: userId,
        viagem_id: viagemId
      });
      saveDB(db);
      return true;
    }
  },
  listarPorUsuario: (userId: string) => {
    return getDB().favoritos.filter(f => f.utilizador_id === userId);
  }
};

// Disparar Alertas do Motorista
export const dbAlertas = {
  criar: (alerta: Omit<AlertaDisponibilidade, 'id' | 'data'>) => {
    const db = getDB();
    const novo: AlertaDisponibilidade = {
      ...alerta,
      id: 'al-' + Math.random().toString(36).substr(2, 9),
      data: new Date().toLocaleTimeString()
    };
    db.alertas = db.alertas || [];
    db.alertas.unshift(novo); // Mais recentes primeiro
    // Limita para manter apenas as 20 mais recentes
    db.alertas = db.alertas.slice(0, 20);
    saveDB(db);
    return novo;
  },
  listar: () => {
    const db = getDB();
    return db.alertas || [];
  }
};
