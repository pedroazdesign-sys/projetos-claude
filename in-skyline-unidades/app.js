(function () {
"use strict";

/* ======================================================================
   1. CONTEÚDO
   Tudo que é texto, foto e planta mora aqui. O status vem de dados.js.
   ====================================================================== */
const DADOS = window.SKYLINE_DADOS;
const UNIDADES = DADOS.unidades;
const F = 'assets/fotos/', P = 'assets/plantas/';

const STATUS = {
  disponivel: { nome: 'Disponível',            c: '#EDE9E3', t: '#0F151C' },
  reservado:  { nome: 'Reservado',             c: '#C9A985', t: '#0F151C' },
  especifico: { nome: 'Propósito específico',  c: '#3580B0', t: '#EEF2F4' },
  vendido:    { nome: 'Vendido',               c: '#4A5563', t: '#EEF2F4' }
};
const ORDEM = ['disponivel', 'reservado', 'especifico', 'vendido'];
/* Cores de status: padrão acima (paleta do manual de marca) → config.js (cores: {...}) → ajuste feito no painel Planilha, neste aparelho */
const CORES_PADRAO = Object.fromEntries(ORDEM.map((s) => [s, STATUS[s].c]));
function textoSobre(hex) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 140 ? '#0F151C' : '#EEF2F4'; }
(function aplicarCores() {
  let salvas = {}; try { salvas = JSON.parse(localStorage.getItem('skyline-cores') || '{}'); } catch (e) {}
  const cfg = (window.SKYLINE_CONFIG && window.SKYLINE_CONFIG.cores) || {};
  ORDEM.forEach((s) => {
    const c = [salvas[s], cfg[s]].find((v) => /^#[0-9a-f]{6}$/i.test(v || ''));
    if (c) STATUS[s].c = c;
    STATUS[s].t = textoSobre(STATUS[s].c);
    document.documentElement.style.setProperty('--st-' + s, STATUS[s].c);
    document.documentElement.style.setProperty('--st-' + s + '-t', STATUS[s].t);
  });
})();

const RUA_FRENTE = 'Av. Antônio Coelho de Carvalho';
const RUA_COSTA = 'Av. Henrique Galucio';
/* Orientação: a frente (Av. Antônio Coelho de Carvalho) olha para o norte; quem olha a
   frente tem o nascente e o rio à esquerda (leste) e o poente à direita (oeste).
   No modelo 3D: norte = +z, leste = −x. O final 01/02 fica na ponta leste. */
function solDe(u) {
  const base = u.lado === 'frente' ? 'Direto de março a setembro' : 'Direto de setembro a março';
  const extra = (u.final === 1 || u.final === 2) ? 'Ponta leste: sol da manhã' : u.final === 9 ? 'Ponta oeste: sol da tarde' : '';
  return base + (extra ? `<small>${extra}</small>` : '');
}
function ventoDe(u) {
  if (u.lado === 'frente') return 'Recebe o vento de nordeste' + (u.final === 1 ? '<small>Frente e lateral leste</small>' : '');
  if (u.final === 2) return 'Recebe pela lateral leste<small>Costa protegida do vento NE</small>';
  return 'Protegida do vento de nordeste';
}

const TIPOLOGIA = {
  1: '2 quartos', 2: '2 quartos', 3: '1 suíte', 4: '1 suíte', 5: '1 suíte',
  6: 'Studio', 7: '1 suíte', 8: 'Studio', 9: '1 suíte' // conforme o book técnico V4
};

const NOME_FOTO = {
  'apto-01-sala': 'Sala', 'apto-01-cozinha': 'Cozinha', 'apto-01-quarto': 'Quarto', 'apto-01-suite': 'Suíte',
  'apto-02-sala': 'Sala', 'apto-02-quarto': 'Quarto', 'apto-02-suite': 'Suíte',
  'apto-04-sala': 'Sala', 'apto-04-cozinha': 'Cozinha', 'apto-04-quarto': 'Quarto',
  'apto-05-sala-01': 'Sala', 'apto-05-sala-02': 'Sala, outro ângulo', 'apto-05-suite': 'Quarto',
  'apto-06-08-sala': 'Sala', 'apto-06-08-cozinha': 'Cozinha', 'apto-06-08-quarto': 'Quarto',
  'apto-09-estar': 'Estar', 'apto-09-cozinha': 'Cozinha', 'apto-09-quarto': 'Quarto',
  'int-2-4-sala-01': 'Junção 02 + 04 · sala', 'int-2-4-sala-02': 'Junção 02 + 04 · jantar', 'int-2-4-cozinha': 'Junção 02 + 04 · cozinha',
  'int-4-living-01': 'Quatro unidos · living', 'int-4-living-02': 'Quatro unidos · living e jantar',
  'int-4-suite-master': 'Quatro unidos · suíte principal', 'int-4-quarto-infantil': 'Quatro unidos · quarto infantil',
  'sala-comercial': 'Sala comercial', 'comercial-04': 'Escritório com sala de reunião',
  'comercial-02': 'Business à noite', 'comercial-03': 'Pavimentos Business',
  'lobby': 'Hall de pé-direito duplo', 'entrada': 'Entrada', 'coffee': 'IN Coffee', 'cowork': 'Cowork-IN',
  'gourmet': 'IN Gourmet', 'academia': 'CX Wellness Club · academia', 'massagem': 'CX Wellness Club · massagem',
  'piscina-01': 'IN Pool', 'piscina-02': 'Bar da piscina', 'piscina-03': 'Solarium', 'piscina-04': 'Borda infinita',
  'piscina-05': 'IN Pool, panorâmica', 'piscina-06': 'Espreguiçadeiras', 'estacionamento': 'Garagem',
  'fachada-01': 'Fachada', 'fachada-02': 'Lateral leste, vista da avenida', 'fachada-03': 'Fachada ao entardecer', 'fachada-montagem': 'O IN Skyline no horizonte de Macapá',
  'fachada-10k': 'Fachada ao entardecer', 'fachada-06-clouds': 'A torre vista da entrada', 'fachada-aerea': 'Vista aérea', 'fachada-06': 'A torre vista do térreo', 'fachada-led': 'Embasamento com LED',
  'entrada-led': 'Entrada à noite', 'lobby-elevadores': 'Hall dos elevadores', 'refeitorio': 'Refeitório',
  'int-1-3-sala-01': 'Junção 01 + 03 · sala', 'int-1-3-sala-02': 'Junção 01 + 03 · sala e cozinha',
  'sala-corporativo': 'Escritório corporativo', 'sala-medico': 'Consultório médico', 'sala-arquitetura': 'Escritório de arquitetura',
  'sala-convencional': 'Escritório', 'sala-marketing': 'Agência de marketing', 'sala-advocacia': 'Escritório de advocacia',
  'sala-psicologia': 'Consultório de psicologia', 'sala-odonto': 'Consultório odontológico', 'sala-estetica': 'Clínica de estética'
};

const FOTOS_AP = {
  1: ['apto-01-sala', 'apto-01-cozinha', 'apto-01-quarto', 'apto-01-suite'],
  2: ['apto-02-sala', 'apto-02-quarto', 'apto-02-suite'],
  3: ['apto-05-sala-01', 'apto-05-sala-02', 'apto-05-suite'],
  4: ['apto-04-sala', 'apto-04-cozinha', 'apto-04-quarto'],
  5: ['apto-05-sala-01', 'apto-05-sala-02', 'apto-05-suite'],
  6: ['apto-06-08-sala', 'apto-06-08-cozinha', 'apto-06-08-quarto'],
  7: ['apto-05-sala-01', 'apto-05-sala-02', 'apto-05-suite'],
  8: ['apto-06-08-sala', 'apto-06-08-cozinha', 'apto-06-08-quarto'],
  9: ['apto-09-estar', 'apto-09-cozinha', 'apto-09-quarto']
};
const NOTA_FOTO_AP = {
  3: 'Os finais 03, 05 e 07 têm a mesma tipologia (1 suíte). As perspectivas são do 05, como no book técnico.',
  5: 'Perspectivas da tipologia dos finais 03, 05 e 07.',
  7: 'O final 07 é espelhado do 05; as perspectivas são do 05.',
  6: 'Perspectivas dos finais 06 e 08, que têm a mesma planta.',
  8: 'Perspectivas dos finais 06 e 08, que têm a mesma planta.'
};
const FOTOS_SL = []; // as imagens antigas das salas saíram: ficam só os renders oficiais atuais, por layout
/* Layouts sugeridos para as salas (plantas humanizadas novas). f = finais em que o layout se aplica; a = só nesse andar */
const LAYOUTS_SL = [
  { s: 'com-corporativo', foto: 'sala-corporativo', nome: 'Escritório corporativo', c: 'Salas 01 a 04 integradas', f: [1, 2, 3, 4] },
  { s: 'com-medico', foto: 'sala-medico', nome: 'Consultório médico', c: 'Finais 01, 02, 03, 04, 06 e 08', f: [1, 2, 3, 4, 6, 8] },
  { s: 'com-arquitetura', foto: 'sala-arquitetura', nome: 'Escritório de arquitetura', c: 'Finais 03, 05, 07 e 09', f: [3, 5, 7, 9] },
  { s: 'com-escritorio', foto: 'sala-convencional', nome: 'Escritório', c: 'Finais 05, 07 e 09', f: [5, 7, 9] },
  { s: 'com-marketing', foto: 'sala-marketing', nome: 'Agência de marketing', c: 'Salas 02 e 04 integradas', f: [2, 4] },
  { s: 'com-advocacia', foto: 'sala-advocacia', nome: 'Escritório de advocacia', c: 'Final 02', f: [2] },
  { s: 'com-psicologia', foto: 'sala-psicologia', nome: 'Consultório de psicologia', c: 'Final 04', f: [4] },
  { s: 'com-odonto', foto: 'sala-odonto', nome: 'Consultório odontológico', c: 'Final 07', f: [7] },
  { s: 'com-estetica', foto: 'sala-estetica', nome: 'Clínica de estética', c: 'Sala 302, no pavimento garden', f: [2], a: 3 }
];
const layoutsDe = (u) => LAYOUTS_SL.filter((l) => l.f.includes(u.final) && (!l.a || l.a === u.andar));

const PLANTAS_AP = {
  1: [{ s: 'tipo-1-2-1400', c: 'Finais 01 e 02 (o 01 é o da frente)' }],
  2: [{ s: 'tipo-1-2-1400', c: 'Finais 01 e 02 (o 02 é o da costa)' }],
  3: [{ s: 'tipo-3-1400', c: 'Final 03' }, { s: 'tipo-3-integrada-1400', c: 'Final 03 com a varanda integrada' }],
  4: [{ s: 'tipo-4-1400', c: 'Final 04' }, { s: 'tipo-4-integrada-1400', c: 'Final 04 com a varanda integrada' }],
  5: [{ s: 'tipo-5-7-1400', c: 'Finais 05 e 07, espelhados' }, { s: 'tipo-5-7-integrada-1400', c: 'Finais 05 e 07 com as varandas integradas' }],
  6: [{ s: 'tipo-6-8-1400', c: 'Finais 06 e 08' }],
  7: [{ s: 'tipo-5-7-1400', c: 'Finais 05 e 07, espelhados' }, { s: 'tipo-5-7-integrada-1400', c: 'Finais 05 e 07 com as varandas integradas' }],
  8: [{ s: 'tipo-6-8-1400', c: 'Finais 06 e 08' }],
  9: [{ s: 'tipo-9-1400', c: 'Final 09' }, { s: 'tipo-9-integrada-1400', c: 'Final 09 com a varanda integrada' }]
};
const INTEGRACAO = {
  plantas: [
    { s: 'modular-b-1400', c: 'Dois a dois: 01 + 03 (76,21 m²) e 02 + 04 (84,43 m²)', p: 'Dois a dois' },
    { s: 'modular-c-1400', c: 'Os quatro unidos: 160,64 m² de área privativa (169,39 m² de área útil), até quatro suítes', p: 'Os quatro' },
    { s: 'tipo-1-3-1400', c: 'Junção 01 + 03 · 76,21 m²', f: [1, 3] },
    { s: 'tipo-2-4-1400', c: 'Junção 02 + 04 · 84,43 m²', f: [2, 4] },
    { s: 'tipo-1-2-3-4-1400', c: 'Junção dos quatro · 160,64 m² privativos (169,39 m² úteis), até quatro suítes' }
  ],
  fotos13: ['int-1-3-sala-01', 'int-1-3-sala-02'],
  fotos24: ['int-2-4-sala-01', 'int-2-4-sala-02', 'int-2-4-cozinha'],
  fotos4: ['int-4-living-01', 'int-4-living-02', 'int-4-suite-master', 'int-4-quarto-infantil']
};

/* Notas da planilha para unidades de propósito específico */
function notaEspecifico(u) {
  if (u.andar === 3) return 'Pavimento Garden: salas com jardim privativo, logo acima da garagem. Direcionadas a clínicas, consultórios e serviços de saúde.';
  if ([5, 10, 11].includes(u.andar)) return 'Andar direcionado à venda de 4 ou mais salas conjugadas.';
  if ([4, 12, 13].includes(u.andar)) return 'Andar direcionado à venda do pavimento inteiro (329,88 m²).';
  if (u.tipo === 'AP' && u.final <= 4) return 'Direcionada à venda conjugada das unidades 01 a 04: juntas somam 160,64 m² de área privativa, com até quatro suítes.';
  return 'Unidade reservada para uma estratégia de venda específica. Consulte a gestão comercial.';
}

const AREAS_COMUNS = [
  { id: 'fachada', nome: 'O edifício', onde: 'IN Skyline', txt: 'Torre de uso misto no Bairro Central de Macapá: subsolo, térreo e dois pilotis de garagem, Business do 3º ao 13º (com o pavimento Garden no 3º), Residence do 14º ao 26º e o rooftop no 27º.', fotos: ['fachada-10k', 'fachada-02', 'fachada-aerea', 'fachada-06', 'fachada-06-clouds', 'fachada-03', 'fachada-led', 'entrada', 'fachada-montagem'] },
  { id: 'pool', nome: 'IN Pool', onde: 'Rooftop · 27º pavimento', txt: 'Piscina de borda infinita no rooftop, com solarium, bar e lounge, ao lado do CX Wellness Club e do IN Gourmet.', plantas: [['comum-rooftop', 'Rooftop · 27º pavimento']], fotos: ['piscina-01', 'piscina-04', 'piscina-02', 'piscina-03', 'piscina-05', 'piscina-06'] },
  { id: 'fit', nome: 'CX Wellness Club', onde: 'Rooftop · 27º pavimento', txt: 'Academia para quem mora e para quem trabalha no edifício, e sala de massagem.', fotos: ['academia', 'massagem'] },
  { id: 'gourmet', nome: 'IN Gourmet', onde: 'Rooftop · 27º pavimento', txt: 'Espaço para receber, com cozinha, jantar e estar integrados.', fotos: ['gourmet'] },
  { id: 'hall', nome: 'Hall e IN Coffee', onde: 'Térreo', txt: 'Hall de pé-direito duplo com recepção 24 h e o IN Coffee integrado à recepção.', plantas: [['comum-terreo', 'Térreo']], fotos: ['lobby', 'lobby-elevadores', 'coffee', 'entrada', 'entrada-led'] },
  { id: 'cowork', nome: 'Cowork-IN', onde: 'Térreo', txt: 'Ambiente para home office, estudo e reunião de negócios.', fotos: ['cowork'] },
  { id: 'refeitorio', nome: 'Refeitório', onde: '', txt: 'Refeitório de apoio para quem trabalha no edifício.', fotos: ['refeitorio'] },
  { id: 'garagem', nome: 'Garagem', onde: 'Subsolo, 1º e 2º pilotis', txt: 'Estacionamento distribuído no subsolo e nos dois pavimentos de pilotis.', plantas: [['comum-subsolo', 'Subsolo'], ['comum-pilotis-1', '1º pilotis'], ['comum-pilotis-2', '2º pilotis']], fotos: ['estacionamento'] }
];


/* ======================================================================
   2. ESTADO E UTILITÁRIOS
   ====================================================================== */
const estado = {
  vista: '3d',
  status: new Set(ORDEM),
  ala: 'todas',
  final: 0,
  andarFoco: null,
  sel: null,
  pavAndar: 19,
  captura: false
};
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, html) => {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'style') e.style.cssText = attrs[k];
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else e.setAttribute(k, attrs[k]);
  }
  if (html != null) e.innerHTML = html;
  return e;
};
const m2 = (n) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m²';
const pad = (n) => String(n).padStart(2, '0');
const ala = (u) => (u.tipo === 'AP' ? 'Residence' : 'Business');
const porNum = new Map(UNIDADES.map((u) => [u.num, u]));
const ANDARES = [...new Set(UNIDADES.map((u) => u.andar))].sort((a, b) => b - a);
const passa = (u) => estado.status.has(u.status) && (estado.ala === 'todas' || u.tipo === estado.ala) && (!estado.final || u.final === estado.final);
const passaSemStatus = (u) => (estado.ala === 'todas' || u.tipo === estado.ala) && (!estado.final || u.final === estado.final);
const unidadesDoAndar = (a) => UNIDADES.filter((u) => u.andar === a);
const corDe = (u) => STATUS[u.status];
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

$('#marca-data').textContent = 'Quadro de ' + DADOS.atualizado + ' · ' + UNIDADES.length + ' unidades';

/* ======================================================================
   3. CENA 3D
   Medidas em metros, a partir dos desenhos: pavimento tipo de cerca de
   25 × 16,5 m, cota do 3º pavimento em +10,28 e pé-direito de 3,06 m.
   x corre ao longo da fachada, z vai da costa (−) para a frente (+).
   ====================================================================== */
const PE = 3.06, Y3 = 10.08; // medidas do projeto (arquivo 3D)
const yAndar = (a) => Y3 + (a - 3) * PE;
const TOPO = yAndar(27);
const L = 24.2, Z_FRENTE = 7.8, Z_COSTA = -7.8, Z_CORR_F = 1.15, Z_CORR_C = -0.35;
const XB = [0, 0.237, 0.424, 0.613, 0.808, 1].map((t) => -L / 2 + t * L);
const coluna = (f) => (f % 2 ? (f - 1) / 2 : f / 2 - 1);

const canvas = $('#palco');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
const ANISO = renderer.capabilities.getMaxAnisotropy();
const C = (hex) => new THREE.Color(hex).convertSRGBToLinear();
function texDe(c, opts = {}) {
  const t = new THREE.CanvasTexture(c);
  t.encoding = opts.linear ? THREE.LinearEncoding : THREE.sRGBEncoding;
  t.anisotropy = ANISO;
  if (opts.repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
let semente = 41;
const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);

const cena = new THREE.Scene();
const CEU = [['#000516', 0], ['#00224b', .25], ['#00649c', .5], ['#8fb9c3', .7], ['#f6b878', .85], ['#f8a152', 1]];
/* Céu do entardecer (golden hour) com o gradiente da marca: azul-noite no alto, laranja no horizonte.
   O lado do sol fica dourado; o lado oposto, azulado. Acompanha o controle de sol. */
const CEU_QUENTE = [['#000516', 0], ['#000c24', .14], ['#00224b', .3], ['#003f78', .46], ['#00649c', .6], ['#2c8bb6', .7], ['#8fb9c3', .78], ['#d6c8a8', .85], ['#f6b878', .91], ['#f8a152', .96], ['#f48c3c', 1]];
const CEU_FRIO = [['#000516', 0], ['#000c24', .14], ['#00224b', .3], ['#003a70', .46], ['#0b5788', .6], ['#2c75a2', .72], ['#5e94b6', .82], ['#94b1c1', .9], ['#b9b9b0', .96], ['#c9b29a', 1]];
function texturaGradiente(paradas) {
  const [c, g] = tela(4, 512); const gr = g.createLinearGradient(0, 0, 0, 512);
  paradas.forEach(([cor, p]) => gr.addColorStop(p, cor));
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
const ceuUni = {
  uQuente: { value: texturaGradiente(CEU_QUENTE) }, uFrio: { value: texturaGradiente(CEU_FRIO) },
  uSol: { value: new THREE.Vector3(1, 0.4, 0).normalize() }, uChao: { value: new THREE.Color('#14243a') }
};
const ceuDomo = (function () {
  const mat = new THREE.ShaderMaterial({
    uniforms: ceuUni, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'uniform sampler2D uQuente; uniform sampler2D uFrio; uniform vec3 uSol; uniform vec3 uChao; varying vec3 vDir;',
      'void main(){',
      '  vec3 d = normalize(vDir); float h = d.y;',
      '  float t = 1.0 - pow(clamp(h / 0.7, 0.0, 1.0), 0.7);',
      '  vec3 q = texture2D(uQuente, vec2(0.5, 1.0 - t)).rgb; vec3 f = texture2D(uFrio, vec2(0.5, 1.0 - t)).rgb;',
      '  vec3 s = normalize(uSol); float alt = clamp(s.y, 0.0, 1.0);',
      '  float k = smoothstep(-0.35, 1.0, dot(normalize(d.xz + 1e-5), normalize(s.xz + 1e-5)));',
      '  k *= mix(1.0, 0.45, smoothstep(0.35, 0.95, alt));',
      '  vec3 col = mix(f, q, k);',
      '  float g = max(dot(d, s), 0.0);',
      '  col += vec3(1.0, 0.63, 0.32) * (pow(g, 90.0) * 0.55 + pow(g, 10.0) * 0.2) * (1.0 - 0.5 * alt);',
      '  col = mix(col, uChao, smoothstep(0.03, 0.14, -h));',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1150, 64, 32), mat);
  m.renderOrder = -10; cena.add(m); return m;
})();
cena.background = new THREE.Color('#14243a');
cena.fog = new THREE.Fog(C('#1d3450'), 240, 820);

/* Ambiente para os reflexos do vidro: céu do entardecer com a cidade acesa no horizonte */
(function ambiente() {
  const [c, g] = tela(1024, 512);
  const gr = g.createLinearGradient(0, 0, 0, 256);
  CEU.forEach(([cor, p]) => gr.addColorStop(p, cor));
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
  const brilho = g.createRadialGradient(780, 250, 10, 780, 250, 260);
  brilho.addColorStop(0, 'rgba(255,190,120,.85)'); brilho.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = brilho; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#14243a'; g.fillRect(0, 256, 1024, 256);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,${180 + rnd() * 60},${110 + rnd() * 60},${0.25 + rnd() * 0.6})`; g.fillRect(rnd() * 1024, 256 + rnd() * 40, 2, 1.5); }
  for (let x = 0; x < 1024; x += 6) { const h = 4 + rnd() * 22; g.fillStyle = '#1b2c3e'; g.fillRect(x, 256 - h, 6, h); }
  const t = texDe(c); t.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  cena.environment = pmrem.fromEquirectangular(t).texture;
  pmrem.dispose();
})();

const camera = new THREE.PerspectiveCamera(32, 1, 3, 2600);
camera.position.set(170, 120, 230);
const controles = new THREE.OrbitControls(camera, canvas);
controles.enableDamping = true;
controles.dampingFactor = 0.08;
controles.minDistance = 16;
controles.maxDistance = 380;
controles.maxPolarAngle = Math.PI * 0.495;
controles.target.set(0, 46, 0);
controles.rotateSpeed = 0.7;
controles.zoomSpeed = 0.9;
controles.autoRotateSpeed = 0.6;

const hemi = new THREE.HemisphereLight(C('#c4d8ee'), C('#4a3a2c'), 1.05);
cena.add(hemi);
const sol = new THREE.DirectionalLight(C('#ffd2a6'), 1.6);
sol.position.set(90, 120, 140);
sol.target.position.set(0, 40, 0); cena.add(sol.target);
sol.castShadow = true;
sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -95, right: 95, top: 95, bottom: -95, near: 10, far: 520 });
sol.shadow.bias = -0.0006;
sol.shadow.normalBias = 0.02;
cena.add(sol);
const contraluz = new THREE.DirectionalLight(C('#7fb2df'), 0.35);
contraluz.position.set(-120, 60, -120);
cena.add(contraluz);

function caixa(x0, x1, y0, y1, z0, z1, mat, sombra = true, pai = cena) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = sombra; m.receiveShadow = true;
  pai.add(m);
  return m;
}
function plano(w, h, mat, pai = cena) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.receiveShadow = true; pai.add(m); return m; }

/* ---------- Texturas procedurais ---------- */
// faixa de um pavimento: caixilhos (map) e interiores acesos (emissiveMap)
function texturasFaixa(tipo, variante) {
  const W = 1024, H = 128;
  const [c1, g1] = tela(W, H), [c2, g2] = tela(W, H);
  const res = tipo === 'res';
  const modulos = res ? 26 : 20;
  const mw = W / modulos;
  // vidro: azul petróleo com leve variação por painel
  for (let i = 0; i < modulos; i++) {
    const v = 0.85 + rnd() * 0.25;
    g1.fillStyle = res ? `rgb(${126 * v | 0},${152 * v | 0},${176 * v | 0})` : `rgb(${168 * v | 0},${194 * v | 0},${216 * v | 0})`;
    g1.fillRect(i * mw, 0, mw, H);
  }
  // reflexo diagonal suave
  const rf = g1.createLinearGradient(0, 0, W, H);
  rf.addColorStop(0, 'rgba(255,255,255,0)'); rf.addColorStop(.5, 'rgba(255,255,255,.12)'); rf.addColorStop(1, 'rgba(255,255,255,0)');
  g1.fillStyle = rf; g1.fillRect(0, 0, W, H);
  // caixilhos
  g1.fillStyle = res ? '#2a2119' : '#4b5a66';
  for (let i = 0; i <= modulos; i++) g1.fillRect(i * mw - (res ? 2 : 1.5), 0, res ? 4 : 3, H);
  g1.fillRect(0, 0, W, 4); g1.fillRect(0, H - 4, W, 4);
  if (!res) { g1.fillRect(0, H * 0.72, W, 3); }
  else { g1.fillStyle = 'rgba(20,16,12,.55)'; g1.fillRect(0, H * 0.78, W, H * 0.22); }
  // interiores
  g2.fillStyle = '#000'; g2.fillRect(0, 0, W, H);
  let i = 0;
  while (i < modulos) {
    const largura = res ? 2 + (rnd() * 4 | 0) : 2 + (rnd() * 5 | 0);
    const aceso = rnd() < (res ? 0.42 : 0.2);
    if (aceso) {
      const quente = rnd() < 0.8;
      const a = 0.35 + rnd() * 0.6;
      const gr = g2.createLinearGradient(0, 0, 0, H);
      const cor = quente ? '255,196,130' : '210,226,255';
      gr.addColorStop(0, `rgba(${cor},${a})`); gr.addColorStop(.18, `rgba(${cor},${a * 0.95})`); gr.addColorStop(1, `rgba(${cor},${a * 0.35})`);
      g2.fillStyle = gr; g2.fillRect(i * mw + 2, 4, largura * mw - 4, H * (res ? 0.74 : 0.92));
      if (res && rnd() < 0.5) { g2.fillStyle = `rgba(255,236,210,${a * 0.5})`; g2.fillRect(i * mw + 2, 4, (largura * mw - 4) * (0.2 + rnd() * 0.3), H * 0.74); }
      if (!res) { g2.fillStyle = `rgba(255,248,235,${a})`; g2.fillRect(i * mw + 2, 6, largura * mw - 4, 3); }
    }
    i += largura;
  }
  g2.fillStyle = '#000';
  for (let k = 0; k <= modulos; k++) g2.fillRect(k * mw - 2, 0, 4, H);
  return { map: texDe(c1), emissiveMap: texDe(c2) };
}
function texturaRipas(base, escuro, n, w = 1024, h = 256) {
  const [c, g] = tela(w, h);
  g.fillStyle = escuro; g.fillRect(0, 0, w, h);
  const passo = w / n;
  for (let i = 0; i < n; i++) {
    const v = 0.8 + rnd() * 0.35;
    const [r, gg, b] = base;
    const gr = g.createLinearGradient(i * passo, 0, i * passo + passo * 0.62, 0);
    gr.addColorStop(0, `rgb(${r * v * 0.75 | 0},${gg * v * 0.75 | 0},${b * v * 0.75 | 0})`);
    gr.addColorStop(.5, `rgb(${r * v | 0},${gg * v | 0},${b * v | 0})`);
    gr.addColorStop(1, `rgb(${r * v * 0.7 | 0},${gg * v * 0.7 | 0},${b * v * 0.7 | 0})`);
    g.fillStyle = gr; g.fillRect(i * passo, 0, passo * 0.62, h);
  }
  return texDe(c, { repetir: true });
}
function texturaJanelasCidade() {
  const [c, g] = tela(256, 256), [c2, g2] = tela(256, 256);
  g.fillStyle = '#b9b6ae'; g.fillRect(0, 0, 256, 256);
  g2.fillStyle = '#000'; g2.fillRect(0, 0, 256, 256);
  for (let y = 8; y < 256; y += 16) for (let x = 6; x < 256; x += 14) {
    g.fillStyle = '#4c5d6c'; g.fillRect(x, y, 8, 9);
    if (rnd() < 0.32) { g2.fillStyle = `rgba(255,${190 + rnd() * 50 | 0},${120 + rnd() * 60 | 0},${0.5 + rnd() * 0.5})`; g2.fillRect(x, y, 8, 9); }
  }
  return { map: texDe(c), emissiveMap: texDe(c2) };
}

/* ---------- Materiais ---------- */
const MAT = {
  concreto: new THREE.MeshStandardMaterial({ color: C('#d8d4cc'), roughness: 0.85 }),
  concretoEsc: new THREE.MeshStandardMaterial({ color: C('#5b6266'), roughness: 0.9 }),
  bronze: new THREE.MeshStandardMaterial({ color: C('#a27a55'), roughness: 0.32, metalness: 0.75, envMapIntensity: 1.1 }),
  bronzeEsc: new THREE.MeshStandardMaterial({ color: C('#3a2b21'), roughness: 0.42, metalness: 0.55 }),
  forro: new THREE.MeshStandardMaterial({ color: C('#9a6d47'), roughness: 0.55, metalness: 0.15 }),
  nucleo: new THREE.MeshStandardMaterial({ color: C('#7e878a'), roughness: 0.9 }),
  corredor: new THREE.MeshStandardMaterial({ color: C('#13202c'), roughness: 1 }),
  led: new THREE.MeshBasicMaterial({ color: C('#ffc285'), toneMapped: false }),
  ledFrio: new THREE.MeshBasicMaterial({ color: C('#ffe2bf'), toneMapped: false }),
  guarda: new THREE.MeshStandardMaterial({ color: C('#a9c7dc'), transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.6, depthWrite: false }),
  agua: new THREE.MeshStandardMaterial({ color: C('#18364f'), roughness: 0.2, metalness: 0, envMapIntensity: 0.12, emissive: C('#0b2236'), emissiveIntensity: 0.45 }), // azul-marinho, como nos renders
  verde: new THREE.MeshStandardMaterial({ color: C('#2f5b3c'), roughness: 1 }),
  folhagem: new THREE.MeshStandardMaterial({ color: C('#2f5537'), roughness: 0.95, flatShading: true }),
  madeira: new THREE.MeshStandardMaterial({ color: C('#8a6141'), roughness: 0.6 }),
  deck: new THREE.MeshStandardMaterial({ color: C('#7c5a3e'), roughness: 0.7 }),
  rua: new THREE.MeshStandardMaterial({ color: C('#18232f'), roughness: 1 }),
  calcada: new THREE.MeshStandardMaterial({ color: C('#223142'), roughness: 1 }),
  chao: new THREE.MeshStandardMaterial({ color: C('#0d1826'), roughness: 1 }),
  interior: new THREE.MeshStandardMaterial({ color: C('#1c1712'), roughness: 0.6, emissive: C('#ffbe7d'), emissiveIntensity: 0.55 }),
  vidroTerreo: new THREE.MeshStandardMaterial({ color: C('#2a3a44'), roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.38, depthWrite: false }),
  corten: new THREE.MeshStandardMaterial({ color: C('#5a3220'), roughness: 0.75, metalness: 0.2 })
};
const fantasmas = []; // tudo que some quando um andar está em foco
const grupoFachada = new THREE.Group(); cena.add(grupoFachada); // vidro: só no modo Prédio
const grupoUnidades = new THREE.Group(); cena.add(grupoUnidades); // unidades: só no modo Unidades

/* ---------- Chão, ruas, calçadas e entorno ---------- */
const chao = new THREE.Mesh(new THREE.CircleGeometry(1000, 64), MAT.chao);
chao.rotation.x = -Math.PI / 2; chao.position.y = -0.62; chao.receiveShadow = true; cena.add(chao);
const grade = new THREE.GridHelper(900, 90, C('#2a4058'), C('#182a3c'));
grade.material.transparent = true; grade.material.opacity = 0.35; grade.position.y = -0.6; cena.add(grade);
function faixaChao(x0, x1, z0, z1, mat, y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; cena.add(m); return m; }
function rua(z, larg) {
  faixaChao(-900, 900, z - larg / 2, z + larg / 2, MAT.rua, -0.14);
  const tr = new THREE.MeshBasicMaterial({ color: C('#5b6d7e') });
  for (let x = -400; x < 400; x += 9) faixaChao(x, x + 4.5, z - 0.12, z + 0.12, tr, -0.12);
  faixaChao(-900, 900, z - larg / 2 - 3.2, z - larg / 2, MAT.calcada, -0.03);
  faixaChao(-900, 900, z + larg / 2, z + larg / 2 + 3.2, MAT.calcada, -0.03);
}
const Z_RUA_COSTA = -60;
const _nRuas = cena.children.length;
rua(26.5, 12); rua(Z_RUA_COSTA, 11); // o lote vai de z = −22,8 a 17,2; a Henrique Galúcio fica na outra face da quadra (≈ 82 m entre os eixos das avenidas, pelo mapa)
const grupoRuas = new THREE.Group(); cena.children.slice(_nRuas).forEach((o) => grupoRuas.add(o)); cena.add(grupoRuas);
const PX0 = -15.6, PX1 = 15.6, PZ0 = -10.2, PZ1 = 9.8;
const grupoProcBase = new THREE.Group(); cena.add(grupoProcBase); // prédio desenhado por código (reserva)
grupoProcBase.add(faixaChao(PX0 - 3, PX1 + 3, PZ1, 13, MAT.calcada, 0.13));
(function entorno() {
  // quadras da cidade: blocos lisos em azul-escuro, sem textura
  const mat = new THREE.MeshStandardMaterial({ color: C('#1b2c3e'), roughness: 0.95 });
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const inst = new THREE.InstancedMesh(geo, mat, 300);
  const mtx = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < 1200 && n < 300; i++) {
    const x = (rnd() - 0.5) * 560, z = (rnd() - 0.5) * 560;
    if (Math.abs(x) < 34 && Math.abs(z) < 30) continue;
    if (Math.hypot(x + 27, z - 30) < 40 || (x < 0 && z > 20 && Math.hypot(x + 27, z - 30) < 70 && x > -60)) continue;
    if (Math.abs(z - 19) < 11 || Math.abs(z + 22) < 10) continue;
    if ((Math.abs(x) < 48 && Math.abs(z) < 300) || (Math.abs(z) < 40 && x > 30)) continue; // corredores livres para as câmeras
    const d = Math.hypot(x, z);
    const h = 4 + rnd() * (d < 120 ? 10 : 7) + (rnd() > 0.94 ? 16 : 0);
    const w = 9 + rnd() * 15, p = 9 + rnd() * 15;
    mtx.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, p));
    inst.setMatrixAt(n++, mtx);
  }
  inst.count = n; inst.receiveShadow = true; inst.castShadow = true; // blocos da cidade desligados: só o prédio e as ruas
})();
// sebe/jardineira com folhagem
function sebe(x0, x1, z0, z1, y, densidade = 1.3, pai = cena) {
  caixa(x0, x1, y, y + 0.45, z0, z1, MAT.verde, false, pai);
  const n = Math.max(4, Math.round(Math.abs((x1 - x0) * (z1 - z0)) * densidade));
  const inst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), MAT.folhagem, n);
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const s = 0.6 + rnd() * 0.9;
    m.compose(new THREE.Vector3(x0 + rnd() * (x1 - x0), y + 0.5 + rnd() * 0.35, z0 + rnd() * (z1 - z0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, 0)), new THREE.Vector3(s, s * 0.8, s));
    inst.setMatrixAt(i, m);
  }
  inst.castShadow = true; pai.add(inst); return inst;
}

/* ---------- Materiais da fachada (tirados dos renders do book) ---------- */
function texturaCortenVelho() { // corten envelhecido: marrom de bronze velho, fosco, com manchas suaves
  const [c, g] = tela(1024, 1024);
  g.fillStyle = '#4e3121'; g.fillRect(0, 0, 1024, 1024);
  const tons = ['rgba(104,66,40,.28)', 'rgba(58,34,20,.32)', 'rgba(120,78,46,.18)', 'rgba(40,24,14,.25)', 'rgba(92,52,30,.22)'];
  for (let i = 0; i < 2600; i++) { const r = 3 + rnd() * 40, x = rnd() * 1024, y = rnd() * 1024; g.fillStyle = tons[(rnd() * tons.length) | 0]; g.beginPath(); g.ellipse(x, y, r, r * (0.3 + rnd() * 0.8), rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 260; i++) { const x = rnd() * 1024, y = rnd() * 1024; g.fillStyle = 'rgba(30,16,8,.12)'; g.fillRect(x, y, 1 + rnd() * 2, 20 + rnd() * 90); } // escorridos
  g.fillStyle = 'rgba(22,12,6,.6)';
  for (let x = 0; x <= 1024; x += 256) g.fillRect(x - 2, 0, 4, 1024);
  for (let y = 0; y <= 1024; y += 512) g.fillRect(0, y - 2, 1024, 4);
  return texDe(c, { repetir: true });
}
const SVG_CX = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="195 340 705 405" width="1410" height="810"><path fill="#fff" d="M469.4,737.3h-3.9c12.4-14.8,24.8-29.5,37.1-44.1-82.4,0-164.8,0-247.2.1-12.7,0-23.3-9.2-23.2-23.3.4-60.5.2-121.1.2-181.6v-74.6c0-6.2,1.8-11.6,6.3-16,4.6-4.5,10.2-5.9,16.5-5.9h247.5c-11.5-13.7-23.1-27.4-34.6-41.1-.8-.9-1.4-2-2.1-3h.3-222.6c-8.3,2-16.4,4.1-23.8,8.7-16.2,10-26.5,24.2-30.6,42.8-.3,1.3-.7,2.6-1,3.9v278.4c2.2,12,6.9,23,13.7,31.9l5,5.8c1.2,1,2.9,2.2,4.5,3.4,12.6,10.2,26.9,14.9,43,14.9h214.7c.1,0,.3-.2.4-.3h-.2Z"/> <path fill="#fff" d="M730.2,542.5c-44.9,53.4-89.8,106.7-135,160.4-9.7,11.5-19.4,22.9-29.1,34.4h-57.5c55-65.3,109.4-130,163.9-194.7-7.9-9.4-15.6-18.5-23.2-27.6-46-54.7-92.1-109.4-138.1-164.1-.8-.9-1.4-2-2.1-3h57.6c.5.7,1,1.5,1.6,2.3v.1c.5.8,1.1,1.6,1.8,2.3,16,18.9,31.9,37.8,47.9,56.6,29.6,35.2,59.3,70.5,89,105.7,7.7,9.1,15.3,18.3,23.2,27.6h0Z"/> <path fill="#fff" d="M893.2,347.8c-.8,1.3-1.5,2.8-2.5,3.9-38.1,45.3-76.2,90.5-114.2,135.8-5.7,6.7-11.3,13.5-17,20.2-3.8,4.6-7.7,9.2-11.5,13.7-.1.1-.2.2-.3.4-1.9-2.3-3.9-4.6-5.8-6.9-7.7-9.1-15.3-18.2-23-27.3,3.9-4.6,7.7-9.2,11.6-13.7,5.8-6.8,11.5-13.7,17.3-20.5,20.4-24.2,40.8-48.5,61.2-72.7,9.2-10.9,18.3-21.9,27.4-32.8h56.9l-.1-.1Z"/> <path fill="#fff" d="M893.2,735.4v1.9h-56.6c-29.6-35.2-59.2-70.3-88.9-105.6-5.8-6.9-11.7-13.9-17.6-20.8-3.8-4.5-7.5-8.9-11.2-13.4,9.6-11.4,19.2-22.8,28.8-34.2,3.7,4.4,7.4,8.8,11.1,13.2,5.9,7,11.8,14,17.7,21,22,26,43.9,52,65.9,78,16.9,20,33.8,40,50.8,59.9h0Z"/> <path fill="#fff" d="M658.7,627.3l.3.2c-31,36.7-61.9,73.2-92.8,109.7h-57.5c55-65.3,109.4-130,163.9-194.7-7.9-9.4-15.6-18.5-23.2-27.6-46-54.7-92.1-109.4-138.1-164.1-.8-.9-1.4-2-2.1-3h57.6c1.1,1.6,2.2,3.2,3.4,4.7,40,47.4,80,94.7,120.1,142.1,3.7,4.4,7.5,8.7,11.3,13.3,0,0,.1-.1.2-.2l28.5,33.9-71.5,85.8h0l-.1-.1Z"/></svg>';
function texturaCorten() {
  const [c, g] = tela(512, 512);
  g.fillStyle = '#6a3118'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const r = 4 + rnd() * 26, x = rnd() * 512, y = rnd() * 512;
    const tons = ['rgba(138,66,30,.35)', 'rgba(84,36,16,.35)', 'rgba(160,84,40,.25)', 'rgba(60,26,12,.3)'];
    g.fillStyle = tons[(rnd() * 4) | 0]; g.beginPath(); g.ellipse(x, y, r, r * (0.4 + rnd()), rnd() * 3, 0, 7); g.fill();
  }
  g.fillStyle = 'rgba(30,12,6,.55)';
  for (let x = 0; x <= 512; x += 128) g.fillRect(x - 1, 0, 2, 512);
  for (let y = 0; y <= 512; y += 256) g.fillRect(0, y - 1, 512, 2);
  return texDe(c, { repetir: true });
}
function texturaLetreiro(txt, w, h, fonte, cor) {
  const [c, g] = tela(w, h);
  g.clearRect(0, 0, w, h); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = fonte; g.fillText(txt, w / 2, h / 2 + 4);
  return texDe(c);
}
const MF = {
  champ: new THREE.MeshStandardMaterial({ color: C('#bba98d'), roughness: 0.3, metalness: 0.72, envMapIntensity: 1.25 }),
  champFosco: new THREE.MeshStandardMaterial({ color: C('#a99a83'), roughness: 0.5, metalness: 0.35 }),
  ardosia: new THREE.MeshStandardMaterial({ color: C('#3b4352'), roughness: 0.5, metalness: 0.25, envMapIntensity: 0.8 }),
  granito: new THREE.MeshStandardMaterial({ map: (function () {
    const [c, g] = tela(256, 512);
    g.fillStyle = '#c4bfb7'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 4000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(90,86,80,.12)' : 'rgba(255,255,255,.12)'; g.fillRect(rnd() * 256, rnd() * 512, 1.5, 1.5); }
    g.fillStyle = 'rgba(70,66,60,.35)';
    for (let x = 0; x <= 256; x += 64) g.fillRect(x - 0.5, 0, 1, 512);
    for (let y = 0; y <= 512; y += 64) g.fillRect(0, y - 0.5, 256, 1);
    const t = texDe(c, { repetir: true }); t.repeat.set(4, 16); return t;
  })(), roughness: 0.72, metalness: 0.04 }),
  grafite: new THREE.MeshStandardMaterial({ color: C('#262c35'), roughness: 0.6, metalness: 0.25 }),
  guarda: new THREE.MeshStandardMaterial({ color: C('#eef3f7'), transparent: true, opacity: 0.74, roughness: 0.04, metalness: 0.6, envMapIntensity: 1.8, depthWrite: false }),
  forroQuente: new THREE.MeshStandardMaterial({ color: C('#8a603c'), roughness: 0.6, emissive: C('#ffad66'), emissiveIntensity: 0.85, side: THREE.DoubleSide }),
  aco: new THREE.MeshStandardMaterial({ color: C('#c4c9ce'), roughness: 0.22, metalness: 0.9 }),
  caixilho: new THREE.MeshStandardMaterial({ color: C('#2a2420'), roughness: 0.4, metalness: 0.6 }),
  vidroLobby: (function () {
    // vidro meio espelhado, meio transparente: de frente deixa ver o hall; de lado vira espelho do céu e da rua (efeito Fresnel)
    // faixas diagonais de reflexo (como o brilho do céu passando no vidro)
    const [c, g] = tela(512, 256);
    g.fillStyle = 'rgb(196,206,212)'; g.fillRect(0, 0, 512, 256);
    // grão fino: quebra a nitidez do que está atrás, como vidro levemente fosco
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '120,135,145'},.18)`; g.fillRect(rnd() * 512, rnd() * 256, 1.5, 1.5); }
    [[60, 70, .55], [150, 24, .35], [300, 110, .5], [430, 30, .3]].forEach(([x, w, a]) => {
      const gr = g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.save(); g.transform(1, 0, -0.55, 1, 70, 0); g.fillStyle = gr; g.fillRect(x - 40, 0, w + 80, 256); g.restore();
    });
    const t = texDe(c);
    const m = new THREE.MeshStandardMaterial({ map: t, color: C('#5b6a73'), transparent: true, opacity: 0.66, roughness: 0.16, metalness: 0.9, depthWrite: false, envMapIntensity: 1.4 });
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', [
        '#include <dithering_fragment>',
        'float frVidro = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.2);',
        'float faixa = clamp((texture2D(map, vUv).r - 0.77) * 2.2, 0.0, 0.4);',
        'gl_FragColor.a = clamp(mix(0.66, 0.96, frVidro) + faixa * 0.5, 0.0, 0.97);'
      ].join('\n'));
    };
    return m;
  })(),
  pedra: new THREE.MeshStandardMaterial({ color: C('#d8cfc2'), roughness: 0.3 }),
  tunel: new THREE.MeshStandardMaterial({ color: C('#1a1d21'), roughness: 0.95, side: THREE.BackSide }),
  luz: new THREE.MeshBasicMaterial({ color: C('#fff2df'), toneMapped: false }),
  ledBranco: new THREE.MeshBasicMaterial({ color: C('#fff6ea'), toneMapped: false }),
  corten: new THREE.MeshStandardMaterial({ map: texturaCorten(), roughness: 0.82, metalness: 0.12 })
};
MF.corten.map.repeat.set(2, 1);
const grupoDeco = new THREE.Group(); cena.add(grupoDeco); // acabamentos da fachada: só no modo Prédio
// barra fina entre dois pontos do plano (x, z), na altura y — usada nos LEDs das lâminas
function barra(x0, z0, x1, z1, y0, y1, esp, mat, pai) {
  const comp = Math.hypot(x1 - x0, z1 - z0);
  const m = new THREE.Mesh(new THREE.BoxGeometry(comp, y1 - y0, esp), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
  pai.add(m); return m;
}
// contorno no plano (pontos [x, z]) extrudado na vertical
function placa(pts, y, esp, mat, pai, furos) {
  const s = new THREE.Shape();
  pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
  s.closePath();
  (furos || []).forEach((f) => { const h = new THREE.Path(); f.forEach(([x, z], i) => (i ? h.lineTo(x, -z) : h.moveTo(x, -z))); h.closePath(); s.holes.push(h); });
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.position.y = y; m.castShadow = true; m.receiveShadow = true;
  pai.add(m); return m;
}
// carro simples (para dar escala)
function carro(x, z, rot, cor, pai = cena) {
  const g = new THREE.Group();
  const lat = new THREE.MeshStandardMaterial({ color: C(cor), roughness: 0.25, metalness: 0.75, envMapIntensity: 1.3 });
  const vid = new THREE.MeshStandardMaterial({ color: C('#11161b'), roughness: 0.05, metalness: 0.9 });
  const pneu = new THREE.MeshStandardMaterial({ color: C('#111'), roughness: 0.9 });
  caixa(-2.25, 2.25, 0.32, 0.95, -0.9, 0.9, lat, true, g);
  caixa(-1.1, 1.1, 0.95, 1.42, -0.8, 0.8, vid, true, g);
  caixa(-0.95, 0.95, 1.42, 1.46, -0.76, 0.76, lat, false, g);
  const rg = new THREE.CylinderGeometry(0.33, 0.33, 0.24, 14); rg.rotateX(Math.PI / 2);
  [[-1.45, -0.82], [-1.45, 0.82], [1.45, -0.82], [1.45, 0.82]].forEach(([a, b]) => { const r = new THREE.Mesh(rg, pneu); r.position.set(a, 0.33, b); g.add(r); });
  caixa(2.24, 2.27, 0.68, 0.8, -0.8, -0.45, MF.ledBranco, false, g); caixa(2.24, 2.27, 0.68, 0.8, 0.45, 0.8, MF.ledBranco, false, g);
  caixa(-2.27, -2.24, 0.7, 0.8, -0.85, 0.85, new THREE.MeshBasicMaterial({ color: C('#d0252b'), toneMapped: false }), false, g);
  g.position.set(x, 0.05, z); g.rotation.y = rot; pai.add(g); return g;
}

/* ---------- Embasamento: térreo e dois pilotis (garagem) ---------- */
const ZT = PZ1 - 1.0; // plano do térreo, recuado sob a marquise
const _nBase = cena.children.length;
(function embasamento() {
  // volume interno
  caixa(PX0 + 0.8, PX1 - 0.8, 4.3, 10.28, PZ0 + 0.8, PZ1 - 0.9, MAT.concretoEsc);
  caixa(PX0 + 0.8, PX1 - 0.8, 0.005, 4.3, PZ0 + 0.8, ZT - 9.2, MAT.concretoEsc);
  /* Térreo (frente), da esquerda (leste) para a direita (oeste), como na elevação:
     corten · garagem · pilar · hall de vidro com porta dupla · corten com "CX" · garagem · corten */
  const H = 3.95;
  const cort = (x0, x1, y0 = 0, y1 = H) => caixa(x0, x1, y0, y1, ZT - 0.3, ZT, MF.corten);
  cort(PX0 + 0.6, -10.7); cort(-7.0, -6.5); cort(6.9, 11.85); cort(15.05, PX1 - 0.6);
  cort(-10.7, -7.0, 3.15, H); cort(11.85, 15.05, 3.15, H);
  // garagens: túneis escuros com luz no teto
  [[-10.7, -7.0], [11.85, 15.05]].forEach(([x0, x1]) => {
    caixa(x0 + 0.01, x1 - 0.01, 0.02, 3.13, ZT - 9, ZT - 0.02, MF.tunel, false);
    caixa(x0 + 0.4, x1 - 0.4, 3.08, 3.12, ZT - 8, ZT - 0.6, MF.luz, false);
    caixa(x0, x1, 0.0, 0.03, ZT, PZ1 - 0.01, new THREE.MeshStandardMaterial({ color: C('#6c6a66'), roughness: 0.9 }), false);
  });
  /* Hall do térreo (planta do térreo + render do hall): só o que se vê pela fachada de vidro.
     Leste (−x) = IN Coffee; meio = catracas e elevadores na parede do fundo; oeste (+x) = recepção e lounge. */
  (function hall() {
    const X0 = -6.46, X1 = 6.86, ZF = ZT - 0.1, ZB = ZT - 7.1, HT = H - 0.03, YP = 0.015;
    const larg = X1 - X0, prof = ZF - ZB;
    // piso: porcelanato claro em placas grandes
    const [cp, gp] = tela(512, 512);
    gp.fillStyle = '#b3a593'; gp.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2500; i++) { gp.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '160,140,120'},.06)`; gp.fillRect(rnd() * 512, rnd() * 512, 3, 3); }
    gp.fillStyle = 'rgba(150,132,112,.45)'; for (let k = 0; k <= 512; k += 128) { gp.fillRect(k - 1, 0, 2, 512); gp.fillRect(0, k - 1, 512, 2); }
    const tp = texDe(cp, { repetir: true }); tp.repeat.set(larg / 4.8, prof / 4.8);
    const piso = plano(larg, prof, new THREE.MeshBasicMaterial({ map: tp, color: C('#efe3d6') }) /* piso interno sem luz do céu, iluminado só pelo hall */);
    piso.rotation.x = -Math.PI / 2; piso.position.set((X0 + X1) / 2, YP, (ZF + ZB) / 2);
    piso.receiveShadow = true;
    // forro em microcimento com spots
    const teto = plano(larg, prof, new THREE.MeshStandardMaterial({ color: C('#d9c7b0'), roughness: 0.9, emissive: C('#f0dcc2'), emissiveIntensity: 0.32 }));
    teto.rotation.x = Math.PI / 2; teto.position.set((X0 + X1) / 2, HT, (ZF + ZB) / 2);
    teto.material.side = THREE.DoubleSide; teto.castShadow = true;
    const spotG = new THREE.CircleGeometry(0.07, 10); spotG.rotateX(Math.PI / 2);
    const spots = new THREE.InstancedMesh(spotG, MF.luz, 40); const mm = new THREE.Matrix4(); let ns = 0;
    for (let x = X0 + 1.1; x < X1 - 0.5; x += 2.1) for (let z = ZF - 1.2; z > ZB + 0.6; z -= 2) { mm.makeTranslation(x, HT - 0.01, z); spots.setMatrixAt(ns++, mm); }
    spots.count = ns; cena.add(spots);
    // parede do fundo: revestimento amadeirado com LED no alto e os três elevadores em inox
    const ripa = texturaRipas([176, 120, 78], '#7a4e30', 70);
    ripa.repeat.set(3, 1);
    const madeira = new THREE.MeshStandardMaterial({ map: ripa, roughness: 0.6, emissive: C('#ffb877'), emissiveMap: ripa, emissiveIntensity: 0.32 });
    const fundo = plano(larg, HT - YP, madeira); fundo.position.set((X0 + X1) / 2, (HT + YP) / 2, ZB);
    caixa(X0, X1, HT - 0.42, HT - 0.38, ZB + 0.01, ZB + 0.06, MF.ledBranco, false);
    const inox = new THREE.MeshStandardMaterial({ color: C('#c9cdd1'), roughness: 0.25, metalness: 0.85, emissive: C('#6b625a'), emissiveIntensity: 0.25 });
    [-1.7, 0.2, 2.1].forEach((x) => {
      caixa(x - 0.62, x + 0.62, YP, 2.5, ZB + 0.01, ZB + 0.06, inox, false);
      caixa(x - 0.012, x + 0.012, YP, 2.5, ZB + 0.06, ZB + 0.07, MF.caixilho, false);
      caixa(x - 0.2, x + 0.2, 2.62, 2.72, ZB + 0.01, ZB + 0.05, MF.caixilho, false);
      caixa(x + 0.85, x + 0.9, 1.0, 2.1, ZB + 0.01, ZB + 0.05, MF.ledBranco, false);
    });
    // parede leste (café): corten, banco verde em L e balcão de mármore verde
    const corten = new THREE.MeshStandardMaterial({ map: MF.corten.map, roughness: 0.8, emissive: C('#7a3a1c'), emissiveIntensity: 0.25 });
    const pl = plano(prof, HT - YP, corten); pl.rotation.y = Math.PI / 2; pl.position.set(X0, (HT + YP) / 2, (ZF + ZB) / 2);
    caixa(X0, X0 + 0.05, HT - 0.42, HT - 0.38, ZB, ZF, MF.ledBranco, false);
    const verde = new THREE.MeshStandardMaterial({ color: C('#43563c'), roughness: 0.8, emissive: C('#2a3a26'), emissiveIntensity: 0.2 });
    caixa(X0 + 0.02, X0 + 0.6, YP, 0.45, ZB + 2.2, ZF - 0.4, verde, false);
    caixa(X0 + 0.02, X0 + 0.25, 0.45, 1.0, ZB + 2.2, ZF - 0.4, verde, false);
    const marmore = new THREE.MeshStandardMaterial({ color: C('#2f4a3e'), roughness: 0.15, metalness: 0.2, emissive: C('#1c2d26'), emissiveIntensity: 0.3 });
    caixa(X0 + 0.3, X0 + 2.4, YP, 1.05, ZB + 1.0, ZB + 1.6, marmore, false);
    // mesas e cadeiras do IN Coffee
    const madeiraEsc = new THREE.MeshStandardMaterial({ color: C('#4a3424'), roughness: 0.55 });
    const cinza = new THREE.MeshStandardMaterial({ color: C('#6f6d6a'), roughness: 0.7 });
    [[X0 + 1.4, ZF - 1.3], [X0 + 2.9, ZF - 1.3], [X0 + 1.4, ZF - 3.0], [X0 + 2.9, ZF - 3.0]].forEach(([x, z]) => {
      caixa(x - 0.35, x + 0.35, 0.72, 0.76, z - 0.35, z + 0.35, madeiraEsc, false);
      caixa(x - 0.04, x + 0.04, YP, 0.72, z - 0.04, z + 0.04, MF.caixilho, false);
      [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].forEach(([dx, dz]) => caixa(x + dx - 0.2, x + dx + 0.2, YP, 0.46, z + dz - 0.2, z + dz + 0.2, cinza, false));
    });
    // catracas em inox e guarda-corpo, à frente dos elevadores
    const zc = ZB + 2.6;
    [-0.6, 0.3, 1.2].forEach((x) => { caixa(x - 0.12, x + 0.12, YP, 1.0, zc - 0.5, zc + 0.5, inox, false); caixa(x - 0.11, x + 0.11, 1.0, 1.7, zc + 0.35, zc + 0.42, inox, false); });
    caixa(-3.4, -0.85, 0.98, 1.02, zc - 0.02, zc + 0.02, inox, false);
    caixa(1.5, 4.0, 0.98, 1.02, zc - 0.02, zc + 0.02, inox, false);
    for (let x = -3.4; x <= 4.01; x += 1.2) if (x < -0.85 || x > 1.45) caixa(x - 0.02, x + 0.02, YP, 1.0, zc - 0.02, zc + 0.02, inox, false);
    // pilares revestidos em corten junto ao vidro
    [-3.7, 3.4].forEach((x) => caixa(x - 0.34, x + 0.34, YP, HT, ZF - 0.85, ZF - 0.17, MF.corten));
    // banco orgânico de madeira com plantas, sofá curvo e recepção em mármore escuro (lado oeste)
    const banco = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.42, 18), new THREE.MeshStandardMaterial({ color: C('#9a5a2c'), roughness: 0.5, emissive: C('#5a2e12'), emissiveIntensity: 0.25 }));
    banco.scale.set(1.9, 1, 0.55); banco.position.set(-2.4, 0.22, ZF - 0.55); cena.add(banco);
    const branco = new THREE.MeshStandardMaterial({ color: C('#bdb4a8'), roughness: 0.9 });
    const sofa = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.32, 10, 22, Math.PI * 0.9), branco);
    sofa.rotation.x = -Math.PI / 2; sofa.position.set(3.9, 0.36, ZF - 1.6); sofa.scale.set(1, 1, 0.9); cena.add(sofa);
    const mEscuro = new THREE.MeshStandardMaterial({ color: C('#2b2826'), roughness: 0.2, metalness: 0.2 });
    caixa(5.3, 6.0, YP, 1.1, ZB + 1.6, ZB + 4.0, mEscuro, false);
    caixa(5.2, 6.05, 1.1, 1.16, ZB + 1.5, ZB + 4.1, MF.pedra, false);
    // vasos com plantas
    [[-3.1, ZF - 0.55], [-1.7, ZF - 0.55], [X1 - 0.5, ZF - 0.5], [-4.6, ZB + 0.5], [X1 - 0.6, ZB + 0.6]].forEach(([x, z]) => {
      caixa(x - 0.22, x + 0.22, YP, 0.45, z - 0.22, z + 0.22, cinza, false);
      sebe(x - 0.28, x + 0.28, z - 0.28, z + 0.28, 0.25, 4);
    });
    // parede oeste clara
    const po = plano(prof, HT - YP, new THREE.MeshBasicMaterial({ color: C('#9c8a76') }));
    po.rotation.y = -Math.PI / 2; po.position.set(X1, (HT + YP) / 2, (ZF + ZB) / 2);
  })();
  // fachada de vidro com caixilhos finos e porta dupla
  const vidroHall = caixa(-6.5, 6.9, 0.02, H, ZT - 0.04, ZT, MF.vidroLobby, false); vidroHall.renderOrder = 3;
  [-6.5, -4.65, -2.8, -0.95, 0.9, 2.85, 4.875, 6.9].forEach((x) => caixa(x - 0.04, x + 0.04, 0, H, ZT - 0.06, ZT + 0.04, MF.caixilho, false));
  caixa(-6.5, 6.9, 3.1, 3.16, ZT - 0.06, ZT + 0.04, MF.caixilho, false);
  caixa(-6.5, 6.9, 0, 0.08, ZT - 0.06, ZT + 0.05, MF.caixilho, false);
  [4.6, 5.15].forEach((x) => caixa(x - 0.03, x + 0.03, 0.8, 2.3, ZT + 0.04, ZT + 0.1, MF.champ, false));
  // letreiro CX no corten
  // logo da CX (arquivo oficial, em branco) no painel de corten
  (function logoCX() {
    const svg = SVG_CX;
    const img = new Image();
    img.onload = () => {
      const [c, g] = tela(1024, Math.round(1024 * 405 / 705));
      g.drawImage(img, 0, 0, c.width, c.height);
      const mat = new THREE.MeshBasicMaterial({ map: texDe(c), transparent: true, toneMapped: false, color: C('#f2efea'), depthWrite: false });
      const w = 1.1, lc = plano(w, w * 405 / 705, mat, grupoProcBase); lc.position.set(9.4, 2.55, ZT + 0.03);
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  })();
  // jardineiras na calçada
  const jard = new THREE.MeshStandardMaterial({ color: C('#4a4642'), roughness: 0.8 });
  [[PX0 + 1.2, -11.3], [-6.2, -2.9], [7.3, 11.2]].forEach(([x0, x1]) => {
    caixa(x0, x1, 0, 0.55, ZT + 0.3, ZT + 1.2, jard);
    sebe(x0 + 0.1, x1 - 0.1, ZT + 0.4, ZT + 1.1, 0.55, 1.6);
  });
  /* Marquise chanfrada, em champagne, com LED na borda */
  const zA = ZT - 0.3, zB = PZ1 + 2.7, x0m = -11.2, x1m = 11.9;
  const perfil = new THREE.Shape();
  [[zA, 3.95], [zB, 4.22], [zB, 4.42], [zA, 4.55]].forEach(([z, y], i) => (i ? perfil.lineTo(-z, y) : perfil.moveTo(-z, y)));
  perfil.closePath();
  const gM = new THREE.ExtrudeGeometry(perfil, { depth: x1m - x0m, bevelEnabled: false });
  gM.rotateY(Math.PI / 2); gM.translate(x0m, 0, 0);
  const marq = new THREE.Mesh(gM, MF.champ); marq.castShadow = true; marq.receiveShadow = true; cena.add(marq);
  caixa(x0m, x1m, 4.18, 4.22, zB - 0.12, zB - 0.06, MF.ledBranco, false);
  for (let x = x0m + 1.5; x < x1m - 1; x += 2.6) caixa(x - 0.18, x + 0.18, 4.04, 4.06, PZ1 + 0.6, PZ1 + 0.96, MF.luz, false);
  /* Pilotis: ripas de madeira entre a marquise e o garden, no pórtico */
  const ripaTex = texturaRipas([150, 98, 62], '#1a120c', 120);
  const fundo = new THREE.MeshStandardMaterial({ map: ripaTex, roughness: 0.65 });
  const xr0 = PX0 + 0.75, xr1 = PX1 - 0.75;
  const nR = 112, passo = (xr1 - xr0) / nR;
  const geo = new THREE.BoxGeometry(passo * 0.55, 10.28 - 4.55, 0.32);
  const inst = new THREE.InstancedMesh(geo, MAT.madeira, nR * 2);
  const m = new THREE.Matrix4(); let k = 0;
  [PZ1 - 0.2, PZ0 + 0.2].forEach((z) => {
    for (let i = 0; i < nR; i++) {
      const v = 0.85 + rnd() * 0.3;
      m.compose(new THREE.Vector3(xr0 + passo * (i + 0.5), (4.55 + 10.28) / 2, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, v > 1.05 ? 1.3 : 1));
      inst.setMatrixAt(k++, m);
    }
  });
  inst.castShadow = true; inst.receiveShadow = true; cena.add(inst);
  caixa(xr0, xr1, 4.55, 10.28, PZ1 - 0.55, PZ1 - 0.45, fundo, false);
  caixa(xr0, xr1, 4.32, 10.28, PZ0 + 0.45, PZ0 + 0.55, fundo, false);
  // costa: base em corten
  caixa(PX0 + 0.6, PX1 - 0.6, 0, 4.32, PZ0 + 0.4, PZ0 + 0.7, MF.corten);
  /* Pórtico champagne em volta da frente, com LED no contorno interno */
  caixa(PX0 - 0.3, PX0 + 0.75, 0, 10.95, PZ1 - 1.6, PZ1 + 0.7, MF.champFosco);
  caixa(PX1 - 0.75, PX1 + 0.3, 0, 10.95, PZ1 - 1.6, PZ1 + 0.7, MF.champFosco);
  caixa(PX0 - 0.3, PX1 + 0.3, 10.28, 10.95, PZ1 - 0.7, PZ1 + 0.7, MF.champFosco);
  caixa(PX0 + 0.75, PX0 + 0.79, 0.05, 10.28, PZ1 + 0.52, PZ1 + 0.62, MF.ledBranco, false);
  caixa(PX1 - 0.79, PX1 - 0.75, 0.05, 10.28, PZ1 + 0.52, PZ1 + 0.62, MF.ledBranco, false);
  caixa(PX0 + 0.75, PX1 - 0.75, 10.24, 10.28, PZ1 + 0.52, PZ1 + 0.62, MF.ledBranco, false);
  // laterais: jardim vertical a oeste (direita de quem olha a frente), painel escuro a leste
  caixa(PX1, PX1 + 0.45, 0, 10.6, PZ0, PZ1 - 1.6, MAT.verde);
  sebe(PX1 + 0.05, PX1 + 0.6, PZ0 + 0.3, PZ1 - 1.8, 0.2, 0.6);
  for (let y = 1.5; y < 10; y += 1.6) sebe(PX1 + 0.1, PX1 + 0.65, PZ0 + 0.4, PZ1 - 1.9, y, 0.55);
  caixa(PX0 - 0.1, PX0 + 0.4, 0, 10.28, PZ0, PZ1 - 1.6, new THREE.MeshStandardMaterial({ color: C('#5d5b58'), roughness: 0.8 }));
  for (let y = 1.2; y < 10.2; y += 0.9) caixa(PX0 - 0.14, PX0 - 0.08, y, y + 0.05, PZ0 + 0.3, PZ1 - 1.9, MF.champ, false);
  // laje do garden
  caixa(PX0 - 0.3, PX1 + 0.3, 10.28, 10.6, PZ0 - 0.3, PZ1 - 0.7, MF.champFosco);
  // jardineiras do 3º pavimento (garden)
  sebe(PX0 + 0.2, PX1 - 0.2, PZ1 - 1.4, PZ1 - 0.1, 10.95, 1.5);
  sebe(PX0 + 0.1, PX0 + 1.4, PZ0 + 0.2, PZ1 - 1.3, 10.6);
  sebe(PX1 - 1.4, PX1 - 0.1, PZ0 + 0.2, PZ1 - 1.3, 10.6);
  sebe(PX0 + 0.2, PX1 - 0.2, PZ0 + 0.1, PZ0 + 1.2, 10.6);
  // letreiro IN Skyline nas ripas (desenhado a partir do logo da página)
  try {
    const svg = document.querySelector('.marca svg');
    if (svg) {
      const vb = svg.getAttribute('viewBox').split(/\s+/).map(Number);
      const clone = svg.cloneNode(true); clone.setAttribute('width', vb[2]); clone.setAttribute('height', vb[3]);
      clone.querySelectorAll('path').forEach((p) => p.setAttribute('fill', '#f4f1ec'));
      const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
      const img = new Image();
      img.onload = () => {
        const [c, g] = tela(1024, Math.round(1024 * vb[3] / vb[2]));
        g.drawImage(img, 0, 0, c.width, c.height);
        const t = texDe(c);
        const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, color: C('#eef1f4') });
        const w = 10.5, h = w * vb[3] / vb[2];
        const lg = plano(w, h, mat, grupoProcBase); lg.position.set(6.6, 7.6, PZ1 + 0.14);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    }
  } catch (e) {}
})();

const _nTorre = cena.children.length;
/* ---------- Torre ---------- */
const nucleo = caixa(XB[4], XB[5], Y3, TOPO, Z_COSTA, Z_CORR_C, MAT.nucleo);
const corredor = caixa(XB[0] + 0.3, XB[4], Y3, TOPO, Z_CORR_C, Z_CORR_F, MAT.corredor, false);
// rasgo da lateral oeste: varandas escuras no Residence, vidro com venezianas no Business
const ZR0 = -7.6, ZR1 = -1.4;
const prumada = (function () {
  const [c, g] = tela(128, 1024);
  const n = 24, h = 1024 / n;
  for (let i = 0; i < n; i++) {
    const andar = 26 - i; const y = i * h;
    if (andar >= 14) {
      g.fillStyle = '#2a313b'; g.fillRect(0, y, 128, h);
      g.fillStyle = '#ffb36e'; g.globalAlpha = 0.55; g.fillRect(10, y + h * 0.3, 108, h * 0.08); g.globalAlpha = 1;
      g.fillStyle = '#48586a'; g.fillRect(10, y + h * 0.38, 108, h * 0.5);
      g.fillStyle = '#d7dee4'; g.fillRect(0, y + h * 0.86, 128, h * 0.14);
    } else {
      g.fillStyle = '#7f95a6'; g.fillRect(0, y, 128, h);
      g.fillStyle = '#1e252b'; g.fillRect(14, y + h * 0.12, 100, h * 0.76);
      g.fillStyle = '#3b464e'; for (let k = y + h * 0.15; k < y + h * 0.85; k += 3) g.fillRect(14, k, 100, 1.2);
      g.fillStyle = '#fff4e6'; g.fillRect(0, y + h - 3, 128, 3);
    }
  }
  const t = texDe(c);
  const mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.3, emissive: C('#ffffff'), emissiveMap: t, emissiveIntensity: 0.12 });
  return caixa(L / 2, L / 2 + 0.9, Y3, yAndar(27), ZR0, ZR1, mat);
})();
fantasmas.push(nucleo, corredor, prumada);

// lajes: no Residence avançam 1,4 m (varandas); no Business ficam por trás da pele de vidro
const Z_VAR = 1.25;
for (let a = 3; a <= 27; a++) {
  const res = a >= 14;
  const y = yAndar(a);
  const m = res
    ? caixa(-L / 2 - 0.45, L / 2, y - 0.15, y + 0.13, Z_COSTA - Z_VAR, Z_FRENTE + Z_VAR, MF.ardosia)
    : caixa(-L / 2 + 0.02, L / 2 - 0.02, y - 0.15, y + 0.13, Z_COSTA + 0.03, Z_FRENTE - 0.03, MAT.concretoEsc);
  m.userData.andar = a; fantasmas.push(m);
}

// fachada de vidro: um painel por pavimento e por face, com interiores acesos
const VARIANTES = { res: [], com: [] };
for (let i = 0; i < 6; i++) { VARIANTES.res.push(texturasFaixa('res', i)); VARIANTES.com.push(texturasFaixa('com', i)); }
const MATS_VIDRO = { res: [], com: [] };
['res', 'com'].forEach((t) => VARIANTES[t].forEach((v) => MATS_VIDRO[t].push(new THREE.MeshStandardMaterial({
  map: v.map, emissiveMap: v.emissiveMap, emissive: C('#ffcf9c'), emissiveIntensity: t === 'res' ? 0.75 : 0.5,
  metalness: 0.86, roughness: t === 'res' ? 0.1 : 0.05, envMapIntensity: 1.8
}))));
for (let a = 3; a <= 26; a++) {
  const tipo = a >= 14 ? 'res' : 'com';
  // Business: pele de vidro contínua (sem aparecer a laje); Residence: caixilhos recuados atrás das varandas
  const y0 = tipo === 'com' ? yAndar(a) : yAndar(a) + 0.13, y1 = tipo === 'com' ? yAndar(a + 1) : yAndar(a + 1) - 0.15;
  const h = y1 - y0, yc = (y0 + y1) / 2;
  const escolhe = () => MATS_VIDRO[tipo][(rnd() * 6) | 0];
  const recuo = 0.05;
  const faces = [
    [L, [0, yc, Z_FRENTE + recuo], 0],
    [L, [0, yc, Z_COSTA - recuo], Math.PI],
    [Z_FRENTE - Z_COSTA, [-L / 2 - recuo, yc, 0], -Math.PI / 2],
    [Z_FRENTE - Z_COSTA, [L / 2 + recuo, yc, 0], Math.PI / 2]
  ];
  faces.forEach(([w, p, rot]) => {
    const m = plano(w, h, escolhe(), grupoFachada);
    m.position.set(...p); m.rotation.y = rot; m.userData.andar = a;
  });
}

/* Residence (14º–26º): faixas escuras nas lajes, guarda-corpo de vidro e forro aceso das varandas */
const Y_RES0 = yAndar(14);
for (let a = 14; a <= 27; a++) {
  const y = yAndar(a);
  const topo = a === 27;
  const b0 = y - (topo ? 0.75 : 0.42), b1 = y + (topo ? 0.45 : 0.32);
  const zF = Z_FRENTE + Z_VAR + 0.02, zC = Z_COSTA - Z_VAR - 0.02;
  // faixa escura (frente, costa e retorno na lateral leste)
  caixa(-L / 2 - 0.47, L / 2, b0, b1, zF - 0.42, zF, MF.ardosia, true, grupoDeco);
  caixa(-L / 2 - 0.47, L / 2, b0, b1, zC, zC + 0.42, MF.ardosia, true, grupoDeco);
  caixa(-L / 2 - 0.47, -L / 2 - 0.05, b0, b1, zC, zF, MF.ardosia, true, grupoDeco);
  // forro aceso da varanda de baixo
  if (a > 14) {
    [[Z_FRENTE, zF - 0.42], [zC + 0.42, Z_COSTA]].forEach(([z0, z1]) => {
      const f = plano(L - 0.2, Math.abs(z1 - z0), MF.forroQuente, grupoDeco);
      f.rotation.x = Math.PI / 2; f.position.set(-0.1, b0 - 0.01, (z0 + z1) / 2);
    });
  }
  if (topo) continue;
  // guarda-corpo de vidro
  caixa(-L / 2 - 0.35, L / 2 - 0.02, b1, y + 1.25, zF - 0.1, zF - 0.06, MF.guarda, false, grupoDeco);
  caixa(-L / 2 - 0.35, L / 2 - 0.02, b1, y + 1.25, zC + 0.06, zC + 0.1, MF.guarda, false, grupoDeco);
  caixa(-L / 2 - 0.41, -L / 2 - 0.37, b1, y + 1.25, zC, zF, MF.guarda, false, grupoDeco);
  // divisórias entre as varandas (só na profundidade da varanda)
  for (let i = 1; i < 5; i++) {
    caixa(XB[i] - 0.06, XB[i] + 0.06, b1, yAndar(a + 1) - 0.42, Z_FRENTE, zF - 0.42, MF.grafite, false, grupoDeco);
    if (i < 4) caixa(XB[i] - 0.06, XB[i] + 0.06, b1, yAndar(a + 1) - 0.42, zC + 0.42, Z_COSTA, MF.grafite, false, grupoDeco);
  }
}

/* Business (3º–13º): lâminas horizontais afiladas na frente, saindo do canto leste, com LED na borda */
const LAMINA = [[-L / 2 - 1.1, 0], [-L / 2 - 1.1, 1.55], [-3.2, 1.3], [0.4, 0.5], [L / 2 - 4.6, 0.3], [L / 2 - 4.2, 0]];
for (let a = 4; a <= 13; a++) {
  const y = yAndar(a) - 0.08;
  const pts = LAMINA.map(([x, d]) => [x, Z_FRENTE + 0.06 + d]);
  placa(pts, y, 0.24, MF.champ, grupoDeco);
  for (let i = 1; i < pts.length - 1; i++) barra(pts[i][0], pts[i][1] - 0.03, pts[i + 1][0], pts[i + 1][1] - 0.03, y - 0.05, y + 0.02, 0.06, MF.ledBranco, grupoDeco);
  // costa: friso fino em champagne a cada pavimento
  caixa(-L / 2, L / 2, y, y + 0.14, Z_COSTA - 0.2, Z_COSTA - 0.05, MF.champ, false, grupoDeco);
  caixa(-L / 2, L / 2, y - 0.02, y, Z_COSTA - 0.2, Z_COSTA - 0.15, MF.ledBranco, false, grupoDeco);
}
// transição Business/Residence: laje grossa em champagne
caixa(-L / 2 - 0.6, L / 2, yAndar(14) - 0.72, yAndar(14) - 0.42, Z_COSTA - Z_VAR - 0.12, Z_FRENTE + Z_VAR + 0.12, MF.champ, true, grupoDeco);

/* Lateral oeste: granito claro do embasamento ao topo da cobertura, com o rasgo escuro das varandas */
const X_LAT0 = L / 2 - 0.02, X_LAT1 = L / 2 + 1.6;

/* ---------- Topo: rooftop (27º) e cobertura duplex (28º e 29º) ---------- */
const yR = TOPO + 0.45;
const X_COB = -3.75;
const H_COB = 2 * PE + 0.6;
const Y_TAMPA = yR + PE + H_COB;
const _nTopo = cena.children.length;
const deck = caixa(-L / 2, X_COB - 0.6, yR - 0.12, yR + 0.1, Z_COSTA, Z_FRENTE, MAT.deck, false);
const piscina = caixa(-L / 2 + 0.6, -L / 2 + 5.4, yR + 0.1, yR + 0.42, Z_COSTA + 1.2, Z_FRENTE - 1.2, MAT.agua, false);
caixa(-L / 2 + 0.45, -L / 2 + 5.55, yR + 0.1, yR + 0.36, Z_COSTA + 1.05, Z_FRENTE - 1.05, MAT.concreto, false);
sebe(-L / 2 + 6.4, X_COB - 1, Z_FRENTE - 1.1, Z_FRENTE - 0.2, yR + 0.1, 1.4);
sebe(-L / 2 + 6.4, X_COB - 1, Z_COSTA + 0.2, Z_COSTA + 1.1, yR + 0.1, 1.4);
for (let i = 0; i < 4; i++) caixa(-L / 2 + 6.8 + i * 1.6, -L / 2 + 7.6 + i * 1.6, yR + 0.1, yR + 0.45, -1.8, 0.4, MAT.concreto, false);
// guarda-corpo de vidro do terraço, na linha das varandas
caixa(-L / 2 - 0.35, L / 2, yR + 0.05, yR + 1.2, Z_FRENTE + Z_VAR - 0.1, Z_FRENTE + Z_VAR - 0.06, MF.guarda, false);
caixa(-L / 2 - 0.35, L / 2, yR + 0.05, yR + 1.2, Z_COSTA - Z_VAR + 0.06, Z_COSTA - Z_VAR + 0.1, MF.guarda, false);
caixa(-L / 2 - 0.41, -L / 2 - 0.37, yR + 0.05, yR + 1.2, Z_COSTA - Z_VAR, Z_FRENTE + Z_VAR, MF.guarda, false);
// pergolado: três montantes finos no canto leste da frente
[0.4, 0.95, 1.5].forEach((dx) => caixa(-L / 2 + dx - 0.05, -L / 2 + dx + 0.05, yR, yR + PE - 0.3, Z_FRENTE + 0.9, Z_FRENTE + 1.05, MF.champ, true));
// salão do rooftop (IN Fit e IN Gourmet), envidraçado e aceso
const salao = new THREE.MeshStandardMaterial({ map: VARIANTES.com[0].map, emissiveMap: VARIANTES.res[2].emissiveMap, emissive: C('#ffcf9c'), emissiveIntensity: 1.2, metalness: 0.9, roughness: 0.08 });
const rooftopSalao = caixa(X_COB - 0.6, L / 2, yR + 0.1, yR + PE - 0.3, Z_COSTA + 0.3, Z_FRENTE - 0.3, salao);
// aba do rooftop: moldura vazada em champagne que coroa a torre, com o canto leste chanfrado
const yAba = yR + PE - 0.3;
const abaExt = [[-L / 2 - 1.5, Z_FRENTE + 0.3], [-L / 2 - 0.2, Z_FRENTE + 1.75], [X_LAT1, Z_FRENTE + 1.75], [X_LAT1, Z_COSTA - 1.75], [-L / 2 - 0.2, Z_COSTA - 1.75], [-L / 2 - 1.5, Z_COSTA - 0.3]];
const abaFuro = [[-L / 2 + 0.7, Z_FRENTE - 0.6], [X_COB - 0.4, Z_FRENTE - 0.6], [X_COB - 0.4, Z_COSTA + 0.6], [-L / 2 + 0.7, Z_COSTA + 0.6]];
const aba = placa(abaExt, yAba, 0.55, MF.champ, cena, [abaFuro]);
const forroAba = placa(abaExt, yAba - 0.02, 0.02, MF.forroQuente, cena, [abaFuro]);
barra(-L / 2 - 0.2, Z_FRENTE + 1.73, X_LAT1, Z_FRENTE + 1.73, yAba - 0.04, yAba, 0.05, MF.ledBranco, cena);
barra(-L / 2 - 1.5, Z_FRENTE + 0.28, -L / 2 - 0.2, Z_FRENTE + 1.73, yAba - 0.04, yAba, 0.05, MF.ledBranco, cena);
// cobertura duplex: caixa de vidro com montantes finos e tampa com beiral
const vidroCob = new THREE.MeshStandardMaterial({ map: VARIANTES.res[3].map, emissiveMap: VARIANTES.res[4].emissiveMap, emissive: C('#ffcf9c'), emissiveIntensity: 1, metalness: 0.92, roughness: 0.08, envMapIntensity: 1.3 });
const coberturaVol = caixa(X_COB, L / 2, yAba + 0.55, Y_TAMPA, Z_COSTA + 0.4, Z_FRENTE - 0.4, vidroCob);
coberturaVol.userData.especial = 'cobertura';
for (let x = X_COB + 1.4; x < L / 2; x += 1.6) caixa(x - 0.04, x + 0.04, yAba + 0.55, Y_TAMPA, Z_FRENTE - 0.42, Z_FRENTE - 0.32, MF.champ, false);
caixa(X_COB, L / 2, yAba + 0.55 + PE, yAba + 0.65 + PE, Z_FRENTE - 0.42, Z_FRENTE - 0.3, MF.champ, false);
const tampa = placa([[X_COB - 0.9, Z_FRENTE + 0.4], [X_LAT1, Z_FRENTE + 0.4], [X_LAT1, Z_COSTA - 0.4], [X_COB - 0.9, Z_COSTA - 0.4]], Y_TAMPA, 0.4, MF.champ, cena);
placa([[X_COB - 0.9, Z_FRENTE + 0.4], [X_LAT1, Z_FRENTE + 0.4], [X_LAT1, Z_COSTA - 0.4], [X_COB - 0.9, Z_COSTA - 0.4]], Y_TAMPA - 0.02, 0.02, MF.forroQuente, cena);
barra(X_COB - 0.9, Z_FRENTE + 0.38, X_LAT1, Z_FRENTE + 0.38, Y_TAMPA - 0.04, Y_TAMPA, 0.05, MF.ledBranco, cena);
const moldura = tampa, pernaF = deck, pernaC = deck, vasos = deck;
fantasmas.push(piscina, deck, coberturaVol, tampa, rooftopSalao, aba, forroAba);
piscina.userData.especial = 'pool';
deck.userData.especial = 'pool';
// tudo do topo (rooftop e cobertura) num grupo, que some quando um pavimento está em foco
const grupoTopo = new THREE.Group(); cena.add(grupoTopo);
cena.children.slice(_nTopo).filter((o) => o !== grupoTopo).forEach((o) => grupoTopo.add(o));

/* Lateral oeste (continuação): o granito vai do 3º pavimento até a tampa da cobertura */
(function lateralOeste() {
  const yA = Y3 - 0.3, yB = Y_TAMPA + 0.4;
  const zF = Z_FRENTE + Z_VAR + 0.02, zC = Z_COSTA - Z_VAR - 0.02;
  caixa(X_LAT0, X_LAT1, yA, yB, ZR1, zF, MF.granito, true, grupoDeco);
  caixa(X_LAT0, X_LAT1, yA, yB, zC, ZR0, MF.granito, true, grupoDeco);
  caixa(X_LAT0, X_LAT1, yAndar(27) - 0.2, yB, ZR0, ZR1, MF.granito, true, grupoDeco);
  // linhas de LED no rasgo do Business e bordas das varandas do Residence
  for (let a = 4; a <= 26; a++) {
    const y = yAndar(a);
    if (a <= 13) caixa(X_LAT1 - 0.75, X_LAT1 - 0.69, y - 0.03, y + 0.01, ZR0 + 0.05, ZR1 - 0.05, MF.ledBranco, false, grupoDeco);
    else caixa(L / 2 + 0.9, X_LAT1 - 0.4, y - 0.12, y + 0.12, ZR0, ZR1, MF.grafite, false, grupoDeco);
  }
})();

/* ======================================================================
   PRÉDIO DO PROJETO — modelo 3D exportado do arquivo do Blender
   (assets/3d/predio-glb.js). Substitui o prédio desenhado por código.
   Zonas: base (térreo e pilotis), torre (3º ao 26º), topo (rooftop e cobertura).
   ====================================================================== */
const grupoProcTorre = new THREE.Group(); cena.add(grupoProcTorre);
(function agruparProcedural() {
  const filhos = cena.children.slice();
  filhos.slice(_nBase, _nTorre).forEach((o) => { if (o !== grupoProcBase) grupoProcBase.add(o); });
  filhos.slice(_nTorre, _nTopo).forEach((o) => grupoProcTorre.add(o));
})();
const glb = { estado: window.SKYLINE_SEM_GLB ? 'falhou' : 'carregando', base: new THREE.Group(), torre: new THREE.Group(), topo: new THREE.Group(), raiz: new THREE.Group() };
glb.raiz.add(glb.base, glb.torre, glb.topo);
glb.luzBase = new THREE.Group(); glb.luzTopo = new THREE.Group(); cena.add(glb.luzBase, glb.luzTopo);
glb.raiz.rotation.y = Math.PI / 2; glb.raiz.position.set(-1.56, 0, -0.315); // Blender: frente em −X; aqui: frente em +Z, torre centrada
cena.add(glb.raiz);
function aplicarModelo() {
  const un = estado.modo === 'unidades', foco = estado.andarFoco;
  if (glb.estado === 'falhou') { grupoProcBase.visible = true; grupoProcTorre.visible = true; glb.raiz.visible = false; return; }
  grupoProcBase.visible = false; grupoDeco.visible = false; grupoFachada.visible = false; grupoTopo.visible = false; prumada.visible = false;
  grupoProcTorre.visible = un;
  glb.torre.visible = !un; glb.topo.visible = foco == null; glb.luzTopo.visible = foco == null;
}
function texturaJanelas(cols, lins, res) {
  const cw = 20, ch = 44, [c, g] = tela(cols * cw, lins * ch);
  g.fillStyle = '#10161f'; g.fillRect(0, 0, c.width, c.height);
  const tons = ['#ffd9a8', '#ffc98a', '#ffe6c4', '#f7b877', '#ffdcb0', '#e9eef2'];
  for (let l = 0; l < lins; l++) {
    let x = 0;
    while (x < cols) {
      const larg = res ? 1 + ((rnd() * 3) | 0) : 2 + ((rnd() * 5) | 0);
      if (rnd() < (res ? 0.46 : 0.3)) {
        const y = l * ch, w = Math.min(larg, cols - x) * cw;
        const gr = g.createLinearGradient(0, y, 0, y + ch);
        const t = tons[(rnd() * tons.length) | 0], k = 0.55 + rnd() * 0.45;
        gr.addColorStop(0, t); gr.addColorStop(0.55, t); gr.addColorStop(1, '#6b4a2c');
        g.globalAlpha = k; g.fillStyle = gr; g.fillRect(x * cw, y + 3, w, ch - 5); g.globalAlpha = 1;
        g.fillStyle = 'rgba(40,26,14,.55)';
        for (let i = 0; i < w / 14; i++) g.fillRect(x * cw + rnd() * (w - 8), y + ch * (0.62 + rnd() * 0.15), 5 + rnd() * 9, ch * 0.3);
      }
      x += larg;
    }
  }
  return texDe(c);
}
const CORTEN_RE = /^(TILE\.Grey|Tiles_MultiTexture_Antracita)[^@]*@base$/;
let matCortenGLB = null;
function materialDoModelo(m, mesh) {
  const nome = m.name || '';
  // térreo: paredes da fachada em corten (bronze velho, fosco), com UV próprio pelas posições (painéis de ~1,2 × 1,5 m)
  if (CORTEN_RE.test(nome)) {
    const g0 = mesh.geometry, pos = g0.attributes.position, mwC = mesh.matrixWorld, v3 = new THREE.Vector3();
    const esc = pos.normalized ? 1 / ({ Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[pos.array.constructor.name] || 1) : 1;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { v3.fromBufferAttribute(pos, i).multiplyScalar(esc).applyMatrix4(mwC); uv[i * 2] = (v3.x + v3.z) / 4.8; uv[i * 2 + 1] = v3.y / 3; }
    g0.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (!matCortenGLB) { const t = texturaCortenVelho(); t.anisotropy = renderer.capabilities.getMaxAnisotropy(); matCortenGLB = new THREE.MeshStandardMaterial({ name: 'corten', map: t, roughness: 0.92, metalness: 0, envMapIntensity: 0.25 }); }
    return matCortenGLB;
  }
  // símbolo IN do arquivo na parede do térreo: dá lugar ao logo da CX (posto em montarModelo)
  if (/^branco1@base$/.test(nome)) return new THREE.MeshBasicMaterial({ visible: false });
  // gramado das floreiras do térreo: no arquivo vem metálico (fica amarelado); aqui, verde fosco
  if (/^GRASSA@/.test(nome)) { m.map = null; m.color = C('#3b5a2a'); m.metalness = 0; m.roughness = 0.95; m.needsUpdate = true; return m; }
  // piso da área gourmet/piscina: pedra bege quente, como nos renders
  if (/^CERAMIC\.Portobello/.test(nome)) { m.color = C('#d9c7a6'); m.roughness = 0.62; m.metalness = 0; m.needsUpdate = true; return m; }
  if (/^JANELAS:/.test(nome)) {
    const res = /_res/.test(nome);
    // UV próprio: u ao longo da fachada, v na altura (o UV do arquivo não serve). As posições vêm compactadas
    // em inteiros normalizados, que esta versão do three não converte ao ler — daí a escala "esc".
    const g0 = mesh.geometry, pos = g0.attributes.position, mwJ = mesh.matrixWorld, v3 = new THREE.Vector3();
    const esc = pos.normalized ? 1 / ({ Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[pos.array.constructor.name] || 1) : 1;
    const pts = []; for (let i = 0; i < pos.count; i++) pts.push(v3.fromBufferAttribute(pos, i).multiplyScalar(esc).applyMatrix4(mwJ).clone());
    const bw = new THREE.Box3().setFromPoints(pts), d = new THREE.Vector3(); bw.getSize(d);
    const larg = Math.max(d.x, d.z), horiz = d.x >= d.z ? 'x' : 'z', uv = new Float32Array(pos.count * 2);
    pts.forEach((p, i) => { uv[i * 2] = (p[horiz] - bw.min[horiz]) / Math.max(0.001, d[horiz]); uv[i * 2 + 1] = (p.y - bw.min.y) / Math.max(0.001, d.y); });
    g0.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    // interiores com profundidade (interior mapping): cada vão vira uma sala com teto, piso, paredes e luminárias,
    // que muda de perspectiva conforme a câmera gira — é o que dá realismo ao vidro
    const hall = /_hall/.test(nome);
    const cols = Math.max(2, Math.round(larg / (res ? 1.3 : 1.15))), lins = Math.max(1, Math.round(d.y / PE));
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide, toneMapped: false,
      uniforms: {
        uCells: { value: new THREE.Vector2(cols, lins) }, uSize: { value: new THREE.Vector2(larg / cols, d.y / lins) },
        uU: { value: horiz === 'x' ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(1, 0, 0) }, uN: { value: horiz === 'x' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1) },
        uAl: { value: !res && !hall && horiz !== 'x' ? 1 : 0 }, uXB: { value: XB.slice() }, uRes: { value: res ? 1 : 0 }, uSeed: { value: rnd() * 50 }, uLit: { value: hall ? 1 : bw.min.y > 80 ? 0 : res ? 0.45 : 0.15 }, // fração de unidades com luz acesa (sorteadas)
        uVis: { value: hall ? 1 : 0.08 } // acesas aparecem só ~18% pelo vidro: mesma cor das outras janelas, com um toque de profundidade // fração de apartamentos/salas com luz acesa (sorteados); o resto fica no vidro escuro
      },
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: [
        'uniform vec2 uCells; uniform vec2 uSize; uniform vec3 uU; uniform vec3 uN; uniform float uRes; uniform float uSeed; uniform float uLit; uniform float uVis; uniform float uAl; uniform float uXB[6]; varying vec2 vUv; varying vec3 vW;',
        'float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }',
        'void main(){',
        '  vec2 g = vUv * uCells; vec2 id = floor(g); vec2 f = fract(g);',
        '  vec3 dv = normalize(vW - cameraPosition);',
        '  vec3 dir = vec3(dot(dv, uU), dv.y, max(abs(dot(dv, uN)), 0.02));',
        '  float k = uRes > 0.5 ? 2.0 + floor(hh(vec2(id.y, 7.0)) * 2.0) : max(2.0, floor(4.3 / uSize.x + 0.5));', // salas: módulo fixo (~4,3 m), igual em todos os andares
        '  float gx = uRes > 0.5 ? g.x + floor(hh(vec2(id.y, 1.0)) * k) : g.x; float rx = floor(gx / k);',
        '  float W = k * uSize.x, H = uSize.y * 0.86, D = uRes > 0.5 ? 4.2 : 6.5;',
        '  vec3 p = vec3((gx / k - rx) * W, f.y * uSize.y, 0.0);',
        '  if (uAl > 0.5) { float a = uXB[0], b = uXB[1]; rx = 0.0; for (int i = 1; i < 5; i++) { if (vW.x >= uXB[i]) { a = uXB[i]; b = uXB[i + 1]; rx = float(i); } } W = b - a; p.x = clamp(vW.x - a, 0.0, W); }', // salas: as divisórias caem nas divisas reais das unidades, alinhadas em todos os andares
        '  float tx = dir.x > 0.0 ? (W - p.x) / max(dir.x, 1e-4) : p.x / max(-dir.x, 1e-4);',
        '  float ty = dir.y > 0.0 ? (H - p.y) / max(dir.y, 1e-4) : p.y / max(-dir.y, 1e-4);',
        '  float tz = D / dir.z; float t = min(tx, min(ty, tz)); vec3 q = p + dir * t;',
        '  float r1 = hh(vec2(rx, id.y)), r2 = hh(vec2(rx + 9.0, id.y + 4.0)), r3 = hh(vec2(rx + 3.0, id.y + 11.0));',
        '  float sh;',
        '  if (t == ty && dir.y > 0.0) {', // teto com luminárias
        '    float lum = uRes > 0.5 ? smoothstep(0.35, 0.1, length(vec2(fract(q.x / 1.6) - 0.5, fract(q.z / 1.6) - 0.5))) : step(0.38, fract(q.z / 1.5)) * step(fract(q.z / 1.5), 0.5) * step(0.08, fract(q.x / 1.25));',
        '    sh = 0.62 + lum * 1.1;',
        '  } else if (t == ty) { sh = 0.3 + 0.08 * step(0.5, fract(q.x / 0.6)); }', // piso
        '  else if (t == tx) { sh = 0.55 + 0.25 * q.y / H; }', // paredes laterais
        '  else {', // parede do fundo, com móveis e quadros em silhueta
        '    sh = 0.72 + 0.2 * q.y / H;',
        '    float mx = fract(q.x / (0.9 + r2)); float alt = 0.3 + 0.45 * hh(vec2(floor(q.x / (0.9 + r2)) + rx, id.y));',
        '    if (q.y < alt * H * 0.75 && mx > 0.12 && mx < 0.88) sh *= 0.42;',
        '    if (q.y > H * 0.5 && q.y < H * 0.78 && mx > 0.3 && mx < 0.7 && r3 > 0.5) sh *= 0.7;',
        '  }',
        '  sh *= 1.0 - 0.45 * q.z / D;',
        '  vec3 quente = mix(vec3(1.0, 0.74, 0.46), vec3(1.0, 0.91, 0.8), r2); if (uRes < 0.5) quente = mix(vec3(0.95, 0.66, 0.38), vec3(1.0, 0.78, 0.52), r3);',
        '  float aceso = step(r1, uLit);',
        '  float shD = uVis < 0.5 ? mix(0.75, sh, 0.15) : sh;', // desfoque: nas acesas, o interior vira um brilho difuso (sem móveis nem contornos)
        '  vec3 col = mix(vec3(0.03, 0.045, 0.07) * (0.5 + sh), quente * shD * (uRes > 0.5 ? 0.8 + 0.45 * r3 : 1.45 + 0.35 * r3), aceso * uVis);',
        '  if (uRes > 0.5 && aceso > 0.5 && r3 < 0.35) {', // cortina translúcida em parte dos apartamentos
        '    float c = step(fract(gx / k * 2.0 + r2), 0.55); col = mix(col, quente * (0.55 + 0.1 * sin(p.x * 40.0)), c * 0.8 * uVis * 0.3);',
        '  }',
        '  if (uRes < 0.5 && uVis < 0.5) { float lx = min(p.x, W - p.x); col = mix(col, vec3(0.2, 0.235, 0.29), (1.0 - smoothstep(0.035, 0.075, lx)) * 0.85); }', // linha suave da divisa entre salas, em todos os andares
        '  if (p.y > H) col = vec3(0.03, 0.035, 0.045);', // entreforro / laje
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
  }
  if (/GLASS|VIDRO/i.test(nome)) {
    const leve = /Railing|Rooftop/i.test(nome), topo = !leve && /@topo$/.test(nome), hall = !topo && /Lobby/i.test(nome);
    const mv = new THREE.MeshStandardMaterial({ name: nome, color: C(leve ? '#cfe0ea' : topo ? '#4a5c6e' : hall ? '#6c7c86' : '#7f9db5'), transparent: true, opacity: leve ? 0.28 : 0.4, roughness: leve ? 0.04 : 0.05, metalness: 1, envMapIntensity: leve ? 1.6 : topo ? 1.4 : hall ? 2.2 : 0.32, depthWrite: false, side: THREE.DoubleSide, flatShading: true }); // normais planas: as do arquivo vêm irregulares e sujam o reflexo
    if (!leve) {
      // vidro de verdade: de frente deixa ver o interior, de lado espelha o céu (Fresnel)
      const a0 = topo ? '0.74' : '0.2'; // cobertura duplex: vidro escuro; demais como sempre estiveram // cobertura duplex: vidro escuro, quase sem ver o interior
      mv.customProgramCacheKey = () => 'vidro-' + a0; // cada vidro com seu próprio programa (senão o three reaproveita o primeiro e ignora a0)
      mv.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n float frV = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 3.0);\n gl_FragColor.a = mix(' + a0 + ', 0.93, frV);'); };
    }
    return mv;
  }
  if (/Water|aq_/i.test(nome)) return MAT.agua;
  if (/EMISSIVE|^LED|Led\.|\.Led|Spot|_Luz|Logo\.Luz|Nterior/i.test(nome)) {
    if (/Sacada\.Off/i.test(nome)) return new THREE.MeshStandardMaterial({ color: C('#2a2620'), roughness: 0.8 });
    let cor = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.05 ? m.emissive.clone() : C('#ffc38a');
    if (/Plants/i.test(nome)) return new THREE.MeshStandardMaterial({ name: nome, color: C('#34502a'), roughness: 0.95 }); // canteiro (no arquivo, emissor): terra/forração verde
    return new THREE.MeshBasicMaterial({ name: nome, color: cor, toneMapped: false, side: THREE.DoubleSide });
  }
  if (/^SEM@topo$/.test(nome)) { m.color = C('#bfab8a'); m.roughness = 0.7; m.metalness = 0; m.needsUpdate = true; return m; } // rooftop: piso e lajes em pedra bege, como nos renders
  if (/^SEM@|Generica/i.test(nome)) { m.color = C('#b9b3a8'); m.roughness = 0.85; m.metalness = 0; }
  // revestimentos cujo mapeamento no arquivo é procedural: aqui entram como cor lisa
  // texturas do projeto: nitidez em ângulo rasante e tom de cada revestimento (o ajuste de cor do Blender não vem na exportação)
  const ANISO = renderer.capabilities.getMaxAnisotropy();
  ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach((k) => { if (m[k]) { m[k].anisotropy = ANISO; m[k].needsUpdate = true; } });
  const TONS = [[/^TILE\.Grey/, '#8d939b'], [/^TILE\.Beige/, '#fff7ea'], [/^PLASTER/, '#efe6d6'], [/^WOOD\.Ceiling|Gourmet\.Ceilling/, '#e9c9a4']];
  const tom = TONS.find(([r]) => r.test(nome)); if (tom && m.map) m.color = C(tom[1]);
  const LISOS = [[/^TILE\.Grey/, '#555b65', 0.5], [/^TILE\.Beige/, '#cbc4b8', 0.55], [/^CHAO\.Calcada/, '#8e8a84', 0.9], [/^WALL\.Buiding/, '#a3a39f', 0.9], [/^GRASS$/, '#2f5a2c', 0.95]];
  const liso = LISOS.find(([r]) => r.test(nome.split('@')[0]));
  if (liso) { m.map = null; m.normalMap = null; m.roughnessMap = null; m.metalnessMap = null; m.aoMap = null; m.color = C(liso[1]); m.roughness = liso[2]; m.metalness = 0; m.needsUpdate = true; }
  if (/METAL\.Logo|branco1/.test(nome)) return new THREE.MeshBasicMaterial({ name: nome, color: C('#f1ede6'), toneMapped: false });
  if (m.transparent) { m.transparent = false; m.opacity = 1; m.depthWrite = true; }
  // interiores (hall e rooftop) não recebem o sol: ganham luz própria suave
  if (/^R[36]\./.test(nome) && m.color) { m.emissive = m.color.clone(); m.emissiveIntensity = /@base$/.test(nome) ? 0.22 : 0.1; }
  if (m.metalness > 0.6 && !m.metalnessMap) m.envMapIntensity = 1.2; else m.envMapIntensity = 0.7;
  return m;
}
function montarModelo(gltf) {
  const Cb = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1), Ci = Cb.clone().invert();
  gltf.scene.updateMatrixWorld(true);
  const malhas3d = []; gltf.scene.traverse((o) => { if (o.isMesh) malhas3d.push(o); });
  const feitos = new Map(), _mT = new THREE.Matrix4(), _mS = new THREE.Matrix4();
  let tris = 0;
  malhas3d.forEach((o) => {
    const nome = o.material.name || '';
    const mw = o.matrixWorld.clone();
    const lib = nome.split('@lib:')[1];
    if (lib) {
      const dados = (window.SKYLINE_PLANTAS || {})[lib]; if (!dados || window.SKYLINE_SEM_PLANTAS) return;
      const n = dados.length / 16, porZona = { base: [], torre: [], topo: [] }, M = new THREE.Matrix4();
      for (let i = 0; i < n; i++) {
        M.set(...dados.slice(i * 16, i * 16 + 16)); const W = Cb.clone().multiply(M).multiply(Ci).multiply(mw);
        const y = W.elements[13];
        if (y > 9.6 && y < 12.5) { // floreiras do Garden (3º pavimento): forração baixa, que deixa circular pela frente — não a massa densa do arquivo
          if (i % 2) continue;
          const px = W.elements[12], pz = W.elements[14];
          W.premultiply(_mT.makeTranslation(-px, -y, -pz)).premultiply(_mS.makeScale(0.8, 0.42, 0.8)).premultiply(_mT.makeTranslation(px, y, pz));
        }
        porZona[y < 10.0 ? 'base' : y >= 83.3 ? 'topo' : 'torre'].push(W);
      }
      const mat = materialDoModelo(o.material, o);
      Object.keys(porZona).forEach((z) => {
        const L2 = porZona[z]; if (!L2.length) return;
        if (L2.length > 40 && Math.min(window.innerWidth, window.innerHeight) < 600) return; // celular: sem as floreiras densas, para ficar leve
        const im = new THREE.InstancedMesh(o.geometry, mat, L2.length);
        L2.forEach((W, i) => im.setMatrixAt(i, W));
        im.castShadow = L2.length < 40; im.receiveShadow = false; im.frustumCulled = false; glb[z].add(im);
        tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * L2.length;
      });
      return;
    }
    const zona = (nome.match(/@(base|torre|topo)$/) || [])[1] || 'torre';
    if (!feitos.has(o.material)) feitos.set(o.material, materialDoModelo(o.material, o));
    const mat = /^JANELAS:/.test(nome) || CORTEN_RE.test(nome) ? materialDoModelo(o.material, o) : feitos.get(o.material);
    const m = new THREE.Mesh(o.geometry, mat);
    m.applyMatrix4(mw);
    const vidro = mat.transparent, luz = mat.isMeshBasicMaterial;
    m.castShadow = !vidro && !luz; m.receiveShadow = !luz && !vidro;
    if (vidro) m.renderOrder = 2;
    glb[zona].add(m);
    tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
  });
  // luz quente nos interiores que se veem de fora: hall do térreo, sob a marquise e rooftop
  [[-3.5, 2.9, 4.5, 1.5, 16], [2, 2.9, 3.5, 1.5, 16], [7.5, 2.9, 4, 1.3, 14], [0, 3.6, 10.5, 0.9, 12], [-8.5, 86.6, 0, 0.9, 16], [4, 86.4, 3, 1.2, 16], [4, 86.4, -4, 1.0, 14]].forEach(([x, y, z, i, d], k) => {
    const p = new THREE.PointLight(C('#ffc890'), i, d, 2); p.position.set(x, y, z); (k < 4 ? glb.luzBase : glb.luzTopo).add(p);
  });
  (function paredesInternas() { // paredes internas da torre (vistas pelo vidro onde não há janela-interior): escuras, para não acender um vão
    glb.raiz.updateMatrixWorld(true); const v = new THREE.Vector3();
    [glb.torre, glb.base].forEach((z) => z.traverse((o) => {
      if (!o.isMesh || !/^(TILE\.Grey|SEM)@torre$|^SEM@base$/.test(o.material.name || '')) return;
      const ehBase = /@base$/.test(o.material.name);
      const pos = o.geometry.attributes.position, esc = pos.normalized ? 1 / ({ Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[pos.array.constructor.name] || 1) : 1;
      const cor = new Float32Array(pos.count * 3), nrm = o.geometry.attributes.normal;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).multiplyScalar(esc).applyMatrix4(o.matrixWorld);
        const ny = nrm ? nrm.getY(i) / (nrm.normalized ? ({ Int8Array: 127, Int16Array: 32767 }[nrm.array.constructor.name] || 1) : 1) : 0;
        const piso = !ehBase && ((ny > 0.6 && v.y > 9.5 && v.y < 83) || (Math.abs(ny) > 0.6 && v.y > 9.5 && v.y < 44.8 && Math.abs(v.x) < 12.3 && v.z > -11.2 && v.z < 9.2)); // lajes vistas pelo vidro (as faces de baixo também: o material é dupla face)
        const dentro = piso || (v.x > -11.3 && v.x < 11.3 && v.z > -10.2 && v.z < 8.2 && (!ehBase || v.y > 9.5)), k = piso ? 0.05 : dentro ? 0.22 : 1;
        cor[i * 3] = cor[i * 3 + 1] = cor[i * 3 + 2] = k;
      }
      o.geometry.setAttribute('color', new THREE.BufferAttribute(cor, 3));
      o.material = o.material.clone(); o.material.vertexColors = true; o.material.needsUpdate = true;
      if (/^SEM@/.test(o.material.name)) { o.material.envMapIntensity = 0.12; o.material.roughness = 1; } // lajes: sem o reflexo de céu que, em ângulo rasante, deixava o piso claro pelo vidro
    }));
  })();
  (function veuGaragem() { // véu escuro atrás do ripado da fachada: o interior (garagem) aparece só como sombra
    glb.raiz.updateMatrixWorld(true);
    const [c, g] = tela(64, 256); const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, 'rgba(14,10,8,0.97)'); gr.addColorStop(0.5, 'rgba(18,13,10,0.9)'); gr.addColorStop(1, 'rgba(14,10,8,0.97)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    const mat = new THREE.MeshBasicMaterial({ map: texDe(c), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const veu = new THREE.Mesh(new THREE.PlaneGeometry(28.9, 5.7), mat); veu.renderOrder = 1;
    veu.applyMatrix4(new THREE.Matrix4().copy(glb.base.matrixWorld).invert().multiply(new THREE.Matrix4().makeTranslation(-0.2, 6.95, 8.0)));
    glb.base.add(veu);
  })();
  (function ajustesDez() {
    glb.raiz.updateMatrixWorld(true); const bx = new THREE.Box3();
    // frente do Residence com a mesma transparência da costa: sai o plano de "interior" e o vidro mostra o apartamento
    glb.torre.traverse((o) => { const u = o.isMesh && o.material.uniforms; if (u && u.uRes && u.uRes.value === 1) { bx.setFromObject(o); if (bx.min.z > 7) o.visible = false; } });
    // lateral leste, Business: o gradil (veneziana) passa a cobrir a largura toda — também o trecho que estava em vidro e a alvenaria central
    let grad = null; glb.torre.traverse((o) => { if (o.isMesh && /^METAL\.Grafite@torre$/.test(o.material.name || '')) grad = o; });
    // parede que não existe (reunião de 10/12): a aleta vertical de alvenaria no meio da fachada de venezianas, nos andares Business
    glb.torre.traverse((o) => {
      if (!o.isMesh || !/^TILE\.Grey@torre$/.test(o.material.name || '') || !o.geometry.index) return;
      const p = o.geometry.attributes.position, ix = o.geometry.index, v = new THREE.Vector3(), k = p.normalized ? 1 / 32767 : 1; let n = 0;
      const dentro = (i) => { v.fromBufferAttribute(p, i).multiplyScalar(k).applyMatrix4(o.matrixWorld); return v.x > 10.78 && v.x < 12.16 && v.z > 1.24 && v.z < 1.6 && v.y > 10 && v.y < 43.8; };
      const niveis = new Set(), yDe = (i) => { v.fromBufferAttribute(p, i).multiplyScalar(k).applyMatrix4(o.matrixWorld); return v.y; };
      for (let t = 0; t < ix.count; t += 3) {
        const a = ix.getX(t), b = ix.getX(t + 1), c = ix.getX(t + 2);
        if (dentro(a) && dentro(b) && dentro(c)) { const ys = [yDe(a), yDe(b), yDe(c)], top = Math.max(...ys); if (top - Math.min(...ys) > 0.5 && top - Math.min(...ys) < 1) niveis.add(top.toFixed(2)); ix.setX(t + 1, a); ix.setX(t + 2, a); n++; }
      }
      if (n) {
        ix.needsUpdate = true; glb.aletaRemovida = n;
        niveis.forEach((ys) => { // a faixa da laje continua inteira onde a aleta a interrompia
          const y = +ys, c = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 0.3), o.material);
          c.matrixAutoUpdate = false; c.matrix.copy(o.parent.matrixWorld).invert().multiply(new THREE.Matrix4().makeTranslation(11.47, y - 0.375, 1.42)); c.castShadow = true; o.parent.add(c);
        });
      }
    });
    if (grad) {
      bx.setFromObject(grad); const z0 = bx.max.z, z1 = 6.95, esc = (z1 - z0 + 0.9) / (bx.max.z - bx.min.z);
      const S = new THREE.Matrix4().makeTranslation(0.04, 0, z0 - 0.9).multiply(new THREE.Matrix4().makeScale(1, 1, -esc)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -z0));
      const c = new THREE.Mesh(grad.geometry, grad.material.clone()); c.material.side = THREE.DoubleSide;
      c.matrixAutoUpdate = false; c.matrix.copy(grad.parent.matrixWorld).invert().multiply(S).multiply(grad.matrixWorld);
      c.castShadow = true; grad.parent.add(c);
    }
  })();
  (function ajustesVideos() { // gravações de 12/12
    glb.raiz.updateMatrixWorld(true);
    const v = new THREE.Vector3(), inv = new THREE.Matrix4(), bx = new THREE.Box3();
    const kDe = (p) => p.normalized ? 1 / ({ Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[p.array.constructor.name] || 1) : 1;
    const solta = (o) => { // posições compactadas (inteiros normalizados) viram números comuns, para poderem sair da caixa original
      const p = o.geometry.attributes.position; if (!p.normalized) return p;
      const a = new Float32Array(p.count * 3), t = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { t.fromBufferAttribute(p, i).multiplyScalar(kDe(p)); a[i * 3] = t.x; a[i * 3 + 1] = t.y; a[i * 3 + 2] = t.z; }
      o.geometry.setAttribute('position', new THREE.BufferAttribute(a, 3)); return o.geometry.attributes.position;
    };
    const cadaVert = (o, fn) => { // fn recebe o vértice em coordenadas do mundo e devolve true se o moveu
      let p = o.geometry.attributes.position, k = kDe(p), n = 0; inv.copy(o.matrixWorld).invert();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).multiplyScalar(k).applyMatrix4(o.matrixWorld); if (!fn(v)) continue;
        if (p.normalized) { p = solta(o); k = 1; } v.applyMatrix4(inv); p.setXYZ(i, v.x, v.y, v.z); n++;
      }
      if (n) { p.needsUpdate = true; o.geometry.boundingSphere = null; o.geometry.boundingBox = null; o.frustumCulled = false; } return n;
    };
    const malhas = (zona, re, fn) => zona.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position && (!re || re.test(o.material.name || ''))) fn(o); });
    const conta = glb.ajustes = {};
    // 1. lateral do rio, Residence: o conjunto de janelas fica centrado na parede que divide as unidades (3 folhas para cada lado); as venezianas dos lados compensam
    const fz = (z) => z <= -3.88 ? z : z < -2.73 ? -3.88 + (z + 3.88) * (1.48 / 1.15) : z <= 2.92 ? z + 0.33 : z < 4.42 ? 3.25 + (z - 2.92) * (1.17 / 1.5) : z;
    conta.janelas = 0;
    malhas(glb.torre, /^(GLASS\.Skin|METAL\.Esquadrias|METAl\.Grfite|#MULLIONS|#GLASS)@torre$/, (o) => { conta.janelas += cadaVert(o, (w) => { if (w.x > -11.9 || w.y < 43.6 || Math.abs(w.z) > 4.45) return false; const z = fz(w.z); if (Math.abs(z - w.z) < 1e-4) return false; w.z = z; return true; }); });
    // 2. costa, Business: a ponta das faixas brancas ganha o mesmo corte em diagonal da frente
    conta.chanfro = 0;
    malhas(glb.torre, null, (o) => { if (o.material.isShaderMaterial) return; conta.chanfro += cadaVert(o, (w) => { if (w.y < 12 || w.y > 44.6 || Math.abs(w.x - 1.92) > 0.03 || Math.abs(w.z + 9.55) > 0.03) return false; w.x = 0.12; return true; }); });
    // 3. rooftop: a bancada sai da parede (cabe uma pessoa atrás) e as banquetas acompanham
    const DX = -0.9; conta.bancada = 0;
    malhas(glb.topo, /^(R3\.Pedra\.Clara|R3\.Led\.Quente|PEDRA Hijau|R3\.Metal\.Verde)@topo$/, (o) => {
      const nm = o.material.name;
      conta.bancada += cadaVert(o, (w) => {
        if (w.z < 4.6 || w.z > 7.6 || w.y < 84.3 || w.y > 85.6) return false;
        const ok = /Hijau/.test(nm) ? w.x < -3.3 && w.x > -3.45 : /Verde/.test(nm) ? w.x > -4.1 && w.x < -3.55 && w.z > 5 && w.z < 7.2 : w.x > -3.45;
        if (!ok) return false; w.x += DX; return true;
      });
    });
    // 4. empena: uma cor só — o trecho de cima (ático) deixa o bege e fica igual ao resto da parede
    malhas(glb.topo, /^PLASTER\.Beige@topo$/, (o) => {
      const g = o.geometry, ix = g.index, p = g.attributes.position, k = kDe(p); if (!ix) return;
      const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), H = [], V = [];
      for (let t = 0; t < ix.count; t += 3) {
        const i0 = ix.getX(t), i1 = ix.getX(t + 1), i2 = ix.getX(t + 2);
        a.fromBufferAttribute(p, i0).multiplyScalar(k).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, i1).multiplyScalar(k).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, i2).multiplyScalar(k).applyMatrix4(o.matrixWorld);
        const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
        const cx = (a.x + b.x + c.x) / 3, cz = (a.z + b.z + c.z) / 3; (Math.abs(n.y) < 0.3 && (cx > 10.5 || Math.abs(cz) > 7.55) ? V : H).push(i0, i1, i2);
      }
      g.setIndex(H.concat(V)); g.clearGroups(); g.addGroup(0, H.length, 0); g.addGroup(H.length, V.length, 1);
      let ref = null; malhas(glb.torre, /^TILE\.Beige@torre$/, (q) => { ref = q.material; }); const par = ref ? ref.clone() : o.material.clone(); if (!ref) { par.map = null; par.color = C('#e4e1da'); } par.side = o.material.side; o.material = [o.material, par]; conta.empena = V.length / 3;
    });
    malhas(glb.topo, /^branco1@topo$/, (o) => { o.material = o.material.clone(); o.material.color = C('#ffffff'); if (o.material.emissive) { o.material.emissive = C('#ffffff'); o.material.emissiveIntensity = 0.55; } o.material.roughness = 0.4; }); // símbolo IN: branco aceso, como na imagem da fachada
    // 4b. janelinhas da lateral (ao lado de cada sacada, no pano escuro), como na imagem da fachada
    (function () {
      const ys = new Set();
      malhas(glb.torre, /^SEM@torre$/, (o) => { const p = o.geometry.attributes.position, k = kDe(p); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).multiplyScalar(k).applyMatrix4(o.matrixWorld); if (v.x > 10.8 && v.x < 12 && v.z > 0.9 && v.z < 4.9 && v.y > 44) ys.add(v.y.toFixed(2)); } });
      const quadro = new THREE.MeshStandardMaterial({ color: C('#c4c8cc'), roughness: 0.5, metalness: 0.6 }), vid = new THREE.MeshStandardMaterial({ color: C('#31465a'), roughness: 0.08, metalness: 1, envMapIntensity: 1.2 });
      const gi = new THREE.Matrix4().copy(glb.torre.matrixWorld).invert(), gq = new THREE.BoxGeometry(0.05, 0.62, 0.5), gv = new THREE.BoxGeometry(0.03, 0.52, 0.4);
      ys.forEach((s) => { const y = +s + 1.42; [[gq, quadro, 10.83], [gv, vid, 10.855]].forEach(([g, m, x]) => { const c = new THREE.Mesh(g, m); c.matrixAutoUpdate = false; c.matrix.copy(gi).multiply(new THREE.Matrix4().makeTranslation(x, y, 0.4)); glb.torre.add(c); }); });
      conta.janelinhas = ys.size;
    })();
    // 5 e 6. Business, frente e costa: um só plano de "interior" por fachada, com as divisórias retas nas divisas das salas em todos os andares e sem salas acesas
    (function () {
      let ref = null; const velhos = [];
      malhas(glb.torre, null, (o) => { const u = o.material.uniforms; if (!u || !u.uRes || u.uRes.value !== 0) return; bx.setFromObject(o); if (bx.min.z > 8.5 && bx.max.y < 44.5) { velhos.push(o); if (u.uAl.value === 1) ref = o; } });
      if (!ref) return;
      const gi = new THREE.Matrix4().copy(glb.torre.matrixWorld).invert(), y0 = 10.08, y1 = 10.08 + 11 * PE;
      const plano = (x0, x1, z, xb) => {
        const m = ref.material.clone(), larg = x1 - x0, cols = Math.round(larg / 1.15);
        m.uniforms.uCells.value = new THREE.Vector2(cols, 11); m.uniforms.uSize.value = new THREE.Vector2(larg / cols, PE); m.uniforms.uXB.value = xb; m.uniforms.uLit.value = 0; m.uniforms.uAl.value = 1;
        const c = new THREE.Mesh(new THREE.PlaneGeometry(larg, y1 - y0), m); c.matrixAutoUpdate = false; c.matrix.copy(gi).multiply(new THREE.Matrix4().makeTranslation((x0 + x1) / 2, (y0 + y1) / 2, z)); c.frustumCulled = false; glb.torre.add(c);
      };
      velhos.forEach((o) => { o.visible = false; });
      plano(-10.75, 10.55, 8.9, XB.slice());
      plano(-10.78, 6.39, -8.985, [-10.8, -6.6, -2.45, 2.02, 6.4, 99]);
      conta.planos = velhos.length;
    })();
    // 7. térreo: saem os cubinhos verdes soltos nos canteiros; no lugar, a mesma planta que o arquivo já traz nos vasos
    (function () {
      const pts = [];
      malhas(glb.base, /^EMISSIVE\.Plants@base$/, (o) => {
        const p = o.geometry.attributes.position, k = kDe(p), vis = {};
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).multiplyScalar(k).applyMatrix4(o.matrixWorld); let q = Object.keys(vis).find((kq) => { const c = vis[kq]; return Math.hypot(c[0] / c[3] - v.x, c[1] / c[3] - v.z) < 0.3; }); if (!q) q = 'c' + Object.keys(vis).length; const c = vis[q] = vis[q] || [0, 0, 1e9, 0]; c[0] += v.x; c[1] += v.z; c[2] = Math.min(c[2], v.y); c[3]++; }
        Object.values(vis).forEach((c) => pts.push([c[0] / c[3], c[2], c[1] / c[3]])); o.visible = false;
      });
      conta.cubos = pts.length; if (!pts.length) return;
      const gram = []; malhas(glb.base, /^GRASSA@base$/, (o) => { const p = o.geometry.attributes.position, k = kDe(p); for (let i = 0; i < p.count; i++) gram.push(new THREE.Vector3().fromBufferAttribute(p, i).multiplyScalar(k).applyMatrix4(o.matrixWorld)); });
      for (let i = pts.length - 1; i >= 0; i--) { // cada planta assenta no canteiro mais próximo (os cubos estavam soltos no ar); sem canteiro por perto, não entra
        let y = -9, d = 1.3; gram.forEach((q) => { const e = Math.hypot(q.x - pts[i][0], q.z - pts[i][2]); if (e < d && q.y <= pts[i][1] + 0.12) { d = e; y = q.y; } });
        if (y < -1) pts.splice(i, 1); else pts[i][1] = Math.max(0, y) + 0.04;
      }
      conta.plantas = pts.length; if (!pts.length) return;
      const insts = []; glb.base.traverse((o) => { if (o.isInstancedMesh && /Philodendron/.test(o.material.name || '')) insts.push(o); });
      if (!insts.length) return;
      const M0 = new THREE.Matrix4(); insts[0].getMatrixAt(0, M0);
      const cx = new THREE.Box3(), tmp = new THREE.Box3(); insts.forEach((o) => { o.geometry.computeBoundingBox(); const k = kDe(o.geometry.attributes.position); tmp.copy(o.geometry.boundingBox); tmp.min.multiplyScalar(k); tmp.max.multiplyScalar(k); tmp.applyMatrix4(M0).applyMatrix4(o.parent.matrixWorld); cx.union(tmp); });
      const anc = new THREE.Vector3((cx.min.x + cx.max.x) / 2, cx.min.y, (cx.min.z + cx.max.z) / 2); conta.planta = [cx.max.y - cx.min.y, cx.max.x - cx.min.x];
      insts.forEach((o) => {
        const im = new THREE.InstancedMesh(o.geometry, o.material, pts.length);
        pts.forEach(([x, y, z], i) => { const e = 0.55 + 0.25 * ((i * 37) % 10) / 10, W = new THREE.Matrix4().makeTranslation(x, y - 0.04, z).multiply(new THREE.Matrix4().makeRotationY(i * 2.4)).multiply(new THREE.Matrix4().makeScale(e, e, e)).multiply(new THREE.Matrix4().makeTranslation(-anc.x, -anc.y, -anc.z)).multiply(o.parent.matrixWorld).multiply(M0).premultiply(new THREE.Matrix4().copy(o.parent.matrixWorld).invert()); im.setMatrixAt(i, W); });
        im.frustumCulled = false; im.castShadow = true; o.parent.add(im);
      });
    })();
  })();
  (function logoCXModelo() { // logo da CX em metal escovado sobre o corten, à direita do hall (como nos renders)
    const img = new Image();
    img.onload = () => {
      const [c, g] = tela(1024, Math.round(1024 * 405 / 705)); g.drawImage(img, 0, 0, c.width, c.height);
      const t = texDe(c), w = 1.05, hgt = w * 405 / 705, grp = new THREE.Group();
      const metal = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, color: C('#e4ddd2'), metalness: 0.92, roughness: 0.26, envMapIntensity: 1.6, emissive: C('#2e2a24'), emissiveMap: t });
      const sombra = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, color: C('#120804'), transparent: true, opacity: 0.55, depthWrite: false });
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), metal); pm.position.z = 0.03; pm.castShadow = true;
      const ps = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), sombra); ps.position.set(0.018, -0.022, 0.006);
      [0.012, 0.018, 0.024].forEach((z) => { const b = new THREE.Mesh(pm.geometry, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, color: C('#8c8478'), metalness: 0.9, roughness: 0.4 })); b.position.z = z; grp.add(b); }); // espessura das letras
      grp.add(ps, pm);
      glb.raiz.updateMatrixWorld(true);
      grp.applyMatrix4(new THREE.Matrix4().copy(glb.base.matrixWorld).invert().multiply(new THREE.Matrix4().makeTranslation(8.8, 2.25, 7.72)));
      glb.base.add(grp); URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(new Blob([SVG_CX], { type: 'image/svg+xml' }));
  })();
  glb.estado = 'ok'; glb.tris = Math.round(tris);
  const i = fantasmas.indexOf(prumada); if (i >= 0) fantasmas.splice(i, 1);
  aplicarModelo();
}
function carregarModelo() {
  window.__skyline.glb = glb;
  if (glb.estado === 'falhou') { aplicarModelo(); return; }
  const aviso = el('div', { class: 'pino pino--carga', style: 'left:50%;top:auto;bottom:calc(var(--base-alt, 72px) + 26px);transform:translateX(-50%);position:absolute;z-index:30' }, 'Carregando o prédio em 3D…');
  $('.app').appendChild(aviso);
  const falhou = (e) => { console.warn('Modelo 3D não carregou; usando o prédio simplificado.', e); glb.estado = 'falhou'; aviso.remove(); const un = estado.modo === 'unidades'; grupoFachada.visible = grupoDeco.visible = !un; aplicarModelo(); atualizar3D(); };
  const s = document.createElement('script'); s.src = 'assets/3d/predio-glb.js' + (window.SKYLINE_V ? '?v=' + window.SKYLINE_V : '');
  s.onerror = falhou;
  s.onload = () => {
    try {
      const bin = atob(window.SKYLINE_GLB), n = bin.length, buf = new Uint8Array(n);
      for (let i = 0; i < n; i++) buf[i] = bin.charCodeAt(i);
      window.SKYLINE_GLB = null;
      const carregador = new THREE.GLTFLoader();
      carregador.setMeshoptDecoder(MeshoptDecoder);
      const t0 = performance.now();
      carregador.parse(buf.buffer, '', (gltf) => { console.info('modelo 3D lido em', Math.round(performance.now() - t0), 'ms'); try { montarModelo(gltf); } catch (e) { falhou(e); return; } console.info('modelo 3D montado:', glb.tris, 'triângulos,', Math.round(performance.now() - t0), 'ms'); aviso.remove(); }, falhou);
    } catch (e) { falhou(e); }
  };
  document.head.appendChild(s);
}

/* --- Unidades --- */
function corLinear(hex) { return C(hex); }
function texturaUnidade(u) {
  const st = corDe(u);
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = st.c; g.fillRect(0, 0, 256, 128);
  // caixilhos: vidro contínuo no Business, varanda no Residence
  g.globalAlpha = u.status === 'vendido' ? 0.22 : 0.16;
  g.fillStyle = u.status === 'vendido' ? '#000' : '#0A1A30';
  if (u.tipo === 'SL') { for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 2, 128); g.fillRect(0, 84, 256, 2); }
  else { for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 2, 128); g.fillRect(0, 96, 256, 32); }
  g.globalAlpha = 1;
  g.fillStyle = st.t;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '500 44px "Maven Pro", system-ui, sans-serif';
  g.fillText(u.num, 128, 50);
  g.globalAlpha = 0.75;
  g.font = '500 20px "Maven Pro", "Avenir Next", Arial, sans-serif';
  g.fillText(m2(u.area), 128, 88);
  if (u.ajuste) { g.globalAlpha = 1; g.strokeStyle = st.t; g.lineWidth = 4; g.setLineDash([10, 7]); g.strokeRect(8, 8, 240, 112); }
  return texDe(c);
}
const malhas = [];
function construirUnidades() {
  UNIDADES.forEach((u) => {
    const col = coluna(u.final);
    const x0 = XB[col] + 0.07, x1 = XB[col + 1] - 0.07;
    const frente = u.lado === 'frente';
    const z0 = frente ? Z_CORR_F + 0.05 : Z_COSTA, z1 = frente ? Z_FRENTE : Z_CORR_C - 0.05;
    const y0 = yAndar(u.andar) + 0.15, y1 = yAndar(u.andar + 1) - 0.15;
    const st = corDe(u);
    const base = new THREE.MeshStandardMaterial({ toneMapped: false, color: corLinear(st.c), roughness: 0.55, metalness: 0.05, emissive: corLinear(st.c), emissiveIntensity: u.status === 'vendido' ? 0.05 : 0.22 });
    const face = new THREE.MeshStandardMaterial({ toneMapped: false, map: texturaUnidade(u), roughness: 0.45, metalness: 0.05, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 });
    face.emissive = corLinear(st.c); face.emissiveIntensity = u.status === 'vendido' ? 0.04 : 0.18;
    const mats = [base, base, base, base, frente ? face : base, frente ? base : face];
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mats);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.castShadow = true; m.receiveShadow = true;
    m.userData.u = u; m.userData.mats = [base, face];
    m.userData.brilhoBase = [base.emissiveIntensity, face.emissiveIntensity];
    u.mesh = m;
    grupoUnidades.add(m); malhas.push(m);
  });
}

/* --- Maquete do pavimento em foco: no lugar dos blocos, a planta no piso e as paredes em 3D (sem móveis em volume) --- */
const maquete = { grupo: new THREE.Group(), andar: null, dados: null, pedindo: false, tex: {}, alvos: [] };
maquete.grupo.visible = false; grupoUnidades.add(maquete.grupo);
function maqueteMapa(andar, tipo) { // % da imagem da planta → metros no prédio (z: frente/costa; x: pelas divisas das colunas)
  let x0, x1, ys;
  if (andar === 3) { const f = ZONA_GARDEN.f; x0 = f[1][0]; x1 = f[2][2]; ys = [f[1][1], f[3][1], f[5][1], f[7][1], f[9][1], f[9][3]]; }
  else { const z = ZONAS[tipo]; x0 = z.x.i[0]; x1 = z.x.p[1]; ys = [z.y[0][0], z.y[1][0], z.y[2][0], z.y[3][0], z.y[4][0], z.y[4][1]]; }
  const pz = (px) => Z_FRENTE - (px - x0) / (x1 - x0) * (Z_FRENTE - Z_COSTA);
  const px_ = (py) => { let i = 0; while (i < 4 && py > ys[i + 1]) i++; return XB[i] + (py - ys[i]) / (ys[i + 1] - ys[i]) * (XB[i + 1] - XB[i]); };
  return { x: px_, z: pz, ys };
}
function maqueteRotulo(u) {
  const st = corDe(u), [c, g] = tela(256, 112);
  g.fillStyle = st.c; const r = 22; g.beginPath(); g.moveTo(r, 4); g.arcTo(252, 4, 252, 108, r); g.arcTo(252, 108, 4, 108, r); g.arcTo(4, 108, 4, 4, r); g.arcTo(4, 4, 252, 4, r); g.fill();
  g.fillStyle = st.t; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 46px "Maven Pro", system-ui, sans-serif'; g.fillText(u.num, 128, 44);
  g.globalAlpha = 0.8; g.font = '500 22px "Maven Pro", system-ui, sans-serif'; g.fillText(m2(u.area), 128, 84);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texDe(c), depthTest: false, toneMapped: false })); s.scale.set(2.5, 1.09, 1); s.renderOrder = 5; return s;
}
function limparMaquete() {
  maquete.grupo.children.slice().forEach((o) => { maquete.grupo.remove(o); if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map && o.isSprite) o.material.map.dispose(); if (o.material && !o.userData.fixo) o.material.dispose(); });
  if (sobre && !sobre.userData.mats) sobre = null;
  maquete.alvos = []; maquete.andar = null; maquete.grupo.visible = false;
}
function montarMaquete(andar) {
  if (!maquete.dados) {
    if (!maquete.pedindo) { maquete.pedindo = true; const s = document.createElement('script'); s.src = 'assets/3d/plantas-3d.js' + (window.SKYLINE_V ? '?v=' + window.SKYLINE_V : ''); s.onload = () => { maquete.dados = window.SKYLINE_MAQUETE; window.SKYLINE_MAQUETE = null; if (estado.andarFoco != null) atualizar3D(); }; s.onerror = () => { maquete.pedindo = false; }; document.head.appendChild(s); }
    return false;
  }
  if (maquete.andar === andar) { maquete.grupo.visible = true; return true; }
  limparMaquete();
  const us = unidadesDoAndar(andar); if (!us.length) return false;
  const tipo = us[0].tipo, nome = andar === 3 ? 'pav-garden-recorte' : ZONAS[tipo].img, D = maquete.dados[nome], M = maqueteMapa(andar, tipo);
  const y0 = yAndar(andar) + 0.16, ALT = 1.45;
  // piso: a planta, numa malha que acompanha as divisas das colunas
  if (!maquete.tex[nome]) { const img = new Image(); const t = new THREE.Texture(img); t.encoding = THREE.sRGBEncoding; t.anisotropy = ANISO; img.onload = () => { t.needsUpdate = true; }; img.src = D.img; maquete.tex[nome] = t; }
  const N = 40, pos = [], uv = [], idx = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u_ = i / N, v_ = j / N; pos.push(M.x(v_ * 100), 0, M.z(u_ * 100)); uv.push(u_, 1 - v_); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gp.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gp.setIndex(idx); gp.computeVertexNormals();
  const piso = new THREE.Mesh(gp, new THREE.MeshBasicMaterial({ map: maquete.tex[nome], alphaTest: 0.5, toneMapped: false, color: 0xdddddd, side: THREE.DoubleSide }));
  piso.position.y = y0; piso.receiveShadow = true; maquete.grupo.add(piso);
  // paredes: retângulos tirados da planta, erguidos a meia altura (dá para ver dentro de cada unidade)
  const P = D.par, r = P.r, n = r.length / 4, matPar = new THREE.MeshStandardMaterial({ color: C('#CFC9C0'), roughness: 0.9, metalness: 0 });
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), matPar, n), T = new THREE.Matrix4();
  for (let k = 0; k < n; k++) {
    const cx = r[k * 4] * P.c / P.w * 100, cy = r[k * 4 + 1] * P.c / P.h * 100, cw = r[k * 4 + 2] * P.c / P.w * 100, ch = r[k * 4 + 3] * P.c / P.h * 100;
    const xa = M.x(cy), xb = M.x(cy + ch), za = M.z(cx), zb = M.z(cx + cw);
    T.makeScale(Math.abs(xb - xa), ALT, Math.abs(zb - za)).setPosition((xa + xb) / 2, y0 + ALT / 2, (za + zb) / 2); im.setMatrixAt(k, T);
  }
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; maquete.grupo.add(im);
  // cada unidade: véu na cor do status (é o que recebe o clique) e rótulo com número e metragem
  us.forEach((u) => {
    const zz = zonaDe(u), xa = M.x(zz.top), xb = M.x(zz.top + zz.height), za = M.z(zz.left), zb = M.z(zz.left + zz.width);
    const veu = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(xb - xa) - 0.12, Math.abs(zb - za) - 0.12), new THREE.MeshBasicMaterial({ color: corLinear(corDe(u).c), transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    veu.rotation.x = -Math.PI / 2; veu.position.set((xa + xb) / 2, y0 + 0.04, (za + zb) / 2); veu.userData.u = u; veu.renderOrder = 2;
    let rx = (xa + xb) / 2, rz = (za + zb) / 2;
    if (zz.poli) { // Garden: o véu segue o contorno da unidade com o terraço, até a jardineira
      const pts = zz.poli.map((q) => new THREE.Vector2(M.x(q[1]), M.z(q[0]))), f = THREE.ShapeUtils.triangulateShape(pts, []), g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([].concat(...pts.map((q) => [q.x, 0, q.y])), 3)); g.setIndex([].concat(...f));
      veu.geometry.dispose(); veu.geometry = g; veu.rotation.x = 0; veu.position.set(0, y0 + 0.04, 0);
      const r0 = ZONA_GARDEN.f[u.final]; rx = (M.x(r0[1]) + M.x(r0[3])) / 2; rz = (M.z(r0[0]) + M.z(r0[2])) / 2;
    }
    const rot = maqueteRotulo(u); rot.position.set(rx, y0 + ALT + 0.75, rz);
    u.veu = veu; u.rot3d = rot; maquete.alvos.push(veu); maquete.grupo.add(veu, rot);
  });
  maquete.andar = andar; maquete.grupo.visible = true; return true;
}

/* Contorno de seleção */
const contorno = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xffffff }));
contorno.visible = false; cena.add(contorno);

function definirOpacidade(mat, op) {
  const trans = op < 1;
  if (mat.transparent !== trans) { mat.transparent = trans; mat.needsUpdate = true; }
  mat.opacity = op; mat.depthWrite = !trans;
}
function prepararFantasmas() {
  fantasmas.forEach((m) => {
    m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => (x.userData.op0 = x.transparent ? x.opacity : 1));
  });
}
function atualizar3D() {
  const foco = estado.andarFoco;
  malhas.forEach((m) => {
    const u = m.userData.u;
    let op = passa(u) ? 1 : 0.1;
    if (foco != null && u.andar !== foco) op = Math.min(op, 0.025);
    m.userData.mats.forEach((mt) => definirOpacidade(mt, op));
    m.castShadow = op === 1;
  });
  // andar em foco: maquete no lugar dos blocos
  const comMaquete = foco != null && estado.modo === 'unidades' && montarMaquete(foco);
  if (!comMaquete && maquete.andar != null) limparMaquete();
  malhas.forEach((m) => { m.visible = !(comMaquete && m.userData.u.andar === foco); });
  if (comMaquete) unidadesDoAndar(foco).forEach((u) => { if (!u.veu) return; const ok = passa(u); u.veu.material.color.copy(corLinear(corDe(u).c)); u.veu.material.opacity = ok ? (estado.uniao && estado.uniao.us.includes(u) ? 0.6 : 0.3) : 0.05; u.rot3d.material.opacity = ok ? 1 : 0.25; u.rot3d.material.transparent = true; });
  fantasmas.forEach((m) => {
    const proprio = m.userData.andar != null && m.userData.andar === foco;
    m.visible = !(foco != null && !proprio);
  });
  grupoTopo.visible = foco == null;
  aplicarModelo();
  const selVisivel = !!estado.sel && (foco == null || estado.sel.andar === foco);
  contorno.visible = selVisivel;
  if (estado.sel) pinoSel.b.hidden = !selVisivel;
}

/* ======================================================================
   4. CÂMERA
   ====================================================================== */
const CAMS = {
  perspectiva: { p: [138, 74, 182], t: [0, 44, 0] },
  frente: { p: [0, 48, 232], t: [0, 46, 0] },
  costa: { p: [0, 48, -232], t: [0, 46, 0] },
  lateral: { p: [232, 48, 0], t: [0, 46, 0] },
  topo: { p: [-46, TOPO + 38, 62], t: [-2, TOPO + 2, 0] },
  local: { p: [165, 205, 262], t: [20, 0, -10] }
};
let anim = null;
function voar(p, t, dur = 1100) {
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const p0 = camera.position.clone(), t0 = controles.target.clone();
  const p1 = new THREE.Vector3(...p), t1 = new THREE.Vector3(...t);
  if (reduz) { camera.position.copy(p1); controles.target.copy(t1); return; }
  anim = { p0, t0, p1, t1, ini: performance.now(), dur };
}
function passoAnim(agora) {
  if (!anim) return;
  let k = Math.min(1, (agora - anim.ini) / anim.dur);
  const e = 1 - Math.pow(1 - k, 4);
  camera.position.lerpVectors(anim.p0, anim.p1, e);
  controles.target.lerpVectors(anim.t0, anim.t1, e);
  if (k >= 1) anim = null;
}
function marcarCam(nome) {
  document.querySelectorAll('[data-cam]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cam === nome)));
}
window.__skyline = { voar: (p, t) => voar(p, t, 10), cam: () => camera, cena: () => cena, ren: () => renderer };
function irCam(nome) { const c = CAMS[nome]; marcarCam(nome); voar(c.p, c.t); }
function focarUnidade(u) {
  const m = u.mesh; const c = m.position;
  const n = u.lado === 'frente' ? 1 : -1;
  const lateral = c.x * 0.6 + (u.lado === 'frente' ? 14 : -14);
  voar([c.x + lateral * 1.6, c.y + 14, c.z + n * 96], [c.x * 0.5, c.y, c.z * 0.3], 1000);
  marcarCam('');
}
function focarAndar(a) {
  const y = yAndar(a) + 1.5;
  const dir = camera.position.clone().sub(controles.target).setY(0).normalize();
  if (!isFinite(dir.x)) dir.set(0.6, 0, 0.8);
  voar([dir.x * 44, y + 30, dir.z * 44], [0, y, 0], 1000); // perto o bastante para ler a maquete do pavimento
  marcarCam('');
}

/* ======================================================================
   5. INTERAÇÃO 3D
   ====================================================================== */
const ray = new THREE.Raycaster();
const ponteiro = new THREE.Vector2();
let sobre = null, baixo = null, ultimoMov = null;
const dica = $('#dica');

function alvoEm(ev) {
  const r = canvas.getBoundingClientRect();
  ponteiro.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ponteiro, camera);
  const alvos = estado.modo === 'unidades' ? [...maquete.alvos, ...malhas.filter((m) => m.visible), coberturaVol, piscina, deck] : [...grupoFachada.children, coberturaVol, piscina, deck, rooftopSalao];
  const hits = ray.intersectObjects(alvos, false);
  for (const h of hits) {
    const o = h.object;
    if (o.userData.u) {
      const u = o.userData.u;
      if (estado.andarFoco != null && u.andar !== estado.andarFoco) continue;
      if (!passa(u)) continue;
      return o;
    }
    if (o === rooftopSalao) { o.userData.especial = 'pool'; }
    if (estado.andarFoco == null) return o;
  }
  return null;
}
function marcarSobre(o) {
  if (sobre === o) return;
  if (sobre && sobre.userData.u && !sobre.userData.mats) sobre.material.opacity = passa(sobre.userData.u) ? 0.3 : 0.05;
  else if (sobre && sobre.userData.u && sobre.userData.u !== estado.sel) { const [a, b] = sobre.userData.brilhoBase; sobre.userData.mats[0].emissiveIntensity = a; sobre.userData.mats[1].emissiveIntensity = b; }
  sobre = o;
  if (o && o.userData.u && !o.userData.mats) o.material.opacity = 0.55;
  else if (o && o.userData.u) { o.userData.mats[0].emissiveIntensity = 0.55; o.userData.mats[1].emissiveIntensity = 0.45; }
  canvas.style.cursor = o ? 'pointer' : '';
}
canvas.addEventListener('pointermove', (ev) => {
  ultimoMov = ev;
  if (baixo) { const d = Math.hypot(ev.clientX - baixo.x, ev.clientY - baixo.y); if (d > 4) baixo.arrastou = true; }
});
canvas.addEventListener('pointerdown', (ev) => { baixo = { x: ev.clientX, y: ev.clientY, arrastou: false }; pararGiro(); });
canvas.addEventListener('pointerup', (ev) => {
  if (baixo && !baixo.arrastou) {
    const o = alvoEm(ev);
    if (o && o.userData.u) selecionar(o.userData.u, { voar: true });
    else if (o && o.parent === grupoFachada && o.userData.andar) { definirModo('unidades', true); escolherAndar(o.userData.andar); }
    else if (o && o.userData.especial === 'pool') abrirAreas('pool');
  }
  baixo = null;
});
canvas.addEventListener('pointerleave', () => { ultimoMov = null; marcarSobre(null); dica.hidden = true; });
function processarSobre() {
  if (!ultimoMov || baixo || estado.vista !== '3d') return;
  const ev = ultimoMov; ultimoMov = null;
  const o = alvoEm(ev);
  marcarSobre(o);
  if (o && o.userData.u) {
    const u = o.userData.u, st = corDe(u);
    dica.innerHTML = `<b>${u.id}</b><span>${m2(u.area)} · ${u.tipo === 'AP' ? TIPOLOGIA[u.final] : 'Sala'}</span><i style="--c:${st.c}">${st.nome}</i>`;
    mostrarDica(ev);
  } else if (o && o.parent === grupoFachada && o.userData.andar) {
    const a = o.userData.andar;
    const us = unidadesDoAndar(a), disp = us.filter((u) => u.status === 'disponivel').length;
    dica.innerHTML = `<b>${a}º pavimento</b><span>${a >= 14 ? 'Residence' : 'Business'} · ${disp} disponíve${disp === 1 ? 'l' : 'is'} · clique para ver as unidades</span>`;
    mostrarDica(ev);
  } else if (o && o.userData.especial) {
    if (o.userData.especial === 'cobertura') { dica.hidden = true; return; }
    dica.innerHTML = '<b>Rooftop · 27º</b><span>IN Pool, CX Wellness Club e IN Gourmet · ver</span>';
    mostrarDica(ev);
  } else dica.hidden = true;
}
function mostrarDica(ev) {
  dica.hidden = false;
  const w = dica.offsetWidth;
  const x = Math.min(ev.clientX, window.innerWidth - w - 30);
  dica.style.left = x + 'px'; dica.style.top = ev.clientY + 'px';
}

/* Pinos HTML presos a pontos 3D */
const _pd = new THREE.Vector3(), _pl = new THREE.Vector3();
const pinosEl = $('#pinos');
const PINOS = [];
function pino(txt, pos, cls, onclick, icone = true) {
  const b = el(onclick ? 'button' : 'div', { class: 'pino ' + (cls || ''), type: onclick ? 'button' : undefined });
  if (!onclick) b.removeAttribute('type');
  b.innerHTML = (icone ? '<span class="pino__ic"><svg viewBox="0 0 12 12"><path d="M3 6h6M6 3v6" stroke="currentColor" stroke-width="1.6"/></svg></span>' : '') + txt;
  if (onclick) b.addEventListener('click', onclick);
  pinosEl.appendChild(b);
  const p = { b, v: new THREE.Vector3(...pos) };
  PINOS.push(p); return p;
}
// só a bolinha com o mais, encostada no local; o clique abre as imagens da área
const pinoTerreo = pino('', [0, 3.2, PZ1 + 3.4], 'pino--ponto', () => abrirAreas('hall'));
const pinoPool = pino('', [0, yR + 1.6, 0], 'pino--ponto', () => abrirAreas('pool'));
pinoTerreo.b.title = 'Hall e IN Coffee'; pinoTerreo.b.setAttribute('aria-label', 'Ver o Hall e o IN Coffee');
pinoPool.b.title = 'IN Pool · Rooftop'; pinoPool.b.setAttribute('aria-label', 'Ver o IN Pool e o Rooftop');
const pinoSel = pino('', [0, 0, 0], 'pino--andar pino--sel', null, false);
pinoSel.b.hidden = true;
const pinoRuaF = pino(RUA_FRENTE.toUpperCase(), [0, 0.2, 26.5], 'pino--rua', null, false);
const pinoRuaC = pino(RUA_COSTA.toUpperCase(), [0, 0.2, Z_RUA_COSTA], 'pino--rua', null, false);

/* ---------- Entorno em volumes, no estilo de mapa noturno ----------
   Dados em assets/3d/entorno-volumes.js (contornos, ruas e água do Overture Maps; alturas medidas nas fotos de
   drone onde havia). Tudo em cores chapadas da paleta: a iluminação é desenhada, não vem das luzes da cena. */
const ENT = { pinos: [], pronto: false };
function montarEntorno(d) {
  const L = (hex) => new THREE.Color(hex).convertSRGBToLinear();
  const V2 = (a, o) => { const p = []; for (let i = o; i < a.length; i += 2) p.push(new THREE.Vector2(a[i] / 10, a[i + 1] / 10)); return p; };
  const malha = (pos, cor, idx, ordem, extra) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }, extra || {})));
    m.frustumCulled = false; m.renderOrder = ordem; cena.add(m); return m;
  };
  // chapas no chão: água, áreas verdes e ruas (sem escrever profundidade, para não tremer umas sobre as outras)
  const cp = [], cc = [], ci = []; let cv = 0;
  const chapa = (pts, y, c) => {
    const f = THREE.ShapeUtils.triangulateShape(pts, []);
    pts.forEach((p) => { cp.push(p.x, y, p.y); cc.push(c.r, c.g, c.b); });
    f.forEach((t) => ci.push(cv + t[0], cv + t[1], cv + t[2])); cv += pts.length;
  };
  const cAgua = L(0x0b1b2e), cVerde = L(0x12232a), cRua = L(0x0b1421), cVia = L(0x09121f);
  d.w.forEach((a) => chapa(V2(a, 0), -0.2, cAgua));
  d.g.forEach((a) => chapa(V2(a, 0), -0.18, cVerde));
  [0, 1].forEach((principal) => d.r.forEach((a) => {
    if (a[1] !== principal) return;
    const p = V2(a, 2), w = a[0] / 2, c = principal ? cVia : cRua, y = principal ? -0.12 : -0.15;
    for (let i = 0; i < p.length - 1; i++) {
      const A = p[i], B = p[i + 1], dx = B.x - A.x, dz = B.y - A.y, n = Math.hypot(dx, dz) || 1, nx = -dz / n * w, nz = dx / n * w, ex = dx / n * w * 0.5, ez = dz / n * w * 0.5;
      cp.push(A.x - ex + nx, y, A.y - ez + nz, B.x + ex + nx, y, B.y + ez + nz, B.x + ex - nx, y, B.y + ez - nz, A.x - ex - nx, y, A.y - ez - nz);
      for (let k = 0; k < 4; k++) cc.push(c.r, c.g, c.b);
      ci.push(cv, cv + 1, cv + 2, cv, cv + 2, cv + 3); cv += 4;
    }
  }));
  // chão próprio, num cinza-azulado menos saturado (as ruas ficam mais escuras que os lotes)
  const piso = new THREE.Mesh(new THREE.CircleGeometry(1000, 96), new THREE.MeshBasicMaterial({ color: L(0x1e2733), depthWrite: false, toneMapped: false }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -0.3; piso.renderOrder = 1; cena.add(piso);
  malha(cp, cc, ci, 2, { depthWrite: false });
  // volumes: teto, paredes com degradê para a base e fio de luz no contorno do teto
  const bp = [], bc = [], bi = []; let bv = 0;
  const cTeto = L(0x0e1d2f), cTetoAlto = L(0x152739), cPar = L(0x0a1522), cBase = L(0x060b14);
  d.b.forEach((a, k) => {
    const h = a[0] / 10, p = V2(a, 1), n = p.length, r = ((k * 2654435761) >>> 0) / 4294967296;
    const t = Math.min(1, h / 40), f = 0.9 + 0.2 * r;
    const tr = (cTeto.r + (cTetoAlto.r - cTeto.r) * t) * f, tg = (cTeto.g + (cTetoAlto.g - cTeto.g) * t) * f, tb = (cTeto.b + (cTetoAlto.b - cTeto.b) * t) * f;
    const faces = THREE.ShapeUtils.triangulateShape(p, []);
    p.forEach((q) => { bp.push(q.x, h, q.y); bc.push(tr, tg, tb); });
    faces.forEach((q) => bi.push(bv + q[0], bv + q[1], bv + q[2])); bv += n;
    for (let i = 0; i < n; i++) {
      const A = p[i], B = p[(i + 1) % n], dx = B.x - A.x, dz = B.y - A.y, m = Math.hypot(dx, dz) || 1;
      const luz = 0.78 + 0.34 * Math.max(0, (-dz / m) * 0.55 + (dx / m) * 0.83), s = luz * f; // luz vinda do noroeste
      bp.push(A.x, h, A.y, B.x, h, B.y, B.x, 0, B.y, A.x, 0, A.y);
      bc.push(cPar.r * s, cPar.g * s, cPar.b * s, cPar.r * s, cPar.g * s, cPar.b * s, cBase.r, cBase.g, cBase.b, cBase.r, cBase.g, cBase.b);
      bi.push(bv, bv + 1, bv + 2, bv, bv + 2, bv + 3); bv += 4;
    }
  });
  ENT.volumes = malha(bp, bc, bi, 0);
  // nomes das ruas pintados no asfalto (texto deitado, preso à rua)
  const pintar = () => {
    const tex = {};
    (d.n || []).forEach((r) => {
      let t = tex[r[0]];
      if (!t) {
        const cv = document.createElement('canvas'), cx = cv.getContext('2d'), F = '600 44px "Maven Pro", sans-serif';
        cx.font = F; const w = Math.ceil(cx.measureText(r[0]).width + 44 * 0.14 * r[0].length) + 16; cv.width = w; cv.height = 64;
        const c2 = cv.getContext('2d'); c2.font = F; c2.fillStyle = '#fff'; c2.textBaseline = 'middle';
        let x = 8; for (const ch of r[0]) { c2.fillText(ch, x, 34); x += c2.measureText(ch).width + 44 * 0.14; }
        t = tex[r[0]] = { m: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.5, depthWrite: false, color: 0xaeb8c6 }), a: w / 64 };
        t.m.map.anisotropy = ANISO;
      }
      let ax = r[3], az = r[4];
      if (Math.abs(ax) >= Math.abs(az) ? ax < 0 : az > 0) { ax = -ax; az = -az; } // leitura a partir da frente do prédio
      const ux = az, uz = -ax, H = Math.min(3.4, r[5] * 0.36), W = H * t.a, x = r[1], z = r[2], y = -0.06;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([
        x - ax * W / 2 - ux * H / 2, y, z - az * W / 2 - uz * H / 2, x + ax * W / 2 - ux * H / 2, y, z + az * W / 2 - uz * H / 2,
        x + ax * W / 2 + ux * H / 2, y, z + az * W / 2 + uz * H / 2, x - ax * W / 2 + ux * H / 2, y, z - az * W / 2 + uz * H / 2], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      t.m.side = THREE.DoubleSide; const m = new THREE.Mesh(g, t.m); m.renderOrder = 3; m.frustumCulled = false; cena.add(m);
    });
  };
  let pintado = false; const umaVez = () => { if (!pintado) { pintado = true; pintar(); } };
  if (document.fonts && document.fonts.load) document.fonts.load('600 44px "Maven Pro"').then(umaVez, umaVez);
  setTimeout(umaVez, 1500);
  grupoRuas.visible = false; grade.visible = false;
  // pontos de interesse próximos aparecem com a câmera afastada
  pinoRuaF.b.style.display = 'none'; pinoRuaC.b.style.display = 'none'; // os nomes agora ficam pintados na rua
  const rot = (txt, x, y, z, cls) => { const p = pino(txt, [x, y, z], cls, null, false); p.b.hidden = true; ENT.pinos.push(p); };
  rot('Macapá Shopping <small>2 min</small>', 227, 18, -114, 'pino--poi');
  rot('Di Vetro Eventos <small>1 min</small>', 92, 10, 13, 'pino--poi');
  rot('Estádio Glicério Marques', 259, 10, 124, 'pino--poi');
  ENT.pronto = true;
  const b = document.querySelector('[data-cam="local"]'); if (b) b.hidden = false;
}
(function carregarEntorno() {
  const s = document.createElement('script'); s.src = 'assets/3d/entorno-volumes.js' + (window.SKYLINE_V ? '?v=' + window.SKYLINE_V : '');
  s.onload = () => { const d = window.SKYLINE_ENTORNO; if (d) { window.SKYLINE_ENTORNO = null; montarEntorno(d); } };
  document.head.appendChild(s);
})();
function passoEntorno() { // névoa e rótulos acompanham o afastamento da câmera
  const d = camera.position.distanceTo(controles.target), k = Math.max(0, d - 300);
  cena.fog.near = 240 + k * 1.6; cena.fog.far = 820 + k * 2.6;
  if (!ENT.pronto) return;
  const longe = d > 250 && estado.andarFoco == null;
  ENT.pinos.forEach((p) => { if (p.b.hidden === longe) p.b.hidden = !longe; });
}
/* ---------- Sol e vento ---------- */
const clima = new THREE.Group(); cena.add(clima);
const EPOCAS = { equinocio: 0, junho: 23.44, dezembro: -23.44 };
const solEst = { hora: 16, epoca: 'equinocio', ligado: true };
function vetorSol(hora, decl) {
  // Macapá está praticamente sobre o Equador (lat. ≈ 0°): o sol nasce no leste e se põe no oeste
  const H = (hora - 12) * 15 * Math.PI / 180, d = decl * Math.PI / 180;
  return new THREE.Vector3(Math.cos(d) * Math.sin(H), Math.cos(d) * Math.cos(H), Math.sin(d));
}
const RAIO_ARCO = 128;
const arcoMat = new THREE.LineDashedMaterial({ color: 0xffc27a, dashSize: 3, gapSize: 2.4, transparent: true, opacity: 0.75, fog: false });
let arco = null;
const discoSol = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd28a, fog: false }));
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: (function () { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,150,.9)'); r.addColorStop(.35, 'rgba(255,170,90,.35)'); r.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return texDe(c); })(), transparent: true, depthWrite: false, fog: false }));
halo.scale.set(24, 24, 1);
clima.add(discoSol, halo);
// rosa dos ventos no chão (N para a frente do prédio)
(function rosa() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.translate(128, 128);
  g.strokeStyle = 'rgba(238,242,244,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 92, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(238,242,244,.85)'; g.font = '600 30px "Maven Pro", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  // topo da textura = sul (−z), base = norte (+z), esquerda = leste (−x), direita = oeste (+x)
  g.fillText('S', 0, -112); g.fillText('L', -112, 0); g.fillText('O', 112, 0);
  g.fillStyle = '#F8A152'; g.fillText('N', 0, 114);
  g.beginPath(); g.moveTo(0, 80); g.lineTo(13, 0); g.lineTo(0, -12); g.lineTo(-13, 0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(238,242,244,.5)'; g.beginPath(); g.moveTo(0, -80); g.lineTo(10, 0); g.lineTo(-10, 0); g.closePath(); g.fill();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshBasicMaterial({ map: texDe(c), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(-27, 0.3, 30); m.renderOrder = 10; clima.add(m);
})();
// vento predominante de nordeste (de onde vem: +z norte, −x leste)
const DIR_NE = new THREE.Vector3(-1, 0, 1).normalize();
const PARA_SO = DIR_NE.clone().negate();
// linhas de corrente: o ar chega de nordeste, contorna a torre e segue para sudoeste
const ventoUni = { uTime: { value: 0 } };
const ventoLinhas = [];
(function vento() {
  const lateral = new THREE.Vector3(1, 0, 1).normalize();
  const R2 = 17 * 17; // raio de contorno aproximado da torre
  const vert = 'varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const frag = [
    'uniform float uTime; uniform float uFase; uniform float uVel; uniform vec3 uCor; uniform float uOp; varying float vU;',
    'void main(){',
    '  float t = fract(vU * 2.6 - uTime * uVel + uFase);',
    '  float rastro = smoothstep(0.0, 0.5, t) * (1.0 - smoothstep(0.5, 0.56, t));',
    '  float pontas = smoothstep(0.0, 0.14, vU) * (1.0 - smoothstep(0.84, 1.0, vU));',
    '  gl_FragColor = vec4(uCor, (0.04 + 0.7 * rastro) * pontas * uOp);',
    '}'
  ].join('\n');
  let semente = 11; const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const alturas = [18, 34, 50, 66, 82, 98];
  const desvios = [-50, -34, -22, -12, 12, 22, 34, 50];
  alturas.forEach((y0, iy) => {
    desvios.forEach((n0, ix) => {
      const contorna = y0 < TOPO + 6;
      const fase = rnd() * Math.PI * 2, amp = 1.2 + rnd() * 2.2, n0j = n0 + (rnd() - 0.5) * 5;
      const pts = [];
      for (let s = -125; s <= 125; s += 5) {
        let n = n0j;
        if (contorna) for (let k = 0; k < 12; k++) n = n0j / Math.max(0.35, 1 - R2 / (s * s + n * n));
        const p = PARA_SO.clone().multiplyScalar(s).addScaledVector(lateral, n);
        p.y = y0 + Math.sin(s * 0.035 + fase) * amp;
        pts.push(p);
      }
      const curva = new THREE.CatmullRomCurve3(pts);
      const mat = new THREE.ShaderMaterial({
        vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uTime: ventoUni.uTime, uFase: { value: rnd() }, uVel: { value: 0.11 + rnd() * 0.06 }, uCor: { value: new THREE.Color(0xcfe8ff) }, uOp: { value: 0.11 + rnd() * 0.08 } }
      });
      const linha = new THREE.Mesh(new THREE.TubeGeometry(curva, 160, 0.13, 5, false), mat);
      linha.renderOrder = 2;
      clima.add(linha); ventoLinhas.push(linha);
    });
  });
})();
function animarVento(agora) { ventoUni.uTime.value = agora / 1000; }
function posicionarSol() {
  const decl = EPOCAS[solEst.epoca];
  if (arco) { clima.remove(arco); arco.geometry.dispose(); }
  const pts = [];
  for (let hh = 6; hh <= 18.001; hh += 0.2) pts.push(vetorSol(hh, decl).multiplyScalar(RAIO_ARCO));
  arco = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), arcoMat); arco.computeLineDistances(); clima.add(arco);
  const v = vetorSol(solEst.hora, decl);
  discoSol.position.copy(v).multiplyScalar(RAIO_ARCO); halo.position.copy(discoSol.position);
  ceuUni.uSol.value.copy(v).normalize();
  sol.position.copy(v).multiplyScalar(260).add(sol.target.position);
  const alt = Math.max(0, v.y);
  sol.intensity = 0.45 + Math.min(1, alt * 1.6) * 1.35;
  hemi.intensity = 0.85 + Math.min(1, alt * 1.4) * 0.4;
  sol.color.setRGB(1, 0.62 + 0.33 * Math.min(1, alt * 1.4), 0.36 + 0.5 * Math.min(1, alt * 1.4));
  const hh = Math.floor(solEst.hora), mm = Math.round((solEst.hora - hh) * 60);
  $('#sol-txt').textContent = pad(hh) + 'h' + pad(mm);
  pinoNasc.v.copy(vetorSol(6.15, decl).multiplyScalar(RAIO_ARCO)).setY(9);
  pinoPoen.v.copy(vetorSol(17.85, decl).multiplyScalar(RAIO_ARCO)).setY(9);
}
const pinoNasc = pino('Nascente · leste · lado do rio', [-RAIO_ARCO, 9, 0], 'pino--clima', null);
const pinoPoen = pino('Poente · oeste', [RAIO_ARCO, 9, 0], 'pino--clima', null);
const pinoVento = pino('Vento predominante · nordeste', [-40, 92, 40], 'pino--vento', null);
[pinoNasc, pinoPoen, pinoVento].forEach((p) => { p.b.style.pointerEvents = 'none'; });
const PINOS_CLIMA = [pinoNasc, pinoPoen, pinoVento];
function aplicarClima() {
  const ver = solEst.ligado && estado.andarFoco == null;
  clima.visible = ver;
  PINOS_CLIMA.forEach((p) => (p.b.hidden = !ver));
  $('#sol-det').hidden = !solEst.ligado;
  $('#btn-clima').setAttribute('aria-pressed', String(solEst.ligado));
}
const pinoAndar = pino('', [L / 2 + 5, 0, Z_FRENTE + 2], 'pino--andar', null, false);
pinoAndar.b.hidden = true;
function atualizarPinos() {
  passoEntorno();
  const w = canvas.clientWidth, h = canvas.clientHeight;
  PINOS.forEach((p) => {
    if (p.b.hidden) return;
    const v = p.v.clone().project(camera);
    const atras = (p === pinoRuaC && camera.position.z > 0) || (p === pinoRuaF && camera.position.z < 0); // rua escondida pelo prédio
    const fora = atras || v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1;
    p.b.style.opacity = fora ? '0' : '';
    let px = ((v.x + 1) / 2) * w; const py = ((1 - v.y) / 2) * h;
    if (p.lado) { // afasta o rótulo para fora da silhueta do prédio e liga com um fio
      _pd.copy(camera.position).sub(p.v).setY(0).normalize(); _pl.set(_pd.z, 0, -_pd.x).multiplyScalar(p.raio * p.lado).add(p.v).project(camera);
      const bx = ((_pl.x + 1) / 2) * w, dir = Math.sign(bx - px) || p.lado, alvo = bx + dir * (p.b.offsetWidth / 2 + 14);
      p.fio.style.width = Math.max(0, Math.abs(alvo - px) - p.b.offsetWidth / 2) + 'px';
      p.b.classList.toggle('pino--dir', dir > 0);
      px = alvo;
    }
    p.b.style.left = px + 'px';
    p.b.style.top = py + 'px';
  });
}

/* Loop */
let girando = false;
function pararGiro() { if (girando) { girando = false; controles.autoRotate = false; $('#btn-girar').setAttribute('aria-pressed', 'false'); } }
function quadro(agora) {
  requestAnimationFrame(quadro);
  if (estado.vista !== '3d') return;
  passoAnim(agora);
  controles.update();
  if (controles.target.y < 2) controles.target.y = 2;
  if (controles.target.y > TOPO + 10) controles.target.y = TOPO + 10;
  processarSobre();
  if (clima.visible) animarVento(agora);
  if (revelar) {
    const t = agora - revelar; let fim = true;
    malhas.forEach((m) => {
      const u = m.userData.u;
      const d = (u.andar - 3) * 26 + (u.lado === 'frente' ? 0 : 90) + coluna(u.final) * 18;
      const k = Math.min(1, Math.max(0, (t - d) / 320));
      if (k < 1) fim = false;
      const e = 1 - Math.pow(1 - k, 3);
      m.scale.set(1, Math.max(0.001, e), Math.max(0.001, e));
    });
    if (fim) revelar = 0;
  }
  if (contorno.visible && estado.sel) {
    const k = 1 + Math.sin(agora / 260) * 0.012;
    contorno.scale.set(estado.sel._dim.x * k, estado.sel._dim.y * k, estado.sel._dim.z * k);
    if (estado.sel.mesh !== sobre) { const b = 0.42 + Math.sin(agora / 300) * 0.16; estado.sel.mesh.userData.mats[0].emissiveIntensity = b; estado.sel.mesh.userData.mats[1].emissiveIntensity = b; }
  }
  renderer.render(cena, camera);
  atualizarPinos();
}
function redimensionar() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < 700 ? 42 : 32;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', redimensionar);
(function medirTopo() {
  const t = document.querySelector('.topo'); if (!t) return;
  const base = document.querySelector('.base');
  const f = () => {
    const raiz = document.documentElement.style;
    const tb = Math.round(t.getBoundingClientRect().bottom);
    raiz.setProperty('--topo-b0', tb + 'px');
    let fundoTopo = tb;
    if (window.innerWidth <= 860) document.querySelectorAll('.trilho').forEach((e) => { fundoTopo = Math.max(fundoTopo, e.getBoundingClientRect().bottom); });
    raiz.setProperty('--topo-b', Math.round(fundoTopo) + 'px');
    // altura ocupada pela barra de baixo (legenda, filtros, câmeras), só com o que está visível
    let topo = window.innerHeight;
    if (base) [...base.querySelectorAll(':scope > *, :scope > * > *')].forEach((e) => { const r = e.getBoundingClientRect(); if (r.height > 0 && r.width > 0 && getComputedStyle(e).visibility !== 'hidden') topo = Math.min(topo, r.top); });
    raiz.setProperty('--base-alt', Math.max(60, Math.round(window.innerHeight - topo)) + 'px');
  };
  f(); window.addEventListener('resize', f);
  if (window.ResizeObserver) { const ro = new ResizeObserver(f); ro.observe(t); if (base) { ro.observe(base); [...base.children].forEach((c) => ro.observe(c)); } }
  new MutationObserver(f).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('click', () => setTimeout(f, 60));
})();

/* ======================================================================
   6. RÉGUA, LEGENDA E FILTROS
   ====================================================================== */
function montarRegua() {
  const ul = $('#regua-lista'); ul.innerHTML = '';
  const li = (html) => { const l = el('li'); l.innerHTML = html; ul.appendChild(l); return l; };
  const especial = (nome, fn) => { const l = el('li'); const b = el('button', { class: 'andar andar--especial', type: 'button' }); b.innerHTML = `<span class="andar__n">·</span><span class="andar__nome">${nome}</span>`; b.addEventListener('click', fn); l.appendChild(b); ul.appendChild(l); };
  especial('Rooftop <small>27º</small>', () => { if (estado.vista === '3d') { limparFoco(); irCam('topo'); } abrirAreas('pool'); });
  li('<div class="regua__grupo"><b>Residence</b> · 14º ao 26º</div>');
  ANDARES.forEach((a) => {
    if (a === 13) li('<div class="regua__grupo regua__grupo--bus"><b>Business</b> · 3º ao 13º · Garden no 3º</div>');
    const l = el('li');
    const b = el('button', { class: 'andar', type: 'button', 'data-andar': a, 'aria-label': a + 'º pavimento' });
    const us = unidadesDoAndar(a);
    const finais = [1, 3, 5, 7, 9, 2, 4, 6, 8];
    b.innerHTML = `<span class="andar__n">${pad(a)}</span><span class="andar__pontos"${a === 3 ? ' title="Pavimento Garden"' : ''}>${finais.map((f) => { const u = us.find((x) => x.final === f); return u ? `<i class="ponto" data-num="${u.num}" style="background:${corDe(u).c}" title="${u.id} · ${corDe(u).nome}"></i>` : '<i class="ponto vazio"></i>'; }).join('')}</span>`;
    b.addEventListener('click', () => escolherAndar(a));
    l.appendChild(b); ul.appendChild(l);
  });
  especial('2º Pilotis <small>garagem</small>', () => abrirAreas('garagem', 2));
  especial('1º Pilotis <small>garagem</small>', () => abrirAreas('garagem', 1));
  especial('Térreo', () => abrirAreas('hall'));
  especial('Subsolo <small>garagem</small>', () => abrirAreas('garagem', 0));
}
function atualizarRegua() {
  document.querySelectorAll('.ponto[data-num]').forEach((p) => {
    const u = porNum.get(p.dataset.num);
    p.classList.toggle('fora', !passa(u)); p.classList.toggle('ajustada', !!u.ajuste);
    p.style.background = corDe(u).c; p.title = u.id + ' · ' + corDe(u).nome;
  });
  const atual = estado.vista === 'pavimento' ? estado.pavAndar : estado.andarFoco;
  document.querySelectorAll('.andar[data-andar]').forEach((b) => b.setAttribute('aria-current', String(+b.dataset.andar === atual)));
}
function montarLegenda() {
  const box = $('#legenda'); box.innerHTML = '';
  ORDEM.forEach((s) => {
    const b = el('button', { class: 'chip', type: 'button', 'data-status': s, 'aria-pressed': 'true' });
    b.innerHTML = `<span class="chip__cor" style="background:${STATUS[s].c}"></span>${STATUS[s].nome}<span class="chip__n"></span>`;
    b.addEventListener('click', (ev) => {
      if (ev.altKey || ev.metaKey || ev.shiftKey) { estado.status = new Set([s]); }
      else if (estado.status.has(s)) { estado.status.delete(s); if (!estado.status.size) estado.status = new Set(ORDEM); }
      else estado.status.add(s);
      aplicar();
    });
    box.appendChild(b);
  });
  const fsel = $('#f-final');
  for (let f = 1; f <= 9; f++) {
    const lado = f % 2 ? 'frente' : 'costa';
    const o = el('option', { value: f }, `Final ${pad(f)} · ${lado}`);
    fsel.appendChild(o);
  }
}
function atualizarLegenda() {
  ORDEM.forEach((s) => {
    const b = document.querySelector(`.chip[data-status="${s}"]`);
    b.setAttribute('aria-pressed', String(estado.status.has(s)));
    b.querySelector('.chip__n').textContent = UNIDADES.filter((u) => u.status === s && passaSemStatus(u)).length;
  });
}
$('#f-ala').addEventListener('change', (e) => { estado.ala = e.target.value; aplicar(); });
$('#f-final').addEventListener('change', (e) => { estado.final = +e.target.value; aplicar(); });

function aplicar() {
  atualizarLegenda();
  atualizarRegua();
  atualizar3D();
  if (estado.vista === 'pavimento') montarPavimento();
  lsSet('skyline-filtros', JSON.stringify({ s: [...estado.status], a: estado.ala, f: estado.final }));
}

let revelar = 0;
estado.modo = 'predio';
function definirModo(m, animar) {
  if (estado.modo === m && !animar) return;
  estado.modo = m;
  const un = m === 'unidades';
  grupoFachada.visible = !un; grupoDeco.visible = !un;
  grupoUnidades.visible = un;
  document.querySelectorAll('[data-modo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modo === m)));
  document.body.classList.toggle('modo-predio', !un && estado.vista === '3d');
  if (!un) {
    limparFoco(); contorno.visible = false; pinoSel.b.hidden = true; marcarSobre(null);
    if (estado.sel && !ficha.hidden) fecharFicha();
  } else if (estado.sel) { contorno.visible = true; pinoSel.b.hidden = false; }
  if (un && animar && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) { malhas.forEach((x) => x.scale.set(1, 0.001, 0.001)); revelar = performance.now(); }
  aplicarModelo();
  dica.hidden = true;
  lsSet('skyline-modo', m);
}
document.querySelectorAll('[data-modo]').forEach((b) => b.addEventListener('click', () => { if (estado.vista !== '3d') trocarVista('3d'); definirModo(b.dataset.modo, b.dataset.modo === 'unidades'); }));
function escolherAndar(a) {
  if (estado.vista === 'pavimento') { estado.pavAndar = a; montarPavimento(); atualizarRegua(); return; }
  if (estado.modo !== 'unidades') definirModo('unidades', true);
  if (estado.andarFoco === a) { limparFoco(); return; }
  estado.andarFoco = a;
  pinoAndar.b.hidden = false;
  pinoAndar.b.textContent = pad(a) + 'º pavimento · ' + (a >= 14 ? 'Residence' : 'Business');
  pinoAndar.v.set(L / 2 + 3, yAndar(a) + 1.6, Z_FRENTE + 3);
  [pinoTerreo, pinoPool].forEach((p) => (p.b.hidden = true));
  aplicarClima();
  focarAndar(a);
  aplicar();
}
function limparFoco() {
  if (estado.andarFoco == null) return;
  estado.andarFoco = null;
  pinoAndar.b.hidden = true;
  [pinoTerreo, pinoPool].forEach((p) => (p.b.hidden = false));
  aplicarClima();
  aplicar();
}
$('#btn-todos').addEventListener('click', () => { limparFoco(); if (estado.vista === '3d') irCam('perspectiva'); });


/* ======================================================================
   8. VISTA PAVIMENTO (planta do book com as unidades sobrepostas)
   Coordenadas em % da imagem recortada da planta.
   ====================================================================== */
const ZONAS = {
  AP: {
    img: 'pav-res-recorte', ar: '1040 / 1370',
    x: { i: [2.9, 43.3], p: [51.9, 97.1], i1: [2.9, 47.6], p1: [47.6, 97.1] },
    y: [[2.2, 23.8], [23.8, 40.9], [40.9, 58.1], [58.1, 75.9], [75.9, 93.4]]
  },
  SL: {
    img: 'pav-com-recorte', ar: '1060 / 1390',
    x: { i: [2.8, 42.5], p: [52.8, 97.5], i1: [2.8, 48], p1: [48, 97.5] },
    y: [[1.7, 23.7], [23.7, 40.3], [40.3, 58.3], [58.3, 76.3], [76.3, 93.5]]
  }
};
/* 3º pavimento (Garden): planta própria, com os jardins privativos. Zonas por final, em % da imagem. */
const ZONA_GARDEN = {
  img: 'pav-garden-recorte', ar: '1410 / 1680',
  f: { 1: [13.8, 9.5, 46.5, 29.2], 3: [13.8, 29.2, 46.5, 44.3], 5: [13.8, 44.3, 46.5, 59.8], 7: [13.8, 59.8, 46.5, 75.9], 9: [13.8, 75.9, 46.5, 96.4],
       2: [54.6, 9.5, 99.3, 29.2], 4: [54.6, 29.2, 99.3, 44.3], 6: [54.6, 44.3, 99.3, 59.8], 8: [54.6, 59.8, 99.3, 90.0] },
  // contorno de cada unidade em pixels da planta (1410 × 1680): o apartamento mais o terraço, até a jardineira
  p: { 1: [[195, 240], [275, 240], [275, 12], [708, 12], [708, 405], [655, 405], [655, 488], [195, 488]],
       2: [[712, 12], [1400, 12], [1400, 488], [765, 488], [765, 405], [712, 405]],
       3: [[195, 488], [655, 488], [655, 740], [195, 740]], 5: [[195, 740], [655, 740], [655, 1005], [195, 1005]], 7: [[195, 1005], [655, 1005], [655, 1272], [195, 1272]],
       4: [[765, 488], [1400, 488], [1400, 740], [765, 740]], 6: [[765, 740], [1400, 740], [1400, 1005], [1010, 1005], [1010, 830], [765, 830]],
       8: [[1010, 1005], [1400, 1005], [1400, 1512], [1365, 1512], [1365, 1655], [1190, 1655], [1190, 1512], [1215, 1500], [1215, 1280], [770, 1280], [770, 1195], [1010, 1195]],
       9: [[195, 1272], [655, 1272], [655, 1668], [275, 1668], [275, 1537], [195, 1537]] }
};
function zonaDe(u) {
  if (u.andar === 3) {
    const pg = ZONA_GARDEN.p[u.final];
    if (pg) {
      const X = pg.map((q) => q[0] / 14.10), Y = pg.map((q) => q[1] / 16.80), l = Math.min(...X), t = Math.min(...Y), w = Math.max(...X) - l, h = Math.max(...Y) - t;
      return { left: l, top: t, width: w, height: h, poli: pg.map((q, i) => [X[i], Y[i]]), clip: 'polygon(' + pg.map((q, i) => ((X[i] - l) / w * 100).toFixed(2) + '% ' + ((Y[i] - t) / h * 100).toFixed(2) + '%').join(',') + ')' };
    }
    const r = ZONA_GARDEN.f[u.final]; return { left: r[0], top: r[1], width: r[2] - r[0], height: r[3] - r[1] };
  }
  const z = ZONAS[u.tipo], col = coluna(u.final), impar = u.final % 2 === 1;
  const xs = col === 0 ? (impar ? z.x.i1 : z.x.p1) : (impar ? z.x.i : z.x.p);
  const ys = z.y[col];
  return { left: xs[0], top: ys[0], width: xs[1] - xs[0], height: ys[1] - ys[0] };
}
function plantaComZonas(andar, opts = {}) {
  const us = unidadesDoAndar(andar);
  const tipo = us[0].tipo, z = andar === 3 ? ZONA_GARDEN : ZONAS[tipo];
  const box = el('div', { class: 'planta' + (opts.mini ? ' mini-planta' : ''), style: `--ar:${z.ar}` });
  box.appendChild(el('img', { src: P + z.img + '.webp', alt: andar === 3 ? 'Planta do 3º pavimento, Garden' : `Planta do pavimento tipo ${tipo === 'AP' ? 'residencial' : 'comercial'}`, loading: 'lazy' }));
  us.forEach((u) => {
    const r = zonaDe(u), st = corDe(u);
    const destaque = opts.destaque ? opts.destaque === u : estado.sel === u;
    const fora = opts.destaque ? opts.destaque !== u : !passa(u);
    const b = el('button', { class: 'zona' + (fora ? ' fora' : '') + (destaque ? ' ativa' : '') + (u.ajuste ? ' ajustada' : ''), type: 'button', style: `left:${r.left}%;top:${r.top}%;width:${r.width}%;height:${r.height}%;--c:${st.c};--t:${st.t}` + (r.clip ? `;clip-path:${r.clip};-webkit-clip-path:${r.clip}` : ''), title: `${u.id} · ${st.nome}` });
    b.innerHTML = `<span class="zona__tag"><b>${opts.mini ? pad(u.final) : u.num}</b>${opts.mini ? '' : `<span>${m2(u.area)}</span>`}</span>`;
    b.addEventListener('click', () => selecionar(u));
    box.appendChild(b);
  });
  if (opts.mini) return box;
  /* Pavimento: planta recortada sobre o fundo azul, com os rótulos do lado de fora (como no book):
     ímpares (frente) à esquerda, pares (costa) à direita, com linha-guia até um ponto na unidade */
  box.classList.add('planta--recorte');
  const wrap = el('div', { class: 'planta-wrap' });
  const colE = el('div', { class: 'rotulos rotulos--esq' }), colD = el('div', { class: 'rotulos rotulos--dir' });
  us.forEach((u) => {
    const r = zonaDe(u), st = corDe(u), esq = u.final % 2 === 1;
    // ponto junto à borda externa (na varanda/fachada), como nas plantas do book
    const cx = esq ? r.left + 2 : r.left + r.width - 2, cy = r.top + r.height / 2;
    const fora = !passa(u), ativa = estado.sel === u;
    const zona = box.querySelector(`.zona[title^="${u.id} "]`);
    zona.querySelector('.zona__tag').remove();
    zona.dataset.num = u.num;
    // guia dentro da planta: da borda até o ponto
    const g = el('span', { class: 'guia' + (fora ? ' fora' : ''), style: esq ? `left:0;width:${cx}%;top:${cy}%` : `left:${cx}%;right:0;top:${cy}%` });
    const p = el('span', { class: 'guia__ponto' + (fora ? ' fora' : ''), style: `left:${cx}%;top:${cy}%;--c:${st.c}` });
    box.append(g, p);
    const rot = el('button', { class: 'rotulo' + (fora ? ' fora' : '') + (ativa ? ' ativa' : '') + (u.ajuste ? ' ajustada' : ''), type: 'button', style: `top:${cy}%;--c:${st.c}`, title: `${u.id} · ${st.nome}`, 'data-num': u.num });
    rot.innerHTML = `<span class="rotulo__txt"><b><i></i>${u.num}</b><small>${m2(u.area)}</small></span><span class="rotulo__linha"></span>`;
    rot.addEventListener('click', () => selecionar(u));
    const liga = (on) => { rot.classList.toggle('sobre', on); zona.classList.toggle('sobre', on); p.classList.toggle('sobre', on); };
    [rot, zona].forEach((e) => { e.addEventListener('mouseenter', () => liga(true)); e.addEventListener('mouseleave', () => liga(false)); });
    (esq ? colE : colD).appendChild(rot);
  });
  wrap.append(colE, box, colD);
  return wrap;
}
function montarPavimento() {
  const a = estado.pavAndar;
  const box = $('#pav'); box.innerHTML = '';
  const us = unidadesDoAndar(a);
  const cont = {}; us.forEach((u) => (cont[u.status] = (cont[u.status] || 0) + 1));
  const cab = el('div', { class: 'pav__cab' });
  const tit = el('div', { class: 'pav__titulo' });
  const ant = el('button', { class: 'btn btn--icone', type: 'button', 'aria-label': 'Pavimento abaixo' }, '<svg viewBox="0 0 16 16"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>');
  const prox = el('button', { class: 'btn btn--icone', type: 'button', 'aria-label': 'Pavimento acima' }, '<svg viewBox="0 0 16 16"><path d="m4 10 4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>');
  ant.disabled = a <= 3; prox.disabled = a >= 26;
  ant.addEventListener('click', () => escolherAndar(a - 1));
  prox.addEventListener('click', () => escolherAndar(a + 1));
  tit.append(prox, el('h2', {}, `${a}º pavimento<small>${a >= 14 ? 'Residence' : a === 3 ? 'Business · Garden' : 'Business'} · 9 unidades</small>`), ant);
  const res = el('div', { class: 'pav__resumo' });
  ORDEM.forEach((s) => { if (cont[s]) res.appendChild(el('span', { style: `--c:${STATUS[s].c}` }, `<i></i><b>${cont[s]}</b> ${STATUS[s].nome.toLowerCase()}`)); });
  cab.append(tit, res);
  const corpo = el('div', { class: 'pav__corpo' });
  corpo.append(el('span', { class: 'pav__lado pav__lado--esq' }, 'FRENTE · NORTE · ' + RUA_FRENTE.toUpperCase()), plantaComZonas(a), el('span', { class: 'pav__lado' }, 'COSTA · SUL · ' + RUA_COSTA.toUpperCase()));
  box.append(cab, el('p', { class: 'pav__eixo' }, '↑ LESTE · NASCENTE · LADO DO RIO &nbsp; <span>↘ VENTO PREDOMINANTE DE NORDESTE (FRENTE E LESTE)</span>'), corpo, el('p', { class: 'pav__eixo' }, '↓ OESTE · POENTE'));
  const nota = a === 3 ? 'Pavimento Garden: o primeiro pavimento comercial, com jardins privativos nas salas. Metragens próprias, indicadas em cada sala. Clique em uma sala para abrir a ficha.'
    : a === 14 ? 'Planta ilustrativa do pavimento tipo residencial. No 14º, o final 09 tem 45,77 m².'
    : 'Planta humanizada do pavimento tipo, do book de vendas. Clique em uma unidade para abrir a ficha.';
  box.appendChild(el('p', { class: 'pav__nota' }, nota));
}

/* ======================================================================
   9. FICHA DA UNIDADE
   ====================================================================== */
const ficha = $('#ficha');
new MutationObserver(() => document.body.classList.toggle('com-ficha', !ficha.hidden)).observe(ficha, { attributes: true, attributeFilter: ['hidden'] });
let abaAtual = lsGet('skyline-aba') || 'fotos';
function itensFotos(u) {
  if (u.tipo === 'SL') return [
    ...layoutsDe(u).map((l) => ({ s: F + l.foto + '.webp', t: F + l.foto + '-t.webp', c: l.nome + ' · layout sugerido' })),
    ...FOTOS_SL.map((k) => ({ s: F + k + '.webp', t: F + k + '-t.webp', c: NOME_FOTO[k] + ' · imagem ilustrativa' }))
  ];
  return FOTOS_AP[u.final].map((k) => ({ s: F + k + '.webp', t: F + k + '-t.webp', c: NOME_FOTO[k] + ' · ' + (k.startsWith('apto-06-08') ? 'finais 06 e 08' : k.startsWith('apto-05') ? 'finais 03, 05 e 07' : 'final ' + k.slice(5, 7)) }));
}
const itemPlanta = (s, c) => ({ s: P + s + '.webp', t: P + s + '-t.webp', c, planta: true });
function itensPlantas(u) {
  if (u.tipo === 'SL') return [
    u.andar === 3 ? itemPlanta('com-garden', '3º pavimento · garden') : itemPlanta('pavimento-comercial', 'Pavimento tipo comercial'),
    itemPlanta('refrig-comercial', 'Ar-condicionado · pontos e condensadoras')
  ];
  return [...PLANTAS_AP[u.final].map((p) => itemPlanta(p.s, p.c)), itemPlanta('refrig-residencial', 'Ar-condicionado · pontos e condensadoras')];
}
function itensLayouts(u) {
  return layoutsDe(u).map((l) => itemPlanta(l.s, l.nome + ' · ' + l.c));
}
function itensIntegracao(u) {
  if (u.tipo !== 'AP' || u.final > 4) return null;
  const pl = INTEGRACAO.plantas.filter((p) => !p.f || p.f.includes(u.final)).map((p) => ({ s: P + p.s + '.webp', t: P + p.s + '.webp', c: p.c, planta: true }));
  const fotos = [...(u.final % 2 === 0 ? INTEGRACAO.fotos24 : INTEGRACAO.fotos13), ...INTEGRACAO.fotos4].map((k) => ({ s: F + k + '.webp', t: F + k + '-t.webp', c: NOME_FOTO[k] }));
  return { pl, fotos };
}
function galeria(itens, alvo) {
  if (!itens.length) return;
  let i = 0;
  const caixa = el('div', { class: 'galeria' });
  const principal = el('button', { class: 'galeria__principal' + (itens[0].planta ? ' planta-img' : ''), type: 'button', 'aria-label': 'Ampliar imagem' });
  const img = el('img', { src: itens[0].s, alt: itens[0].c });
  principal.append(img, el('span', { class: 'galeria__ampliar' }, '<svg viewBox="0 0 12 12"><path d="M7 1.5h3.5V5M5 10.5H1.5V7M10.5 1.5 7 5M1.5 10.5 5 7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>Ampliar'));
  principal.addEventListener('click', () => abrirLuz(itens, i));
  caixa.appendChild(principal);
  const cap = el('p', { class: 'legenda-foto' });
  const desenhar = () => {
    img.src = itens[i].s; img.alt = itens[i].c;
    principal.classList.toggle('planta-img', !!itens[i].planta);
    cap.innerHTML = esc(itens[i].c) + (itens.length > 1 ? ` <span class="galeria__cont">${i + 1} / ${itens.length}</span>` : '');
  };
  if (itens.length > 1) {
    const seta = (dir) => {
      const b = el('button', { class: 'galeria__seta galeria__seta--' + (dir < 0 ? 'ant' : 'prox'), type: 'button', 'aria-label': dir < 0 ? 'Foto anterior' : 'Próxima foto' },
        `<svg viewBox="0 0 16 16"><path d="${dir < 0 ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'}" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`);
      b.addEventListener('click', (ev) => { ev.stopPropagation(); i = (i + dir + itens.length) % itens.length; desenhar(); });
      return b;
    };
    caixa.append(seta(-1), seta(1));
  }
  desenhar();
  alvo.append(caixa, cap);
}
function resetBrilho(u) { if (!u || !u.mesh) return; const [a, b] = u.mesh.userData.brilhoBase; u.mesh.userData.mats[0].emissiveIntensity = a; u.mesh.userData.mats[1].emissiveIntensity = b; }
/* ---------- Unidades modulares: juntar vizinhas e mostrar como uma só ---------- */
const UNIAO_AP = { '1+3': 76.21, '2+4': 84.43, '1+2+3+4': 160.64 }; // áreas privativas das junções, do book
function opcoesUniao(u) {
  const doAndar = (f) => UNIDADES.find((v) => v.tipo === u.tipo && v.andar === u.andar && v.final === f), op = [];
  if (u.tipo === 'AP' && u.final <= 4) {
    const par = doAndar({ 1: 3, 3: 1, 2: 4, 4: 2 }[u.final]);
    if (par) { const us = [u, par].sort((a, b) => a.final - b.final); op.push({ rot: 'Juntar com o ' + par.num, us, area: UNIAO_AP[us.map((v) => v.final).join('+')], oficial: true }); }
    const q = [1, 2, 3, 4].map(doAndar); if (q.every(Boolean)) op.push({ rot: 'Juntar os quatro', us: q, area: UNIAO_AP['1+2+3+4'], oficial: true });
  } else if (u.tipo === 'SL') {
    [u.final - 2, u.final + 2].forEach((f) => { const v = doAndar(f); if (v && v.lado === u.lado) { const us = [u, v].sort((a, b) => a.final - b.final); op.push({ rot: 'Juntar com a ' + v.num, us, area: us[0].area + us[1].area, oficial: false }); } });
  }
  return op;
}
function contornoUniao() {
  const U = estado.uniao; if (!U || !estado.sel) return;
  const b = new THREE.Box3(); U.us.forEach((v) => b.expandByObject(v.mesh));
  const c = b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3());
  estado.sel._dim = { x: t.x + 0.35, y: t.y + 0.35, z: t.z + 0.35 }; contorno.position.copy(c);
  pinoSel.b.textContent = (U.us[0].tipo === 'AP' ? 'Aptos ' : 'Salas ') + U.us.map((v) => v.num).join(' + ');
  pinoSel.v.set(c.x, b.max.y + 1.2, c.z);
}
function unir(op) { estado.uniao = op; contornoUniao(); montarFicha(estado.sel); atualizar3D(); }
function separar() { const u = estado.sel; estado.uniao = null; if (u) selecionar(u, { voar: false }); atualizar3D(); }
function blocoUniao(u) {
  const U = estado.uniao, d = el('div', { class: 'ficha__aviso uniao' });
  if (U && U.us.includes(u)) {
    const nomes = U.us.map((v) => v.num).join(' + ');
    d.innerHTML = `<b>Mostrando como uma só: ${nomes}</b><br>${m2(U.area)} de área privativa${U.oficial ? '' : ' (soma das duas salas)'}.<br><small style="display:block;margin-top:4px">${U.us.map((v) => v.num + ' · ' + STATUS[v.status].nome).join(' &nbsp;|&nbsp; ')}</small>`;
    const b = el('button', { class: 'btn', type: 'button', style: 'display:block;margin-top:8px' }, 'Separar'); b.addEventListener('click', separar); d.appendChild(b);
    return d;
  }
  const op = opcoesUniao(u); if (!op.length) return null;
  d.innerHTML = '<b>Unidade modular.</b> Veja como fica unida à vizinha:<br>';
  op.forEach((o) => { const b = el('button', { class: 'btn', type: 'button', style: 'margin:8px 8px 0 0' }, `${o.rot} · ${m2(o.area)}`); b.addEventListener('click', () => unir(o)); d.appendChild(b); });
  return d;
}
function selecionar(u, opts = {}) {
  if (estado.uniao && !estado.uniao.us.includes(u)) estado.uniao = null;
  if (estado.vista === '3d' && estado.modo !== 'unidades') definirModo('unidades', true);
  if (estado.sel && estado.sel !== u) resetBrilho(estado.sel);
  if (estado.vista === '3d' && estado.andarFoco != null && estado.andarFoco !== u.andar) limparFoco();
  estado.sel = u;
  if (location.hash !== '#' + u.tipo + '-' + u.num) { try { history.replaceState(null, '', '#' + u.tipo + '-' + u.num); } catch (e) {} }
  // contorno 3D
  const g = u.mesh.geometry.parameters;
  estado.sel._dim = { x: g.width + 0.35, y: g.height + 0.35, z: g.depth + 0.35 };
  contorno.position.copy(u.mesh.position); contorno.visible = true;
  pinoSel.b.hidden = false; pinoSel.b.textContent = (u.tipo === 'AP' ? 'Apto ' : 'Sala ') + u.num;
  pinoSel.v.set(u.mesh.position.x, u.mesh.position.y + 1.6, u.mesh.position.z + (u.lado === 'frente' ? 1.5 : -1.5));
  contornoUniao();
  if (opts.voar || (estado.vista === '3d' && opts.voar !== false)) focarUnidade(u);
  if (estado.vista === 'pavimento' && estado.pavAndar !== u.andar) { estado.pavAndar = u.andar; }
  montarFicha(u);
  if (estado.vista === 'pavimento') montarPavimento();
  atualizarRegua();
}
function montarFicha(u) {
  const st = corDe(u);
  ficha.hidden = false;
  ficha.innerHTML = '';
  const cab = el('div', { class: 'ficha__cab' });
  const fechar = el('button', { class: 'btn btn--icone ficha__fechar', type: 'button', 'aria-label': 'Fechar ficha' }, '<svg viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6"/></svg>');
  fechar.addEventListener('click', fecharFicha);
  cab.append(
    fechar,
    el('span', { class: 'eyebrow' }, `${ala(u)} · ${u.andar}º pavimento`),
    el('div', { class: 'ficha__nome' }, `<h2><small>${u.tipo === 'AP' ? 'APTO' : 'SALA'}</small>${u.num}</h2><span class="pill" style="--c:${st.c};--t:${st.t}">${st.nome}</span>`)
  );
  if (Arm.podeAdmin) {
    const sel = el('select', { class: 'status-admin', 'aria-label': 'Alterar status (editores)' });
    sel.innerHTML = '<option value="">Alterar status…</option>' + ORDEM.map((s) => `<option value="${s}">${STATUS[s].nome}</option>`).join('');
    sel.addEventListener('change', () => { if (sel.value) definirStatus(u, sel.value); });
    cab.querySelector('.ficha__nome').appendChild(sel);
  }
  const fatos = el('dl', { class: 'fatos' });
  const fato = (dt, dd, num) => fatos.appendChild(el('div', {}, `<dt>${dt}</dt><dd${num ? ' class="num"' : ''}>${dd}</dd>`));
  fato('Área privativa', m2(u.area), true);
  fato('Tipologia', u.tipo === 'AP' ? TIPOLOGIA[u.final] : 'Sala comercial');
  fato('Posição', u.lado === 'frente' ? 'Frente · norte' : 'Costa · sul');
  fato('Voltada para', u.lado === 'frente' ? RUA_FRENTE : RUA_COSTA);
  fato('Sol', solDe(u));
  fato('Vento', ventoDe(u));
  cab.appendChild(fatos);
  if (u.ajuste && u.ajuste.site) cab.appendChild(el('p', { class: 'marca-reserva' }, `<b>Reservada pelo site</b> em ${dataCurta(u.ajuste.em)}. A reserva já está na planilha online.`));
  else if (u.ajuste) cab.appendChild(el('p', { class: 'marca-reserva' }, `<b>${u.ajuste.status === 'reservado' ? 'Reservada' : 'Status alterado'} neste material</b> em ${dataCurta(u.ajuste.em)}${u.ajuste.nota ? ' · ' + esc(u.ajuste.nota) : ''}. Na planilha: ${STATUS[u.statusBase].nome.toLowerCase()}.`));
  if (u.status === 'especifico') cab.appendChild(el('p', { class: 'ficha__aviso' }, notaEspecifico(u)));
  if (u.tipo === 'SL') cab.appendChild(el('p', { class: 'ficha__aviso', style: 'background:rgba(142,195,238,.08);border-color:rgba(142,195,238,.25)' }, 'Salas integráveis: conjuntos de 65 a 130 m² ou o pavimento inteiro, com 329,88 m².'));
  { const bu = blocoUniao(u); if (bu) cab.appendChild(bu); }
  ficha.appendChild(cab);

  const integ = itensIntegracao(u);
  const abas = [['fotos', 'Fotos'], ['planta', u.tipo === 'AP' ? 'Planta' : 'Planta do andar'], ['pavimento', 'No pavimento']];
  if (u.tipo === 'SL' && layoutsDe(u).length) abas.splice(1, 0, ['layouts', 'Layouts']);
  if (integ) abas.push(['integracao', 'Integração']);
  if (!abas.find((a) => a[0] === abaAtual)) abaAtual = 'fotos';
  const tl = el('div', { class: 'abas', role: 'tablist' });
  const corpo = el('div', { class: 'ficha__corpo', role: 'tabpanel' });
  const render = () => {
    tl.querySelectorAll('.aba').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.aba === abaAtual)));
    corpo.innerHTML = '';
    if (abaAtual === 'fotos') {
      const it = itensFotos(u);
      if (u.tipo === 'AP' && NOTA_FOTO_AP[u.final]) corpo.appendChild(el('p', { class: 'legenda-foto' }, NOTA_FOTO_AP[u.final]));
      if (it.length) galeria(it, corpo);
      else {
        corpo.appendChild(el('p', { class: 'vazio-txt' }, 'O final 03 ainda não tem perspectivas próprias. Veja a planta e, em Integração, as perspectivas do apartamento formado com o 01.'));
      }
    } else if (abaAtual === 'planta') {
      galeria(itensPlantas(u), corpo);
    } else if (abaAtual === 'layouts') {
      corpo.appendChild(el('p', { class: 'legenda-foto' }, 'Sugestões de ocupação desta sala, das plantas humanizadas do Business. As salas podem ser integradas.'));
      galeria(itensLayouts(u), corpo);
    } else if (abaAtual === 'pavimento') {
      corpo.appendChild(el('p', { class: 'legenda-foto' }, `Posição no ${u.andar}º pavimento. Frente à esquerda, costa à direita.`));
      const p = plantaComZonas(u.andar, { destaque: u, mini: true });
      p.style.maxWidth = '100%';
      corpo.appendChild(p);
      if (u.tipo === 'SL') corpo.appendChild(el('p', { class: 'legenda-foto' }, u.andar === 3 ? 'Planta do pavimento Garden, com os jardins privativos.' : 'Planta do pavimento tipo comercial, do book de vendas. Veja os layouts sugeridos na aba Layouts.'));
    } else if (abaAtual === 'integracao') {
      corpo.appendChild(el('p', { class: 'legenda-foto' }, 'Os finais 01, 02, 03 e 04 foram desenhados para se unir: dois a dois (76,21 m² e 84,43 m²) ou os quatro juntos, com 160,64 m² de área privativa (169,39 m² de área útil) e até quatro suítes.'));
      corpo.appendChild(el('p', { class: 'sub' }, 'Plantas'));
      galeria(integ.pl, corpo);
      corpo.appendChild(el('p', { class: 'sub' }, 'Perspectivas'));
      const g2 = el('div'); galeria(integ.fotos, g2); corpo.appendChild(g2);
    }
  };
  abas.forEach(([id, nome]) => {
    const b = el('button', { class: 'aba', type: 'button', role: 'tab', 'data-aba': id }, nome);
    b.addEventListener('click', () => { abaAtual = id; lsSet('skyline-aba', id); render(); });
    tl.appendChild(b);
  });
  ficha.append(tl, corpo);
  render();

  const rod = el('div', { class: 'ficha__rodape' });
  const nav = el('div', { class: 'ficha__nav' });
  const viz = vizinhos(u);
  const bAnt = el('button', { class: 'btn', type: 'button', title: 'Unidade anterior no andar (←)', 'aria-label': 'Unidade anterior' }, '←');
  const bProx = el('button', { class: 'btn', type: 'button', title: 'Próxima unidade no andar (→)', 'aria-label': 'Próxima unidade' }, '→');
  bAnt.disabled = !viz.ant; bProx.disabled = !viz.prox;
  bAnt.addEventListener('click', () => viz.ant && selecionar(viz.ant));
  bProx.addEventListener('click', () => viz.prox && selecionar(viz.prox));
  nav.append(bAnt, bProx);
  const ver = el('button', { class: 'btn', type: 'button' }, estado.vista === '3d' ? 'Ver o andar' : 'Ver na torre 3D');
  ver.addEventListener('click', () => {
    if (estado.vista !== '3d') { trocarVista('3d'); setTimeout(() => focarUnidade(u), 50); }
    else escolherAndar(u.andar);
  });
  const acao = acaoReserva(u, rod);
  rod.append(nav);
  if (acao) rod.append(acao);
  rod.append(ver);
  ficha.appendChild(rod);
}
function acaoReserva(u, rod) {
  if (!Arm.podeEscrever) return null;
  if (u.ajuste && u.ajuste.status === 'reservado') {
    const b = el('button', { class: 'btn', type: 'button' }, 'Cancelar reserva');
    b.addEventListener('click', async () => { b.disabled = true; await salvar(u.num, null, 'Reserva da ' + u.id + ' cancelada.'); });
    return b;
  }
  if (u.status !== 'disponivel') return null;
  const b = el('button', { class: 'btn btn--sol', type: 'button' }, 'Reservar');
  b.addEventListener('click', () => {
    rod.innerHTML = ''; rod.className = 'ficha__rodape ficha__rodape--form';
    const campo = el('input', { class: 'campo', id: 'reserva-nota', type: 'text', maxlength: '80', placeholder: 'Cliente ou corretor (opcional)', autocomplete: 'off' });
    const ok = el('button', { class: 'btn btn--sol', type: 'button' }, 'Confirmar');
    const nao = el('button', { class: 'btn', type: 'button' }, 'Voltar');
    const confirmar = async () => {
      ok.disabled = true;
      await salvar(u.num, { status: 'reservado', anterior: u.statusBase, nota: campo.value.trim().slice(0, 80), em: new Date().toISOString(), por: Arm.id || null }, u.id + ' reservada.');
    };
    ok.addEventListener('click', confirmar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') confirmar(); });
    nao.addEventListener('click', () => montarFicha(u));
    rod.append(campo, ok, nao);
    campo.focus();
  });
  return b;
}
const SEQ = [1, 3, 5, 7, 9, 8, 6, 4, 2];
function vizinhos(u) {
  const us = unidadesDoAndar(u.andar);
  const i = SEQ.indexOf(u.final);
  const f = (k) => us.find((x) => x.final === SEQ[k]);
  return { ant: i > 0 ? f(i - 1) : null, prox: i < SEQ.length - 1 ? f(i + 1) : null };
}
function fecharFicha() {
  resetBrilho(estado.sel);
  pinoSel.b.hidden = true;
  ficha.hidden = true; estado.sel = null; estado.uniao = null; contorno.visible = false;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  if (estado.vista === 'pavimento') montarPavimento();
}
function abrirCobertura() {
  resetBrilho(estado.sel);
  pinoSel.b.hidden = true;
  estado.sel = null; contorno.visible = false;
  ficha.hidden = false; ficha.innerHTML = '';
  const cab = el('div', { class: 'ficha__cab' });
  const fechar = el('button', { class: 'btn btn--icone ficha__fechar', type: 'button', 'aria-label': 'Fechar' }, '<svg viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6"/></svg>');
  fechar.addEventListener('click', fecharFicha);
  cab.append(fechar, el('span', { class: 'eyebrow' }, 'Topo da torre'), el('div', { class: 'ficha__nome' }, '<h2 style="font-size:40px">Cobertura</h2><span class="pill" style="--c:#E8ECEC;--t:#0F191E">Consulte</span>'));
  const fatos = el('dl', { class: 'fatos' });
  fatos.innerHTML = '<div><dt>Área</dt><dd class="num">217,14 m²</dd></div><div><dt>Tipologia</dt><dd>Executiva Duplex</dd></div><div><dt>Pavimentos</dt><dd>28º e 29º</dd></div><div><dt>Acima de</dt><dd>Rooftop no 27º</dd></div>';
  cab.appendChild(fatos);
  cab.appendChild(el('p', { class: 'ficha__aviso' }, 'Unidade única no topo do edifício. Disponibilidade e planta sob consulta.'));
  ficha.appendChild(cab);
  if (estado.vista === '3d') { limparFoco(); irCam('topo'); }
}
function abrirAreas(foco, plantaIdx) {
  resetBrilho(estado.sel);
  pinoSel.b.hidden = true;
  estado.sel = null; contorno.visible = false;
  ficha.hidden = false; ficha.innerHTML = '';
  const cab = el('div', { class: 'ficha__cab' });
  const fechar = el('button', { class: 'btn btn--icone ficha__fechar', type: 'button', 'aria-label': 'Fechar' }, '<svg viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6"/></svg>');
  fechar.addEventListener('click', fecharFicha);
  cab.append(fechar, el('span', { class: 'eyebrow' }, 'Para quem mora e para quem trabalha'), el('div', { class: 'ficha__nome' }, '<h2 style="font-size:40px">Áreas comuns</h2>'));
  ficha.appendChild(cab);
  const corpo = el('div', { class: 'ficha__corpo lista-areas' });
  let alvo = null;
  AREAS_COMUNS.forEach((a) => {
    const b = el('div', { class: 'area-bloco', id: 'area-' + a.id });
    b.innerHTML = `<span class="eyebrow">${a.onde || '&nbsp;'}</span><h3>${a.nome}</h3><p>${a.txt}</p>`;
    const itens = [...(a.plantas || []).map(([s, c]) => itemPlanta(s, 'Planta · ' + c)), ...a.fotos.map((k) => ({ s: F + k + '.webp', t: F + k + '-t.webp', c: NOME_FOTO[k] }))];
    const minis = el('div', { class: 'miniaturas' });
    itens.forEach((it, k) => {
      const m = el('button', { class: 'mini' + (it.planta ? ' planta-img' : ''), type: 'button', 'aria-label': 'Ampliar ' + it.c });
      m.appendChild(el('img', { src: it.t, alt: '', loading: 'lazy' }));
      m.addEventListener('click', () => abrirLuz(itens, k));
      minis.appendChild(m);
    });
    b.appendChild(minis);
    corpo.appendChild(b);
    if (a.id === foco) { alvo = b; if (plantaIdx != null && a.plantas && a.plantas[plantaIdx]) abrirLuz(itens, plantaIdx); }
  });
  ficha.appendChild(corpo);
  if (alvo) requestAnimationFrame(() => (ficha.scrollTop = alvo.offsetTop - 12));
}
$('#btn-areas').addEventListener('click', () => abrirAreas());

/* ======================================================================
   10. LIGHTBOX
   ====================================================================== */
const luz = $('#luz'); let luzItens = [], luzI = 0;
function abrirLuz(itens, i) { luzItens = itens; luzI = i; luz.hidden = false; desenharLuz(); $('#luz-fechar').focus(); }
function desenharLuz() {
  const it = luzItens[luzI];
  const box = $('#luz-img'); box.className = 'luz__img' + (it.planta ? ' planta-img' : '');
  box.innerHTML = ''; box.appendChild(el('img', { src: it.s, alt: it.c }));
  $('#luz-cap').innerHTML = `<b>${it.c}</b> · ${luzI + 1} de ${luzItens.length}`;
  $('#luz-ant').disabled = luzItens.length < 2; $('#luz-prox').disabled = luzItens.length < 2;
}
const moverLuz = (d) => { luzI = (luzI + d + luzItens.length) % luzItens.length; desenharLuz(); };
$('#luz-fechar').addEventListener('click', () => (luz.hidden = true));
$('#luz-ant').addEventListener('click', () => moverLuz(-1));
$('#luz-prox').addEventListener('click', () => moverLuz(1));
luz.addEventListener('click', (e) => { if (e.target === luz || e.target.id === 'luz-img') luz.hidden = true; });

/* ======================================================================
   11. VISTAS, BUSCA, CAPTURA, TECLADO
   ====================================================================== */
function trocarVista(v) {
  estado.vista = v;
  document.querySelectorAll('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vista === v)));
  $('#vista-pavimento').hidden = v !== 'pavimento';
  $('#cam').hidden = v !== '3d';
  pinosEl.hidden = v !== '3d';
  document.body.classList.toggle('modo-predio', estado.modo !== 'unidades' && v === '3d');
  dica.hidden = true;
  if (v === 'pavimento') { if (estado.sel) estado.pavAndar = estado.sel.andar; else if (estado.andarFoco) estado.pavAndar = estado.andarFoco; montarPavimento(); }
  if (estado.sel) montarFicha(estado.sel);
  atualizarRegua();
  lsSet('skyline-vista', v);
}
document.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => trocarVista(b.dataset.vista)));
document.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => { limparFoco(); irCam(b.dataset.cam); }));
$('#btn-girar').addEventListener('click', () => {
  girando = !girando; controles.autoRotate = girando;
  $('#btn-girar').setAttribute('aria-pressed', String(girando));
});
$('#btn-regua').addEventListener('click', () => document.body.classList.toggle('regua-aberta'));

const busca = $('#busca'), buscaMsg = $('#busca-msg');
function irPara(txt) {
  const n = (txt || '').replace(/\D/g, '');
  if (!n) return;
  const u = porNum.get(n);
  if (!u) { buscaMsg.textContent = 'não existe'; setTimeout(() => (buscaMsg.textContent = ''), 1800); return; }
  buscaMsg.textContent = '';
  if (!passa(u)) { estado.status = new Set(ORDEM); estado.ala = 'todas'; estado.final = 0; $('#f-ala').value = 'todas'; $('#f-final').value = '0'; aplicar(); }
  if (estado.andarFoco != null && estado.andarFoco !== u.andar) limparFoco();
  selecionar(u, { voar: estado.vista === '3d' });
  busca.blur();
}
busca.addEventListener('keydown', (e) => { if (e.key === 'Enter') irPara(busca.value); });


// PNG: só fora do visualizador de artefatos (o navegador libera o download quando o arquivo é aberto direto)
const dentroDeFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
if (!dentroDeFrame) $('#btn-png').hidden = false;
$('#btn-png').addEventListener('click', () => {
  renderer.render(cena, camera);
  const w = canvas.width, h = canvas.height, s = w / canvas.clientWidth;
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const g = out.getContext('2d');
  g.drawImage(canvas, 0, 0);
  g.fillStyle = 'rgba(6,18,36,.82)';
  const itens = ORDEM.filter((k) => estado.status.has(k));
  g.font = `500 ${14 * s}px "Maven Pro", sans-serif`;
  let x = 24 * s; const y = h - 28 * s;
  const larg = itens.reduce((acc, k) => acc + g.measureText(STATUS[k].nome).width + 40 * s, 16 * s);
  g.beginPath(); g.roundRect ? g.roundRect(x - 10 * s, y - 22 * s, larg, 36 * s, 18 * s) : g.rect(x - 10 * s, y - 22 * s, larg, 36 * s); g.fill();
  itens.forEach((k) => {
    g.fillStyle = STATUS[k].c; g.fillRect(x, y - 10 * s, 12 * s, 12 * s);
    g.fillStyle = '#EEF2F4'; g.fillText(STATUS[k].nome, x + 20 * s, y + 1 * s);
    x += g.measureText(STATUS[k].nome).width + 40 * s;
  });
  g.font = `600 ${12 * s}px "Maven Pro", sans-serif`; g.fillStyle = '#EEF2F4';
  g.fillText('IN SKYLINE · QUADRO DE ' + DADOS.atualizado, 24 * s, 36 * s);
  const a = document.createElement('a');
  a.download = 'IN-Skyline-' + (estado.sel ? estado.sel.num : 'torre') + '.png';
  a.href = out.toDataURL('image/png'); a.click();
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (!luz.hidden) {
    if (e.key === 'Escape') luz.hidden = true;
    if (e.key === 'ArrowLeft') moverLuz(-1);
    if (e.key === 'ArrowRight') moverLuz(1);
    return;
  }
  if (e.key === 'Escape') {
    if (!painel.hidden) { painel.hidden = true; return; }
    else if (!ficha.hidden) fecharFicha();
    else limparFoco();
  }
  if ((e.key === 'u' || e.key === 'U') && estado.vista === '3d') definirModo(estado.modo === 'unidades' ? 'predio' : 'unidades', estado.modo !== 'unidades');
  if (e.key === '1') trocarVista('3d');
  if (e.key === '3') trocarVista('pavimento');
  if (estado.sel && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const v = vizinhos(estado.sel); const alvo = e.key === 'ArrowLeft' ? v.ant : v.prox;
    if (alvo) { e.preventDefault(); selecionar(alvo); }
  }
  if (estado.sel && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    const a = estado.sel.andar + (e.key === 'ArrowUp' ? 1 : -1);
    const alvo = UNIDADES.find((x) => x.andar === a && x.final === estado.sel.final);
    if (alvo) { e.preventDefault(); selecionar(alvo); }
  } else if (!estado.sel && estado.vista === 'pavimento' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    const a = estado.pavAndar + (e.key === 'ArrowUp' ? 1 : -1);
    if (a >= 3 && a <= 26) { e.preventDefault(); escolherAndar(a); }
  }
});

/* ======================================================================
   12. SOL: controles
   ====================================================================== */
$('#btn-clima').addEventListener('click', () => { solEst.ligado = !solEst.ligado; aplicarClima(); lsSet('skyline-sol', JSON.stringify({ l: solEst.ligado, e: solEst.epoca })); });
$('#sol-hora').addEventListener('input', (e) => { solEst.hora = +e.target.value; posicionarSol(); });
$('#sol-epoca').addEventListener('change', (e) => { solEst.epoca = e.target.value; posicionarSol(); lsSet('skyline-sol', JSON.stringify({ l: solEst.ligado, e: solEst.epoca })); });

/* ======================================================================
   13. RESERVAS E PLANILHA
   Status efetivo = ajuste feito no material (reserva) ou, sem ajuste, o da
   planilha base (a última enviada; sem envio, a de dados.js).
   No link publicado tudo fica no banco do artefato e vale para todos;
   aberto direto do arquivo, fica no navegador deste computador.
   ====================================================================== */
const Arm = { modo: 'local', db: null, id: null, podeEscrever: true, podeAdmin: true, ajustes: {}, base: null, planilhaMeta: null };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function dataCurta(iso) { try { const d = new Date(iso); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
const toastEl = $('#toast'); let toastT = 0;
function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (toastEl.hidden = true), 3200); }

function refrescarUnidade(u) {
  const st = corDe(u); const [base, face] = u.mesh.userData.mats;
  const bi = u.status === 'vendido' ? 0.05 : 0.22, fi = u.status === 'vendido' ? 0.04 : 0.18;
  base.color.copy(C(st.c)); base.emissive.copy(C(st.c)); base.emissiveIntensity = bi;
  face.emissive.copy(C(st.c)); face.emissiveIntensity = fi;
  if (face.map) face.map.dispose(); face.map = texturaUnidade(u); face.needsUpdate = true;
  u.mesh.userData.brilhoBase = [bi, fi];
}
function atualizarMarca() {
  if (Arm.modo === 'sheets') {
    const n = Object.keys(Arm.ajustes).length;
    $('#marca-data').textContent = (Arm.lidoEm ? 'Planilha online · lida às ' + horaCurta(Arm.lidoEm) : 'Conectando à planilha online…') + ' · ' + UNIDADES.length + ' unidades' + (n ? ' · ' + n + (n === 1 ? ' reserva' : ' reservas') + ' pelo site' : '');
    return;
  }
  const fonte = Arm.base ? Arm.base.atualizado : DADOS.atualizado;
  const n = Object.keys(Arm.ajustes).length;
  $('#marca-data').textContent = 'Quadro de ' + fonte + ' · ' + UNIDADES.length + ' unidades' + (n ? ' · ' + n + (n === 1 ? ' alteração' : ' alterações') + ' no material' : '');
}
function recalcular() {
  let mudou = false;
  UNIDADES.forEach((u) => {
    const base = (Arm.base && Arm.base.status && Arm.base.status[u.num]) || u.statusOriginal;
    const aj = Arm.ajustes[u.num] || null;
    const novo = aj ? aj.status : base;
    const ajMudou = (u.ajuste ? u.ajuste.em : null) !== (aj ? aj.em : null);
    u.statusBase = base; u.ajuste = aj;
    if (novo !== u.status || ajMudou) { u.status = novo; if (u.mesh) refrescarUnidade(u); mudou = true; }
  });
  atualizarMarca();
  if (mudou) {
    aplicar();
    if (estado.sel && !ficha.hidden) montarFicha(estado.sel);
  }
  if (!painel.hidden) montarPainel();
}
function carregarLocal() {
  try { Arm.ajustes = JSON.parse(lsGet('skyline-ajustes') || '{}') || {}; Arm.base = JSON.parse(lsGet('skyline-base') || 'null'); } catch (e) { Arm.ajustes = {}; Arm.base = null; }
}
function salvarLocal() { lsSet('skyline-ajustes', JSON.stringify(Arm.ajustes)); lsSet('skyline-base', JSON.stringify(Arm.base)); }
const CFG = window.SKYLINE_CONFIG || {};
function horaCurta(iso) { try { return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
/* --- Modo planilha online (Google Sheets + Apps Script, ver config.js) --- */
let lendo = false, avisouFalha = false;
async function lerSheets() {
  if (lendo) return; lendo = true;
  try {
    const r = await fetch(CFG.planilhaUrl + (CFG.planilhaUrl.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
    const d = await r.json();
    if (!d || !d.ok || !Array.isArray(d.unidades)) throw new Error('resposta inválida');
    const status = {}, ajustes = {};
    d.unidades.forEach((x) => {
      const num = String(x.num).replace(/\D/g, ''); if (!porNum.has(num)) return;
      const s = STATUS[x.status] ? x.status : 'disponivel';
      status[num] = s;
      if (s === 'reservado' && x.origem === 'Visualizador') ajustes[num] = { status: 'reservado', anterior: 'disponivel', nota: '', em: x.em || d.lidoEm, site: true };
    });
    Arm.base = { fonte: 'Google Sheets', atualizado: new Date(d.lidoEm).toLocaleDateString('pt-BR'), status };
    Arm.ajustes = ajustes; Arm.lidoEm = d.lidoEm; avisouFalha = false;
    recalcular();
  } catch (e) {
    console.warn('planilha online', e);
    if (!avisouFalha) { toast('Não consegui ler a planilha online agora. Mostrando o último quadro carregado.'); avisouFalha = true; }
  } finally { lendo = false; }
}
async function escreverSheets(corpo) {
  const r = await fetch(CFG.planilhaUrl, { method: 'POST', body: JSON.stringify(Object.assign({ chave: CFG.chave || '' }, corpo)) });
  const d = await r.json();
  if (!d.ok) { const e = new Error(d.erro || 'erro'); e.code = d.erro; throw e; }
  return d;
}
function iniciarSheets() {
  Arm.modo = 'sheets'; Arm.podeAdmin = false; Arm.podeEscrever = !!CFG.chave; Arm.ajustes = {}; Arm.base = null;
  atualizarMarca();
  lerSheets();
  setInterval(() => { if (!document.hidden) lerSheets(); }, Math.max(20, +CFG.intervaloSegundos || 60) * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lerSheets(); });
}
/* Trava de edição: sem o código de editor (config.js → editor), o material fica só para consulta.
   Vale no modo local (link publicado); no artefato, quem edita é definido pelo próprio compartilhamento. */
function hashCurto(t) { let a = 0xdeadbeef ^ t.length, b = 0x41c6ce57 ^ t.length; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
function travaEditor() {
  if (Arm.modo !== 'local' || !CFG.editor) return;
  const ok = lsGet('skyline-editor') === CFG.editor; Arm.trava = true; Arm.podeAdmin = ok; Arm.podeEscrever = ok;
}
function entrarEditor(codigo) {
  if (hashCurto(String(codigo).trim().toLowerCase()) !== CFG.editor) return false;
  lsSet('skyline-editor', CFG.editor); travaEditor(); return true;
}
function sairEditor() { try { localStorage.removeItem('skyline-editor'); } catch (e) {} travaEditor(); }
function blocoEditor() {
  const d = el('div', { class: 'cores-bloco' });
  if (!Arm.trava) return d;
  d.appendChild(el('span', { class: 'eyebrow' }, 'Edição'));
  if (Arm.podeAdmin) {
    d.appendChild(el('p', {}, 'Você está no <b>modo editor</b> neste aparelho: pode alterar status, reservar e trocar a planilha.'));
    const b = el('button', { class: 'btn', type: 'button' }, 'Sair do modo editor');
    b.addEventListener('click', () => { sairEditor(); montarPainel(); if (estado.sel && !ficha.hidden) montarFicha(estado.sel); });
    d.appendChild(b);
  } else {
    d.appendChild(el('p', {}, 'Este material está em <b>modo consulta</b>. Alterar status, reservar e trocar a planilha é só para o editor.'));
    const f = el('form', { style: 'display:flex;gap:8px;flex-wrap:wrap' });
    const c = el('input', { class: 'campo', type: 'password', placeholder: 'Código de editor', autocomplete: 'off', 'aria-label': 'Código de editor', style: 'flex:1;min-width:140px' });
    const b = el('button', { class: 'btn btn--sol', type: 'submit' }, 'Entrar');
    f.append(c, b);
    f.addEventListener('submit', (e) => { e.preventDefault(); if (entrarEditor(c.value)) { painelMsg = { ok: true, txt: 'Modo editor ativado neste aparelho.' }; montarPainel(); if (estado.sel && !ficha.hidden) montarFicha(estado.sel); } else { c.value = ''; c.placeholder = 'Código incorreto'; } });
    d.appendChild(f);
  }
  return d;
}
async function iniciarArmazem() {
  if (CFG.planilhaUrl) { iniciarSheets(); return; }
  carregarLocal(); travaEditor(); recalcular();
  if (!window.claude || typeof window.claude.use !== 'function') return;
  Arm.trava = false; Arm.podeAdmin = true; Arm.podeEscrever = true;
  let db = null;
  try { db = await window.claude.use('db'); } catch (e) { db = null; }
  if (!db) { Arm.podeEscrever = false; Arm.podeAdmin = false; recalcular(); if (estado.sel && !ficha.hidden) montarFicha(estado.sel); return; }
  Arm.modo = 'db'; Arm.db = db; Arm.ajustes = {}; Arm.base = null;
  try {
    const user = await window.claude.use('user');
    if (user) {
      try { Arm.id = await user.id(); } catch (e) {}
      try { const c = await user.can('data.write'); Arm.podeEscrever = c !== false; } catch (e) {}
      try { Arm.podeAdmin = !!(await user.canEdit()); } catch (e) { Arm.podeAdmin = false; }
    }
  } catch (e) {}
  db.collection('ajustes').onSnapshot((s) => { const o = {}; s.docs.forEach((d) => { o[d.id] = d.data(); }); Arm.ajustes = o; recalcular(); }, (e) => console.warn('ajustes', e));
  db.doc('base/atual').onSnapshot((s) => { Arm.base = s.exists ? s.data() : null; recalcular(); }, (e) => console.warn('base', e));
  db.doc('planilha/meta').onSnapshot((s) => { Arm.planilhaMeta = s.exists ? s.data() : null; if (!painel.hidden) montarPainel(); }, () => {});
  recalcular();
  if (estado.sel && !ficha.hidden) montarFicha(estado.sel);
}
async function salvar(num, dados, msgOk) {
  if (Arm.modo === 'sheets') {
    try {
      if (dados && dados.status === 'reservado') await escreverSheets({ acao: 'reservar', num, nota: dados.nota || '' });
      else if (!dados) await escreverSheets({ acao: 'cancelar', num });
      await lerSheets();
      if (msgOk) toast(msgOk);
    } catch (e) {
      const m = { indisponivel: 'Essa unidade não está mais disponível. O quadro foi atualizado.', chave: 'A chave do site não confere com a do script da planilha (veja config.js).', nao_cancelavel: 'Essa reserva foi feita direto na planilha e só pode ser desfeita lá.', unidade: 'Unidade não encontrada na planilha.' };
      toast(m[e.code] || 'Não deu para gravar na planilha agora. Tente de novo em instantes.');
      await lerSheets();
      if (estado.sel) montarFicha(estado.sel);
    }
    return;
  }
  try {
    if (Arm.modo === 'db') {
      const ref = Arm.db.collection('ajustes').doc(num);
      if (dados) await ref.set(dados); else await ref.delete();
    } else {
      if (dados) Arm.ajustes[num] = dados; else delete Arm.ajustes[num];
      salvarLocal(); recalcular();
    }
    if (msgOk) toast(msgOk);
  } catch (e) {
    toast(e && e.code === 'invalid_argument' ? 'Seu acesso a este material é só de leitura. Peça ao responsável acesso de Colaborador.' : 'Não deu para salvar agora. Tente de novo em instantes.');
    if (estado.sel) montarFicha(estado.sel);
  }
}
function definirStatus(u, s) {
  if (s === u.statusBase) return salvar(u.num, null, u.id + ' voltou ao status da planilha.');
  return salvar(u.num, { status: s, anterior: u.statusBase, nota: '', em: new Date().toISOString(), por: Arm.id || null, manual: true }, u.id + ' agora está como ' + STATUS[s].nome.toLowerCase() + '.');
}

/* --- leitura e escrita do .xlsx (abas FRENTE, COSTA e DISPONIBILIDADE) --- */
const NS_X = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const COR_STATUS = { reservado: 'FFFFFBC6', especifico: 'FFFFE3DC', vendido: 'FFD9D9D9' };
async function abrirXlsx(buf) {
  const zip = await JSZip.loadAsync(buf);
  const ler = async (p) => { const f = zip.file(p); if (!f) return null; return new DOMParser().parseFromString(await f.async('string'), 'application/xml'); };
  const wb = await ler('xl/workbook.xml'), rels = await ler('xl/_rels/workbook.xml.rels');
  if (!wb || !rels) throw new Error('O arquivo não parece ser uma planilha do Excel (.xlsx).');
  const alvo = {}; [...rels.getElementsByTagName('Relationship')].forEach((r) => { alvo[r.getAttribute('Id')] = r.getAttribute('Target'); });
  const abas = {};
  [...wb.getElementsByTagName('sheet')].forEach((s) => {
    const rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    let t = alvo[rid] || ''; t = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, '');
    abas[s.getAttribute('name').trim().toUpperCase()] = t;
  });
  const sst = await ler('xl/sharedStrings.xml');
  const textos = sst ? [...sst.getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].map((t) => t.textContent).join('')) : [];
  const estilos = await ler('xl/styles.xml');
  const fillsEl = estilos.getElementsByTagName('fills')[0], xfsEl = estilos.getElementsByTagName('cellXfs')[0];
  return { zip, ler, abas, textos, estilos, fillsEl, xfsEl, fills: [...fillsEl.getElementsByTagName('fill')], xfs: [...xfsEl.getElementsByTagName('xf')] };
}
function statusDoFill(fill) {
  const pf = fill && fill.getElementsByTagName('patternFill')[0];
  if (!pf || (pf.getAttribute('patternType') || 'none') === 'none') return 'disponivel';
  const fg = pf.getElementsByTagName('fgColor')[0];
  if (!fg) return 'disponivel';
  const rgb = (fg.getAttribute('rgb') || '').toUpperCase();
  if (rgb) { if (rgb === 'FFFFFBC6') return 'reservado'; if (rgb === 'FFFFE3DC') return 'especifico'; if (rgb === 'FFFFFFFF' || rgb === '00000000') return 'disponivel'; return 'vendido'; }
  if (fg.hasAttribute('theme')) return parseFloat(fg.getAttribute('tint') || '0') < -0.05 ? 'vendido' : 'disponivel';
  return 'vendido';
}
function textoCel(c, textos) {
  const t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
  if (t === 's') return v ? textos[+v.textContent] || '' : '';
  if (t === 'inlineStr') return c.textContent;
  return v ? v.textContent : '';
}
function statusDaCel(x, c) { const xf = x.xfs[+(c.getAttribute('s') || 0)]; return statusDoFill(x.fills[+((xf && xf.getAttribute('fillId')) || 0)]); }
const RE_UNID = /^\s*(AP|SL)\s*(\d{3,4})\s*\n\s*([\d.,]+)\s*m/;
async function lerStatusPlanilha(x) {
  const out = {};
  for (const nome of ['FRENTE', 'COSTA']) {
    if (!x.abas[nome]) throw new Error('A planilha não tem a aba ' + nome + '. Use o arquivo de controle de unidades.');
    const doc = await x.ler(x.abas[nome]);
    for (const c of doc.getElementsByTagName('c')) { const m = textoCel(c, x.textos).match(RE_UNID); if (m) out[m[2]] = statusDaCel(x, c); }
  }
  return out;
}
async function gerarPlanilha(buf, statusPorNum) {
  const x = await abrirXlsx(buf);
  const fillDe = {};
  x.fills.forEach((f, i) => {
    const pf = f.getElementsByTagName('patternFill')[0]; const tipo = pf ? pf.getAttribute('patternType') || 'none' : 'none';
    const s = statusDoFill(f);
    if (s === 'disponivel' && tipo === 'none' && fillDe.disponivel == null) fillDe.disponivel = i;
    else if (s !== 'disponivel' && fillDe[s] == null) fillDe[s] = i;
  });
  const novoFill = (rgb) => {
    const f = x.estilos.createElementNS(NS_X, 'fill'), pf = x.estilos.createElementNS(NS_X, 'patternFill'), fg = x.estilos.createElementNS(NS_X, 'fgColor'), bg = x.estilos.createElementNS(NS_X, 'bgColor');
    pf.setAttribute('patternType', rgb ? 'solid' : 'none');
    if (rgb) { fg.setAttribute('rgb', rgb); bg.setAttribute('indexed', '64'); pf.append(fg, bg); }
    f.appendChild(pf); x.fillsEl.appendChild(f); x.fills.push(f); x.fillsEl.setAttribute('count', x.fills.length); return x.fills.length - 1;
  };
  ORDEM.forEach((s) => { if (fillDe[s] == null) fillDe[s] = novoFill(COR_STATUS[s] || null); });
  const cacheXf = {};
  const xfCom = (sOrig, fid) => {
    const k = sOrig + '|' + fid; if (cacheXf[k] != null) return cacheXf[k];
    const base = x.xfs[sOrig] || x.xfs[0]; if (+base.getAttribute('fillId') === fid) return (cacheXf[k] = sOrig);
    const novo = base.cloneNode(true); novo.setAttribute('fillId', String(fid)); novo.setAttribute('applyFill', '1');
    x.xfsEl.appendChild(novo); x.xfs.push(novo); x.xfsEl.setAttribute('count', x.xfs.length);
    return (cacheXf[k] = x.xfs.length - 1);
  };
  const colNum = (ref) => { const l = ref.match(/^[A-Z]+/)[0]; let n = 0; for (const ch of l) n = n * 26 + ch.charCodeAt(0) - 64; return n; };
  const colTxt = (n) => { let s = ''; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };
  let alteradas = 0;
  for (const nome of ['FRENTE', 'COSTA', 'DISPONIBILIDADE']) {
    const caminho = x.abas[nome]; if (!caminho) continue;
    const doc = await x.ler(caminho);
    const cels = {}; for (const c of doc.getElementsByTagName('c')) cels[c.getAttribute('r')] = c;
    const merges = {};
    for (const m of doc.getElementsByTagName('mergeCell')) {
      const [a, b] = m.getAttribute('ref').split(':'); if (!b) continue;
      const c0 = colNum(a), r0 = +a.replace(/^[A-Z]+/, ''), c1 = colNum(b), r1 = +b.replace(/^[A-Z]+/, '');
      const refs = []; for (let r = r0; r <= r1; r++) for (let cc = c0; cc <= c1; cc++) refs.push(colTxt(cc) + r);
      merges[a] = refs;
    }
    let mexeu = false;
    for (const ref in cels) {
      const c = cels[ref]; const txt = textoCel(c, x.textos);
      let num = null;
      const m = txt.match(RE_UNID);
      if (m) num = m[2];
      else if (nome === 'DISPONIBILIDADE') { const m2 = String(txt).match(/^\s*(\d{3,4})(?:\s|$)/); if (m2 && porNum.has(m2[1]) && +ref.replace(/^[A-Z]+/, '') < 66) num = m2[1]; }
      if (!num || !(num in statusPorNum)) continue;
      const alvo = statusPorNum[num];
      if (statusDaCel(x, c) === alvo) continue;
      (merges[ref] || [ref]).forEach((r2) => { const c2 = cels[r2]; if (c2) c2.setAttribute('s', String(xfCom(+(c2.getAttribute('s') || 0), fillDe[alvo]))); });
      mexeu = true; if (nome !== 'DISPONIBILIDADE') alteradas++;
    }
    if (mexeu) x.zip.file(caminho, new XMLSerializer().serializeToString(doc));
  }
  x.zip.file('xl/styles.xml', new XMLSerializer().serializeToString(x.estilos));
  const blob = await x.zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  return { blob, alteradas };
}
const paraB64 = (buf) => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
const deB64 = (s) => { const bin = atob(s); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b.buffer; };
function carregarScript(src) { return new Promise((ok, erro) => { const s = document.createElement('script'); s.src = src + (window.SKYLINE_V ? '?v=' + window.SKYLINE_V : ''); s.onload = ok; s.onerror = () => erro(new Error('Não encontrei ' + src)); document.head.appendChild(s); }); }
const PARTE = 180000;
async function obterPlanilha() {
  if (Arm.modo === 'db' && Arm.planilhaMeta && Arm.planilhaMeta.partes) {
    const partes = [];
    for (let i = 0; i < Arm.planilhaMeta.partes; i++) { const d = await Arm.db.doc('planilha/p' + i).get(); if (!d.exists) throw new Error('A planilha guardada está incompleta. Envie a planilha de novo.'); partes.push(d.data().d); }
    return { buf: deB64(partes.join('')), nome: Arm.planilhaMeta.nome };
  }
  if (Arm.modo === 'local') { try { const p = JSON.parse(lsGet('skyline-planilha') || 'null'); if (p && p.b64) return { buf: deB64(p.b64), nome: p.nome }; } catch (e) {} }
  if (!window.SKYLINE_PLANILHA_BASE) await carregarScript('planilha-base.js');
  return { buf: deB64(window.SKYLINE_PLANILHA_BASE.b64), nome: window.SKYLINE_PLANILHA_BASE.nome };
}
async function baixarPlanilha(botao) {
  botao.disabled = true; const txt = botao.textContent; botao.textContent = 'Gerando a planilha…';
  try {
    const { buf } = await obterPlanilha();
    const mapa = {}; UNIDADES.forEach((u) => { mapa[u.num] = u.status; });
    const { blob } = await gerarPlanilha(buf, mapa);
    const d = new Date();
    const filename = 'CONTROLE DE UNIDADES ' + pad(d.getDate()) + pad(d.getMonth() + 1) + ' - IN Skyline.xlsx';
    let dl = null;
    if (window.claude && typeof window.claude.use === 'function') { try { dl = await window.claude.use('downloads'); } catch (e) {} }
    if (dl) {
      try { await dl.save({ filename, data: blob }); toast('Planilha salva.'); }
      catch (e) { if (e && e.code !== 'declined') toast('O download não está liberado nesta visualização.'); }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      toast('Planilha salva.');
    }
  } catch (e) { toast(e.message || 'Não deu para gerar a planilha.'); }
  botao.disabled = false; botao.textContent = txt;
}
async function enviarPlanilha(arquivo) {
  const buf = await arquivo.arrayBuffer();
  const x = await abrirXlsx(buf.slice(0));
  const lidas = await lerStatusPlanilha(x);
  const nums = Object.keys(lidas).filter((n) => porNum.has(n));
  if (nums.length < 150) throw new Error('Encontrei só ' + nums.length + ' unidades nas abas FRENTE e COSTA. Confira se é a planilha de controle.');
  const status = {}; nums.forEach((n) => { status[n] = lidas[n]; });
  let mudancas = 0; UNIDADES.forEach((u) => { if (status[u.num] && status[u.num] !== u.status) mudancas++; });
  const m = arquivo.name.match(/(\d{2})(\d{2})(?!\d)/);
  const hoje = new Date();
  const atualizado = m ? `${m[1]}/${m[2]}/${hoje.getFullYear()}` : `${pad(hoje.getDate())}/${pad(hoje.getMonth() + 1)}/${hoje.getFullYear()}`;
  const base = { fonte: arquivo.name, atualizado, enviadoEm: hoje.toISOString(), por: Arm.id || null, status };
  const b64 = paraB64(buf);
  const ajustesAntes = Object.keys(Arm.ajustes);
  if (Arm.modo === 'db') {
    const partes = Math.ceil(b64.length / PARTE);
    let guardou = true;
    try {
      for (let i = 0; i < partes; i++) await Arm.db.doc('planilha/p' + i).set({ d: b64.slice(i * PARTE, (i + 1) * PARTE) });
      await Arm.db.doc('planilha/meta').set({ nome: arquivo.name, partes, bytes: buf.byteLength, em: hoje.toISOString() });
    } catch (e) { if (e && e.code === 'invalid_argument') throw new Error('Só quem edita este material pode trocar a planilha.'); guardou = false; }
    await Arm.db.doc('base/atual').set(base);
    for (const n of ajustesAntes) { try { await Arm.db.collection('ajustes').doc(n).delete(); } catch (e) {} }
    return { total: nums.length, mudancas, limpou: ajustesAntes.length, guardou };
  }
  try { localStorage.setItem('skyline-planilha', JSON.stringify({ nome: arquivo.name, b64 })); } catch (e) {}
  Arm.base = base; Arm.ajustes = {}; salvarLocal(); recalcular();
  return { total: nums.length, mudancas, limpou: ajustesAntes.length, guardou: true };
}

/* --- painel da planilha --- */
const painel = $('#painel');
let painelMsg = null;
/* Cores de status: quem apresenta pode trocar aqui (fica salvo neste aparelho). Para valer para todos, use "cores" no config.js. */
function blocoCores() {
  if (Arm.trava && !Arm.podeAdmin) return el('div');
  const box = el('div', { class: 'cores-ed' });
  box.appendChild(el('span', { class: 'eyebrow' }, 'Cores das unidades'));
  const linha = el('div', { class: 'cores-ed__linha' });
  const atual = {};
  ORDEM.forEach((s) => {
    atual[s] = STATUS[s].c;
    const lab = el('label', {}, `<input type="color" value="${STATUS[s].c}" aria-label="Cor de ${STATUS[s].nome}"><span>${STATUS[s].nome}</span>`);
    lab.querySelector('input').addEventListener('input', (e) => { atual[s] = e.target.value; });
    linha.appendChild(lab);
  });
  const ac = el('div', { class: 'painel__acoes' });
  const ok = el('button', { class: 'btn btn--sol', type: 'button' }, 'Aplicar cores');
  ok.addEventListener('click', () => { lsSet('skyline-cores', JSON.stringify(atual)); location.reload(); });
  const pad0 = el('button', { class: 'btn', type: 'button' }, 'Voltar ao padrão');
  pad0.addEventListener('click', () => { try { localStorage.removeItem('skyline-cores'); } catch (e) {} location.reload(); });
  ac.append(ok, pad0);
  box.append(linha, ac, el('p', {}, 'A troca vale neste aparelho. Para mudar para todo mundo, edite "cores" no arquivo config.js.'));
  return box;
}
function montarPainelSheets() {
  painel.appendChild(el('div', {}, '<span class="eyebrow">Disponibilidade</span>'));
  painel.appendChild(el('h3', {}, 'Planilha online'));
  painel.appendChild(el('p', {}, Arm.lidoEm ? `Conectado ao Google Sheets. Última leitura às <b>${horaCurta(Arm.lidoEm)}</b>; o quadro se atualiza sozinho a cada ${Math.max(20, +CFG.intervaloSegundos || 60)} segundos.` : 'Conectando ao Google Sheets…'));
  const acoes = el('div', { class: 'painel__acoes' });
  const bAtual = el('button', { class: 'btn btn--sol', type: 'button' }, 'Atualizar agora');
  bAtual.addEventListener('click', async () => { bAtual.disabled = true; await lerSheets(); toast('Quadro atualizado.'); });
  acoes.appendChild(bAtual);
  if (CFG.planilhaLink) { const a = el('a', { class: 'btn', href: CFG.planilhaLink, target: '_blank', rel: 'noopener' }, 'Abrir a planilha no Google Sheets'); a.style.justifyContent = 'center'; acoes.appendChild(a); }
  painel.appendChild(acoes);
  const lista = Object.keys(Arm.ajustes).map((n) => porNum.get(n)).filter(Boolean).sort((a, b) => (b.ajuste.em || '').localeCompare(a.ajuste.em || ''));
  painel.appendChild(el('span', { class: 'eyebrow' }, lista.length ? `Reservas feitas pelo site (${lista.length})` : 'Nenhuma reserva feita pelo site'));
  if (lista.length) {
    const ul = el('ul', { class: 'lista-res' });
    lista.forEach((u) => {
      const li = el('li'); li.innerHTML = `<span><b>${u.id}</b> · Reservado</span>`;
      const ac = el('span', { class: 'acoes-li' });
      const ver = el('button', { class: 'btn', type: 'button' }, 'Ver');
      ver.addEventListener('click', () => { painel.hidden = true; selecionar(u, { voar: estado.vista === '3d' }); });
      ac.appendChild(ver);
      if (Arm.podeEscrever) { const des = el('button', { class: 'btn', type: 'button' }, 'Cancelar'); des.addEventListener('click', () => salvar(u.num, null, 'Reserva da ' + u.id + ' cancelada.')); ac.appendChild(des); }
      li.append(ac, el('small', {}, dataCurta(u.ajuste.em)));
      ul.appendChild(li);
    });
    painel.appendChild(ul);
  }
  painel.appendChild(el('p', {}, 'Vendas e outras mudanças de status são feitas direto na planilha. O nome do cliente digitado na reserva fica só na planilha, na coluna Observação.'));
  painel.appendChild(blocoCores());
  const fechar = el('button', { class: 'btn', type: 'button' }, 'Fechar');
  fechar.addEventListener('click', () => { painel.hidden = true; });
  painel.appendChild(fechar);
}
function montarPainel() {
  painel.innerHTML = '';
  if (Arm.modo === 'sheets') return montarPainelSheets();
  const fonte = Arm.base ? Arm.base : { fonte: DADOS.fonte, atualizado: DADOS.atualizado };
  painel.appendChild(el('div', {}, '<span class="eyebrow">Disponibilidade</span>'));
  painel.appendChild(el('h3', {}, 'Planilha'));
  painel.appendChild(el('p', {}, `Fonte atual: <b>${esc(fonte.fonte)}</b>, quadro de <b>${esc(fonte.atualizado)}</b>${fonte.enviadoEm ? ', enviada em ' + dataCurta(fonte.enviadoEm) : ''}.`));
  if (painelMsg) painel.appendChild(el('p', { class: 'msg' + (painelMsg.ok ? ' msg--ok' : '') }, esc(painelMsg.txt)));
  const acoes = el('div', { class: 'painel__acoes' });
  const bEnviar = el('button', { class: 'btn btn--sol', type: 'button' }, 'Atualizar com nova planilha (.xlsx)');
  bEnviar.addEventListener('click', () => $('#arquivo').click());
  if (!Arm.podeAdmin) { bEnviar.disabled = true; bEnviar.title = 'Só quem edita este material pode trocar a planilha.'; }
  const bBaixar = el('button', { class: 'btn', type: 'button' }, 'Baixar planilha atualizada');
  bBaixar.addEventListener('click', () => baixarPlanilha(bBaixar));
  acoes.append(bEnviar, bBaixar);
  painel.appendChild(acoes);
  painel.appendChild(el('p', {}, 'A planilha nova substitui o quadro inteiro e zera as reservas feitas aqui. A planilha baixada sai igual à de controle, com as cores atualizadas nas abas FRENTE, COSTA e DISPONIBILIDADE.'));
  const lista = Object.keys(Arm.ajustes).map((n) => porNum.get(n)).filter(Boolean).sort((a, b) => (b.ajuste.em || '').localeCompare(a.ajuste.em || ''));
  painel.appendChild(el('span', { class: 'eyebrow' }, lista.length ? `Alterações feitas no material (${lista.length})` : 'Nenhuma reserva feita no material ainda'));
  if (lista.length) {
    const ul = el('ul', { class: 'lista-res' });
    lista.forEach((u) => {
      const li = el('li');
      li.innerHTML = `<span><b>${u.id}</b> · ${STATUS[u.status].nome}${u.ajuste.nota ? ' · ' + esc(u.ajuste.nota) : ''}</span>`;
      const ac = el('span', { class: 'acoes-li' });
      const ver = el('button', { class: 'btn', type: 'button' }, 'Ver');
      ver.addEventListener('click', () => { painel.hidden = true; selecionar(u, { voar: estado.vista === '3d' }); });
      ac.appendChild(ver);
      if (Arm.podeEscrever) {
        const des = el('button', { class: 'btn', type: 'button' }, 'Desfazer');
        des.addEventListener('click', () => salvar(u.num, null, 'Alteração da ' + u.id + ' desfeita.'));
        ac.appendChild(des);
      }
      li.append(ac, el('small', {}, `${dataCurta(u.ajuste.em)} · na planilha: ${STATUS[u.statusBase].nome.toLowerCase()}`));
      ul.appendChild(li);
    });
    painel.appendChild(ul);
  }
  if (Arm.modo === 'local') painel.appendChild(el('p', {}, 'Aberto direto do arquivo, as reservas ficam guardadas neste navegador. No link publicado, valem para todos que abrem o material.'));
  painel.appendChild(blocoEditor());
  painel.appendChild(blocoCores());
  const fechar = el('button', { class: 'btn', type: 'button' }, 'Fechar');
  fechar.addEventListener('click', () => { painel.hidden = true; painelMsg = null; });
  painel.appendChild(fechar);
}
$('#btn-planilha').addEventListener('click', () => { painel.hidden = !painel.hidden; if (!painel.hidden) { painelMsg = null; montarPainel(); } });
$('#arquivo').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0]; e.target.value = '';
  if (!f) return;
  painelMsg = { ok: true, txt: 'Lendo ' + f.name + '…' }; montarPainel();
  try {
    const r = await enviarPlanilha(f);
    painelMsg = { ok: true, txt: `Planilha aplicada: ${r.total} unidades lidas, ${r.mudancas} mudaram de status${r.limpou ? `, ${r.limpou} alteração(ões) do material substituída(s)` : ''}.${r.guardou ? '' : ' O arquivo não coube no armazenamento; a planilha baixada usará a versão anterior com as cores novas.'}` };
  } catch (err) { painelMsg = { ok: false, txt: err.message || 'Não consegui ler essa planilha.' }; }
  montarPainel();
});

/* ======================================================================
   14. INÍCIO
   ====================================================================== */
function iniciar() {
  UNIDADES.forEach((u) => { u.statusOriginal = u.status; u.statusBase = u.status; u.ajuste = null; });
  construirUnidades();
  prepararFantasmas();
  carregarModelo();
  montarRegua();
  montarLegenda();
  try {
    const f = JSON.parse(lsGet('skyline-filtros') || 'null');
    if (f) { estado.status = new Set(f.s && f.s.length ? f.s : ORDEM); estado.ala = f.a || 'todas'; estado.final = f.f || 0; $('#f-ala').value = estado.ala; $('#f-final').value = String(estado.final); }
  } catch (e) {}
  redimensionar();
  try { const s = JSON.parse(lsGet('skyline-sol') || 'null'); if (s) { solEst.ligado = s.l !== false; if (s.e in EPOCAS) solEst.epoca = s.e; } } catch (e) {}
  $('#sol-epoca').value = solEst.epoca; $('#sol-hora').value = solEst.hora;
  posicionarSol(); aplicarClima();
  aplicar();
  iniciarArmazem();
  requestAnimationFrame(quadro);
  const c = CAMS.perspectiva; voar(c.p, c.t, 2400);
  const car = $('#carregando'); car.style.opacity = '0'; setTimeout(() => car.remove(), 700);
  const h = (location.hash || '').replace('#', '');
  const m = h.match(/^(AP|SL)-(\d{3,4})$/);
  definirModo(lsGet('skyline-modo') === 'unidades' || (m && porNum.get(m[2])) ? 'unidades' : 'predio', true);
  if (m && porNum.get(m[2])) setTimeout(() => selecionar(porNum.get(m[2]), { voar: true }), 900);
  else {
    const v = lsGet('skyline-vista');
    if (v === 'pavimento' && estado.modo === 'unidades') trocarVista(v);
  }
}
const fontes = document.fonts && document.fonts.load
  ? Promise.race([Promise.all([document.fonts.load('500 44px "Maven Pro"'), document.fonts.load('500 20px "Maven Pro"')]), new Promise((r) => setTimeout(r, 2500))])
  : Promise.resolve();
fontes.catch(() => {}).then(iniciar);
})();
