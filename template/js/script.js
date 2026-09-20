
/* ============================================================
   TEMA
   ============================================================ */
function applyTheme(theme){
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.getElementById('themeIcon');
  if(icon) icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  try { localStorage.setItem('ortreport.theme', theme); } catch(e){}
}
function toggleTheme(){
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  const btn = document.getElementById('themeBtn');
  if(btn){ btn.style.animation = 'none'; void btn.offsetWidth; btn.style.animation = 'themeSpin .5s var(--ease)'; }
  applyTheme(next);
  showToast('info','Tema alterado', next === 'dark' ? 'Modo escuro activado.' : 'Modo claro activado.');
}
window.toggleTheme = toggleTheme;
(function initTheme(){
  let saved = 'light';
  try { saved = localStorage.getItem('ortreport.theme') || 'light'; } catch(e){}
  applyTheme(saved);
})();

/* ============================================================
   DADOS
   ============================================================ */
const DB = {
  session:{
    empresa:{id:1, nome:'Kianda Trading Lda', nif:'5417896320', regime:'GERAL', exercicio:2026, moeda:'AOA'},
    user:{id:'U-001', nome:'Edivana Vunge', email:'edivana@ortreport.ao', role:'ADMIN', avatar:'EV'}
  },
  dashboard:{
    kpis:[
      {label:'Receita Total', value:48250000, suffix:' Kz', delta:'+12,4%', up:true, icon:'fa-coins', cls:''},
      {label:'Despesas', value:29870000, suffix:' Kz', delta:'+4,1%', up:false, icon:'fa-arrow-trend-down', cls:'a'},
      {label:'Margem Líquida', value:38.1, suffix:'%', delta:'+2,3pp', up:true, icon:'fa-chart-line', cls:'g'},
      {label:'Contas a Receber', value:12460000, suffix:' Kz', delta:'-3,2%', up:true, icon:'fa-file-invoice-dollar', cls:'v'},
    ],
    receita:[4.2,5.1,4.8,6.2,5.9,7.1,6.8,7.4,8.1,7.6,8.9,9.2],
    despesa:[2.8,3.1,2.9,3.6,3.4,4.1,3.9,4.3,4.6,4.2,4.9,5.1],
    meses:['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'],
    statusVendas:[
      {label:'Emitidas',value:284,color:'#1B75BB'},
      {label:'Pagas',value:198,color:'#10B981'},
      {label:'Rascunho',value:42,color:'#F59E0B'},
      {label:'Anuladas',value:11,color:'#EF4444'},
    ],
    alertas:[
      {tipo:'red',icon:'fa-triangle-exclamation',titulo:'Obrigações fiscais OVERDUE',desc:'IVA de Agosto vencido há 9 dias — 1.180.000 Kz em falta.',tempo:'há 2 horas',nav:['fiscalidade','obrigacoes']},
      {tipo:'amber',icon:'fa-box-open',titulo:'Stock em ruptura',desc:'Cimento Nº1 (SKU-CC-001) abaixo do mínimo em Armazém Central.',tempo:'há 5 horas',nav:['stock','saldos']},
      {tipo:'blue',icon:'fa-clock',titulo:'Oportunidades paradas >7 dias',desc:'3 oportunidades em NEGOCIAÇÃO sem interacção desde 12/09.',tempo:'há 1 dia',nav:['crm','oportunidades']},
      {tipo:'amber',icon:'fa-scale-balanced',titulo:'Balancete provisório pendente',desc:'Balancete Setembro/2026 ainda em estado PROVISÓRIO.',tempo:'há 2 dias',nav:['contabilidade','balancetes']},
      {tipo:'green',icon:'fa-circle-check',titulo:'SAF-T submetido com sucesso',desc:'Período 2026-08 aceite pela AGT — hash 8f3a2b19.',tempo:'há 3 dias',nav:['facturacao','saft']},
    ],
    atividade:[
      ['Factura FT2026-000284 emitida','Invoicing','há 12 min','blue'],
      ['Pagamento de 850.000 Kz recebido','Treasury','há 34 min','green'],
      ['Lançamento LAN-2026-000912 confirmado','Accounting','há 1 h','blue'],
      ['Oportunidade "Expansão Benguela" → WON','CRM','há 2 h','green'],
      ['Depreciação mensal Setembro calculada','FixedAssets','há 4 h','violet'],
      ['SAF-T 2026-08 submetido à AGT','Invoicing','há 3 dias','gray'],
    ]
  },
  contabilidade:{
    contas:[
      ['11','Caixa','1','ACTIVO','DEBIT','1.240.000'],
      ['12','Depósitos à Ordem','1','ACTIVO','DEBIT','18.450.000'],
      ['21','Clientes','2','ACTIVO','DEBIT','12.460.000'],
      ['22','Fornecedores','2','PASSIVO','CREDIT','6.780.000'],
      ['31','Mercadorias','3','ACTIVO','DEBIT','9.320.000'],
      ['43','Activos Fixos Tangíveis','4','ACTIVO','DEBIT','34.100.000'],
      ['51','Capital Social','5','CAPITAL','CREDIT','25.000.000'],
      ['61','Vendas','6','RECEITA','CREDIT','48.250.000'],
      ['71','CMV','7','DESPESA','DEBIT','29.870.000'],
    ],
    lancamentos:[
      ['LAN-2026-000912','2026-09-18','Venda a Dinheiro — FT2026-000284','NORMAL',9120000,9120000,'CONFIRMADO'],
      ['LAN-2026-000911','2026-09-18','Recebimento Cliente Sonangol','NORMAL',850000,850000,'CONFIRMADO'],
      ['LAN-2026-000910','2026-09-17','Compra de mercadorias','NORMAL',4300000,4300000,'CONFIRMADO'],
      ['LAN-2026-000909','2026-09-17','Provisão para férias','NORMAL',620000,620000,'RASCUNHO'],
      ['LAN-2026-000908','2026-09-16','Pagamento IVA Agosto','NORMAL',1180000,1180000,'CONFIRMADO'],
      ['LAN-2026-000907','2026-09-16','Rectificação LAN-2026-000889','RECTIFICAÇÃO',340000,340000,'CONFIRMADO'],
    ],
    exercicios:[
      ['2026','01-01-2026','31-12-2026','ABERTO','Sim'],
      ['2025','01-01-2025','31-12-2025','FECHADO','Não'],
      ['2024','01-01-2024','31-12-2024','FECHADO','Não'],
    ],
    balancetes:[
      ['BL-2026-09','Setembro 2026','PROVISÓRIO','Equilibrado','EV',2140000,2140000],
      ['BL-2026-08','Agosto 2026','DEFINITIVO','Equilibrado','EV',8980000,8980000],
      ['BL-2026-07','Julho 2026','DEFINITIVO','Equilibrado','EV',7420000,7420000],
    ]
  },
  facturacao:{
    documentos:[
      ['FT2026-000284','FT','Sonangol EP','18-09-2026',9120000,1276800,10396800,'8f3a2b19','PAGO'],
      ['FT2026-000283','FT','Unitel SA','17-09-2026',4750000,665000,5415000,'a91c7d02','EMITIDO'],
      ['FT2026-000282','FS','Consumidor Final','17-09-2026',85000,11900,96900,'c4e0b8f1','PAGO'],
      ['NC2026-000014','NC','Angola Cables','16-09-2026',-1200000,-168000,-1368000,'7b2d1a90','EMITIDO'],
      ['FT2026-000281','FT','Banco BAI','15-09-2026',12400000,1736000,14136000,'e1f9a3c4','EMITIDO'],
      ['FT2026-000280','FT','Refriango','14-09-2026',3200000,448000,3648000,'0d5b7e21','ANULADO'],
    ],
    clientes:[
      ['Sonangol EP','5410000001','Luanda','financeiro@sonangol.ao','+244 923 000 111','30 dias',25000000],
      ['Unitel SA','5410000002','Luanda','ap@unitel.ao','+244 923 000 222','60 dias',15000000],
      ['Banco BAI','5410000003','Luanda','fornecedores@bai.ao','+244 923 000 333','30 dias',40000000],
      ['Angola Cables','5410000004','Luanda','fin@acables.ao','+244 923 000 444','45 dias',10000000],
      ['Refriango','5410000005','Bengo','contas@refriango.ao','+244 923 000 555','30 dias',8000000],
    ],
    produtos:[
      ['SKU-CC-001','Cimento Nº1 (50kg)',4500,14,true],
      ['SKU-FR-002','Ferro de Construção 12mm',12800,14,true],
      ['SKU-AR-003','Areia Lavada (m³)',9500,14,true],
      ['SKU-TJ-004','Tijolo Bloco 15',320,14,true],
      ['SRV-TR-001','Serviço de Transporte',75000,14,false],
      ['SRV-IN-002','Instalação Técnica',120000,14,false],
    ],
    series:[
      ['FT','FT2026',284,'Activa'],['NC','NC2026',14,'Activa'],
      ['ND','ND2026',3,'Activa'],['FR','FR2026',51,'Activa'],['SC','SC2026',0,'Inactiva'],
    ],
    saft:[
      ['SAFT-2026-08','2026-08','FACTURAÇÃO','SUBMITTED','8f3a2b19...','18-09-2026 02:00'],
      ['SAFT-2026-08-INV','2026-08','INVENTÁRIO','SUBMITTED','c2d4e6f8...','18-09-2026 02:03'],
      ['SAFT-2026-07','2026-07','FACTURAÇÃO','SUBMITTED','a1b2c3d4...','18-08-2026 02:01'],
      ['SAFT-2026-09','2026-09','FACTURAÇÃO','PENDING','—','aguarda dia 20'],
    ]
  },
  stock:{
    armazens:[
      ['ARM-CENTRAL','Armazém Central','CENTRAL','Luanda','Activo'],
      ['ARM-BENGUELA','Armazém Benguela','PRINCIPAL','Benguela','Activo'],
      ['ARM-HUILA','Armazém Huíla','SECUNDÁRIO','Lubango','Activo'],
      ['ARM-TEMP','Armazém Temporário','SECUNDÁRIO','Luanda','Inactivo'],
    ],
    saldos:[
      ['SKU-CC-001','Cimento Nº1 (50kg)','ARM-CENTRAL',12,4500,'RUPTURA'],
      ['SKU-FR-002','Ferro de Construção 12mm','ARM-CENTRAL',340,12800,'OK'],
      ['SKU-AR-003','Areia Lavada (m³)','ARM-BENGUELA',88,9500,'OK'],
      ['SKU-TJ-004','Tijolo Bloco 15','ARM-CENTRAL',1200,320,'BAIXO'],
      ['SKU-FR-002','Ferro de Construção 12mm','ARM-HUILA',95,12800,'BAIXO'],
    ],
    movimentos:[
      ['MOV-00124','ENTRADA','SKU-FR-002','ARM-CENTRAL',200,12800,'18-09-2026'],
      ['MOV-00123','SAÍDA','SKU-CC-001','ARM-CENTRAL',50,4500,'18-09-2026'],
      ['MOV-00122','TRANSFERÊNCIA','SKU-AR-003','ARM-BENGUELA',30,9500,'17-09-2026'],
      ['MOV-00121','ENTRADA','SKU-TJ-004','ARM-CENTRAL',500,320,'17-09-2026'],
      ['MOV-00120','INVENTÁRIO','SKU-CC-001','ARM-CENTRAL',-8,4500,'16-09-2026'],
    ],
    contagens:[
      ['CNT-2026-09-01','ARM-CENTRAL','18-09-2026','RASCUNHO','EV'],
      ['CNT-2026-08-01','ARM-CENTRAL','31-08-2026','CONCLUÍDO','EV'],
      ['CNT-2026-08-02','ARM-BENGUELA','30-08-2026','CONCLUÍDO','EV'],
    ]
  },
  tesouraria:{
    bancos:[
      ['BAI-001','Banco BAI','0040 0000 1234 5678','AOA',18450000,'Activa'],
      ['BFA-002','Banco BFA','0006 0000 8765 4321','AOA',7320000,'Activa'],
      ['BIC-003','Banco BIC','0051 0000 5566 7788','USD',12400,'Activa'],
      ['STD-004','Standard Bank','0001 0000 9900 1122','EUR',3150,'Activa'],
    ],
    movimentos:[
      ['TRM-00421','INFLOW','BAI-001',850000,'AOA','invoice','18-09-2026','idem-a1b2'],
      ['TRM-00420','OUTFLOW','BAI-001',4300000,'AOA','manual','18-09-2026','—'],
      ['TRM-00419','INFLOW','BFA-002',3200000,'AOA','invoice','17-09-2026','idem-c3d4'],
      ['TRM-00418','OUTFLOW','BIC-003',2200,'USD','manual','17-09-2026','—'],
      ['TRM-00417','OUTFLOW','BAI-001',1180000,'AOA','manual','16-09-2026','—'],
    ],
    conciliacoes:[
      ['REC-2026-09','BAI-001','01-09-2026','30-09-2026','RASCUNHO',24,18],
      ['REC-2026-08','BAI-001','01-08-2026','31-08-2026','CONCILIADO',61,61],
      ['REC-2026-08','BFA-002','01-08-2026','31-08-2026','CONCILIADO',42,42],
    ],
    cambios:[
      ['USD','18-09-2026',912.45],['EUR','18-09-2026',988.20],
      ['USD','17-09-2026',911.80],['EUR','17-09-2026',987.50],['ZAR','17-09-2026',49.30],
    ]
  },
  activos:{
    lista:[
      ['FA-0001','Viatura Toyota Hilux','VIATURAS',18500000,12333333,6166667,'ACTIVO'],
      ['FA-0002','Empilhadora Manitou','EQUIPAMENTOS',9200000,5520000,3680000,'ACTIVO'],
      ['FA-0003','Computador Dell PowerEdge','INFORMÁTICA',2400000,1440000,960000,'ACTIVO'],
      ['FA-0004','Gerador Caterpillar 100kVA','EQUIPAMENTOS',14800000,4933333,9866667,'MANUTENÇÃO'],
      ['FA-0005','Mobiliário Escritório','MOBILIÁRIO',1850000,740000,1110000,'ACTIVO'],
      ['FA-0006','Viatura Ford Ranger','VIATURAS',22000000,22000000,0,'ALIENADO'],
    ],
    categorias:[
      ['VIATURAS','5 anos',20,'STRAIGHT_LINE'],
      ['EQUIPAMENTOS','10 anos',10,'STRAIGHT_LINE'],
      ['INFORMÁTICA','3 anos',33.33,'STRAIGHT_LINE'],
      ['MOBILIÁRIO','10 anos',10,'STRAIGHT_LINE'],
    ],
    depreciacoes:[
      ['DEP-2026-09-0001','FA-0001','Viatura Toyota Hilux',2026,9,308333.33,'CALCULATED'],
      ['DEP-2026-09-0002','FA-0002','Empilhadora Manitou',2026,9,76666.67,'CALCULATED'],
      ['DEP-2026-09-0003','FA-0003','Computador Dell PowerEdge',2026,9,66666.67,'CALCULATED'],
      ['DEP-2026-09-0004','FA-0005','Mobiliário Escritório',2026,9,15416.67,'CALCULATED'],
      ['DEP-2026-08-0001','FA-0001','Viatura Toyota Hilux',2026,8,308333.33,'POSTED'],
    ],
    manutencoes:[
      ['MNT-001','FA-0004','CORRECTIVA','OPEN',1240000,'Substituição de alternador'],
      ['MNT-002','FA-0001','PREVENTIVA','CLOSED',280000,'Revisão 40.000 km'],
      ['MNT-003','FA-0002','PREVENTIVA','CLOSED',190000,'Revisão hidráulica'],
    ]
  },
  fiscalidade:{
    config:['GERAL','5417896320','14%','Activa'],
    taxas:[
      ['IVA-NORMAL','IVA','14,00%','01-01-2026','—','ACTIVA'],
      ['IVA-REDUZIDO','IVA','5,00%','01-01-2026','—','ACTIVA'],
      ['IVA-ISENTO','IVA','0,00%','01-01-2026','—','ACTIVA'],
      ['RET-INSS','RETENÇÃO','3,00%','01-01-2026','—','ACTIVA'],
      ['RET-II','RETENÇÃO','6,50%','01-01-2026','—','ACTIVA'],
    ],
    periodos:[
      ['PER-2026-09','2026',9,'01-09-2026','30-09-2026','ABERTO'],
      ['PER-2026-08','2026',8,'01-08-2026','31-08-2026','FECHADO'],
      ['PER-2026-07','2026',7,'01-07-2026','31-07-2026','FECHADO'],
    ],
    obrigacoes:[
      ['OBR-2026-08-IVA','PER-2026-08','IVA-NORMAL',1180000,'VENCIDO','10-09-2026','FT2026-000250'],
      ['OBR-2026-08-II','PER-2026-08','RET-II',340000,'PAGO','10-09-2026','—'],
      ['OBR-2026-07-IVA','PER-2026-07','IVA-NORMAL',980000,'PAGO','10-08-2026','—'],
      ['OBR-2026-09-IVA','PER-2026-09','IVA-NORMAL',0,'PENDENTE','10-10-2026','—'],
    ]
  },
  crm:{
    leads:[
      ['L-001','Grupo Zahara','compras@zahara.ao','+244 923 111 222','WEBSITE','QUALIFICADO','Luanda'],
      ['L-002','Construtora Kwanza','info@ckwanza.ao','+244 923 333 444','REFERRAL','CONTACTADO','Luanda'],
      ['L-003','Hotel Presidente','geral@hp.ao','+244 923 555 666','WHATSAPP','NOVO','Luanda'],
      ['L-004','AgroBenguela','comercial@ab.ao','+244 923 777 888','EVENTO','QUALIFICADO','Benguela'],
      ['L-005','Farmacia Central','fc@farmacia.ao','+244 923 999 000','WEBSITE','PERDIDO','Huambo'],
    ],
    oportunidades:[
      {stage:'PROSPECÇÃO',items:[{t:'Fornecimento Hotel Presidente',v:8500000,p:15},{t:'Material AgroBenguela',v:12400000,p:20}]},
      {stage:'QUALIFICAÇÃO',items:[{t:'Expansão Zahara Retail',v:22000000,p:35}]},
      {stage:'PROPOSTA',items:[{t:'Obra Kwanza — Fase 1',v:45000000,p:55},{t:'Fornecimento Contínuo FC',v:3200000,p:50}]},
      {stage:'NEGOCIAÇÃO',items:[{t:'Contrato Anual AgroBenguela',v:68000000,p:75}]},
      {stage:'WON / LOST',items:[{t:'Expansão Benguela',v:18500000,p:100},{t:'Projeto Lubango',v:9200000,p:0}]},
    ],
    interacoes:[
      ['INT-001','Expansão Zahara Retail','EMAIL','OUT','Envio de proposta comercial revista','18-09-2026'],
      ['INT-002','Contrato Anual AgroBenguela','WHATSAPP','IN','Cliente pede desconto de 5%','17-09-2026'],
      ['INT-003','Obra Kwanza — Fase 1','REUNIÃO','OUT','Reunião técnica no estaleiro','16-09-2026'],
      ['INT-004','Fornecimento Hotel Presidente','TELEFONE','OUT','Follow-up inicial','15-09-2026'],
    ],
    comissoes:[
      ['COM-001','Consultor Mário','Expansão Benguela',925000,'PENDENTE'],
      ['COM-002','Parceiro Luso-Angola','Obra Kwanza Fase 1',1125000,'APROVADO'],
      ['COM-003','Consultor Mário','Projeto Lubango',0,'PAGO'],
    ]
  },
  documentos:{
    lista:[
      ['DOC-001','Contrato Sonangol 2026','CONTRATO','application/pdf','2,4 MB','8f3a2b19...','18-09-2026','INVOICE #284'],
      ['DOC-002','Comprovativo BAI Set/2026','COMPROVATIVO','application/pdf','340 KB','c2d4e6f8...','17-09-2026','PAYMENT #421'],
      ['DOC-003','Factura Refriango anulada','FACTURA','application/pdf','890 KB','a1b2c3d4...','16-09-2026','INVOICE #280'],
      ['DOC-004','Apólice Seguro Empresa','CONTRATO','application/pdf','5,1 MB','0d5b7e21...','10-09-2026','—'],
      ['DOC-005','Relatório Auditoria 2025','OUTRO','application/pdf','12,8 MB','e1f9a3c4...','05-09-2026','—'],
    ]
  },
  reporting:{
    agendados:[
      ['RPT-001','Relatório Financeiro Mensal','FINANCIAL','EXCEL','0 0 2 1 * *','MONTHLY','1','18-09-2026'],
      ['RPT-002','Vendas Semanal','SALES','PDF','0 8 * * 1','WEEKLY','1','16-09-2026'],
      ['RPT-003','Cash-Flow Diário','TREASURY','JSON','0 7 * * *','DAILY','1','18-09-2026'],
      ['RPT-004','Pipeline CRM','CRM','EXCEL','0 9 1 * *','MONTHLY','0','01-09-2026'],
    ],
    historico:[
      ['RUN-4821','Relatório Financeiro Mensal','COMPLETED','report-fin-2026-08.xlsx','18-09-2026 02:00'],
      ['RUN-4820','Vendas Semanal','COMPLETED','sales-w38.pdf','16-09-2026 08:00'],
      ['RUN-4819','Cash-Flow Diário','COMPLETED','cashflow-18-09.json','18-09-2026 07:00'],
      ['RUN-4818','Pipeline CRM','FAILED','—','01-09-2026 09:00'],
    ]
  },
  integracao:{
    eventos:[
      ['EVT-001','OPPORTUNITY_WON','CRM','OPPORTUNITY','123','PROCESSED','18-09-2026 14:22'],
      ['EVT-002','INVOICE_ISSUED','INVOICING','DOCUMENT','284','PROCESSED','18-09-2026 14:25'],
      ['EVT-003','PAYMENT_RECEIVED','TREASURY','MOVEMENT','421','PROCESSED','18-09-2026 15:02'],
      ['EVT-004','TAX_RECORD_CREATED','TAX','OBLIGATION','OBR-2026-08-IVA','PENDING','18-09-2026 15:05'],
      ['EVT-005','ASSET_DISPOSED','FIXED_ASSETS','ASSET','FA-0006','FAILED','15-09-2026 11:40'],
    ],
    fluxo:['Cliente','Oportunidade #123','Factura FT2026-000284','Obrigação IVA','Pagamento TRM-00421','Lançamento LAN-2026-000912','Balancete Set/2026','SAF-T 2026-08']
  },
  ia:{
    tools:[
      {n:'getSalesSummary',c:'INVOICING',d:'Resumo agregado de vendas por período',p:'INVOICING_READ'},
      {n:'getTrialBalance',c:'ACCOUNTING',d:'Balancete de verificação por exercício',p:'ACCOUNTING_READ'},
      {n:'getCashFlowForecast',c:'TREASURY',d:'Previsão de fluxo de caixa 30 dias',p:'TREASURY_READ'},
      {n:'getStockAlerts',c:'STOCK',d:'Rupturas e níveis mínimos de stock',p:'STOCK_READ'},
      {n:'getTaxObligations',c:'TAX',d:'Obrigações fiscais pendentes/vencidas',p:'TAX_READ'},
      {n:'getPipelineValue',c:'CRM',d:'Valor total do pipeline por etapa',p:'CRM_READ'},
      {n:'getAssetDepreciation',c:'FIXED_ASSETS',d:'Depreciação acumulada por activo',p:'FIXED_ASSETS_READ'},
      {n:'getAuditTrail',c:'INTEGRATION',d:'Rastreabilidade ponta-a-ponta de entidade',p:'INTEGRATION_READ'},
    ],
    knowledge:[
      ['KD-001','Regime IVA Angola — AGT v1.2','TAX','Lei 7/19','01-01-2026','ACTIVO'],
      ['KD-002','Plano Geral de Contabilidade (PGC)','ACCOUNTING','Decreto 82/01','01-01-2020','ACTIVO'],
      ['KD-003','Especificação SAF-T AO_1.01_01','FISCAL','AGT','01-06-2024','ACTIVO'],
      ['KD-004','Manual de Séries e Numeração AGT','INVOICING','AGT','01-01-2026','ACTIVO'],
      ['KD-005','Regras de Depreciação e Amortização','FIXED_ASSETS','Decreto 2/18','01-01-2024','ACTIVO'],
    ],
    providers:[
      ['DeepInfra','DeepSeek V3','Chat, Tool Calling, Streaming','AVAILABLE','580ms'],
      ['OpenAI','GPT-4o mini','Chat, Vision, Tool Calling','AVAILABLE','420ms'],
      ['Ollama Cloud','nomic-embed-text','Embeddings (RAG)','AVAILABLE','180ms'],
      ['Anthropic','Claude 3.5','Chat, Tool Calling','DEGRADED','—'],
    ]
  },
  admin:{
    empresas:[
      ['1','Kianda Trading Lda','5417896320','2026','Comércio Geral','Média','Luanda','ACTIVA'],
      ['2','Kianda Serviços SA','5417896321','2026','Serviços','Pequena','Luanda','ACTIVA'],
      ['3','Kianda Logística','5417896322','2025','Transportes','Média','Benguela','INACTIVA'],
    ],
    utilizadores:[
      ['U-001','Edivana Vunge','edivana@ortreport.ao','ADMIN','Kianda Trading Lda','Activo'],
      ['U-002','Mário Kiala','mario@ortreport.ao','TECHNICAL','Kianda Trading Lda','Activo'],
      ['U-003','Ana Sebastião','ana@ortreport.ao','USER','Kianda Trading Lda','Activo'],
      ['U-004','Paulo Neto','paulo@ortreport.ao','TECHNICAL','Kianda Serviços SA','Activo'],
      ['U-005','Rita Camões','rita@ortreport.ao','USER','Kianda Serviços SA','Inactivo'],
    ],
    roles:[
      ['ADMIN','Global','Sistema','22','Todos os módulos + DELETE/APPROVE'],
      ['TECHNICAL','Por empresa','Sistema','14','R/W/U excepto DELETE/APPROVE'],
      ['USER','Por empresa','Sistema','8','Apenas READ + Dashboard'],
      ['GESTOR_FINANCEIRO','Kianda Trading','Custom','11','Contabilidade, Tesouraria, Reporting'],
    ],
    auditoria:[
      ['LOG-9921','Edivana Vunge','INVOICE_ISSUED','invoicing_documents','284','18-09-2026 14:25','196.168.1.12'],
      ['LOG-9920','Mário Kiala','RELEASE_CONFIRMED','releases','912','18-09-2026 14:10','196.168.1.45'],
      ['LOG-9919','Edivana Vunge','PAYMENT_REGISTERED','treasury_movements','421','18-09-2026 15:02','196.168.1.12'],
      ['LOG-9918','Ana Sebastião','REPORT_EXPORTED','reporting_run_history','4820','18-09-2026 08:05','196.168.1.78'],
      ['LOG-9917','Sistema','SAFT_SUBMITTED','invoicing_saft_submissions','SAFT-2026-08','18-09-2026 02:00','—'],
    ]
  }
};

/* ============================================================
   NAVEGAÇÃO
   ============================================================ */
const MODULES = [
  {id:'dashboard', label:'Dashboard', icon:'fa-gauge-high', defaultSub:'geral',
   subs:[
     {id:'geral',label:'Visão Geral',icon:'fa-chart-pie'},
     {id:'financeiro',label:'Financeiro',icon:'fa-coins'},
     {id:'vendas',label:'Vendas',icon:'fa-cart-shopping'},
     {id:'alertas',label:'Alertas',icon:'fa-bell',badge:5},
   ]},
  {id:'contabilidade', label:'Contabilidade', icon:'fa-book', defaultSub:'plano',
   subs:[
     {id:'plano',label:'Plano de Contas',icon:'fa-sitemap'},
     {id:'lancamentos',label:'Lançamentos',icon:'fa-pen-to-square',badge:28},
     {id:'exercicios',label:'Exercícios',icon:'fa-calendar'},
     {id:'balancetes',label:'Balancetes',icon:'fa-scale-balanced',badge:1},
     {id:'analise',label:'Análise / Equilíbrio',icon:'fa-chart-line'},
   ]},
  {id:'facturacao', label:'Facturação', icon:'fa-file-invoice', defaultSub:'documentos',
   subs:[
     {id:'documentos',label:'Documentos',icon:'fa-file-lines'},
     {id:'clientes',label:'Clientes',icon:'fa-user-tie'},
     {id:'produtos',label:'Produtos',icon:'fa-box'},
     {id:'series',label:'Séries',icon:'fa-list-ol'},
     {id:'saft',label:'SAF-T',icon:'fa-shield-halved'},
   ]},
  {id:'stock', label:'Stock', icon:'fa-boxes-stacked', defaultSub:'saldos',
   subs:[
     {id:'armazens',label:'Armazéns',icon:'fa-warehouse'},
     {id:'saldos',label:'Saldos',icon:'fa-layer-group',badge:2},
     {id:'movimentos',label:'Movimentos',icon:'fa-right-left'},
     {id:'transferencias',label:'Transferências',icon:'fa-shuffle'},
     {id:'contagens',label:'Contagens',icon:'fa-clipboard-check'},
     {id:'valorizacao',label:'Valorização',icon:'fa-coins'},
   ]},
  {id:'tesouraria', label:'Tesouraria', icon:'fa-vault', defaultSub:'bancos',
   subs:[
     {id:'bancos',label:'Contas Bancárias',icon:'fa-building-columns'},
     {id:'movimentos',label:'Movimentos',icon:'fa-arrow-right-arrow-left'},
     {id:'conciliacao',label:'Conciliação',icon:'fa-check-double',badge:1},
     {id:'encargos',label:'Encargos',icon:'fa-file-invoice-dollar',badge:3},
     {id:'cambios',label:'Taxas de Câmbio',icon:'fa-money-bill-transfer'},
     {id:'cashflow',label:'Cash Flow',icon:'fa-chart-area'},
   ]},
  {id:'activos', label:'Activos Fixos', icon:'fa-industry', defaultSub:'lista',
   subs:[
     {id:'lista',label:'Activos',icon:'fa-list'},
     {id:'categorias',label:'Categorias',icon:'fa-tags'},
     {id:'depreciacoes',label:'Depreciações',icon:'fa-chart-line'},
     {id:'manutencoes',label:'Manutenções',icon:'fa-wrench',badge:1},
     {id:'alienacoes',label:'Alienações',icon:'fa-right-from-bracket'},
   ]},
  {id:'fiscalidade', label:'Fiscalidade', icon:'fa-scale-balanced', defaultSub:'obrigacoes',
   subs:[
     {id:'config',label:'Configuração',icon:'fa-gear'},
     {id:'taxas',label:'Códigos & Taxas',icon:'fa-percent'},
     {id:'periodos',label:'Períodos',icon:'fa-calendar-days'},
     {id:'obrigacoes',label:'Obrigações',icon:'fa-file-shield',badge:1},
     {id:'compliance',label:'Compliance',icon:'fa-clipboard-check'},
   ]},
  {id:'crm', label:'CRM', icon:'fa-handshake', defaultSub:'oportunidades',
   subs:[
     {id:'leads',label:'Leads',icon:'fa-user-plus'},
     {id:'oportunidades',label:'Oportunidades',icon:'fa-bullseye',badge:3},
     {id:'interacoes',label:'Interacções',icon:'fa-comments'},
     {id:'campanhas',label:'Campanhas',icon:'fa-bullhorn'},
     {id:'prescritores',label:'Prescritores',icon:'fa-user-check'},
     {id:'comissoes',label:'Comissões',icon:'fa-sack-dollar',badge:2},
     {id:'whatsapp',label:'WhatsApp',icon:'fa-whatsapp'},
   ]},
  {id:'reporting', label:'Reporting', icon:'fa-chart-column', defaultSub:'dashboards',
   subs:[
     {id:'dashboards',label:'Dashboards',icon:'fa-chart-pie'},
     {id:'relatorios',label:'Relatórios',icon:'fa-file-lines'},
     {id:'agendados',label:'Agendados',icon:'fa-clock'},
     {id:'exportacoes',label:'Exportações',icon:'fa-download'},
   ]},
  {id:'documentos', label:'Documentos', icon:'fa-folder-open', defaultSub:'lista',
   subs:[
     {id:'lista',label:'Biblioteca',icon:'fa-folder'},
     {id:'versoes',label:'Versões',icon:'fa-code-branch'},
   ]},
  {id:'integracao', label:'Integração', icon:'fa-link', defaultSub:'rastreio',
   subs:[
     {id:'rastreio',label:'Rastreabilidade',icon:'fa-diagram-project'},
     {id:'eventos',label:'Eventos',icon:'fa-bolt',badge:1},
     {id:'timeline',label:'Timeline',icon:'fa-timeline'},
   ]},
  {id:'ia', label:'IA Copilot', icon:'fa-wand-magic-sparkles', defaultSub:'workspace',
   subs:[
     {id:'workspace',label:'Workspace',icon:'fa-comments'},
     {id:'conhecimento',label:'Conhecimento',icon:'fa-book-open'},
     {id:'tools',label:'Ferramentas',icon:'fa-screwdriver-wrench'},
     {id:'providers',label:'Providers',icon:'fa-server'},
     {id:'usage',label:'Uso & Métricas',icon:'fa-chart-simple'},
     {id:'health',label:'Saúde',icon:'fa-heart-pulse'},
   ]},
  {id:'admin', label:'Administração', icon:'fa-gear', defaultSub:'utilizadores',
   subs:[
     {id:'empresas',label:'Empresas',icon:'fa-building'},
     {id:'utilizadores',label:'Utilizadores',icon:'fa-users'},
     {id:'roles',label:'Roles',icon:'fa-user-shield'},
     {id:'permissoes',label:'Permissões',icon:'fa-key'},
     {id:'sessoes',label:'Sessões',icon:'fa-desktop'},
     {id:'auditoria',label:'Auditoria',icon:'fa-clipboard-list'},
   ]},
];

/* ============================================================
   HELPERS
   ============================================================ */
const $ = s => document.querySelector(s);
const fmtKz = n => new Intl.NumberFormat('pt-PT',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)+' Kz';
const fmtN = n => new Intl.NumberFormat('pt-PT').format(n);
const badge = (t,type='gray') => `<span class="badge ${type}">${t}</span>`;
const STATUS_MAP = {
  'CONFIRMADO':'green','RASCUNHO':'amber','ANULADO':'red','CANCELADO':'gray','PAGO':'green','EMITIDO':'blue',
  'PROVISÓRIO':'amber','DEFINITIVO':'green','ABERTO':'blue','FECHADO':'gray',
  'ACTIVO':'green','ACTIVA':'green','Inactiva':'gray','Inactivo':'gray','INACTIVA':'gray',
  'OK':'green','RUPTURA':'red','BAIXO':'amber','CONCLUÍDO':'green','PENDENTE':'amber',
  'SUBMITTED':'green','PENDING':'amber','FAILED':'red','PROCESSED':'green',
  'ACTIVE':'green','OPEN':'amber','CLOSED':'gray','CALCULATED':'blue','POSTED':'green',
  'VENCIDO':'red','APROVADO':'blue','MANUTENÇÃO':'amber','ALIENADO':'red','COMPLETED':'green',
  'QUALIFICADO':'green','CONTACTADO':'blue','NOVO':'amber','PERDIDO':'red','Equilibrado':'green',
  'NEGOCIAÇÃO':'amber','PROPOSTA':'blue','PROSPECÇÃO':'gray','ADMIN':'red','TECHNICAL':'violet','USER':'blue',
  'Custom':'violet','Sistema':'gray','Global':'blue','INFLOW':'green','OUTFLOW':'red',
  'ENTRADA':'green','SAÍDA':'red','TRANSFERÊNCIA':'blue','INVENTÁRIO':'violet','NORMAL':'blue','RECTIFICAÇÃO':'violet',
  'FT':'blue','NC':'red','ND':'amber','FS':'violet','FR':'green','SC':'gray',
  'CENTRAL':'blue','PRINCIPAL':'violet','SECUNDÁRIO':'gray','MONTHLY':'blue','WEEKLY':'violet','DAILY':'amber',
  'EXCEL':'green','PDF':'red','JSON':'blue','CSV':'amber','IVA':'blue','RETENÇÃO':'violet','SELO':'amber',
  'CORRECTIVA':'red','PREVENTIVA':'green','EMAIL':'blue','WHATSAPP':'green','TELEFONE':'violet','REUNIÃO':'amber',
  'IN':'green','OUT':'blue','WEBSITE':'blue','REFERRAL':'green','EVENTO':'amber',
  'AVAILABLE':'green','DEGRADED':'amber','UNAVAILABLE':'red','MISCONFIGURED':'gray',
  'CONTRATO':'violet','COMPROVATIVO':'blue','FACTURA':'green','OUTRO':'gray',
};
const stBadge = (t,extra='') => `<span class="badge ${STATUS_MAP[t]||'gray'}">${extra?extra+' ':''}${t}</span>`;

function table(cols, rows, opts={}){
  const head = cols.map(c=>`<th>${c}</th>`).join('');
  const body = rows.length
    ? rows.map((r,i)=>`<tr ${opts.onclick?`class="clickable" onclick="${opts.onclick.replace('{i}',i)}"`:''} style="animation:fadeUp .35s var(--ease) backwards;animation-delay:${Math.min(i*0.02,0.25)}s">${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${cols.length}" style="text-align:center;padding:34px;color:var(--muted)">
        <i class="fa-regular fa-folder-open" style="font-size:22px;display:block;margin-bottom:8px;opacity:.4"></i>
        Sem registos
      </td></tr>`;
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function filterBar(placeholder, id){
  return `<div class="filter-bar">
    <div class="search-input">
      <i class="fa-solid fa-magnifying-glass"></i>
      <input type="text" id="${id}" placeholder="${placeholder}" oninput="filterTable('${id}')">
    </div>
    <button class="btn"><i class="fa-solid fa-filter"></i> Filtros</button>
    <button class="btn"><i class="fa-solid fa-download"></i> Exportar</button>
  </div>`;
}

window.filterTable = (id) => {
  const input = document.getElementById(id);
  if(!input) return;
  const q = input.value.toLowerCase();
  const card = input.closest('.card') || input.closest('.page-wrap');
  const tbl = card?.querySelector('tbody');
  if(!tbl) return;
  [...tbl.rows].forEach(tr=>{
    if(tr.cells.length === 1) return;
    tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
};

function kpiCard(k){
  const display = k.suffix===' Kz' ? fmtKz(k.value) : (k.suffix==='%' ? k.value.toFixed(1)+'%' : k.value);
  return `<div class="kpi ${k.cls||''}">
    <div class="icon"><i class="fa-solid ${k.icon}"></i></div>
    <div class="label">${k.label}</div>
    <div class="value">${display}</div>
    <div class="delta ${k.up?'up':'down'}">
      <i class="fa-solid ${k.up?'fa-arrow-trend-up':'fa-arrow-trend-down'}"></i> ${k.delta}
      <span style="color:var(--muted-2);font-weight:500">vs mês anterior</span>
    </div>
  </div>`;
}

function lineChart(series, labels, {w=760,h=230,fill=true}={}){
  const pad={t:18,r:18,b:28,l:50}, iw=w-pad.l-pad.r, ih=h-pad.t-pad.b;
  const all = series.flatMap(s=>s.data);
  const max = Math.max(...all)*1.15;
  const stepX = iw/(labels.length-1||1);
  let grid='';
  for(let i=0;i<=4;i++){
    const y = pad.t + (ih/4)*i;
    const val = max - (max/4)*i;
    grid += `<line x1="${pad.l}" y1="${y}" x2="${w-pad.r}" y2="${y}" stroke="var(--border)" stroke-width="1"/>
             <text x="${pad.l-9}" y="${y+4}" text-anchor="end" font-size="10" fill="var(--muted)">${(val/1e6).toFixed(1)}M</text>`;
  }
  const xLabels = labels.map((l,i)=>`<text x="${pad.l+i*stepX}" y="${h-8}" text-anchor="middle" font-size="10" fill="var(--muted)">${l}</text>`).join('');
  let paths='';
  series.forEach((s,si)=>{
    const pts = s.data.map((v,i)=>[pad.l+i*stepX, pad.t+ih-(v/max)*ih]);
    const d = pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
    if(fill){
      const area = `${d} L${pts[pts.length-1][0]},${pad.t+ih} L${pts[0][0]},${pad.t+ih} Z`;
      paths += `<path d="${area}" fill="${s.color}" opacity="0.09"/>`;
    }
    paths += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2000" stroke-dashoffset="2000">
      <animate attributeName="stroke-dashoffset" from="2000" to="0" dur="1.1s" begin="${si*0.15}s" fill="freeze"/>
    </path>`;
    pts.forEach((p,i)=>{
      paths += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--surface)" stroke="${s.color}" stroke-width="2" opacity="0">
        <animate attributeName="opacity" from="0" to="1" dur="0.3s" begin="${si*0.15+0.9+i*0.05}s" fill="freeze"/>
      </circle>`;
    });
  });
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto">${grid}${xLabels}${paths}</svg>`;
}

function barChart(data, {w=420,h=230}={}){
  const pad={t:18,r:14,b:52,l:42}, iw=w-pad.l-pad.r, ih=h-pad.t-pad.b;
  const max = Math.max(...data.map(d=>d.value))*1.18;
  const bw = iw/data.length*0.55, gap = iw/data.length;
  let bars='', labels='', grid='';
  for(let i=0;i<=4;i++){
    const y=pad.t+(ih/4)*i, val=max-(max/4)*i;
    grid += `<line x1="${pad.l}" y1="${y}" x2="${w-pad.r}" y2="${y}" stroke="var(--border)"/>`;
    if(i%2===0) grid += `<text x="${pad.l-8}" y="${y+4}" text-anchor="end" font-size="10" fill="var(--muted)">${Math.round(val)}</text>`;
  }
  data.forEach((d,i)=>{
    const bh = (d.value/max)*ih;
    const x = pad.l + i*gap + (gap-bw)/2;
    const y = pad.t+ih-bh;
    bars += `<rect x="${x}" y="${pad.t+ih}" width="${bw}" height="0" rx="5" fill="${d.color}">
      <animate attributeName="y" from="${pad.t+ih}" to="${y}" dur="0.7s" begin="${i*0.08}s" fill="freeze"/>
      <animate attributeName="height" from="0" to="${bh}" dur="0.7s" begin="${i*0.08}s" fill="freeze"/>
    </rect>`;
    bars += `<text x="${x+bw/2}" y="${y-6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ink)" opacity="0">
      <animate attributeName="opacity" from="0" to="1" dur="0.3s" begin="${i*0.08+0.6}s" fill="freeze"/>
      ${d.value}
    </text>`;
    labels += `<text x="${x+bw/2}" y="${h-14}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${d.label}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto">${grid}${bars}${labels}</svg>`;
}

/* ============================================================
   TOAST / MODAL
   ============================================================ */
function showToast(type, title, msg, duration=4200){
  const icons = {success:'fa-circle-check',error:'fa-circle-xmark',warning:'fa-triangle-exclamation',info:'fa-circle-info'};
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `
    <div class="t-icon"><i class="fa-solid ${icons[type]}"></i></div>
    <div class="t-body"><div class="t-title">${title}</div><div class="t-msg">${msg}</div></div>
    <button class="modal-close" style="width:24px;height:24px;font-size:11px" onclick="this.parentElement.remove()"><i class="fa-solid fa-xmark"></i></button>
  `;
  $('#toastContainer').appendChild(el);
  setTimeout(()=>{el.classList.add('closing');setTimeout(()=>el.remove(),300)},duration);
}
window.showToast = showToast;

function openModal({title, icon='fa-circle-info', body, footer, size=''}){
  closeModal(true);
  const el = document.createElement('div');
  el.className = 'modal-backdrop';
  el.innerHTML = `
    <div class="modal ${size}">
      <div class="modal-head">
        <h3><i class="fa-solid ${icon}"></i> ${title}</h3>
        <button class="modal-close" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="modal-body">${body}</div>
      ${footer?`<div class="modal-foot">${footer}</div>`:''}
    </div>`;
  el.addEventListener('click', e=>{ if(e.target===el) closeModal(); });
  $('#modalRoot').appendChild(el);
}
window.openModal = openModal;

function closeModal(instant=false){
  const el = $('#modalRoot .modal-backdrop');
  if(!el) return;
  if(instant){ el.remove(); return; }
  el.classList.add('closing');
  setTimeout(()=>el.remove(),220);
}
window.closeModal = closeModal;

function confirmDialog({title, msg, type='info', confirmText='Confirmar', onConfirm}){
  const icons = {info:'fa-circle-info',warn:'fa-triangle-exclamation',danger:'fa-triangle-exclamation'};
  openModal({
    title, icon:icons[type], size:'small',
    body:`<div style="text-align:center;padding:8px 0 4px">
      <div class="confirm-icon ${type}"><i class="fa-solid ${icons[type]}"></i></div>
      <p style="color:var(--muted);font-size:13.5px;line-height:1.6">${msg}</p>
    </div>`,
    footer:`<button class="btn" onclick="closeModal()">Cancelar</button>
      <button class="btn ${type==='danger'?'danger':'primary'}" id="cfmBtn">${confirmText}</button>`
  });
  setTimeout(()=>{
    const b = document.getElementById('cfmBtn');
    if(b) b.onclick = ()=>{ closeModal(); onConfirm && onConfirm(); };
  },50);
}
window.confirmDialog = confirmDialog;

/* ============================================================
   VIEWS (suficientes para demonstração)
   ============================================================ */
const V = {};

V['dashboard:geral'] = () => `
  <div class="kpis">${DB.dashboard.kpis.map(kpiCard).join('')}</div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-chart-line"></i> Receita vs Despesa — 2026</h3>
      <span class="hint">Valores em milhões Kz</span>
    </div>
    ${lineChart([
      {name:'Receita', color:'#1B75BB', data:DB.dashboard.receita},
      {name:'Despesa', color:'#EF4444', data:DB.dashboard.despesa},
    ], DB.dashboard.meses)}
    <div class="legend">
      <span><i style="background:#1B75BB"></i> Receita</span>
      <span><i style="background:#EF4444"></i> Despesa</span>
    </div>
  </div>
  <div class="grid-2">
    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-clock-rotate-left"></i> Actividade Recente</h3></div>
      <div class="table-wrap"><table><tbody>
        ${DB.dashboard.atividade.map(a=>`<tr>
          <td style="width:34px"><span class="badge ${a[3]==='green'?'green':a[3]==='red'?'red':a[3]==='violet'?'violet':a[3]==='gray'?'gray':'blue'}" style="padding:3px 7px"><i class="fa-solid fa-circle"></i></span></td>
          <td><b>${a[0]}</b><div class="mini" style="margin-top:3px">${a[1]}</div></td>
          <td style="text-align:right" class="mini">${a[2]}</td>
        </tr>`).join('')}
      </tbody></table></div>
    </div>
    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-bolt"></i> Atalhos Rápidos</h3></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        ${[
          ['fa-file-circle-plus','Nova Factura','facturacao','documentos'],
          ['fa-pen-to-square','Novo Lançamento','contabilidade','lancamentos'],
          ['fa-money-bill-transfer','Movimento Tesouraria','tesouraria','movimentos'],
          ['fa-user-plus','Novo Lead','crm','leads'],
          ['fa-boxes-stacked','Entrada de Stock','stock','movimentos'],
          ['fa-clock','Agendar Relatório','reporting','agendados'],
        ].map(a=>`<button class="btn" onclick="navigate('${a[2]}','${a[3]}')" style="justify-content:flex-start;padding:14px">
          <i class="fa-solid ${a[0]}" style="color:var(--blue)"></i> ${a[1]}
        </button>`).join('')}
      </div>
    </div>
  </div>
`;

V['dashboard:financeiro'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-sack-dollar"></i></div><div class="label">Receita</div><div class="value">48.250.000 Kz</div><div class="delta up"><i class="fa-solid fa-arrow-trend-up"></i> +12,4%</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-receipt"></i></div><div class="label">Despesas</div><div class="value">29.870.000 Kz</div><div class="delta down"><i class="fa-solid fa-arrow-trend-up"></i> +4,1%</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-wallet"></i></div><div class="label">Fluxo de Caixa 30d</div><div class="value">3.820.000 Kz</div><div class="delta up"><i class="fa-solid fa-arrow-trend-up"></i> +8,7%</div></div>
    <div class="kpi v"><div class="icon"><i class="fa-solid fa-file-invoice-dollar"></i></div><div class="label">Contas a Receber</div><div class="value">12.460.000 Kz</div><div class="delta up"><i class="fa-solid fa-arrow-trend-down"></i> -3,2%</div></div>
  </div>
  <div class="grid-2">
    <div class="card"><div class="card-head"><h3><i class="fa-solid fa-chart-column"></i> Receita Mensal</h3></div>
      ${lineChart([{name:'Receita', color:'#1B75BB', data:DB.dashboard.receita}], DB.dashboard.meses, {w:520,h:220})}
    </div>
    <div class="card"><div class="card-head"><h3><i class="fa-solid fa-chart-simple"></i> Despesa por Categoria</h3></div>
      ${barChart([
        {label:'CMV',value:22,color:'#1B75BB'},
        {label:'Salários',value:14,color:'#10B981'},
        {label:'Renda',value:6,color:'#F59E0B'},
        {label:'Utilidades',value:4,color:'#8B5CF6'},
        {label:'Outros',value:3,color:'#EF4444'},
      ],{w:520,h:220})}
    </div>
  </div>
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-scale-balanced"></i> Indicadores Chave</h3></div>
    ${table(['Indicador','Valor','Variação','Tendência'],[
      ['Margem Bruta','38,1%','+2,3pp',badge('Subiu','green')],
      ['Margem Operacional','22,4%','+1,1pp',badge('Subiu','green')],
      ['ROE','18,9%','-0,4pp',badge('Desceu','red')],
      ['Endividamento','34,2%','-2,0pp',badge('Desceu','green')],
      ['Liquidez Corrente','2,14','+0,08',badge('Subiu','green')],
    ])}
  </div>
`;

V['dashboard:vendas'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-cart-shopping"></i></div><div class="label">Total Vendido</div><div class="value">48.250.000 Kz</div><div class="delta up"><i class="fa-solid fa-arrow-trend-up"></i> +12,4%</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Facturas Pagas</div><div class="value">198</div><div class="delta up"><i class="fa-solid fa-arrow-trend-up"></i> +8</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-hourglass-half"></i></div><div class="label">Por Receber</div><div class="value">12.460.000 Kz</div><div class="delta neutral"><i class="fa-solid fa-minus"></i> estável</div></div>
    <div class="kpi r"><div class="icon"><i class="fa-solid fa-ban"></i></div><div class="label">Anuladas</div><div class="value">11</div><div class="delta down"><i class="fa-solid fa-arrow-trend-down"></i> -3</div></div>
  </div>
  <div class="grid-2">
    <div class="card"><div class="card-head"><h3><i class="fa-solid fa-chart-pie"></i> Facturas por Estado</h3></div>
      ${barChart(DB.dashboard.statusVendas,{w:480,h:230})}
    </div>
    <div class="card"><div class="card-head"><h3><i class="fa-solid fa-trophy"></i> Top Clientes</h3></div>
      ${table(['Cliente','Facturado','Nº Docs'],[
        ['Sonangol EP','18.420.000 Kz','14'],
        ['Banco BAI','12.400.000 Kz','9'],
        ['Unitel SA','8.750.000 Kz','22'],
        ['Angola Cables','5.120.000 Kz','7'],
        ['Refriango','3.560.000 Kz','11'],
      ])}
    </div>
  </div>
`;

V['dashboard:alertas'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-bell"></i> Alertas Activos (${DB.dashboard.alertas.length})</h3>
      <span class="hint"><i class="fa-solid fa-circle" style="font-size:6px;color:var(--green);animation:pulse 2s infinite"></i> Actualizado agora</span>
    </div>
    ${DB.dashboard.alertas.map(a=>`
      <div class="alert-item" onclick="navigate('${a.nav[0]}','${a.nav[1]}')">
        <div class="ai-icon ${a.tipo}"><i class="fa-solid ${a.icon}"></i></div>
        <div style="flex:1">
          <h4>${a.titulo}</h4>
          <p>${a.desc}</p>
          <div class="time"><i class="fa-regular fa-clock"></i> ${a.tempo}</div>
        </div>
        <button class="btn ghost" style="padding:7px 11px"><i class="fa-solid fa-arrow-right"></i></button>
      </div>`).join('')}
  </div>
`;

V['contabilidade:plano'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-sitemap"></i></div><div class="label">Total de Contas</div><div class="value">142</div><div class="delta neutral">plano PGC Angola</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Contas Activas</div><div class="value">138</div><div class="delta up"><i class="fa-solid fa-check"></i> 97,2%</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="label">Sem Movimento</div><div class="value">31</div><div class="delta neutral">últimos 90 dias</div></div>
    <div class="kpi v"><div class="icon"><i class="fa-solid fa-layer-group"></i></div><div class="label">Classes</div><div class="value">8</div><div class="delta neutral">1 a 8</div></div>
  </div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-sitemap"></i> Plano de Contas</h3>
      <button class="btn primary" onclick="openNovaConta()"><i class="fa-solid fa-plus"></i> Nova Conta</button>
    </div>
    ${filterBar('Pesquisar por código ou designação...','fc-plano')}
    ${table(['Código','Designação','Classe','Tipo','Saldo Normal','Saldo Actual'],[
      ...DB.contabilidade.contas.map(c=>[
        `<b>${c[0]}</b>`, c[1], c[2], stBadge(c[3]), c[4], `<b>${c[5]} Kz</b>`
      ])
    ],{onclick:"openContaDetalhe({i})"})}
  </div>
`;

window.openNovaConta = () => {
  openModal({
    title:'Nova Conta Contabilística', icon:'fa-plus',
    body:`
      <div class="form-row"><div class="form-group"><label>Código <span class="req">*</span></label><input placeholder="ex: 45"></div>
      <div class="form-group"><label>Classe <span class="req">*</span></label><select><option>1 - Meios Fixos e Investimentos</option><option>2 - Existências</option><option>3 - Terceiros</option><option>4 - Meios Monetários</option><option>5 - Capital</option><option>6 - Proveitos</option><option>7 - Custos</option><option>8 - Resultados</option></select></div></div>
      <div class="form-row single"><div class="form-group"><label>Designação <span class="req">*</span></label><input placeholder="ex: Depósitos a Prazo"></div></div>
      <div class="form-row">
        <div class="form-group"><label>Tipo <span class="req">*</span></label><select><option>ACTIVO</option><option>PASSIVO</option><option>CAPITAL</option><option>RECEITA</option><option>DESPESA</option></select></div>
        <div class="form-group"><label>Saldo Normal <span class="req">*</span></label><select><option>DEBIT</option><option>CREDIT</option></select></div>
      </div>`,
    footer:`<button class="btn" onclick="closeModal()">Cancelar</button>
      <button class="btn primary" onclick="closeModal();showToast('success','Conta criada','Nova conta registada no plano PGC com sucesso.')"><i class="fa-solid fa-check"></i> Criar Conta</button>`
  });
};

window.openContaDetalhe = (i) => {
  const c = DB.contabilidade.contas[i];
  openModal({
    title:`Conta ${c[0]}`, icon:'fa-sitemap', size:'wide',
    body:`
      <div class="detail-grid">
        <div class="detail-item"><div class="mini">Código</div><b>${c[0]}</b></div>
        <div class="detail-item"><div class="mini">Designação</div><b>${c[1]}</b></div>
        <div class="detail-item"><div class="mini">Classe</div><b>${c[2]}</b></div>
        <div class="detail-item"><div class="mini">Tipo</div>${stBadge(c[3])}</div>
        <div class="detail-item"><div class="mini">Saldo Normal</div><b>${c[4]}</b></div>
        <div class="detail-item"><div class="mini">Saldo Actual</div><b style="color:var(--blue);font-size:16px">${c[5]} Kz</b></div>
      </div>`,
    footer:`<button class="btn" onclick="closeModal()">Fechar</button>
      <button class="btn primary" onclick="showToast('info','A editar','Modo de edição activado.')"><i class="fa-solid fa-pen"></i> Editar</button>`
  });
};

V['contabilidade:lancamentos'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-pen-to-square"></i></div><div class="label">Lançamentos</div><div class="value">912</div><div class="delta neutral">exercício 2026</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-check-double"></i></div><div class="label">Confirmados</div><div class="value">878</div><div class="delta up">+24 este mês</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-pencil"></i></div><div class="label">Rascunhos</div><div class="value">28</div><div class="delta neutral">a aguardar</div></div>
    <div class="kpi r"><div class="icon"><i class="fa-solid fa-rotate-left"></i></div><div class="label">Rectificações</div><div class="value">6</div><div class="delta down">anulações</div></div>
  </div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-list"></i> Lançamentos</h3>
      <div style="display:flex;gap:8px">
        <button class="btn" onclick="showToast('info','Exportação','Ficheiro CSV a ser gerado...')"><i class="fa-solid fa-download"></i> Exportar</button>
        <button class="btn primary" onclick="openNovoLancamento()"><i class="fa-solid fa-plus"></i> Novo</button>
      </div>
    </div>
    ${filterBar('Pesquisar lançamento...','fc-lanc')}
    ${table(['Nº','Data','Descrição','Tipo','Débito','Crédito','Estado'],[
      ...DB.contabilidade.lancamentos.map(l=>[
        `<b>${l[0]}</b>`, l[1], l[2], stBadge(l[3]), fmtKz(l[4]), fmtKz(l[5]), stBadge(l[6])
      ])
    ],{onclick:"openLancamentoDetalhe({i})"})}
  </div>
`;

window.openNovoLancamento = () => {
  openModal({
    title:'Novo Lançamento Contabilístico', icon:'fa-pen-to-square', size:'wide',
    body:`
      <div class="form-row three">
        <div class="form-group"><label>Data Documento <span class="req">*</span></label><input type="date" value="2026-09-19"></div>
        <div class="form-group"><label>Tipo Lançamento</label><select><option>NORMAL</option><option>OPENING</option><option>CLOSING</option></select></div>
        <div class="form-group"><label>Diário</label><select><option>Caixa</option><option>Banco</option><option>Operações Diversas</option></select></div>
      </div>
      <div class="form-row single"><div class="form-group"><label>Descrição <span class="req">*</span></label><input placeholder="ex: Venda a dinheiro FT2026-000284"></div></div>
      <div class="card" style="box-shadow:none;border:1px solid var(--border);margin-top:8px">
        <div class="card-head"><h3><i class="fa-solid fa-list-ol"></i> Linhas</h3>
          <button class="btn primary sm" onclick="showToast('info','Linha','Nova linha adicionada ao lançamento.')"><i class="fa-solid fa-plus"></i> Adicionar</button>
        </div>
        ${table(['Conta','Descrição','Débito','Crédito'],[
          ['<span class="code">11 - Caixa</span>','Venda a dinheiro','9.120.000','—'],
          ['<span class="code">61 - Vendas</span>','Venda a dinheiro','—','9.120.000'],
        ])}
        <div style="display:flex;justify-content:space-between;margin-top:14px;padding-top:14px;border-top:1px solid var(--border);font-size:13px;flex-wrap:wrap;gap:10px">
          <span>Total Débito: <b style="color:var(--blue)">9.120.000 Kz</b></span>
          <span>Total Crédito: <b style="color:var(--blue)">9.120.000 Kz</b></span>
          <span class="badge green"><i class="fa-solid fa-check"></i> Equilibrado</span>
        </div>
      </div>`,
    footer:`<button class="btn" onclick="closeModal()">Cancelar</button>
      <button class="btn" onclick="closeModal();showToast('info','Rascunho','Lançamento guardado como rascunho.')">Guardar Rascunho</button>
      <button class="btn primary" onclick="closeModal();showToast('success','Confirmado','Lançamento confirmado. Job QUEUED em RabbitMQ.')"><i class="fa-solid fa-check"></i> Confirmar</button>`
  });
};

window.openLancamentoDetalhe = (i) => {
  const l = DB.contabilidade.lancamentos[i];
  openModal({
    title:l[0], icon:'fa-pen-to-square', size:'wide',
    body:`
      <div class="detail-grid">
        <div class="detail-item"><div class="mini">Data</div><b>${l[1]}</b></div>
        <div class="detail-item"><div class="mini">Tipo</div>${stBadge(l[3])}</div>
        <div class="detail-item"><div class="mini">Estado</div>${stBadge(l[6])}</div>
        <div class="detail-item"><div class="mini">Total Débito</div><b>${fmtKz(l[4])}</b></div>
        <div class="detail-item"><div class="mini">Total Crédito</div><b>${fmtKz(l[5])}</b></div>
      </div>
      <p style="color:var(--muted);font-size:13px;margin-bottom:16px"><b>Descrição:</b> ${l[2]}</p>
      <div style="padding:14px;background:var(--green-soft);border-radius:11px;display:flex;align-items:center;gap:11px;font-size:13px;color:var(--green-ink);font-weight:600">
        <i class="fa-solid fa-circle-check"></i> Partida dobrada equilibrada
      </div>`,
    footer:`<button class="btn" onclick="closeModal()">Fechar</button>
      ${l[6]==='RASCUNHO'?`<button class="btn primary" onclick="closeModal();showToast('success','Confirmado','Lançamento ${l[0]} confirmado.')"><i class="fa-solid fa-check"></i> Confirmar</button>`:''}
      ${l[6]==='CONFIRMADO'?`<button class="btn danger" onclick="closeModal();confirmDialog({title:'Anular Lançamento',msg:'Esta acção cria uma rectificação com débito e crédito invertidos. Continuar?',type:'warn',confirmText:'Anular',onConfirm:()=>showToast('success','Anulado','Rectificação criada automaticamente.')})"><i class="fa-solid fa-ban"></i> Anular</button>`:''}`
  });
};

V['contabilidade:exercicios'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-calendar"></i> Exercícios Fiscais</h3>
      <button class="btn primary" onclick="showToast('info','Novo Exercício','Formulário de criação aberto.')"><i class="fa-solid fa-plus"></i> Novo Exercício</button>
    </div>
    ${table(['Ano','Início','Fim','Estado','Aceita Lançamentos','Acções'],[
      ...DB.contabilidade.exercicios.map(e=>[
        `<b>${e[0]}</b>`, e[1], e[2], stBadge(e[3]),
        e[4]==='Sim'?badge('Sim','green'):badge('Não','gray'),
        e[3]==='ABERTO'
          ? `<button class="btn danger sm" onclick="event.stopPropagation();confirmDialog({title:'Fechar Exercício',msg:'Fechar exercício ${e[0]}? Todos os lançamentos em rascunho devem estar confirmados.',type:'warn',confirmText:'Fechar',onConfirm:()=>showToast('success','Fechado','Exercício ${e[0]} fechado.')})"><i class="fa-solid fa-lock"></i> Fechar</button>`
          : `<button class="btn sm" onclick="event.stopPropagation();showToast('info','Detalhes','Exercício fechado — apenas leitura.')"><i class="fa-solid fa-eye"></i> Ver</button>`
      ])
    ])}
  </div>
`;

V['contabilidade:balancetes'] = () => `
  <div class="grid-3">
    <div class="card" style="text-align:center"><div class="mini">Total Débito</div><div style="font-size:22px;font-weight:800;color:var(--blue);margin-top:6px">2.140.000 Kz</div></div>
    <div class="card" style="text-align:center"><div class="mini">Total Crédito</div><div style="font-size:22px;font-weight:800;color:var(--blue);margin-top:6px">2.140.000 Kz</div></div>
    <div class="card" style="text-align:center"><div class="mini">Equilíbrio</div><div style="font-size:22px;font-weight:800;color:var(--green);margin-top:6px"><i class="fa-solid fa-circle-check"></i> OK</div></div>
  </div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-scale-balanced"></i> Balancetes</h3>
      <button class="btn primary" onclick="showToast('info','Gerar','Balancete a ser gerado...')"><i class="fa-solid fa-play"></i> Gerar Balancete</button>
    </div>
    ${table(['Código','Período','Estado','Equilíbrio','Gerado Por','Débito','Crédito'],[
      ...DB.contabilidade.balancetes.map(b=>[
        `<b>${b[0]}</b>`, b[1], stBadge(b[2]), badge(b[3],'green'), b[4],
        `<b>${fmtKz(b[5])}</b>`, `<b>${fmtKz(b[6])}</b>`
      ])
    ])}
  </div>
`;

V['contabilidade:analise'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-arrow-trend-up"></i></div><div class="label">Activo Total</div><div class="value">75.600.000 Kz</div><div class="delta up">+5,2%</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-arrow-trend-down"></i></div><div class="label">Passivo Total</div><div class="value">32.100.000 Kz</div><div class="delta down">+2,1%</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-scale-balanced"></i></div><div class="label">Capital Próprio</div><div class="value">43.500.000 Kz</div><div class="delta up">+7,4%</div></div>
    <div class="kpi v"><div class="icon"><i class="fa-solid fa-percent"></i></div><div class="label">Autonomia Financeira</div><div class="value">57,5%</div><div class="delta up">saudável</div></div>
  </div>
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-chart-line"></i> Balanço Analítico</h3></div>
    ${barChart([
      {label:'Activo',value:75.6,color:'#1B75BB'},
      {label:'Passivo',value:32.1,color:'#EF4444'},
      {label:'Capital',value:43.5,color:'#10B981'},
    ],{w:520,h:230})}
  </div>
`;

/* ============================================================
   FACTURAÇÃO
   ============================================================ */
V['facturacao:documentos'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-file-invoice"></i></div><div class="label">Documentos Emitidos</div><div class="value">284</div><div class="delta up"><i class="fa-solid fa-arrow-trend-up"></i> +18 este mês</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Total Liquidado</div><div class="value">32.480.000 Kz</div><div class="delta up">68,4% do total</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-hourglass-half"></i></div><div class="label">Pendente</div><div class="value">12.460.000 Kz</div><div class="delta neutral">41 documentos</div></div>
    <div class="kpi r"><div class="icon"><i class="fa-solid fa-ban"></i></div><div class="label">Anulados</div><div class="value">11</div><div class="delta down">-3 vs mês anterior</div></div>
  </div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-file-lines"></i> Documentos Fiscais</h3>
      <button class="btn primary" onclick="showToast('info','Nova Factura','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova Factura</button>
    </div>
    ${filterBar('Pesquisar por nº, cliente ou hash...','fc-doc')}
    ${table(['Nº Documento','Tipo','Cliente','Data','Subtotal','IVA','Total','Hash','Estado'],[
      ...DB.facturacao.documentos.map(d=>[
        `<b>${d[0]}</b>`, stBadge(d[1]), d[2], d[3],
        fmtKz(d[4]), fmtKz(d[5]), `<b>${fmtKz(d[6])}</b>`,
        `<span class="hash" title="Cadeia SHA-256">${d[7]}</span>`,
        stBadge(d[8])
      ])
    ])}
  </div>
`;

V['facturacao:clientes'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-user-tie"></i> Clientes</h3>
      <button class="btn primary" onclick="showToast('info','Novo Cliente','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Novo Cliente</button>
    </div>
    ${filterBar('Pesquisar cliente por nome ou NIF...','fc-cli')}
    ${table(['Nome','NIF','Província','Email','Telefone','Prazo','Limite de Crédito'],[
      ...DB.facturacao.clientes.map(c=>[
        `<b>${c[0]}</b>`, `<span class="code">${c[1]}</span>`, c[2], c[3], c[4], c[5], fmtKz(c[6])
      ])
    ])}
  </div>
`;

V['facturacao:produtos'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-box"></i> Produtos & Serviços</h3>
      <button class="btn primary" onclick="showToast('info','Novo Produto','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Novo Produto</button>
    </div>
    ${filterBar('Pesquisar por SKU ou designação...','fc-prod')}
    ${table(['SKU','Designação','Preço Unitário','Taxa IVA','Controla Stock'],[
      ...DB.facturacao.produtos.map(p=>[
        `<span class="code">${p[0]}</span>`, `<b>${p[1]}</b>`,
        fmtKz(p[2]), `<span class="badge blue">${p[3]}%</span>`,
        p[4]?badge('Sim','green'):badge('Não','gray')
      ])
    ])}
  </div>
`;

V['facturacao:series'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-list-ol"></i> Séries de Numeração</h3>
      <button class="btn primary" onclick="showToast('info','Nova Série','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova Série</button>
    </div>
    ${table(['Tipo','Prefixo','Último Nº','Estado'],[
      ...DB.facturacao.series.map(s=>[
        stBadge(s[0]), `<b>${s[1]}</b>`, s[2], stBadge(s[3])
      ])
    ])}
  </div>
`;

V['facturacao:saft'] = () => `
  <div class="kpis">
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-shield-halved"></i></div><div class="label">Submetidos</div><div class="value">3</div><div class="delta up">100% aceite AGT</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-hourglass-half"></i></div><div class="label">Pendentes</div><div class="value">1</div><div class="delta neutral">próximo ciclo</div></div>
    <div class="kpi r"><div class="icon"><i class="fa-solid fa-xmark"></i></div><div class="label">Falhados</div><div class="value">0</div><div class="delta up">sem erros</div></div>
  </div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-shield-halved"></i> Submissões SAF-T</h3>
      <button class="btn primary" onclick="showToast('success','Submetido','SAF-T enviado à AGT.')"><i class="fa-solid fa-paper-plane"></i> Submeter AGT</button>
    </div>
    ${table(['ID','Período','Tipo','Estado','Hash','Gerado em'],[
      ...DB.facturacao.saft.map(s=>[
        `<b>${s[0]}</b>`, s[1], stBadge(s[2]==='FACTURAÇÃO'?'FT':'SC', s[2]), stBadge(s[3]),
        `<span class="hash">${s[4]}</span>`, s[5]
      ])
    ])}
  </div>
`;

/* ============================================================
   STOCK
   ============================================================ */
V['stock:armazens'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-warehouse"></i> Armazéns</h3>
      <button class="btn primary" onclick="showToast('info','Novo Armazém','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Novo Armazém</button>
    </div>
    ${table(['Código','Nome','Tipo','Localização','Estado'],[
      ...DB.stock.armazens.map(a=>[
        `<span class="code">${a[0]}</span>`, `<b>${a[1]}</b>`, stBadge(a[2]), a[3], stBadge(a[4])
      ])
    ])}
  </div>
`;

V['stock:saldos'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-layer-group"></i></div><div class="label">SKUs Activos</div><div class="value">184</div><div class="delta neutral">em 3 armazéns</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="label">Stock Baixo</div><div class="value">7</div><div class="delta down">requer reposição</div></div>
    <div class="kpi r"><div class="icon"><i class="fa-solid fa-box-open"></i></div><div class="label">Em Ruptura</div><div class="value">2</div><div class="delta down">crítico</div></div>
    <div class="kpi v"><div class="icon"><i class="fa-solid fa-coins"></i></div><div class="label">Valorização Total</div><div class="value">9.320.000 Kz</div><div class="delta neutral">método FIFO</div></div>
  </div>
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-layer-group"></i> Saldos de Stock</h3></div>
    ${filterBar('Pesquisar produto ou armazém...','fc-stk')}
    ${table(['SKU','Produto','Armazém','Qtd','Custo Médio','Estado'],[
      ...DB.stock.saldos.map(s=>[
        `<span class="code">${s[0]}</span>`, `<b>${s[1]}</b>`, s[2], `<b>${fmtN(s[3])}</b>`, fmtKz(s[4]), stBadge(s[5])
      ])
    ])}
  </div>
`;

V['stock:movimentos'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-right-left"></i> Movimentos de Stock</h3>
      <button class="btn primary" onclick="showToast('info','Novo Movimento','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Registar</button>
    </div>
    ${table(['Nº','Tipo','SKU','Armazém','Quantidade','Custo Unitário','Data'],[
      ...DB.stock.movimentos.map(m=>[
        `<b>${m[0]}</b>`, stBadge(m[1]), `<span class="code">${m[2]}</span>`, m[3],
        `<b>${fmtN(m[4])}</b>`, fmtKz(m[5]), m[6]
      ])
    ])}
  </div>
`;

V['stock:transferencias'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-shuffle"></i> Transferências entre Armazéns</h3>
      <button class="btn primary" onclick="showToast('info','Nova Transferência','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova</button>
    </div>
    ${table(['Nº','Origem','Destino','SKU','Qtd','Status','Data'],[
      ['TRF-0012','ARM-CENTRAL','ARM-HUILA','SKU-FR-002','50',stBadge('PENDENTE'),'18-09-2026'],
      ['TRF-0011','ARM-CENTRAL','ARM-BENGUELA','SKU-AR-003','30',stBadge('CONCLUÍDO'),'17-09-2026'],
      ['TRF-0010','ARM-BENGUELA','ARM-CENTRAL','SKU-TJ-004','100',stBadge('CONCLUÍDO'),'15-09-2026'],
    ])}
  </div>
`;

V['stock:contagens'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-clipboard-check"></i> Contagens Físicas</h3>
      <button class="btn primary" onclick="showToast('success','Contagem iniciada','Snapshot criado.')"><i class="fa-solid fa-play"></i> Iniciar</button>
    </div>
    ${table(['Nº','Armazém','Data','Estado','Responsável'],[
      ...DB.stock.contagens.map(c=>[
        `<b>${c[0]}</b>`, c[1], c[2], stBadge(c[3]), c[4]
      ])
    ])}
  </div>
`;

V['stock:valorizacao'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-coins"></i></div><div class="label">Valor Total Stock</div><div class="value">9.320.000 Kz</div><div class="delta neutral">método FIFO</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-boxes-stacked"></i></div><div class="label">Lotes Activos</div><div class="value">47</div><div class="delta neutral">em 3 armazéns</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-clock-rotate-left"></i></div><div class="label">Lotes Antigos >90d</div><div class="value">8</div><div class="delta down">consome FIFO</div></div>
  </div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-coins"></i> Configuração de Custeio</h3>
      <button class="btn primary" onclick="showToast('info','Alterar','Configuração aberta.')"><i class="fa-solid fa-gear"></i> Alterar Método</button>
    </div>
    <div style="padding:14px;background:var(--blue-soft);border-radius:11px;font-size:13px;color:var(--blue);display:flex;gap:11px;align-items:center">
      <i class="fa-solid fa-info-circle"></i>
      Método actual: <b>FIFO (First In, First Out)</b>
    </div>
  </div>
`;

/* ============================================================
   TESOURARIA
   ============================================================ */
V['tesouraria:bancos'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-building-columns"></i></div><div class="label">Saldo Total AOA</div><div class="value">25.770.000 Kz</div><div class="delta up">+3,2%</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-dollar-sign"></i></div><div class="label">Saldo USD</div><div class="value">12.400 USD</div><div class="delta neutral">≈ 11.314.000 Kz</div></div>
    <div class="kpi v"><div class="icon"><i class="fa-solid fa-euro-sign"></i></div><div class="label">Saldo EUR</div><div class="value">3.150 EUR</div><div class="delta neutral">≈ 3.112.830 Kz</div></div>
  </div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-building-columns"></i> Contas Bancárias</h3>
      <button class="btn primary" onclick="showToast('info','Nova Conta','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova Conta</button>
    </div>
    ${table(['Código','Banco','Nº Conta','Moeda','Saldo','Estado'],[
      ...DB.tesouraria.bancos.map(b=>[
        `<span class="code">${b[0]}</span>`, `<b>${b[1]}</b>`, `<span class="hash">${b[2]}</span>`,
        `<span class="badge blue">${b[3]}</span>`, `<b>${fmtN(b[4])} ${b[3]}</b>`, stBadge(b[5])
      ])
    ])}
  </div>
`;

V['tesouraria:movimentos'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-arrow-right-arrow-left"></i> Movimentos de Tesouraria</h3>
      <button class="btn primary" onclick="showToast('info','Novo Movimento','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Registar</button>
    </div>
    ${table(['Nº','Tipo','Conta','Montante','Moeda','Origem','Data','Idempotency Key'],[
      ...DB.tesouraria.movimentos.map(m=>[
        `<b>${m[0]}</b>`, stBadge(m[1]), m[2], `<b>${fmtN(m[3])} ${m[4]}</b>`,
        m[5], m[6], m[7]==='—'?'<span class="mini">—</span>':`<span class="hash">${m[7]}</span>`
      ])
    ])}
  </div>
`;

V['tesouraria:conciliacao'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-check-double"></i> Conciliações Bancárias</h3>
      <button class="btn primary" onclick="showToast('info','Nova Conciliação','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova</button>
    </div>
    ${table(['Nº','Conta','Início','Fim','Estado','Linhas','Conciliadas'],[
      ...DB.tesouraria.conciliacoes.map(c=>{
        const pct = Math.round((c[6]/c[5])*100);
        return [
          `<b>${c[0]}</b>`, c[1], c[2], c[3], stBadge(c[4]),
          c[5],
          `<div style="min-width:120px"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:2px"><span>${c[6]}/${c[5]}</span><b>${pct}%</b></div><div class="progress ${pct===100?'g':pct>50?'':'a'}"><div style="width:${pct}%"></div></div></div>`
        ];
      })
    ])}
  </div>
`;

V['tesouraria:encargos'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-file-invoice-dollar"></i> Encargos</h3>
      <button class="btn primary" onclick="showToast('info','Novo Encargo','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Novo Encargo</button>
    </div>
    ${table(['Nº','Fornecedor','Montante','Vencimento','Estado'],[
      ['CHG-001','EDEL — Electricidade',340000,'20-09-2026',stBadge('PENDENTE')],
      ['CHG-002','EPAL — Água',82000,'22-09-2026',stBadge('PENDENTE')],
      ['CHG-003','Unitel — Telecom',185000,'25-09-2026',stBadge('PENDENTE')],
      ['CHG-004','Renda Escritório Set',1200000,'05-09-2026',stBadge('PAGO')],
      ['CHG-005','Angola Cables',440000,'10-09-2026',stBadge('PAGO')],
    ])}
  </div>
`;

V['tesouraria:cambios'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-money-bill-transfer"></i> Taxas de Câmbio</h3>
      <button class="btn primary" onclick="showToast('info','Nova Taxa','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova Taxa</button>
    </div>
    ${table(['Moeda','Data','Taxa (AOA)','Fonte'],[
      ...DB.tesouraria.cambios.map(c=>[
        `<span class="badge blue">${c[0]}</span>`, c[1], `<b>${c[2].toFixed(2)}</b>`, 'BNA Oficial'
      ])
    ])}
  </div>
`;

V['tesouraria:cashflow'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-chart-area"></i> Cash-Flow Forecast — 30 dias</h3></div>
    ${lineChart([
      {name:'Entradas', color:'#10B981', data:[1.8,2.4,3.1,2.9,3.6,4.2,3.8,4.5,5.1,4.7,5.4,5.9]},
      {name:'Saídas', color:'#EF4444', data:[2.1,2.8,2.6,3.2,3.0,3.5,3.3,3.8,4.1,3.9,4.3,4.6]},
    ], ['D1','D3','D5','D7','D9','D11','D13','D15','D17','D19','D21','D23'], {w:760,h:240})}
    <div class="legend">
      <span><i style="background:#10B981"></i> Entradas</span>
      <span><i style="background:#EF4444"></i> Saídas</span>
    </div>
  </div>
`;

/* ============================================================
   ACTIVOS
   ============================================================ */
V['activos:lista'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-industry"></i></div><div class="label">Total Activos</div><div class="value">6</div><div class="delta neutral">3 categorias</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-coins"></i></div><div class="label">Valor Aquisição</div><div class="value">68.750.000 Kz</div><div class="delta neutral">custo histórico</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-chart-line"></i></div><div class="label">Depreciação Acum.</div><div class="value">24.966.666 Kz</div><div class="delta down">36,3%</div></div>
    <div class="kpi v"><div class="icon"><i class="fa-solid fa-scale-balanced"></i></div><div class="label">Valor Líquido</div><div class="value">43.783.334 Kz</div><div class="delta up">valor contabilístico</div></div>
  </div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-list"></i> Registo de Activos Fixos</h3>
      <button class="btn primary" onclick="showToast('info','Novo Activo','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Novo Activo</button>
    </div>
    ${filterBar('Pesquisar activo...','fc-act')}
    ${table(['Código','Designação','Categoria','Aquisição','Deprec. Acum.','Valor Líquido','Estado'],[
      ...DB.activos.lista.map(a=>[
        `<span class="code">${a[0]}</span>`, `<b>${a[1]}</b>`, `<span class="badge violet">${a[2]}</span>`,
        fmtKz(a[3]), fmtKz(a[4]), `<b>${fmtKz(a[5])}</b>`, stBadge(a[6])
      ])
    ])}
  </div>
`;

V['activos:categorias'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-tags"></i> Categorias de Activos</h3>
      <button class="btn primary" onclick="showToast('info','Nova Categoria','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova</button>
    </div>
    ${table(['Categoria','Vida Útil','Taxa Anual','Método'],[
      ...DB.activos.categorias.map(c=>[
        `<b>${c[0]}</b>`, c[1], `<span class="badge blue">${c[2]}%</span>`, badge('Linha Recta','gray')
      ])
    ])}
  </div>
`;

V['activos:depreciacoes'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-chart-line"></i> Depreciações</h3>
      <button class="btn primary" onclick="showToast('success','Calculado','4 depreciações calculadas.')"><i class="fa-solid fa-calculator"></i> Calcular Período</button>
    </div>
    ${table(['Código','Activo','Ano','Mês','Montante','Estado'],[
      ...DB.activos.depreciacoes.map(d=>[
        `<span class="code">${d[0]}</span>`, d[2], d[3], d[4], `<b>${fmtKz(d[5])}</b>`, stBadge(d[6])
      ])
    ])}
  </div>
`;

V['activos:manutencoes'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-wrench"></i> Manutenções</h3>
      <button class="btn primary" onclick="showToast('info','Nova Manutenção','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Registar</button>
    </div>
    ${table(['Nº','Activo','Tipo','Estado','Custo','Descrição'],[
      ...DB.activos.manutencoes.map(m=>[
        `<b>${m[0]}</b>`, m[1], stBadge(m[2]), stBadge(m[3]), fmtKz(m[4]), m[5]
      ])
    ])}
  </div>
`;

V['activos:alienacoes'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-right-from-bracket"></i> Alienações</h3></div>
    ${table(['Nº','Activo','Tipo','Valor Venda','Data','Lançamento'],[
      ['DIS-001','FA-0006 — Viatura Ford Ranger','VENDA','18.500.000 Kz','14-09-2026','<span class="code">LAN-2026-000890</span>'],
    ])}
  </div>
`;

/* ============================================================
   FISCALIDADE
   ============================================================ */
V['fiscalidade:config'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-gear"></i> Configuração Fiscal</h3>
      <button class="btn primary" onclick="showToast('info','Editar','Modo de edição activado.')"><i class="fa-solid fa-pen"></i> Editar</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px">
      <div><div class="mini">Regime</div><div style="font-size:17px;font-weight:700;margin-top:4px">${DB.fiscalidade.config[0]}</div></div>
      <div><div class="mini">NIF da Empresa</div><div style="font-size:17px;font-weight:700;margin-top:4px"><span class="code">${DB.fiscalidade.config[1]}</span></div></div>
      <div><div class="mini">Taxa IVA Padrão</div><div style="font-size:17px;font-weight:700;margin-top:4px;color:var(--blue)">${DB.fiscalidade.config[2]}</div></div>
      <div><div class="mini">Estado</div><div style="margin-top:6px">${badge(DB.fiscalidade.config[3],'green')}</div></div>
    </div>
  </div>
`;

V['fiscalidade:taxas'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-percent"></i> Códigos e Taxas Fiscais</h3>
      <button class="btn primary" onclick="showToast('info','Nova Taxa','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova</button>
    </div>
    ${table(['Código','Tipo','Taxa','Válido De','Válido Até','Estado'],[
      ...DB.fiscalidade.taxas.map(t=>[
        `<span class="code">${t[0]}</span>`, stBadge(t[1]), `<b style="color:var(--blue)">${t[2]}</b>`, t[3], t[4], stBadge(t[5])
      ])
    ])}
  </div>
`;

V['fiscalidade:periodos'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-calendar-days"></i> Períodos Fiscais</h3>
      <button class="btn primary" onclick="showToast('info','Abrir Período','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Abrir</button>
    </div>
    ${table(['Código','Ano','Mês','Início','Fim','Estado'],[
      ...DB.fiscalidade.periodos.map(p=>[
        `<span class="code">${p[0]}</span>`, p[1], p[2], p[3], p[4], stBadge(p[5])
      ])
    ])}
  </div>
`;

V['fiscalidade:obrigacoes'] = () => `
  <div class="kpis">
    <div class="kpi r"><div class="icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="label">Vencidas</div><div class="value">1</div><div class="delta down">1.180.000 Kz</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-circle-check"></i></div><div class="label">Pagas</div><div class="value">2</div><div class="delta up">em dia</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-hourglass-half"></i></div><div class="label">Pendentes</div><div class="value">1</div><div class="delta neutral">Set/2026</div></div>
  </div>
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-file-shield"></i> Obrigações Fiscais</h3>
      <button class="btn primary" onclick="showToast('info','Nova Obrigação','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova</button>
    </div>
    ${table(['Código','Período','Código Taxa','Montante','Estado','Vencimento','Documento Origem'],[
      ...DB.fiscalidade.obrigacoes.map(o=>[
        `<span class="code">${o[0]}</span>`, o[1], o[2], `<b>${fmtKz(o[3])}</b>`, stBadge(o[4]), o[5],
        o[6]==='—'?'<span class="mini">—</span>':`<span class="code">${o[6]}</span>`
      ])
    ])}
  </div>
`;

V['fiscalidade:compliance'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-clipboard-check"></i> Validação de Compliance</h3>
      <button class="btn primary" onclick="showToast('success','Validado','Compliance OK para Setembro/2026.')"><i class="fa-solid fa-play"></i> Validar</button>
    </div>
    <div style="padding:18px;background:var(--red-soft);border-radius:12px;display:flex;gap:14px;align-items:center;border:1px solid #FECACA">
      <div style="width:48px;height:48px;border-radius:12px;background:var(--surface);color:var(--red);display:grid;place-items:center;font-size:20px;flex-shrink:0">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <div style="flex:1">
        <h4 style="font-weight:800;color:var(--red-ink);font-size:14px">NON_COMPLIANT</h4>
        <p style="font-size:12.5px;color:var(--red-ink);margin-top:3px">1 obrigação VENCIDA — IVA de Agosto/2026 (1.180.000 Kz).</p>
      </div>
    </div>
  </div>
`;

/* ============================================================
   CRM
   ============================================================ */
V['crm:leads'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-user-plus"></i> Leads</h3>
      <button class="btn primary" onclick="showToast('info','Novo Lead','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Novo Lead</button>
    </div>
    ${filterBar('Pesquisar lead...','fc-lead')}
    ${table(['ID','Nome','Email','Telefone','Origem','Estado','Província'],[
      ...DB.crm.leads.map(l=>[
        `<b>${l[0]}</b>`, `<b>${l[1]}</b>`, l[2], `<span class="code">${l[3]}</span>`,
        stBadge(l[4]), stBadge(l[5]), l[6]
      ])
    ])}
  </div>
`;

V['crm:oportunidades'] = () => `
  <div class="card" style="padding:16px">
    <div class="card-head" style="padding:0 4px 14px">
      <h3><i class="fa-solid fa-bullseye"></i> Pipeline de Oportunidades</h3>
      <span class="hint">Valor total: <b style="color:var(--blue)">159.200.000 Kz</b></span>
    </div>
    <div style="overflow-x:auto">
      <div class="kanban">
        ${DB.crm.oportunidades.map(col=>`
          <div class="kb-col">
            <h4>${col.stage} <span>${col.items.length}</span></h4>
            ${col.items.map((it,idx)=>`
              <div class="kb-card" style="animation-delay:${idx*0.05}s" onclick="showToast('info','${it.t}','Valor: ${fmtN(it.v)} Kz')">
                <h5>${it.t}</h5>
                <div class="val">${fmtN(it.v)} Kz</div>
                <div class="meta">
                  <span><i class="fa-solid fa-percent"></i> ${it.p}%</span>
                  ${it.p===100?badge('WON','green'):it.p===0?badge('LOST','red'):badge('Activa','blue')}
                </div>
              </div>`).join('')}
          </div>
        `).join('')}
      </div>
    </div>
  </div>
`;

V['crm:interacoes'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-comments"></i> Interacções</h3>
      <button class="btn primary" onclick="showToast('info','Registar','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Registar</button>
    </div>
    ${table(['ID','Oportunidade','Canal','Direcção','Conteúdo','Data'],[
      ...DB.crm.interacoes.map(i=>[
        `<b>${i[0]}</b>`, i[1], stBadge(i[2]), stBadge(i[3]), i[4], i[5]
      ])
    ])}
  </div>
`;

V['crm:campanhas'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-bullhorn"></i> Campanhas</h3>
      <button class="btn primary" onclick="showToast('info','Nova Campanha','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova</button>
    </div>
    ${table(['Nome','Canal','Orçamento','Estado','Período'],[
      ['Black Friday Angola','EMAIL','2.500.000 Kz',stBadge('ACTIVE'),'01-11 a 30-11-2026'],
      ['Lançamento Loja Benguela','WHATSAPP','1.200.000 Kz',stBadge('DRAFT'),'—'],
      ['Fidelização Top 50','SMS','800.000 Kz',stBadge('CLOSED'),'01-08 a 31-08-2026'],
    ])}
  </div>
`;

V['crm:prescritores'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-user-check"></i> Prescritores</h3>
      <button class="btn primary" onclick="showToast('info','Novo','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Novo</button>
    </div>
    ${table(['Nome','Telefone','Tipo Comissão','Valor','Estado'],[
      ['Consultor Mário','+244 923 111 000','PERCENT','5%',badge('Activo','green')],
      ['Parceiro Luso-Angola','+244 923 222 000','PERCENT','2,5%',badge('Activo','green')],
      ['Dra. Teresa Neves','+244 923 333 000','FIXED','500.000 Kz',badge('Activo','green')],
    ])}
  </div>
`;

V['crm:comissoes'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-sack-dollar"></i> Comissões de Referenciadores</h3></div>
    ${table(['Código','Referenciador','Oportunidade','Montante','Estado','Acções'],[
      ...DB.crm.comissoes.map(c=>[
        `<b>${c[0]}</b>`, c[1], c[2], `<b>${fmtKz(c[3])}</b>`, stBadge(c[4]),
        c[4]==='PENDENTE'
          ? `<button class="btn primary sm" onclick="event.stopPropagation();showToast('success','Aprovada','Comissão aprovada.')"><i class="fa-solid fa-check"></i> Aprovar</button>`
          : c[4]==='APROVADO'
            ? `<button class="btn sm" onclick="event.stopPropagation();showToast('success','Paga','Comissão paga.')"><i class="fa-solid fa-dollar-sign"></i> Pagar</button>`
            : `<span class="mini">—</span>`
      ])
    ])}
  </div>
`;

V['crm:whatsapp'] = () => `
  <div class="card" style="padding:0;overflow:hidden">
    <div style="padding:16px 20px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:11px;background:var(--surface)">
      <div style="width:36px;height:36px;border-radius:10px;background:var(--green);color:#fff;display:grid;place-items:center">
        <i class="fa-brands fa-whatsapp" style="font-size:18px"></i>
      </div>
      <div>
        <h3 style="font-size:14px;font-weight:700">WhatsApp Business</h3>
        <div class="mini"><i class="fa-solid fa-circle" style="font-size:6px;color:var(--green)"></i> Conectado</div>
      </div>
    </div>
    <div class="chat-body" style="height:420px">
      <div class="msg ai"><div class="av" style="background:var(--green)"><i class="fa-brands fa-whatsapp"></i></div><div class="bubble">Olá Sr. Cliente! A sua proposta foi enviada por email.</div></div>
      <div class="msg user"><div class="av">AG</div><div class="bubble">Bom dia! Conseguem desconto de 5%?</div></div>
      <div class="msg ai"><div class="av" style="background:var(--green)"><i class="fa-brands fa-whatsapp"></i></div><div class="bubble">Perfeitamente! Vou passar ao gestor.</div></div>
    </div>
  </div>
`;

/* ============================================================
   REPORTING
   ============================================================ */
V['reporting:dashboards'] = () => `
  <div class="kpis">${DB.dashboard.kpis.map(kpiCard).join('')}</div>
  <div class="grid-2">
    <div class="card"><div class="card-head"><h3><i class="fa-solid fa-chart-line"></i> Receita Anual</h3></div>
      ${lineChart([{name:'Receita', color:'#1B75BB', data:DB.dashboard.receita}], DB.dashboard.meses, {w:520,h:200})}
    </div>
    <div class="card"><div class="card-head"><h3><i class="fa-solid fa-chart-pie"></i> Vendas por Estado</h3></div>
      ${barChart(DB.dashboard.statusVendas,{w:480,h:200})}
    </div>
  </div>
`;

V['reporting:relatorios'] = () => `
  <div class="grid-3">
    ${[
      ['Financeiro','fa-coins','Receita, despesa, margem, fluxo de caixa'],
      ['Vendas','fa-cart-shopping','Totais, IVA, notas de crédito'],
      ['Tesouraria','fa-vault','Movimentos e saldos bancários'],
      ['CRM','fa-handshake','Pipeline, conversão, comissões'],
      ['Activos','fa-industry','Aquisições, depreciações'],
      ['Contabilístico','fa-book','Balancete de verificação'],
    ].map(r=>`
      <div class="card" style="text-align:center;cursor:pointer;transition:.25s var(--ease)" onclick="showToast('info','A gerar','Relatório ${r[0]}...')"
           onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='var(--shadow-xl)'"
           onmouseout="this.style.transform='';this.style.boxShadow='var(--shadow)'">
        <div class="icon" style="width:46px;height:46px;border-radius:12px;background:var(--blue-soft);color:var(--blue);display:grid;place-items:center;margin:0 auto 12px;font-size:17px">
          <i class="fa-solid ${r[1]}"></i>
        </div>
        <h4 style="font-size:14px;font-weight:700;margin-bottom:5px">${r[0]}</h4>
        <p class="mini">${r[2]}</p>
        <div style="margin-top:12px;display:flex;gap:6px;justify-content:center">
          <span class="badge gray">JSON</span><span class="badge green">EXCEL</span><span class="badge red">PDF</span>
        </div>
      </div>`).join('')}
  </div>
`;

V['reporting:agendados'] = () => `
  <div class="grid-2">
    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-clock"></i> Agendados</h3>
        <button class="btn primary sm" onclick="showToast('info','Novo','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Novo</button>
      </div>
      ${table(['ID','Nome','Tipo','Formato','Freq.','Activo'],[
        ...DB.reporting.agendados.map(r=>[
          `<b>${r[0]}</b>`, r[1], badge(r[2],'blue'), badge(r[3],'green'), stBadge(r[5]),
          r[6]==='1'?badge('Sim','green'):badge('Não','gray')
        ])
      ])}
    </div>
    <div class="card">
      <div class="card-head"><h3><i class="fa-solid fa-list-check"></i> Histórico</h3></div>
      ${table(['Run ID','Relatório','Estado','Data'],[
        ...DB.reporting.historico.map(h=>[
          `<span class="code">${h[0]}</span>`, h[1], stBadge(h[2]), h[4]
        ])
      ])}
    </div>
  </div>
`;

V['reporting:exportacoes'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-download"></i> Exportações Recentes</h3></div>
    ${table(['Ficheiro','Tipo','Formato','Tamanho','Data','Acções'],[
      ['report-fin-2026-08.xlsx','FINANCIAL',badge('EXCEL','green'),'340 KB','18-09-2026',`<button class="btn sm"><i class="fa-solid fa-download"></i></button>`],
      ['sales-w38.pdf','SALES',badge('PDF','red'),'1,2 MB','16-09-2026',`<button class="btn sm"><i class="fa-solid fa-download"></i></button>`],
      ['cashflow-18-09.json','TREASURY',badge('JSON','blue'),'28 KB','18-09-2026',`<button class="btn sm"><i class="fa-solid fa-download"></i></button>`],
    ])}
  </div>
`;

/* ============================================================
   DOCUMENTOS
   ============================================================ */
V['documentos:lista'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-folder-open"></i> Biblioteca de Documentos</h3>
      <button class="btn primary" onclick="showToast('info','Upload','Seleccionar ficheiro.')"><i class="fa-solid fa-upload"></i> Carregar</button>
    </div>
    ${table(['ID','Nome','Tipo','MIME','Tamanho','Hash','Data','Vinculado a'],[
      ...DB.documentos.lista.map(d=>[
        `<b>${d[0]}</b>`, `<b>${d[1]}</b>`, badge(d[2],'violet'), `<span class="code">${d[3]}</span>`,
        d[4], `<span class="hash">${d[5]}</span>`, d[6],
        d[7]==='—'?'<span class="mini">—</span>':badge(d[7],'blue')
      ])
    ])}
  </div>
`;

V['documentos:versoes'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-code-branch"></i> Versões de Documento</h3></div>
    ${table(['Documento','Versão','Data','Autor','Hash'],[
      ['DOC-001','v3','18-09-2026','Edivana Vunge','8f3a2b19...'],
      ['DOC-001','v2','12-09-2026','Edivana Vunge','c2d4e6f8...'],
      ['DOC-001','v1','05-09-2026','Mário Kiala','a1b2c3d4...'],
    ])}
  </div>
`;

/* ============================================================
   INTEGRAÇÃO
   ============================================================ */
V['integracao:rastreio'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-diagram-project"></i> Rastreabilidade — Oportunidade #123</h3>
      <span class="hint">company_id = 1</span>
    </div>
    <div class="flow">
      ${DB.integracao.fluxo.map((n,i)=>`
        <div class="flow-node" style="animation-delay:${i*0.08}s" onclick="showToast('info','${n}','A abrir...')">
          <i class="fa-solid ${['fa-user-tie','fa-bullseye','fa-file-invoice','fa-percent','fa-money-bill-transfer','fa-pen-to-square','fa-scale-balanced','fa-shield-halved'][i]}"></i>
          <span>${n.split(' ')[0]}</span>
          <b>${n.split(' ').slice(1).join(' ')||'—'}</b>
        </div>
        ${i < DB.integracao.fluxo.length-1 ? '<i class="fa-solid fa-arrow-right flow-arrow"></i>' : ''}
      `).join('')}
    </div>
    <div style="margin-top:18px;padding:14px;background:var(--surface-3);border-radius:11px;border:1px solid var(--border)">
      <div class="mini" style="margin-bottom:8px"><b>Relações registadas:</b></div>
      <div class="pill-row">
        ${['GENERATED_FROM','CONVERTED_TO','SETTLED_BY','GENERATED_ACCOUNTING_ENTRY','DERIVED_FROM','REVERSED_BY','ATTACHED_TO','RELATED_TO']
          .map(r=>`<span class="badge blue" style="font-family:monospace;font-size:10px;cursor:pointer">${r}</span>`).join('')}
      </div>
    </div>
  </div>
`;

V['integracao:eventos'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-bolt"></i> Eventos de Integração</h3>
      <button class="btn primary" onclick="showToast('info','Publicar','Formulário aberto.')"><i class="fa-solid fa-paper-plane"></i> Publicar</button>
    </div>
    ${table(['Event ID','Tipo','Módulo','Entidade','ID Entidade','Estado','Data','Acções'],[
      ...DB.integracao.eventos.map(e=>[
        `<span class="code">${e[0]}</span>`, badge(e[1],'violet'), e[2], e[3], `<b>${e[4]}</b>`,
        stBadge(e[5]), e[6],
        e[5]==='FAILED'
          ? `<button class="btn primary sm" onclick="event.stopPropagation();showToast('success','Retry','Evento reprocessado.')"><i class="fa-solid fa-rotate"></i> Retry</button>`
          : `<span class="mini">—</span>`
      ])
    ])}
  </div>
`;

V['integracao:timeline'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-timeline"></i> Timeline Unificada</h3></div>
    <div style="padding:10px 4px">
      ${[
        ['09:42','Factura criada','INVOICING'],
        ['09:44','Factura emitida — hash 8f3a2b19','INVOICING'],
        ['09:44','QR Code gerado','INVOICING'],
        ['10:02','Pagamento registado — 850.000 Kz','TREASURY'],
        ['10:03','Lançamento contabilístico LAN-2026-000912','ACCOUNTING'],
        ['10:05','Obrigação fiscal derivada','TAX'],
      ].map(([t,titulo,mod])=>`
        <div style="display:flex;gap:14px;padding:11px 0;border-bottom:1px dashed var(--border)">
          <div style="font-family:monospace;color:var(--muted);font-size:12px;font-weight:600;min-width:56px">${t}</div>
          <div style="width:8px;height:8px;border-radius:50%;background:var(--blue);margin-top:6px;flex-shrink:0"></div>
          <div style="flex:1">
            <div style="font-size:13px;font-weight:600">${titulo}</div>
            <div style="font-size:10.5px;color:var(--muted);margin-top:2px;text-transform:uppercase;letter-spacing:.5px">${mod}</div>
          </div>
        </div>`).join('')}
    </div>
  </div>
`;

/* ============================================================
   IA
   ============================================================ */
V['ia:workspace'] = () => `
  <div class="card" style="padding:0">
    <div style="padding:16px 20px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <div style="display:flex;align-items:center;gap:11px">
        <div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,var(--violet),var(--blue));display:grid;place-items:center;color:#fff"><i class="fa-solid fa-robot"></i></div>
        <div>
          <h3 style="font-size:14px;font-weight:700">Copilot ORTReport</h3>
          <div class="mini"><i class="fa-solid fa-circle" style="font-size:6px;color:var(--green);animation:pulse 2s infinite"></i> DeepSeek V3 · Ollama Cloud RAG · 100+ Tools read-only</div>
        </div>
      </div>
      <span class="badge green">DATABASE = SOURCE OF TRUTH</span>
    </div>
    <div class="chat-body" id="chatBody">
      <div class="msg ai">
        <div class="av"><i class="fa-solid fa-robot"></i></div>
        <div class="bubble">
          Olá! Sou o Copilot do ORTReport. Pergunta por exemplo:
          <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px">
            ${['Quanto vendemos este mês?','Quais obrigações fiscais estão em atraso?','Mostra o pipeline do CRM','Qual o valor do stock em ruptura?']
              .map(q=>`<span class="badge blue" style="cursor:pointer;justify-content:flex-start;padding:7px 11px;transition:.2s var(--ease)" onmouseover="this.style.transform='translateX(3px)'" onmouseout="this.style.transform=''" onclick="askAI('${q}')">${q}</span>`).join('')}
          </div>
        </div>
      </div>
    </div>
    <div class="chat-input">
      <input id="chatInput" placeholder="Pergunta ao ERP..." onkeydown="if(event.key==='Enter') askAI(this.value)">
      <button onclick="askAI(document.getElementById('chatInput').value)"><i class="fa-solid fa-paper-plane"></i></button>
    </div>
  </div>
`;

V['ia:conhecimento'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-book-open"></i> Base de Conhecimento (RAG)</h3>
      <button class="btn primary" onclick="showToast('info','Ingestão','Documento será chunked e embedado.')"><i class="fa-solid fa-upload"></i> Ingerir</button>
    </div>
    ${table(['ID','Título','Tipo','Fonte','Vigência','Estado'],[
      ...DB.ia.knowledge.map(k=>[
        `<b>${k[0]}</b>`, k[1], badge(k[2],'violet'), `<span class="code">${k[3]}</span>`, k[4], stBadge(k[5])
      ])
    ])}
  </div>
`;

V['ia:tools'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-screwdriver-wrench"></i> Catálogo de Ferramentas (${DB.ia.tools.length})</h3>
      <span class="hint">read-only · bounded 8 · timeout 30s</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px">
      ${DB.ia.tools.map(t=>`
        <div class="tool-card">
          <h4><i class="fa-solid fa-code"></i> ${t.n}</h4>
          <p>${t.d}</p>
          <div class="row">
            ${badge(t.c,'blue')}
            <span class="badge violet" style="font-family:monospace;font-size:10px">${t.p}</span>
          </div>
        </div>`).join('')}
    </div>
  </div>
`;

V['ia:providers'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-server"></i> Providers IA</h3></div>
    ${table(['Provider','Modelo','Capacidades','Estado','Latência'],[
      ...DB.ia.providers.map(p=>[
        `<b>${p[0]}</b>`, p[1], `<span class="mini">${p[2]}</span>`, stBadge(p[3]), p[4]
      ])
    ])}
  </div>
`;

V['ia:usage'] = () => `
  <div class="kpis">
    <div class="kpi"><div class="icon"><i class="fa-solid fa-comments"></i></div><div class="label">Conversas</div><div class="value">47</div><div class="delta neutral">este mês</div></div>
    <div class="kpi g"><div class="icon"><i class="fa-solid fa-coins"></i></div><div class="label">Tokens</div><div class="value">184.320</div><div class="delta up">+12%</div></div>
    <div class="kpi v"><div class="icon"><i class="fa-solid fa-bolt"></i></div><div class="label">Latência Média</div><div class="value">580ms</div><div class="delta up">-40ms</div></div>
    <div class="kpi a"><div class="icon"><i class="fa-solid fa-database"></i></div><div class="label">Cache Hits</div><div class="value">68,2%</div><div class="delta up">+5,1pp</div></div>
  </div>
`;

V['ia:health'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-heart-pulse"></i> Saúde dos Providers</h3></div>
    ${DB.ia.providers.map(p=>`
      <div style="display:flex;gap:14px;padding:14px 0;border-bottom:1px dashed var(--border);align-items:center">
        <div class="ai-icon ${p[3]==='AVAILABLE'?'green':p[3]==='DEGRADED'?'amber':'red'}">
          <i class="fa-solid ${p[3]==='AVAILABLE'?'fa-circle-check':p[3]==='DEGRADED'?'fa-triangle-exclamation':'fa-circle-xmark'}"></i>
        </div>
        <div style="flex:1">
          <div style="font-weight:700;font-size:13px">${p[0]}</div>
          <div class="mini">${p[1]} · ${p[2]}</div>
        </div>
        <div style="text-align:right">
          ${stBadge(p[3])}
          <div class="mini" style="margin-top:3px">${p[4]}</div>
        </div>
      </div>`).join('')}
  </div>
`;

/* ============================================================
   ADMIN
   ============================================================ */
V['admin:empresas'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-building"></i> Empresas</h3>
      <button class="btn primary" onclick="showToast('info','Nova Empresa','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova</button>
    </div>
    ${table(['ID','Nome','NIF','Exercício','Sector','Dimensão','Província','Estado'],[
      ...DB.admin.empresas.map(e=>[
        `<b>${e[0]}</b>`, `<b>${e[1]}</b>`, `<span class="code">${e[2]}</span>`, e[3], e[4], e[5], e[6], stBadge(e[7])
      ])
    ])}
  </div>
`;

V['admin:utilizadores'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-users"></i> Utilizadores</h3>
      <button class="btn primary" onclick="showToast('info','Novo Utilizador','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Novo</button>
    </div>
    ${table(['ID','Nome','Email','Role','Empresa','Estado'],[
      ...DB.admin.utilizadores.map(u=>[
        `<b>${u[0]}</b>`, `<b>${u[1]}</b>`, u[2], stBadge(u[3]), u[4], stBadge(u[5])
      ])
    ])}
  </div>
`;

V['admin:roles'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-user-shield"></i> Roles</h3>
      <button class="btn primary" onclick="showToast('info','Nova Role','Formulário aberto.')"><i class="fa-solid fa-plus"></i> Nova</button>
    </div>
    ${table(['Role','Âmbito','Tipo','Permissões','Descrição'],[
      ...DB.admin.roles.map(r=>[
        `<b>${r[0]}</b>`, badge(r[1],'blue'), stBadge(r[2]), `<span class="badge violet">${r[3]}</span>`, r[4]
      ])
    ])}
  </div>
`;

V['admin:permissoes'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-key"></i> Catálogo de Permissões</h3></div>
    <div class="pill-row">
      ${['ACCOUNTING_READ','ACCOUNTING_WRITE','ACCOUNTING_UPDATE','ACCOUNTING_DELETE','ACCOUNTING_APPROVE',
         'INVOICING_READ','INVOICING_WRITE','INVOICING_UPDATE','INVOICING_DELETE','INVOICING_APPROVE',
         'TREASURY_READ','TREASURY_WRITE','TREASURY_UPDATE','TREASURY_DELETE',
         'CRM_READ','CRM_WRITE','FIXED_ASSETS_READ','FIXED_ASSETS_WRITE','FIXED_ASSETS_APPROVE',
         'REPORTING_READ','REPORTING_EXPORT','INTEGRATION_READ','INTEGRATION_WRITE','INTEGRATION_RETRY',
         'TAX_READ','DOCUMENT_READ','USER_MANAGE','ROLE_MANAGE']
        .map(p=>`<span class="badge gray" style="font-family:monospace;font-size:10px;padding:4px 9px;cursor:pointer">${p}</span>`).join('')}
    </div>
  </div>
`;

V['admin:sessoes'] = () => `
  <div class="card">
    <div class="card-head"><h3><i class="fa-solid fa-desktop"></i> Sessões Activas</h3></div>
    ${table(['Utilizador','IP','Agente','Início','Última Actividade','Estado'],[
      ['Edivana Vunge','196.168.1.12','Chrome 130 · macOS','18-09-2026 08:00','agora mesmo',badge('Activa','green')],
      ['Mário Kiala','196.168.1.45','Firefox 132 · Windows','18-09-2026 09:15','há 12 min',badge('Activa','green')],
      ['Ana Sebastião','196.168.1.78','Safari 18 · macOS','18-09-2026 07:42','há 4 h',badge('Inactiva','gray')],
    ])}
  </div>
`;

V['admin:auditoria'] = () => `
  <div class="card">
    <div class="card-head">
      <h3><i class="fa-solid fa-clipboard-list"></i> Registo de Auditoria (append-only)</h3>
      <span class="hint"><i class="fa-solid fa-lock"></i> Trigger DB impede UPDATE/DELETE</span>
    </div>
    ${table(['Log ID','Utilizador','Acção','Entidade','ID Entidade','Data','IP'],[
      ...DB.admin.auditoria.map(a=>[
        `<span class="code">${a[0]}</span>`, a[1], badge(a[2],'violet'), a[3], `<b>${a[4]}</b>`, a[5], `<span class="hash">${a[6]}</span>`
      ])
    ])}
  </div>
`;

/* ============================================================
   ROUTER
   ============================================================ */
let state = { module:'dashboard', sub:'geral', sidebarCollapsed:false };

function getModule(id){ return MODULES.find(m=>m.id===id); }

/* ============================================================
   RENDER — BOTTOM NAV
   ============================================================ */
function renderBottomNav(){
  const el = $('#bottomNav');
  el.innerHTML = MODULES.map((m,i)=>{
    return `<button class="nav-item ${m.id===state.module?'active':''}" onclick="navigate('${m.id}')" aria-label="${m.label}">
      <i class="fa-solid ${m.icon}"></i>
      <span class="label">${m.label}</span>
      <span class="nav-tooltip">${m.label}</span>
    </button>
    ${i===0 || i===1 ? '<div class="nav-sep"></div>' : ''}
    `;
  }).join('');
}

/* ============================================================
   RENDER — SIDEBAR
   ============================================================ */
function renderSidebar(){
  const m = getModule(state.module);
  const el = $('#sidebar');
  el.classList.toggle('collapsed', state.sidebarCollapsed);
  const layout = $('#layout');
  layout.classList.toggle('collapsed', state.sidebarCollapsed);
  el.innerHTML = `
    <div class="side-toggle" onclick="toggleSidebar()" title="${state.sidebarCollapsed?'Expandir':'Colapsar'}">
      <i class="fa-solid ${state.sidebarCollapsed?'fa-chevron-right':'fa-chevron-left'}"></i>
    </div>
    <div class="side-head">
      <div class="sh-icon"><i class="fa-solid ${m.icon}"></i></div>
      <div class="side-head-text">
        <div class="sh-title">${m.label}</div>
        <div class="sh-sub">${m.subs.length} submódulos</div>
      </div>
    </div>
    <div class="side-label">Navegação</div>
    ${m.subs.map(s=>`
      <button class="sub-btn ${s.id===state.sub?'active':''}" onclick="navigate('${m.id}','${s.id}')" title="${s.label}">
        <i class="fa-solid ${s.icon}"></i>
        <span>${s.label}</span>
        ${s.badge?`<span class="badge">${s.badge}</span>`:''}
      </button>
    `).join('')}
    <div class="side-foot">
      <div class="side-card">
        <i class="fa-solid fa-gem"></i>
        <h4>Versão Pro</h4>
        <p>Desbloqueia funcionalidades avançadas.</p>
        <button onclick="showToast('success','Upgrade','Redireccionando...')">Upgrade</button>
      </div>
    </div>
  `;
}

window.toggleSidebar = () => {
  state.sidebarCollapsed = !state.sidebarCollapsed;
  try { localStorage.setItem('ortreport.sidebar', state.sidebarCollapsed ? 'collapsed' : 'expanded'); } catch(e){}
  renderSidebar();
};

/* ============================================================
   RENDER — CONTENT
   ============================================================ */
function renderContent(){
  const m = getModule(state.module);
  const s = m.subs.find(x=>x.id===state.sub) || m.subs[0];
  const key = `${state.module}:${state.sub}`;
  const fn = V[key];
  const content = $('#content');
  content.innerHTML = `
    <div class="page-wrap">
      <div class="crumb">
        <i class="fa-solid fa-house"></i> ${m.label}
        <i class="fa-solid fa-chevron-right"></i>
        <b>${s.label}</b>
      </div>
      <div class="page-head">
        <div>
          <h1>${s.label}</h1>
          <p>${describe(state.module, state.sub)}</p>
        </div>
        <div class="head-actions">
          <button class="btn" onclick="showToast('info','Actualizar','A recarregar dados...')"><i class="fa-solid fa-arrows-rotate"></i> Actualizar</button>
          <button class="btn" onclick="showToast('info','Configuração','Painel aberto.')"><i class="fa-solid fa-gear"></i> Configurar</button>
        </div>
      </div>
      ${fn ? fn() : `<div class="card" style="text-align:center;padding:60px"><i class="fa-regular fa-face-smile" style="font-size:40px;color:var(--blue-3);margin-bottom:14px"></i><h3>Em construção</h3></div>`}
    </div>
  `;
  bindRipples();
  $('#content').scrollIntoView({block:'start'});
  window.scrollTo({top:0,behavior:'smooth'});
}

function bindRipples(){
  document.querySelectorAll('.btn').forEach(b=>{
    if(b.dataset.ripple) return;
    b.dataset.ripple = '1';
    b.addEventListener('click', e=>{
      const rect = b.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size/2;
      const y = e.clientY - rect.top - size/2;
      const r = document.createElement('span');
      r.className = 'ripple';
      r.style.width = r.style.height = size+'px';
      r.style.left = x+'px';
      r.style.top = y+'px';
      b.appendChild(r);
      setTimeout(()=>r.remove(),600);
    });
  });
}

function describe(m, s){
  const map = {
    'dashboard:geral':'Visão consolidada de todos os módulos do ERP',
    'dashboard:financeiro':'Indicadores financeiros e fluxo de caixa',
    'dashboard:vendas':'Performance de vendas e facturação',
    'dashboard:alertas':'Alertas e notificações críticas do sistema',
    'ia:workspace':'Copilot IA com RAG e ferramentas read-only',
    'ia:conhecimento':'Base de conhecimento indexada (embeddings)',
    'ia:tools':'Catálogo de ferramentas IA disponíveis',
    'ia:providers':'Providers IA e capacidades',
    'ia:usage':'Métricas de uso, tokens e cache',
    'ia:health':'Estado dos providers e última verificação',
    'contabilidade:plano':'Plano Geral de Contabilidade (PGC Angola)',
    'contabilidade:lancamentos':'Lançamentos contabilísticos com partida dobrada',
    'contabilidade:exercicios':'Gestão de exercícios fiscais e períodos',
    'contabilidade:balancetes':'Balancetes provisórios e definitivos',
    'contabilidade:analise':'Análise de equilíbrio e balanço',
    'facturacao:documentos':'Documentos fiscais com hash e QR AGT',
    'facturacao:clientes':'Cadastro de clientes e condições comerciais',
    'facturacao:produtos':'Catálogo de produtos e serviços',
    'facturacao:series':'Séries de numeração de documentos',
    'facturacao:saft':'Submissão SAF-T à AGT',
    'stock:armazens':'Gestão de armazéns e localizações',
    'stock:saldos':'Saldos actuais por armazém e produto',
    'stock:movimentos':'Entradas, saídas e transferências',
    'stock:transferencias':'Transferências entre armazéns',
    'stock:contagens':'Contagens físicas e ajustes de inventário',
    'stock:valorizacao':'Configuração de custeio e valorização',
    'tesouraria:bancos':'Contas bancárias em AOA, USD e EUR',
    'tesouraria:movimentos':'Movimentos de entrada e saída',
    'tesouraria:conciliacao':'Conciliação bancária com matching exacto',
    'tesouraria:encargos':'Encargos a pagar a fornecedores',
    'tesouraria:cambios':'Taxas de câmbio por moeda e data',
    'tesouraria:cashflow':'Previsão de fluxo de caixa 30 dias',
    'activos:lista':'Registo de activos fixos tangíveis',
    'activos:categorias':'Categorias e taxas de depreciação',
    'activos:depreciacoes':'Cálculo mensal de depreciações',
    'activos:manutencoes':'Manutenções preventivas e correctivas',
    'activos:alienacoes':'Alienações e lançamentos contabilísticos',
    'fiscalidade:config':'Configuração fiscal da empresa',
    'fiscalidade:taxas':'Códigos e taxas de IVA e retenção',
    'fiscalidade:periodos':'Períodos fiscais abertos e fechados',
    'fiscalidade:obrigacoes':'Obrigações fiscais e prazos AGT',
    'fiscalidade:compliance':'Validação de compliance fiscal',
    'crm:leads':'Prospecção e qualificação de leads',
    'crm:oportunidades':'Pipeline Kanban de oportunidades',
    'crm:interacoes':'Histórico de interacções multicanal',
    'crm:campanhas':'Campanhas de marketing',
    'crm:prescritores':'Referenciadores e prescritores',
    'crm:comissoes':'Comissões de referenciadores',
    'crm:whatsapp':'Caixa de mensagens WhatsApp Business',
    'reporting:dashboards':'Dashboards consolidados de BI',
    'reporting:relatorios':'Gerador de relatórios multi-formato',
    'reporting:agendados':'Relatórios agendados com cron',
    'reporting:exportacoes':'Histórico de exportações',
    'documentos:lista':'Biblioteca de documentos com hash',
    'documentos:versoes':'Controlo de versões de documentos',
    'integracao:rastreio':'Rastreabilidade ponta-a-ponta cross-módulo',
    'integracao:eventos':'Eventos de integração e retry',
    'integracao:timeline':'Timeline unificada de entidade',
    'admin:empresas':'Gestão multi-empresa',
    'admin:utilizadores':'Gestão de utilizadores e acessos',
    'admin:roles':'Roles e permissões granulares',
    'admin:permissoes':'Catálogo de permissões por módulo',
    'admin:sessoes':'Sessões activas dos utilizadores',
    'admin:auditoria':'Registo append-only de todas as acções',
  };
  return map[`${m}:${s}`] || 'Módulo do ERP ORTReport';
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function navigate(m, s){
  const mod = getModule(m);
  if(!mod) return;
  s = s || mod.defaultSub || mod.subs[0].id;
  if(state.module === m && state.sub === s) return;
  state.module = m;
  state.sub = s;
  updateURL();
  renderBottomNav();
  renderSidebar();
  renderContent();
}
window.navigate = navigate;

function updateURL(){
  try{
    const url = new URL(window.location);
    url.searchParams.set('m', state.module);
    url.searchParams.set('s', state.sub);
    history.replaceState(null,'',url);
  }catch(e){}
}

function readURL(){
  try{
    const p = new URLSearchParams(window.location.search);
    const m = p.get('m') || 'dashboard';
    const s = p.get('s');
    const mod = getModule(m);
    if(mod){
      state.module = m;
      state.sub = s || mod.defaultSub || mod.subs[0].id;
    }
  }catch(e){}
}

/* ============================================================
   IA CHAT
   ============================================================ */
const AI_ANSWERS = {
  'quanto vendemos':{txt:'Com base nos dados canónicos do módulo Invoicing, o total vendido em <b>Setembro 2026</b> é de <b>48.250.000 Kz</b>, com <b>284</b> documentos emitidos. Margem bruta: <b>38,1%</b>.',cite:'Fonte: invoicing_documents · tool getSalesSummary()'},
  'obrigaç':{txt:'Existe <b>1 obrigação VENCIDA</b>: IVA de Agosto/2026 no valor de <b>1.180.000 Kz</b>. 1 obrigação pendente para Setembro.',cite:'Fonte: tax_obligations · tool getTaxObligations()'},
  'pipeline':{txt:'O pipeline CRM totaliza <b>159.200.000 Kz</b>. Maior oportunidade: <b>"Contrato Anual AgroBenguela"</b> em NEGOCIAÇÃO com 68.000.000 Kz.',cite:'Fonte: crm_opportunities · tool getPipelineValue()'},
  'stock':{txt:'Existem <b>2 produtos em ruptura</b>: SKU-CC-001 e SKU-FR-002. Valor total de stock: <b>9.320.000 Kz</b>.',cite:'Fonte: stock_balances · tool getStockAlerts()'},
};

function askAI(q){
  if(!q || !q.trim()) return;
  const body = document.getElementById('chatBody');
  if(!body) return;
  body.insertAdjacentHTML('beforeend', `<div class="msg user"><div class="av">EV</div><div class="bubble">${q}</div></div>`);
  body.scrollTop = body.scrollHeight;
  const key = Object.keys(AI_ANSWERS).find(k => q.toLowerCase().includes(k));
  const ans = key ? AI_ANSWERS[key] : {txt:'Não encontrei dados suficientes. Tenta reformular — por exemplo: <b>"Quanto vendemos este mês?"</b>',cite:'Nenhuma tool invocada'};
  body.insertAdjacentHTML('beforeend', `<div class="msg ai" id="typing"><div class="av"><i class="fa-solid fa-robot"></i></div><div class="bubble"><i class="fa-solid fa-ellipsis fa-fade"></i> a pensar...</div></div>`);
  body.scrollTop = body.scrollHeight;
  setTimeout(()=>{
    document.getElementById('typing')?.remove();
    body.insertAdjacentHTML('beforeend', `<div class="msg ai"><div class="av"><i class="fa-solid fa-robot"></i></div><div class="bubble">${ans.txt}<div class="cite"><i class="fa-solid fa-quote-left"></i> ${ans.cite}</div></div></div>`);
    body.scrollTop = body.scrollHeight;
  }, 700);
  const inp = document.getElementById('chatInput');
  if(inp) inp.value = '';
}
window.askAI = askAI;

/* ============================================================
   NOTIFICAÇÕES / PERFIL / EMPRESA
   ============================================================ */
window.showNotifications = () => {
  openModal({
    title:'Notificações', icon:'fa-bell',
    body:DB.dashboard.alertas.map(a=>`
      <div class="alert-item" style="margin-bottom:8px">
        <div class="ai-icon ${a.tipo}"><i class="fa-solid ${a.icon}"></i></div>
        <div style="flex:1">
          <h4>${a.titulo}</h4>
          <p>${a.desc}</p>
          <div class="time">${a.tempo}</div>
        </div>
      </div>`).join(''),
    footer:`<button class="btn" onclick="closeModal()">Fechar</button>
      <button class="btn primary" onclick="closeModal();showToast('success','Lidas','Notificações marcadas como lidas.')">Marcar todas como lidas</button>`
  });
};

window.showProfile = () => {
  openModal({
    title:'Perfil do Utilizador', icon:'fa-user', size:'small',
    body:`
      <div style="text-align:center;padding:8px 0">
        <div style="width:80px;height:80px;border-radius:24px;background:linear-gradient(135deg,var(--blue),var(--violet));display:grid;place-items:center;color:#fff;font-weight:800;font-size:30px;margin:0 auto 14px;box-shadow:0 10px 25px rgba(27,117,187,.35)">${DB.session.user.avatar}</div>
        <h3 style="font-size:17px;font-weight:800;margin-bottom:3px">${DB.session.user.nome}</h3>
        <p class="mini">${DB.session.user.email}</p>
        <div style="display:flex;gap:6px;justify-content:center;margin-top:12px">
          ${badge(DB.session.user.role,'red')} ${badge(DB.session.empresa.nome,'blue')}
        </div>
      </div>
      <div style="margin-top:22px;padding-top:22px;border-top:1px solid var(--border)">
        <button class="btn" style="width:100%;justify-content:flex-start;margin-bottom:8px" onclick="toggleTheme()"><i class="fa-solid fa-palette"></i> Alternar Tema (Claro / Escuro)</button>
        <button class="btn" style="width:100%;justify-content:flex-start;margin-bottom:8px" onclick="showToast('info','Perfil','Modo de edição aberto.')"><i class="fa-solid fa-user-pen"></i> Editar Perfil</button>
        <button class="btn" style="width:100%;justify-content:flex-start;margin-bottom:8px" onclick="showToast('info','Segurança','Alterar password.')"><i class="fa-solid fa-key"></i> Alterar Password</button>
        <button class="btn danger" style="width:100%;justify-content:flex-start;margin-top:8px" onclick="closeModal();confirmDialog({title:'Terminar Sessão',msg:'Tens a certeza que queres sair?',type:'warn',confirmText:'Sair',onConfirm:()=>showToast('success','Sessão terminada','Até breve!')})"><i class="fa-solid fa-right-from-bracket"></i> Terminar Sessão</button>
      </div>`
  });
};

window.showCompanySwitcher = () => {
  openModal({
    title:'Seleccionar Empresa', icon:'fa-building', size:'small',
    body:DB.admin.empresas.map(e=>`
      <div class="alert-item list-item" style="margin-bottom:8px;${e[0]==='1'?'border-color:var(--blue);background:var(--blue-soft)':''}" onclick="selectCompany('${e[1]}')">
        <div class="ai-icon ${e[0]==='1'?'blue':'gray'}"><i class="fa-solid fa-building"></i></div>
        <div style="flex:1">
          <h4>${e[1]}</h4>
          <p class="mini">NIF ${e[2]} · ${e[4]}</p>
        </div>
        ${e[0]==='1'?'<i class="fa-solid fa-circle-check" style="color:var(--blue)"></i>':''}
      </div>`).join(''),
    footer:`<button class="btn" onclick="closeModal()">Fechar</button>`
  });
};

window.selectCompany = (nome) => {
  document.getElementById('companyName').textContent = nome;
  closeModal();
  const content = $('#content');
  content.innerHTML = `
    <div class="page-wrap" style="display:grid;place-items:center;min-height:60vh">
      <div style="text-align:center">
        <div class="skeleton" style="width:80px;height:80px;border-radius:20px;margin:0 auto 20px"></div>
        <div class="skeleton sk-line" style="width:180px;height:16px;margin:0 auto 12px"></div>
        <div class="skeleton sk-line" style="width:140px;height:12px;margin:0 auto"></div>
        <p class="mini" style="margin-top:18px">A trocar para <b>${nome}</b>...</p>
      </div>
    </div>`;
  setTimeout(()=>{
    renderContent();
    showToast('success','Empresa alterada','Contexto recarregado para '+nome+'.');
  }, 600);
};

/* ============================================================
   COMMAND PALETTE
   ============================================================ */
window.openCommandPalette = () => {
  if(document.querySelector('.cmd-backdrop')) return;
  const items = [];
  MODULES.forEach(m=>{
    m.subs.forEach(s=>{
      items.push({label:s.label, cat:m.label, module:m.id, sub:s.id, icon:s.icon});
    });
  });
  const el = document.createElement('div');
  el.className = 'cmd-backdrop';
  el.innerHTML = `
    <div class="cmd">
      <div class="cmd-input-wrap">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input class="cmd-input" id="cmdInput" placeholder="Pesquisar módulos, submódulos..." autocomplete="off">
        <span class="badge gray" style="font-size:10px">ESC</span>
      </div>
      <div class="cmd-list" id="cmdList">
        ${items.map((it,i)=>`
          <div class="cmd-item ${i===0?'selected':''}" data-module="${it.module}" data-sub="${it.sub}" data-label="${it.label.toLowerCase()} ${it.cat.toLowerCase()}">
            <i class="fa-solid ${it.icon}"></i>
            <span>${it.label}</span>
            <span class="cmd-cat">${it.cat}</span>
          </div>`).join('')}
      </div>
    </div>`;
  document.body.appendChild(el);
  const input = el.querySelector('#cmdInput');
  input.focus();
  let idx = 0;
  input.addEventListener('input', e=>{
    const q = e.target.value.toLowerCase();
    const list = el.querySelectorAll('.cmd-item');
    let visible = [];
    list.forEach(it=>{
      const match = it.dataset.label.includes(q);
      it.style.display = match ? '' : 'none';
      if(match) visible.push(it);
    });
    idx = 0;
    visible.forEach((it,i)=>it.classList.toggle('selected', i===idx));
  });
  input.addEventListener('keydown', e=>{
    const visible = [...el.querySelectorAll('.cmd-item')].filter(it=>it.style.display!=='none');
    if(e.key==='ArrowDown'){ e.preventDefault(); idx = Math.min(idx+1,visible.length-1); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); idx = Math.max(idx-1,0); }
    else if(e.key==='Enter'){ e.preventDefault(); const sel = visible[idx]; if(sel){ close(); navigate(sel.dataset.module, sel.dataset.sub); } }
    else if(e.key==='Escape'){ close(); }
    visible.forEach((it,i)=>it.classList.toggle('selected', i===idx));
    visible[idx]?.scrollIntoView({block:'nearest'});
  });
  el.querySelectorAll('.cmd-item').forEach(it=>{
    it.addEventListener('click', ()=>{ close(); navigate(it.dataset.module, it.dataset.sub); });
  });
  el.addEventListener('click', e=>{ if(e.target===el) close(); });
  function close(){ el.style.animation = 'fadeOut .2s forwards'; setTimeout(()=>el.remove(),200); }
};

document.addEventListener('keydown', e=>{
  if((e.ctrlKey||e.metaKey) && e.key === 'k'){ e.preventDefault(); openCommandPalette(); }
  if(e.key === 'Escape'){ closeModal(); }
  const tag = (e.target.tagName || '').toLowerCase();
  if(tag==='input' || tag==='textarea' || tag==='select') return;
});

/* ============================================================
   BOOT
   ============================================================ */
try{
  if(localStorage.getItem('ortreport.sidebar') === 'collapsed'){
    state.sidebarCollapsed = true;
  }
}catch(e){}

readURL();
renderBottomNav();
renderSidebar();
renderContent();

setTimeout(()=>{
  showToast('success','Bem-vindo ao ORTReport','Sistema carregado. ' + MODULES.length + ' módulos activos.', 4800);
}, 900);
