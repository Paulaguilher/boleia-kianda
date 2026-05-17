import { Utilizador, Viagem, Reserva } from '../database/db';

// Export dataset to CSV
export function exportToCSV(filename: string, headers: string[], rows: string[][]) {
  const csvContent = [
    headers.join(','),
    ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Generate styled Printable PDF
export function exportAdminPDF(
  utilizadores: Utilizador[],
  viagens: Viagem[],
  reservas: Reserva[]
) {
  const totalReservasAceitas = reservas.filter(r => r.estado === 'aceite');
  const totalVolume = totalReservasAceitas.reduce((sum, r) => sum + r.preco_total, 0);
  
  const reportWindow = window.open('', '_blank');
  if (!reportWindow) {
    alert('Por favor, permita popups para visualizar o relatório em PDF.');
    return;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Relatório Consolidado - BoleiaPartilhada</title>
      <style>
        body {
          font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
          color: #333;
          margin: 30px;
          line-height: 1.4;
        }
        .header {
          border-bottom: 3px solid #10b981;
          padding-bottom: 15px;
          margin-bottom: 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 28px;
        }
        .header p {
          margin: 5px 0 0 0;
          color: #64748b;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }
        .stat-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 15px;
          border-radius: 8px;
          text-align: center;
        }
        .stat-card .value {
          font-size: 22px;
          font-weight: bold;
          color: #0f172a;
          margin-top: 5px;
        }
        .stat-card .label {
          font-size: 11px;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        h2 {
          color: #0f172a;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 8px;
          margin-top: 30px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
          font-size: 12px;
        }
        th {
          background-color: #f1f5f9;
          color: #475569;
          text-align: left;
          padding: 10px;
          border-bottom: 2px solid #e2e8f0;
        }
        td {
          padding: 10px;
          border-bottom: 1px solid #f1f5f9;
        }
        tr:nth-child(even) td {
          background-color: #f8fafc;
        }
        .badge {
          display: inline-block;
          padding: 3px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: bold;
          text-transform: uppercase;
        }
        .badge-active { background: #d1fae5; color: #065f46; }
        .badge-completed { background: #dbeafe; color: #1e40af; }
        .badge-cancelled { background: #fee2e2; color: #991b1b; }
        .footer {
          margin-top: 50px;
          border-top: 1px solid #e2e8f0;
          padding-top: 15px;
          font-size: 11px;
          color: #94a3b8;
          text-align: center;
        }
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1>BoleiaPartilhada</h1>
          <p>Relatório Consolidado do Sistema & Estatísticas Administrativas</p>
        </div>
        <div style="text-align: right;">
          <button class="no-print" onclick="window.print()" style="background: #10b981; color: white; border: none; padding: 10px 20px; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 14px;">
            Imprimir / Guardar em PDF
          </button>
          <p style="font-size: 12px; color: #94a3b8; margin-top: 8px;">Gerado em: ${new Date().toLocaleString()}</p>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="label">Total de Utilizadores</div>
          <div class="value">${utilizadores.length}</div>
        </div>
        <div class="stat-card">
          <div class="label">Caronas Publicadas</div>
          <div class="value">${viagens.length}</div>
        </div>
        <div class="stat-card">
          <div class="label">Reservas Processadas</div>
          <div class="value">${reservas.length}</div>
        </div>
        <div class="stat-card">
          <div class="label">Volume Financeiro</div>
          <div class="value">${totalVolume.toLocaleString()} Kz</div>
        </div>
      </div>

      <h2>Últimos Utilizadores Registados</h2>
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Email</th>
            <th>Tipo</th>
            <th>Avaliação</th>
            <th>Estado da Conta</th>
            <th>Data de Registo</th>
          </tr>
        </thead>
        <tbody>
          ${utilizadores.slice(0, 8).map(u => `
            <tr>
              <td><strong>${u.nome}</strong></td>
              <td>${u.email}</td>
              <td><span style="text-transform: capitalize">${u.tipo}</span></td>
              <td>⭐ ${u.rating.toFixed(1)}</td>
              <td>${u.bloqueado ? '<span style="color: red">Bloqueado</span>' : 'Ativo'}</td>
              <td>${u.data_registo}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <h2>Lista de Viagens Recentes</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Origem</th>
            <th>Destino</th>
            <th>Data / Hora</th>
            <th>Preço por Vaga</th>
            <th>Vagas Totais</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${viagens.slice(0, 10).map(v => `
            <tr>
              <td><code>#${v.id}</code></td>
              <td>${v.origem}</td>
              <td>${v.destino}</td>
              <td>${v.data} às ${v.hora}</td>
              <td>${v.preco.toLocaleString()} Kz</td>
              <td>${v.vagas_totais}</td>
              <td>
                <span class="badge badge-${v.estado}">
                  ${v.estado === 'ativa' ? 'Ativa' : v.estado === 'concluida' ? 'Concluída' : 'Cancelada'}
                </span>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <h2>Resumo das Reservas do Sistema</h2>
      <table>
        <thead>
          <tr>
            <th>ID Reserva</th>
            <th>Viagem ID</th>
            <th>Vagas</th>
            <th>Método de Pagamento</th>
            <th>Total Pago</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${reservas.slice(0, 10).map(r => `
            <tr>
              <td><code>#${r.id}</code></td>
              <td><code>#${r.viagem_id}</code></td>
              <td>${r.vagas_reservadas}</td>
              <td><span style="text-transform: uppercase">${r.metodo_pagamento}</span></td>
              <td>${r.preco_total.toLocaleString()} Kz</td>
              <td>
                <span style="font-weight: bold; color: ${
                  r.estado === 'aceite' ? '#059669' : r.estado === 'pendente' ? '#d97706' : '#dc2626'
                }">
                  ${r.estado.toUpperCase()}
                </span>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="footer">
        <p>BoleiaPartilhada Lda. &copy; 2026 - Sistema Seguro de Caronas Coletivas.</p>
      </div>
    </body>
    </html>
  `;

  reportWindow.document.write(htmlContent);
  reportWindow.document.close();
}
