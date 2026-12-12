/* IN Skyline · Mapa de Unidades — conexão com a planilha online
   ------------------------------------------------------------------
   Deixe planilhaUrl vazio para usar o quadro salvo em dados.js.
   Preenchido, o mapa lê o status direto do Google Sheets.            */
window.SKYLINE_CONFIG = {
  // Endereço do App da Web do Apps Script (termina em /exec). Passo 4 do LEIA-ME.
  planilhaUrl: '',
  // A mesma chave escrita em CHAVE no Apps Script. Vazio = o botão Reservar some.
  chave: '',
  // Link da planilha no Google Sheets (só para o botão "Abrir a planilha"). Opcional.
  planilhaLink: '',
  // De quanto em quanto tempo o mapa relê a planilha (segundos, mínimo 20).
  intervaloSegundos: 60,
  // Trava de edição: com este campo preenchido, quem abre o mapa só consulta. Alterar status, reservar e trocar
  // a planilha pede o código de editor (painel Planilha → Edição). Aqui fica só a assinatura do código, não o código.
  // Vazio = edição liberada para todos, como era antes.
  editor: 'jqb1yckkde',
  // Cores das unidades por status (valem para todos que abrem o mapa). Use códigos HEX.
  // Apague as barras "//" da linha que quiser trocar. No painel "Planilha" também dá para testar cores só no seu aparelho.
  cores: {
    // disponivel: '#EDE9E3',
    // reservado:  '#C9A985',
    // especifico: '#3580B0',
    // vendido:    '#4A5563'
  }
};
