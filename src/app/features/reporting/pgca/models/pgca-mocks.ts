import type { PgcaBalanceSheet } from './pgca-balance-sheet.model';

export const MockPgcaBalance2025: PgcaBalanceSheet = {
  entity: 'Kamba Comércio, Lda.',
  period: '31 de Dezembro de 2025',
  currency: 'Kz',
  unit: 'Kz',
  exercise: 2025,
  comparativeExercise: 2024,
  activo: {
    naoCorrente: {
      imobilizacoesCorporeas: { order: 1, name: 'Imobilizações corpóreas', noteNumber: 4, value: 850000, comparativeValue: 800000 },
      imobilizacoesIncorporeas: { order: 2, name: 'Imobilizações incorpóreas', noteNumber: 5, value: 120000, comparativeValue: 100000 },
      investimentosSubsidiarias: { order: 3, name: 'Investimentos em subsidiárias e associadas', noteNumber: 6, value: 200000, comparativeValue: 180000 },
      outrosActivosFinanceiros: { order: 4, name: 'Outros activos financeiros', noteNumber: 7, value: 80000, comparativeValue: 70000 },
      outrosActivosNaoCorrentes: { order: 5, name: 'Outros activos não correntes', noteNumber: 9, value: 50000, comparativeValue: 45000 },
      total: { order: 6, name: 'Total Activos não correntes', value: 1300000, comparativeValue: 1195000, isTotal: true },
    },
    corrente: {
      existencias: { order: 7, name: 'Existências', noteNumber: 8, value: 400000, comparativeValue: 350000 },
      contasAReceber: { order: 8, name: 'Contas a receber', noteNumber: 9, value: 900000, comparativeValue: 850000 },
      disponibilidades: { order: 9, name: 'Disponibilidades', noteNumber: 10, value: 400000, comparativeValue: 380000 },
      outrosActivosCorrentes: { order: 10, name: 'Outros activos correntes', noteNumber: 11, value: 100000, comparativeValue: 90000 },
      total: { order: 11, name: 'Total Activos correntes', value: 1800000, comparativeValue: 1670000, isTotal: true },
    },
    totalActivo: { order: 12, name: 'Total do activo', value: 3100000, comparativeValue: 2865000, isTotal: true },
  },
  capitalProprio: {
    capital: { order: 13, name: 'Capital', noteNumber: 12, value: 1000000, comparativeValue: 1000000 },
    reservas: { order: 14, name: 'Reservas', noteNumber: 13, value: 300000, comparativeValue: 280000 },
    resultadosTransitados: { order: 15, name: 'Resultados transitados', noteNumber: 14, value: 200000, comparativeValue: 150000 },
    resultadoExercicio: { order: 16, name: 'Resultado líquido do exercício', value: 350000, comparativeValue: 280000 },
    total: { order: 17, name: 'Total Capital Próprio', value: 1850000, comparativeValue: 1710000, isTotal: true },
  },
  passivo: {
    naoCorrente: {
      emprestimosMedioLongo: { order: 18, name: 'Empréstimos de médio e longo prazos', noteNumber: 15, value: 400000, comparativeValue: 380000 },
      impostosDiferidos: { order: 19, name: 'Impostos diferidos', noteNumber: 16, value: 0, comparativeValue: 0 },
      provisoesPensoes: { order: 20, name: 'Provisões para pensões', noteNumber: 17, value: 50000, comparativeValue: 45000 },
      provisoesOutrosRiscos: { order: 21, name: 'Provisões para outros riscos e encargos', noteNumber: 18, value: 30000, comparativeValue: 25000 },
      outrosPassivosNaoCorrentes: { order: 22, name: 'Outros passivos não correntes', noteNumber: 19, value: 20000, comparativeValue: 15000 },
      total: { order: 23, name: 'Total Passivo não corrente', value: 500000, comparativeValue: 465000, isTotal: true },
    },
    corrente: {
      contasAPagar: { order: 24, name: 'Contas a pagar', noteNumber: 19, value: 500000, comparativeValue: 480000 },
      emprestimosCurtoPrazo: { order: 25, name: 'Empréstimos de curto prazo', noteNumber: 20, value: 150000, comparativeValue: 130000 },
      parteCorrenteEmprestimos: { order: 26, name: 'Parte corrente dos empréstimos a médio e longo prazos', noteNumber: 15, value: 50000, comparativeValue: 40000 },
      outrosPassivosCorrentes: { order: 27, name: 'Outros passivos correntes', noteNumber: 21, value: 50000, comparativeValue: 40000 },
      total: { order: 28, name: 'Total Passivo corrente', value: 750000, comparativeValue: 690000, isTotal: true },
    },
    totalPassivo: { order: 29, name: 'Total Passivo', value: 1250000, comparativeValue: 1155000, isTotal: true },
  },
  totalCapitalPassivo: { order: 30, name: 'Total do capital próprio e passivo', value: 3100000, comparativeValue: 2865000, isTotal: true },
};
