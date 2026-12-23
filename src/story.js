// Dados do modo história. As artes dos cartões entram em src/assets/story/cards/ com o nome do cartão
// (P0.jpg, 1A.jpg, 1B.jpg...). Enquanto não existem, o jogo usa o cenário escurecido como arte provisória.
export const CHAPTERS = [
  { id: 1, nome: 'O Primeiro Ataque', cenario: 1, nivel: 1, pronto: true, abertura: ['P0', '1A'], encerramento: ['1B'], missoes: ['1-1', '1-2', '1-3'] },
  { id: 2, nome: 'Ilha Esmeralda', cenario: 2, nivel: 5, pronto: true, abertura: ['2A'], encerramento: ['2B'], missoes: ['2-1', '2-2', '2-3'] },
  { id: 3, nome: 'Ruínas do Deserto', cenario: 3, nivel: 8, pronto: true, abertura: ['3A'], encerramento: ['3B'], missoes: ['3-1', '3-2', '3-3'] },
  { id: 4, nome: 'Cânion Gelado', cenario: 4, nivel: 12, pronto: true, abertura: ['4A'], encerramento: ['4B'], missoes: ['4-1', '4-2', '4-3'] },
  { id: 5, nome: 'A Represa', cenario: 5, nivel: 16, pronto: false, abertura: [], encerramento: [], missoes: [] },
  { id: 6, nome: 'O Vulcão', cenario: 6, nivel: 20, pronto: false, abertura: [], encerramento: [], missoes: [] },
  { id: 7, nome: 'Fortaleza Ártica', cenario: 7, nivel: 25, pronto: false, abertura: [], encerramento: [], missoes: [] },
]

export const CARDS = {
  P0: { titulo: 'PRÓLOGO', cenario: 1, paginas: ['Durante anos, o Vale Verde viveu em paz. Até que a Legião Carmim cruzou as montanhas com uma frota de bombardeiros. Nenhuma cidade estava preparada. Você será a resposta.'] },
  '1A': { titulo: 'CAPÍTULO 1 · O PRIMEIRO ATAQUE', cenario: 1, paginas: ['O sol mal nasceu quando o alarme soou na torre de Vale Verde. Os bombardeiros vêm do norte, e a vila é o primeiro alvo. Piloto, decole. Hoje o céu é seu.'] },
  '1B': { titulo: 'CAPÍTULO 1 · CONCLUÍDO', cenario: 1, paginas: ['O bombardeiro caiu além do rio, e os sinos da vila voltaram a tocar. Mas o mapa na cabine inimiga mostra uma rota: as ilhas ao sul. A guerra apenas começou.'] },
  '2A': { titulo: 'CAPÍTULO 2 · ILHA ESMERALDA', cenario: 2, paginas: ['Ao sul, a Ilha Esmeralda esconde uma pista e um porto tomados pela Legião Carmim. Dali partem os bombardeiros que cruzam o vale. Piloto, a esquadrilha segue com você. Retomem a ilha.'] },
  '2B': { titulo: 'CAPÍTULO 2 · CONCLUÍDO', cenario: 2, paginas: ['O cruzador afundou em chamas, e a bandeira do Esquadrão subiu na torre da pista. Entre os destroços, uma carta náutica aponta o próximo destino: um templo escondido no deserto.'] },
  '3A': { titulo: 'CAPÍTULO 3 · RUÍNAS DO DESERTO', cenario: 3, paginas: ['Sob as ruínas de um templo antigo, a Legião montou seu quartel secreto, camuflado por lonas e tempestades de areia. Atravesse o deserto e destrua o comando inimigo.'] },
  '3B': { titulo: 'CAPÍTULO 3 · CONCLUÍDO', cenario: 3, paginas: ['O colosso do deserto tombou entre as colunas de pedra. No cofre do quartel, um aviso codificado fala de pontes, comboios e do frio que se aproxima: o próximo alvo é o Cânion Gelado.'] },
  '4A': { titulo: 'CAPÍTULO 4 · CÂNION GELADO', cenario: 4, paginas: ['No Cânion Gelado, comboios blindados cruzam pontes de aço levando armas ao front. Corte as linhas de suprimento antes que cheguem ao destino. O inimigo não pode se reabastecer.'] },
  '4B': { titulo: 'CAPÍTULO 4 · CONCLUÍDO', cenario: 4, paginas: ['A ponte desabou no rio, e o dirigível de carga afundou na neblina. Sem suprimentos, a Legião recua para uma estrutura que ainda controla: a represa que alimenta toda a região.'] },
  A1: { titulo: 'DIÁRIO DA VILA', cenario: 1, ambiente: true, paginas: ['À noite, os moleiros enchem sacos de farinha para os pilotos. “Quem defende o pão, defende a esperança”, diz dona Marta.'] },
  A2: { titulo: 'RÁDIO INTERCEPTADO', cenario: 1, ambiente: true, paginas: ['…chegada ao amanhecer… ignorem a escolta… o alvo é a vila do moinho… repito, o alvo é…'] },
  A3: { titulo: 'CARTA DA COMANDANTE', cenario: 1, ambiente: true, paginas: ['Seus resultados chegaram ao quartel, piloto. Continue assim, e logo teremos aviões melhores para você. Maj. Duarte.'] },
}
export const CARD_ORDER = Object.keys(CARDS)
export const AMBIENT = ['A1', 'A2', 'A3']
// freio: cartão de ambientação no máximo a cada 3 partidas
export const AMBIENT_A_CADA = 3

// Missões do capítulo. est = condições das estrelas 2 e 3 (a estrela 1 é cumprir a missão).
// r = falas de rádio de cada momento. rec = recompensa da primeira vitória (quem paga é o servidor).
export const MISSIONS = {
  '1-1': { cap: 1, nome: 'Patrulha do Vale', tipo: 'abates', alvo: { caca: 40 }, obj: 'Derrube 40 caças',
    est: [['lost0', 'Sem perder vida'], ['dur90', 'Terminar em até 90 segundos']], rec: { xp: 60, moedas: 30 },
    r: { inicio: 'G01', meio: 'G02', falta: 'G03', vitoria: 'G04' } },
  '1-2': { cap: 1, nome: 'Defender a vila', tipo: 'defesa', alvo: { bombardeiro: 6 }, vida: 3, obj: 'Derrube 6 bombardeiros antes que 3 passem',
    est: [['leak0', 'Nenhum bombardeiro passa'], ['nobomb', 'Sem usar bomba']], rec: { xp: 90, moedas: 40 },
    r: { inicio: 'C1-01', meio: 'G02', falta: 'G03', vitoria: 'C1-04' },
    def: { nome: 'VILA', atingida: 'A VILA FOI ATINGIDA!', caiu: 'A VILA CAIU', lk: ['C1-02', 'C1-03'], fim: 'C1-05' } },
  '1-3': { cap: 1, nome: 'O bombardeiro pesado', tipo: 'chefe', obj: 'Derrote o chefe',
    est: [['lost0', 'Terminar com a vida cheia'], ['boss60', 'Derrotar o chefe em menos de 60 s']], rec: { xp: 160, moedas: 120 },
    r: { inicio: 'G01', vitoria: 'C1-06' }, ultima: true },
  '2-1': { cap: 2, nome: 'Patrulha da Costa', tipo: 'abates', alvo: { caca: 50 }, obj: 'Derrube 50 caças',
    est: [['lost0', 'Sem perder vida'], ['dur100', 'Terminar em até 100 segundos']], rec: { xp: 80, moedas: 40 },
    r: { inicio: 'G01', meio: 'G02', falta: 'G03', vitoria: 'G04' } },
  '2-2': { cap: 2, nome: 'Proteger o porto', tipo: 'defesa', alvo: { bombardeiro: 8 }, vida: 3, obj: 'Derrube 8 bombardeiros antes que 3 passem',
    est: [['leak0', 'Nenhum bombardeiro passa'], ['nobomb', 'Sem usar bomba']], rec: { xp: 120, moedas: 55 },
    r: { inicio: 'G01', meio: 'G02', falta: 'G03', vitoria: 'G04' },
    def: { nome: 'PORTO', atingida: 'O PORTO FOI ATINGIDO!', caiu: 'O PORTO CAIU', lk: [], fim: null } },
  '2-3': { cap: 2, nome: 'O cruzador blindado', tipo: 'chefe', obj: 'Derrote o chefe',
    est: [['lost0', 'Terminar com a vida cheia'], ['boss60', 'Derrotar o chefe em menos de 60 s']], rec: { xp: 200, moedas: 150 },
    r: { inicio: 'G01', vitoria: 'G11' }, ultima: true },
  '3-1': { cap: 3, nome: 'Tempestade de Areia', tipo: 'abates', alvo: { caca: 60 }, obj: 'Derrube 60 caças',
    est: [['lost0', 'Sem perder vida'], ['dur110', 'Terminar em até 110 segundos']], rec: { xp: 100, moedas: 50 },
    r: { inicio: 'G01', meio: 'G02', falta: 'G03', vitoria: 'G04' } },
  '3-2': { cap: 3, nome: 'Proteger o acampamento', tipo: 'defesa', alvo: { bombardeiro: 10 }, vida: 3, obj: 'Derrube 10 bombardeiros antes que 3 passem',
    est: [['leak0', 'Nenhum bombardeiro passa'], ['nobomb', 'Sem usar bomba']], rec: { xp: 150, moedas: 70 },
    r: { inicio: 'G01', meio: 'G02', falta: 'G03', vitoria: 'G04' },
    def: { nome: 'BASE', atingida: 'A BASE FOI ATINGIDA!', caiu: 'A BASE CAIU', lk: [], fim: null } },
  '3-3': { cap: 3, nome: 'O colosso do deserto', tipo: 'chefe', obj: 'Derrote o chefe',
    est: [['lost0', 'Terminar com a vida cheia'], ['boss60', 'Derrotar o chefe em menos de 60 s']], rec: { xp: 240, moedas: 180 },
    r: { inicio: 'G01', vitoria: 'G11' }, ultima: true },
  '4-1': { cap: 4, nome: 'Patrulha do Cânion', tipo: 'abates', alvo: { caca: 70 }, obj: 'Derrube 70 caças',
    est: [['lost0', 'Sem perder vida'], ['dur120', 'Terminar em até 120 segundos']], rec: { xp: 120, moedas: 60 },
    r: { inicio: 'G01', meio: 'G02', falta: 'G03', vitoria: 'G04' } },
  '4-2': { cap: 4, nome: 'Interceptar os suprimentos', tipo: 'defesa', alvo: { bombardeiro: 12 }, vida: 3, obj: 'Derrube 12 bombardeiros antes que 3 passem',
    est: [['leak0', 'Nenhum bombardeiro passa'], ['nobomb', 'Sem usar bomba']], rec: { xp: 180, moedas: 85 },
    r: { inicio: 'G01', meio: 'G02', falta: 'G03', vitoria: 'G04' },
    def: { nome: 'LINHA', atingida: 'O CARREGAMENTO PASSOU!', caiu: 'LINHA ROMPIDA', lk: [], fim: null } },
  '4-3': { cap: 4, nome: 'O dirigível de carga', tipo: 'chefe', obj: 'Derrote o chefe',
    est: [['lost0', 'Terminar com a vida cheia'], ['boss60', 'Derrotar o chefe em menos de 60 s']], rec: { xp: 280, moedas: 210 },
    r: { inicio: 'G01', vitoria: 'G11' }, ultima: true },
}
