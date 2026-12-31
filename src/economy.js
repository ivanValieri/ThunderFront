// Regras de XP, level e Power. O servidor tem a mesma tabela e é quem decide (o jogo só mostra).
export const XP_TABLE = [0, 72, 258, 568, 849, 1387, 2198, 3289, 4583, 5278, 7261, 12873, 23781, 35605, 41579, 48091, 55154, 62780, 70986, 79783, 89184, 171424, 189825, 209337, 229978, 251770, 274735, 298889, 324254, 350849, 378691, 647575, 695841, 746178, 798613, 853174, 909890, 968786, 1029890, 1093230, 1158830, 1831133, 1935923, 2044200, 2156007, 2271377, 2390351, 2512962, 2639247, 2769243, 2902984, 4329157, 4530396, 4737116, 4949366, 5167194, 5390648, 5619775, 5854621, 6095235, 6341662, 9045195, 9399363, 9761694, 10132247, 10511082, 10898263, 11293847, 11697596, 12110497, 16679586, 17241649, 17835277, 18430565, 19037585, 19656412, 20287120, 20929787, 21584483, 22251287, 30667134, 50148734, 63496189, 65343243, 67222095, 69132926, 71075911, 73051232, 75059063, 154199166, 192173310, 198672133, 202479566, 207754025, 213109928, 218547688, 224067720, 229670429, 235356228, 241125190, 371785218, 493976949, 505739038, 517667332, 529762611, 542025640, 554457190, 560758023, 579828900, 592770578, 692971123, 708653358, 724498791, 740507425, 756679260, 773014293, 789512528, 806173961, 822998596, 839986430, 1179298923, 1209852125, 1228640946, 1367634969, 1395191401, 1423004871, 1571998331, 1602686512, 1633653151, 1921036445, 2219620225, 2528617562, 2848163096, 3178391467, 3519437316, 3871435281, 4234520003, 4608826122, 4994488279, 5391641112, 5719708431, 6056994871, 6578910322, 6943762790, 7320061257, 7778897094, 8145270812, 8521081848, 9092866636]

// XP por partida: abates + chefes e fases concluídas (cada fase vale mais que a anterior)
export const XP_CFG = { caca: 0.5, bombardeiro: 3, fasePorFase: 20 }
// Valor das moedas coletadas dos drops
export const COIN = { coin: 1, pile: 5, chest: 12 }

export const xpForRun = (caca, bomb, bosses) =>
  Math.floor(caca * XP_CFG.caca + bomb * XP_CFG.bombardeiro + (XP_CFG.fasePorFase * bosses * (bosses + 1)) / 2)

export function levelFromXp(xp) {
  let l = 1
  for (let i = 0; i < XP_TABLE.length; i++) { if (XP_TABLE[i] <= xp) l = i + 1; else break }
  return l
}

export function levelProgress(xp) {
  const level = levelFromXp(xp), a = XP_TABLE[level - 1], b = XP_TABLE[level]
  return b == null ? { level, cur: 0, need: 0, pct: 1 } : { level, cur: xp - a, need: b - a, pct: (xp - a) / (b - a) }
}

// Power = poder de combate (hoje só do avião; depois soma drone, upgrades e habilidades)
export const powerOf = (p) => Math.round(100 * p.dmg * (0.13 / p.cd) * (1 + 0.1 * (p.lives - 3)))

// Poder do drone: dano e cadência do drone sobre o dano do avião em uso (d = {dmg: fração do dano do avião, cd: segundos entre tiros})
export const dronePower = (d, p) => Math.round(100 * p.dmg * d.dmg * (0.13 / d.cd))

// Cristais equipados somam ao Power: cada cor pesa de acordo com o quanto muda o combate (verde = colheita, ainda sem peso)
export const CRY_POWER_W = { vermelho: 1, azul: 0.6, amarelo: 0.4, verde: 0 }
export const crystalPower = (base, b) => Math.round(base * (1 + Object.keys(CRY_POWER_W).reduce((s, c) => s + CRY_POWER_W[c] * ((b && b[c]) || 0), 0)))
