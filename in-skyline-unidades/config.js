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
  intervaloSegundos: 60
};
