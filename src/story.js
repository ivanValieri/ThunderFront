// Dados do modo história. As artes dos cartões entram em src/assets/story/cards/ com o nome do cartão
// (P0.jpg, 1A.jpg, 1B.jpg...). Enquanto não existem, o jogo usa o cenário escurecido como arte provisória.
export const CHAPTERS = [
  { id: 1, nome: 'O Primeiro Ataque', cenario: 1, nivel: 1, pronto: true, abertura: ['P0', '1A'], encerramento: ['1B'], missoes: ['1-1', '1-2', '1-3'] },
  { id: 2, nome: 'Ilha Esmeralda', cenario: 2, nivel: 5, pronto: false, abertura: [], encerramento: [], missoes: [] },
  { id: 3, nome: 'Ruínas do Deserto', cenario: 3, nivel: 8, pronto: false, abertura: [], encerramento: [], missoes: [] },
  { id: 4, nome: 'Cânion Gelado', cenario: 4, nivel: 12, pronto: false, abertura: [], encerramento: [], missoes: [] },
  { id: 5, nome: 'A Represa', cenario: 5, nivel: 16, pronto: false, abertura: [], encerramento: [], missoes: [] },
  { id: 6, nome: 'O Vulcão', cenario: 6, nivel: 20, pronto: false, abertura: [], encerramento: [], missoes: [] },
  { id: 7, nome: 'Fortaleza Ártica', cenario: 7, nivel: 25, pronto: false, abertura: [], encerramento: [], missoes: [] },
]

export const CARDS = {
  P0: { titulo: 'PRÓLOGO', cenario: 1, paginas: ['Durante anos, o Vale Verde viveu em paz. Até que a Legião Carmim cruzou as montanhas com uma frota de bombardeiros. Nenhuma cidade estava preparada. Você será a resposta.'] },
  '1A': { titulo: 'CAPÍTULO 1 · O PRIMEIRO ATAQUE', cenario: 1, paginas: ['O sol mal nasceu quando o alarme soou na torre de Vale Verde. Os bombardeiros vêm do norte, e a vila é o primeiro alvo. Piloto, decole. Hoje o céu é seu.'] },
  '1B': { titulo: 'CAPÍTULO 1 · CONCLUÍDO', cenario: 1, paginas: ['O bombardeiro caiu além do rio, e os sinos da vila voltaram a tocar. Mas o mapa na cabine inimiga mostra uma rota: as ilhas ao sul. A guerra apenas começou.'] },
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
    r: { inicio: 'C1-01', meio: 'G02', falta: 'G03', vitoria: 'C1-04' } },
  '1-3': { cap: 1, nome: 'O bombardeiro pesado', tipo: 'chefe', obj: 'Derrote o chefe',
    est: [['lost0', 'Terminar com a vida cheia'], ['boss60', 'Derrotar o chefe em menos de 60 s']], rec: { xp: 160, moedas: 120 },
    r: { inicio: 'G01', vitoria: 'C1-06' }, ultima: true },
}
