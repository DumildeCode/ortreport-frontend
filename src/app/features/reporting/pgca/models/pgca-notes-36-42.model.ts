import type { PgcaNote } from './pgca-notes.model';

export const PGCA_NOTES_36_42: readonly PgcaNote[] = [
  { number: 36, title: 'Responsabilidades assumidas e não reflectidas no passivo', category: 'OTHER_INFORMATION', applicable: true, content: 'Garantias prestadas, avales, hipotecas não reflectidas no Balanço.' },
  { number: 37, title: 'Contingências', category: 'OTHER_INFORMATION', applicable: true, content: 'Processos judiciais em curso, contingências fiscais, outras.' },
  { number: 38, title: 'Acontecimentos ocorridos após a data de Balanço', category: 'OTHER_INFORMATION', applicable: true, content: 'Eventos subsequentes com impacto nas demonstrações.' },
  { number: 39, title: 'Auxílios do Governo e outras entidades', category: 'OTHER_INFORMATION', applicable: true, content: 'Subsídios à exploração e ao investimento recebidos.' },
  { number: 40, title: 'Transacções com empresas do grupo', category: 'OTHER_INFORMATION', applicable: true, content: 'Vendas, compras, saldos com subsidiárias e associadas.' },
  { number: 41, title: 'Informações exigidas por diplomas legais', category: 'OTHER_INFORMATION', applicable: true, content: 'Remunerações órgãos sociais, participações, etc. — conforme legislação.' },
  { number: 42, title: 'Outras informações consideradas relevantes', category: 'OTHER_INFORMATION', applicable: true, content: 'Informações complementares não enquadradas nas notas anteriores.' },
] as const;
