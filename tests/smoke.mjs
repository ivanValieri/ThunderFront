// Teste de fumaça do jogo (sem navegador): node tests/smoke.mjs
// Monta uma cópia instrumentada do game.js e simula toques, partidas, missões e capítulos.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url'
const SRC = path.resolve(import.meta.dirname, '../src'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'tf-')), U = (p) => pathToFileURL(p).href
const ASSET = /^import (\w+) from '\.\/assets\/[^']+'\n/gm, names = (s) => [...s.matchAll(/^import (\w+) from '\.\/assets\/[^']+'$/gm)].map((m) => m[1])
let a = fs.readFileSync(SRC + '/audio.js', 'utf8'); const an = names(a)
fs.writeFileSync(TMP + '/audio_t.mjs', 'const __glob=()=>({});' + an.map((n) => `const ${n}='${n}';`).join('') + '\n' + a.replace(ASSET, '').replaceAll('import.meta.glob(', '__glob('))
let g = fs.readFileSync(SRC + '/game.js', 'utf8'); const gn = names(g)
g = g.replace(ASSET, '').replace(/^import \{ cloud, submitRun[^\n]*\n/m, '').replaceAll('import.meta.glob(', '__glob(')
for (const [x, y] of [['./economy.js', U(SRC + '/economy.js')], ['./audio.js', U(TMP + '/audio_t.mjs')], ['./story.js', U(SRC + '/story.js')], ['./radio.js', U(SRC + '/radio.js')]]) g = g.replace("from '" + x + "'", () => "from '" + y + "'")
const imps = [...g.matchAll(/^import \{[^\n]*\n/gm)].map((m) => m[0]); for (const i of imps) g = g.replace(i, () => '')
const head = 'const __glob=()=>({});' + gn.map((n) => `const ${n}='${n}';`).join('') + "\nconst cloud=globalThis.__cloud,submitRun=globalThis.__submit,chooseCloudPlane=()=>{},buyCloudPlane=()=>{},claimCloudCrystalWelcome=(...a)=>globalThis.__welcomeImpl?globalThis.__welcomeImpl(...a):Promise.resolve({}),fuseCloudCrystal=(...a)=>globalThis.__fuseImpl?globalThis.__fuseImpl(...a):Promise.resolve({}),equipCloudCrystal=(...a)=>globalThis.__equipImpl?globalThis.__equipImpl(...a):Promise.resolve({}),unequipCloudCrystal=(...a)=>globalThis.__unequipImpl?globalThis.__unequipImpl(...a):Promise.resolve({}),claimCloudDailyMission=(...a)=>globalThis.__dmImpl?globalThis.__dmImpl(...a):Promise.resolve({}),claimCloudDailyBonus=(...a)=>globalThis.__dmBonusImpl?globalThis.__dmBonusImpl(...a):Promise.resolve({}),claimCloudWeekly=(...a)=>globalThis.__weeklyImpl?globalThis.__weeklyImpl(...a):Promise.resolve({}),claimCloudDaily=(...a)=>globalThis.__claimImpl?globalThis.__claimImpl(...a):Promise.resolve({}),buyCloudDrone=(...a)=>globalThis.__buyDroneImpl?globalThis.__buyDroneImpl(...a):Promise.resolve({}),chooseCloudDrone=async()=>true,saveCloudStory=globalThis.__saveStory||(()=>{});\n"
const tail = '\nglobalThis.__dbg={TEST,startTest,PZ:()=>PZ,pzFind:()=>pzFind(),pzHasMove:()=>pzHasMove(),pzShuffle:()=>pzShuffle(),paused:()=>paused,SCENES,get dmReady(){return dmReady},get totalPower(){return totalPower(PLANES[selIdx()])},get crR(){return crR},get crC(){return crC},get dailyAsked(){return dailyAsked},set dailyAsked(v){dailyAsked=v},useSkill,skillState,pRingGap,pMissile,pFan,pBurst,pSpiral,pWall,pBeam,bossPhase,bsc,get EB(){return EB},get PB(){return PB},reset,zigP,spawnForm,get S(){return S},get P(){return P},get E(){return E},get SAVE(){return SAVE},get CARD(){return CARD},get RAD(){return RAD},get PU(){return PU},get pendingCards(){return pendingCards},addE,kill,useBomb,start,story,misOpen,hurt,waveComp};\n'
fs.writeFileSync(TMP + '/game_t.mjs', imps.join('') + head + g + tail)

globalThis.__TESTE = 1
const L = { window: {}, canvas: {} }
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true } })
const canvas = { width: 0, height: 0, style: {}, getContext: () => ctx, getBoundingClientRect: () => ({ left: 0, top: 0, width: 480, height: 854 }), setPointerCapture() {}, addEventListener: (t, f) => { (L.canvas[t] ??= []).push(f) } }
globalThis.document = { getElementById: () => canvas, body: { dataset: {} }, addEventListener() {}, createElement: () => ({ canPlayType: () => '' }) }
globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 100; this.naturalHeight = 100 } set src(v) {} }
const mem = { tf_save: JSON.stringify({ coins: 0, xp: 0, owned: ['comum'], sel: 0 }) }
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v) } }
globalThis.innerWidth = 480; globalThis.innerHeight = 854
globalThis.addEventListener = (t, f) => { (L.window[t] ??= []).push(f) }
let cb = null; globalThis.requestAnimationFrame = (f) => { cb = f }
globalThis.__cloud = { user: null, state: null }
globalThis.__submit = (...a) => globalThis.__submitImpl(...a)
await import(U(TMP + '/game_t.mjs'))

const ok = (c, m) => { console.log(c ? 'OK   ' : 'FALHA', m); if (!c) process.exitCode = 1 }
const tapAt = (x, y) => L.canvas.pointerdown.forEach((f) => f({ clientX: x, clientY: y, pointerId: 1 }))
let t = 0; const step = (n) => { for (let i = 0; i < n; i++) { t += 16.7; const f = cb; cb = null; f(t) } }
const mode = () => document.body.dataset.mode, D = __dbg
D.SAVE.story = { seen: ['P0', '1A', '1B', 'A1', 'A2', 'A3'], done: [], since: 0 }
const cards = []
const drain = () => { for (let k = 0; k < 12 && (mode() === 'card' || mode() === 'levelup'); k++) { if (mode() === 'card') cards.push(D.CARD.id); tapAt(240, 300); step(1); tapAt(240, 300); step(2) } }
const toBase = () => { step(70); tapAt(240, 500); step(2); drain() }
const misBtn = (i) => [400, 140 + i * 168 + 106], chBtn = (i) => [400, 124 + i * 92 + 44]
const toCap = (ch) => { for (let i = 0; i < 4 && mode() !== 'title'; i++) { tapAt(240, 814); step(2) } tapAt(391, 320); step(2); tapAt(135, 346); step(2); tapAt(...chBtn(ch - 1)); step(2) }
const start = (ch, i) => { toCap(ch); tapAt(...misBtn(i)); step(2); drain(); D.P.inv = 1e9; step(150) }
const winA = (n) => { D.E.length = 0; D.S.kills.caca = n - 1; D.kill(D.addE(0, 100, 100)); step(180) }
const winD = (n) => { D.E.length = 0; D.S.kills.bomb = n - 1; const b = D.addE(1, 200, 200); b.press = 1; D.kill(b); step(180) }
const winB = () => { D.S.bt = 0; step(3); D.kill(D.S.boss); step(180) }
const leak = () => { const b = D.addE(1, 200, 300); b.press = 1; b.y = 865; step(3) }

step(3); ok(mode() === 'title', 'abre na base')
// ---- capítulo 1 (regressão) ----
start(1, 0); ok(D.S.mid === '1-1' && D.S.stage === 1, 'cap. 1, missão 1-1 começa no cenário 1'); winA(40); ok(D.S.won && D.S.stars === 3, '1-1 vencida com 3 estrelas')
toBase(); start(1, 1); leak(); ok(D.S.leaks === 1 && D.RAD && D.RAD.id === 'C1-02', '1-2: vazamento da vila toca a fala C1-02'); winD(6); ok(D.S.won, '1-2 vencida')
toBase(); start(1, 2); winB(); ok(D.S.won && D.story().done.includes(1), '1-3 vencida conclui o capítulo 1'); toBase()
// ---- capítulo 2 ----
D.SAVE.xp = 0; toCap(2); ok(mode() === 'chapters', 'capítulo 2 bloqueado abaixo do nível 5')
D.SAVE.xp = 900; toCap(2); ok(mode() === 'cap' && D.misOpen('2-1') && !D.misOpen('2-2') && !D.misOpen('2-3'), 'nível 5: abre o capítulo 2, só a missão 2-1 liberada')
tapAt(...misBtn(0)); step(2); ok(mode() === 'card' && D.CARD.id === '2A', 'primeira vez no cap. 2: abre o cartão 2A')
tapAt(240, 300); step(1); tapAt(240, 300); step(2); ok(mode() === 'play' && D.S.mid === '2-1' && D.S.stage === 2, 'depois do cartão começa a 2-1, no cenário 2')
D.P.inv = 1e9; step(150); winA(50)
ok(D.S.won && D.S.stars === 3 && D.S.kills.caca === 50, '2-1: 50 caças derrubados, 3 estrelas')
ok(D.S.res.mission_reward && D.S.res.mission_reward.xp === 80 && D.S.res.mission_reward.moedas === 40, '2-1: recompensa de 80 XP e 40 moedas')
toBase(); toCap(2); ok(D.misOpen('2-2') && !D.misOpen('2-3'), 'vencer a 2-1 libera a 2-2')
tapAt(...misBtn(1)); step(2); D.P.inv = 1e9; step(150); ok(D.S.mid === '2-2' && D.S.mis.def.nome === 'PORTO', '2-2: defesa do porto começa')
leak(); ok(D.S.leaks === 1 && (!D.RAD || D.RAD.id !== 'C1-02'), '2-2: 1º vazamento NÃO toca a fala da vila (C1-02)')
leak(); ok(D.S.leaks === 2 && (!D.RAD || D.RAD.id !== 'C1-03'), '2-2: 2º vazamento também sem fala da vila')
leak(); ok(mode() === 'over' && D.S.vilaCaiu && !D.S.won && D.RAD.id === 'G05', '2-2: 3º vazamento derruba o porto (derrota, fala G05)')
toBase(); start(2, 1); winD(8); ok(D.S.won && D.S.stars === 3 && D.S.res.mission_reward.xp === 120 && D.S.res.mission_reward.moedas === 55, '2-2 vencida: 3 estrelas e 120 XP + 55 moedas')
toBase(); toCap(2); ok(D.misOpen('2-3'), 'vencer a 2-2 libera a 2-3')
tapAt(...misBtn(2)); step(2); D.P.inv = 1e9; step(150); ok(D.S.mid === '2-3' && D.S.mis.tipo === 'chefe' && D.S.stage === 2, '2-3: missão do chefe começa')
winB(); ok(D.S.won && D.S.stars === 3 && D.S.res.mission_reward.xp === 200 && D.S.res.mission_reward.moedas === 150, '2-3: chefe derrotado, 3 estrelas, 200 XP + 150 moedas')
ok(D.story().done.includes(2) && D.pendingCards.includes('2B'), 'capítulo 2 concluído, cartão 2B na fila'); toBase()
ok(mode() === 'title' && cards.includes('2B') && D.story().seen.includes('2B'), 'cartão 2B aparece e volta à base')
// ---- capítulo 3 ----
D.SAVE.xp = 900; toCap(3); ok(mode() === 'chapters', 'capítulo 3 bloqueado abaixo do nível 8')
D.SAVE.xp = 3300; toCap(3); ok(mode() === 'cap' && D.misOpen('3-1') && !D.misOpen('3-2'), 'nível 8: abre o capítulo 3, só a missão 3-1 liberada')
tapAt(...misBtn(0)); step(2); ok(mode() === 'card' && D.CARD.id === '3A', 'primeira vez no cap. 3: abre o cartão 3A')
tapAt(240, 300); step(1); tapAt(240, 300); step(2); ok(mode() === 'play' && D.S.mid === '3-1' && D.S.stage === 3, 'depois do cartão começa a 3-1, no cenário 3')
D.P.inv = 1e9; step(150); winA(60)
ok(D.S.won && D.S.stars === 3 && D.S.res.mission_reward.xp === 100 && D.S.res.mission_reward.moedas === 50, '3-1: 60 caças, 3 estrelas, 100 XP + 50 moedas')
toBase(); start(3, 1); ok(D.S.mid === '3-2' && D.S.mis.def.nome === 'BASE', '3-2: defesa do acampamento começa')
leak(); ok(D.S.leaks === 1 && (!D.RAD || D.RAD.id !== 'C1-02'), '3-2: vazamento sem as falas da vila')
winD(10); ok(D.S.won && D.S.res.mission_reward.xp === 150 && D.S.res.mission_reward.moedas === 70, '3-2: 10 bombardeiros, 150 XP + 70 moedas')
toBase(); start(3, 2); ok(D.S.mid === '3-3' && D.S.stage === 3, '3-3: chefe no cenário 3'); winB()
ok(D.S.won && D.S.res.mission_reward.xp === 240 && D.S.res.mission_reward.moedas === 180 && D.story().done.includes(3) && D.pendingCards.includes('3B'), '3-3: 240 XP + 180 moedas, capítulo 3 concluído, cartão 3B na fila'); toBase()
ok(mode() === 'title' && cards.includes('3B'), 'cartão 3B aparece e volta à base')
// ---- capítulo 4 ----
D.SAVE.xp = 3300; toCap(4); ok(mode() === 'chapters', 'capítulo 4 bloqueado abaixo do nível 12')
D.SAVE.xp = 13000; toCap(4); ok(mode() === 'cap' && D.misOpen('4-1') && !D.misOpen('4-2'), 'nível 12: abre o capítulo 4, só a missão 4-1 liberada')
tapAt(...misBtn(0)); step(2); ok(mode() === 'card' && D.CARD.id === '4A', 'primeira vez no cap. 4: abre o cartão 4A')
tapAt(240, 300); step(1); tapAt(240, 300); step(2); ok(mode() === 'play' && D.S.mid === '4-1' && D.S.stage === 4, 'depois do cartão começa a 4-1, no cenário 4')
D.P.inv = 1e9; step(150); winA(70)
ok(D.S.won && D.S.stars === 3 && D.S.res.mission_reward.xp === 120 && D.S.res.mission_reward.moedas === 60, '4-1: 70 caças, 3 estrelas, 120 XP + 60 moedas')
toBase(); start(4, 1); ok(D.S.mid === '4-2' && D.S.mis.def.nome === 'LINHA', '4-2: interceptar os suprimentos começa')
leak(); ok(D.S.leaks === 1 && (!D.RAD || D.RAD.id !== 'C1-02'), '4-2: vazamento sem as falas da vila')
winD(12); ok(D.S.won && D.S.res.mission_reward.xp === 180 && D.S.res.mission_reward.moedas === 85, '4-2: 12 bombardeiros, 180 XP + 85 moedas')
toBase(); start(4, 2); ok(D.S.mid === '4-3' && D.S.stage === 4, '4-3: chefe no cenário 4'); winB()
ok(D.S.won && D.S.res.mission_reward.xp === 280 && D.S.res.mission_reward.moedas === 210 && D.story().done.includes(4) && D.pendingCards.includes('4B'), '4-3: 280 XP + 210 moedas, capítulo 4 concluído, cartão 4B na fila'); toBase()
ok(mode() === 'title' && cards.includes('4B'), 'cartão 4B aparece e volta à base')
// ---- capítulo 5 ----
D.SAVE.xp = 41579; toCap(5); ok(mode() === 'chapters', 'capítulo 5 bloqueado abaixo do nível 16')
D.SAVE.xp = 48091; toCap(5); ok(mode() === 'cap' && D.misOpen('5-1') && !D.misOpen('5-2'), 'nível 16: abre o capítulo 5, só a missão 5-1 liberada')
tapAt(...misBtn(0)); step(2); ok(mode() === 'card' && D.CARD.id === '5A', 'primeira vez no cap. 5: abre o cartão 5A')
tapAt(240, 300); step(1); tapAt(240, 300); step(2); ok(mode() === 'play' && D.S.mid === '5-1' && D.S.stage === 5, 'depois do cartão começa a 5-1, no cenário 5')
D.P.inv = 1e9; step(150); winA(80)
ok(D.S.won && D.S.stars === 3 && D.S.res.mission_reward.xp === 140 && D.S.res.mission_reward.moedas === 70, '5-1: 80 caças, 3 estrelas, 140 XP + 70 moedas')
toBase(); start(5, 1); ok(D.S.mid === '5-2' && D.S.mis.def.nome === 'COMPORTAS', '5-2: defender as comportas começa')
winD(14); ok(D.S.won && D.S.res.mission_reward.xp === 210 && D.S.res.mission_reward.moedas === 100, '5-2: 14 bombardeiros, 210 XP + 100 moedas')
toBase(); start(5, 2); ok(D.S.mid === '5-3' && D.S.stage === 5, '5-3: chefe no cenário 5 (chefe 5)'); winB()
ok(D.S.won && D.S.res.mission_reward.xp === 320 && D.S.res.mission_reward.moedas === 240 && D.story().done.includes(5) && D.pendingCards.includes('5B'), '5-3: 320 XP + 240 moedas, capítulo 5 concluído, cartão 5B na fila'); toBase()
ok(mode() === 'title' && cards.includes('5B'), 'cartão 5B aparece e volta à base')
// ---- capítulo 6 ----
D.SAVE.xp = 70986; toCap(6); ok(mode() === 'chapters', 'capítulo 6 bloqueado abaixo do nível 20')
D.SAVE.xp = 79783; toCap(6); ok(mode() === 'cap' && D.misOpen('6-1') && !D.misOpen('6-2'), 'nível 20: abre o capítulo 6, só a missão 6-1 liberada')
tapAt(...misBtn(0)); step(2); ok(mode() === 'card' && D.CARD.id === '6A', 'primeira vez no cap. 6: abre o cartão 6A')
tapAt(240, 300); step(1); tapAt(240, 300); step(2); ok(mode() === 'play' && D.S.mid === '6-1' && D.S.stage === 6, 'depois do cartão começa a 6-1, no cenário 6')
D.P.inv = 1e9; step(150); winA(90)
ok(D.S.won && D.S.stars === 3 && D.S.res.mission_reward.xp === 160 && D.S.res.mission_reward.moedas === 80, '6-1: 90 caças, 3 estrelas, 160 XP + 80 moedas')
toBase(); start(6, 1); ok(D.S.mid === '6-2' && D.S.mis.def.nome === 'POSTO', '6-2: defender o posto avançado começa')
winD(16); ok(D.S.won && D.S.res.mission_reward.xp === 240 && D.S.res.mission_reward.moedas === 115, '6-2: 16 bombardeiros, 240 XP + 115 moedas')
toBase(); start(6, 2); ok(D.S.mid === '6-3' && D.S.stage === 6, '6-3: chefe no cenário 6 (chefe 6)'); winB()
ok(D.S.won && D.S.res.mission_reward.xp === 360 && D.S.res.mission_reward.moedas === 270 && D.story().done.includes(6) && D.pendingCards.includes('6B'), '6-3: 360 XP + 270 moedas, capítulo 6 concluído, cartão 6B na fila'); toBase()
ok(mode() === 'title' && cards.includes('6B'), 'cartão 6B aparece e volta à base')
// ---- capítulo 7 ----
D.SAVE.xp = 209337; toCap(7); ok(mode() === 'chapters', 'capítulo 7 bloqueado abaixo do nível 25')
D.SAVE.xp = 229978; toCap(7); ok(mode() === 'cap' && D.misOpen('7-1') && !D.misOpen('7-2'), 'nível 25: abre o capítulo 7, só a missão 7-1 liberada')
tapAt(...misBtn(0)); step(2); ok(mode() === 'card' && D.CARD.id === '7A', 'primeira vez no cap. 7: abre o cartão 7A')
tapAt(240, 300); step(1); tapAt(240, 300); step(2); ok(mode() === 'play' && D.S.mid === '7-1' && D.S.stage === 7, 'depois do cartão começa a 7-1, no cenário 7')
D.P.inv = 1e9; step(150); winA(100)
ok(D.S.won && D.S.stars === 3 && D.S.res.mission_reward.xp === 180 && D.S.res.mission_reward.moedas === 90, '7-1: 100 caças, 3 estrelas, 180 XP + 90 moedas')
toBase(); start(7, 1); ok(D.S.mid === '7-2' && D.S.mis.def.nome === 'ESQUADRILHA', '7-2: proteger a esquadrilha começa')
winD(18); ok(D.S.won && D.S.res.mission_reward.xp === 270 && D.S.res.mission_reward.moedas === 130, '7-2: 18 bombardeiros, 270 XP + 130 moedas')
toBase(); start(7, 2); ok(D.S.mid === '7-3' && D.S.stage === 7, '7-3: chefe final no cenário 7 (chefe 7)'); winB()
ok(D.S.won && D.S.res.mission_reward.xp === 450 && D.S.res.mission_reward.moedas === 350 && D.story().done.includes(7) && D.pendingCards.includes('7B'), '7-3: 450 XP + 350 moedas, capítulo 7 concluído, cartão 7B na fila'); toBase()
ok(mode() === 'title' && cards.includes('7B'), 'cartão 7B (final da campanha) aparece e volta à base')
// ---- modo infinito (parte 1: ondas) ----
for (let i = 0; i < 4 && mode() !== 'title'; i++) { tapAt(240, 814); step(2) }
tapAt(391, 320); step(2); tapAt(400, 442); step(2)
ok(mode() === 'play' && D.S.inf === true, 'Quadro de missões: MODO INFINITO começa uma partida infinita')
D.P.inv = 1e9; step(150); ok(D.S.wave === 1 && D.S.wq.b === 0 && !D.S.boss, 'depois da abertura, onda 1 só com caças')
step(60 * 3); ok(D.E.every((e) => e.k === 0) && D.S.boss == null, 'onda 1: só caças e nada de chefe fora de hora')
D.S.wq.f = 0; D.S.wq.b = 0; D.E.length = 0; step(3); ok(D.S.wbreak > 0, 'onda esvaziada: pausa antes da próxima (com drop garantido)')
ok(D.PU.some((p) => p.t === 'pile' || p.t === 'repair'), 'a pausa entrega um drop garantido')
step(60 * 4); ok(D.S.wave === 2, 'depois da pausa começa a onda 2')
D.S.wq.f = 0; D.S.wq.b = 0; D.E.length = 0; step(3); step(60 * 4); ok(D.S.wave === 3 && (D.S.wq.b >= 1 || D.E.some((e) => e.k === 1)), 'onda 3 já traz bombardeiro')
D.S.wave = 4; D.S.wq.f = 0; D.S.wq.b = 0; D.E.length = 0; step(3); step(60 * 4)
ok(D.S.wave === 5, 'onda 5 é a do chefe'); step(60 * 3); ok(D.S.boss && D.RAD && (D.RAD.id === 'G07' || D.RAD.id === 'G08'), 'o chefe entra na onda 5 (falas G07 e G08)')
D.kill(D.S.boss); step(60 * 7); ok(D.S.stage === 2 && D.S.bosses === 1, 'chefe derrotado: transição e cenário 2')
ok(D.waveComp(6).f < D.waveComp(7).f && D.waveComp(5).f === 6 && D.waveComp(32).f === D.waveComp(33).f && D.waveComp(2).f < D.waveComp(33).f, 'onda 6 é de respiro (30% menos) e a quantidade para de crescer na onda 30')
D.P.inv = 0; D.P.shield = 0; D.P.lives = 1; D.hurt(); step(3)
ok(mode() === 'over' && D.S.inf && D.S.wave >= 5 && D.SAVE.bestWave === D.S.wave && D.S.newBest === true, 'morreu: onda alcançada guardada como recorde ('+D.S.wave+')')
toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 0; D.P.shield = 0; D.P.lives = 1; step(150); D.hurt(); step(3)
ok(mode() === 'over' && !D.S.newBest, 'partida pior que o recorde: sem "novo recorde"')
// ---- modo infinito (parte 4: variedade e dificuldade adaptativa) ----
ok(D.waveComp(7).pair === 1 && D.waveComp(12).pair === 1 && D.waveComp(6).pair === 0 && D.waveComp(2).pair === 0 && D.waveComp(10).pair === 0, 'dupla de bombardeiros blindados nas ondas 7, 12, 17... (nunca na do chefe)')
ok(D.zigP(5) === 0 && D.zigP(10) > 0 && D.zigP(60) === 0.4, 'caças zigue-zague só a partir da onda 8, com chance limitada a 40%')
toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 0; D.P.shield = 0; D.P.lives = 5; step(150)
ok(D.S.inf && D.S.adapt === 1, 'partida infinita começa com dificuldade normal')
D.P.inv = 0; D.hurt(); ok(Math.abs(D.S.adapt - 0.85) < 1e-9, 'perdeu uma vida: dificuldade cai 15%'); D.P.inv = 0; D.hurt(); D.P.inv = 0; D.hurt(); D.P.inv = 0; D.hurt()
ok(D.S.adapt === 0.7, 'a queda para em 70% (piso)')
const finishWave = () => { D.S.wq.f = 0; D.S.wq.b = 0; D.S.wq.pair = 0; D.S.wq.boss = 0; D.E.length = 0; D.S.boss = null; step(3) }
D.S.hurtW = 0; D.S.cleanW = 0; finishWave(); step(60 * 4); ok(D.S.adapt === 0.7 && D.S.cleanW === 1, '1 onda sem dano: ainda não sobe')
D.S.wq.f = 0; D.S.wq.b = 0; D.S.wq.pair = 0; D.S.wq.boss = 0; D.E.length = 0; D.S.boss = null; D.P.inv = 5; step(3); step(60 * 4); finishWave()
ok(Math.abs(D.S.adapt - 0.8) < 1e-9, '2 ondas sem dano: dificuldade sobe 10% (' + D.S.adapt + ')')
const nz = D.E.length; D.E.length = 0; D.spawnForm(3, true); const zs = D.E.filter((e) => e.zig)
ok(zs.length === 3, 'formação zigue-zague com 3 caças'); step(120); ok(zs.every((e) => e.x >= 20 && e.x <= 460), 'zigue-zague fica dentro da tela')
D.E.length = 0; D.S.wave = 6; D.S.wq.f = 0; D.S.wq.b = 0; D.S.wq.pair = 0; D.S.wq.boss = 0; D.S.boss = null; D.P.inv = 9; step(3); step(60 * 4)
step(60 * 2); const el = D.E.filter((e) => e.elite)
ok(D.S.wave === 7 && el.length === 2 && el.every((e) => e.k === 1 && e.armor > 0.3), 'onda 7 traz dupla de bombardeiros blindados')
// ---- drone (parte 1: em campo) ----
const die = () => { D.P.inv = 0; D.P.shield = 0; D.P.lives = 1; D.hurt(); step(3) }
die(); D.SAVE.xp = 0; toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); step(10)
ok(D.P.drone === null, 'nível baixo: sem drone')
const xp0 = D.SAVE.xp; die(); D.SAVE.xp = 1e6; toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 9; step(60)
ok(D.P.drone && D.P.drone.t === 0, 'nível 7+: drone aparece em campo')
D.E.length = 0; D.PB.length = 0; D.P.x = 240; step(90); const dx0 = D.P.drone.x; ok(Math.abs(dx0 - 292) < 4, 'drone fica ao lado do avião (' + Math.round(dx0) + ')')
D.P.x = 460; step(90); ok(D.P.drone.x < 460 && D.P.drone.x <= 410, 'perto da borda direita o drone passa para o lado esquerdo')
D.P.x = 240; step(60); D.PB.length = 0; step(30); ok(D.PB.some((b) => Math.abs(b.x - D.P.drone.x) < 20 && b.d === D.P.pl.dmg * 0.5), 'drone atira (metade do dano do avião)')
// ---- drone (parte 2: posse e compra) ----
const toDrones = () => { die(); toBase(); tapAt(240, 120); step(2); tapAt(418, 31); step(2) }
D.SAVE.xp = 0; D.SAVE.coins = 5000; toDrones(); ok(mode() === 'drones', 'Hangar tem botão DRONES que abre a tela de drones')
tapAt(436, 340); step(2); tapAt(240, 668); step(2); tapAt(240, 668); step(2)
ok(!D.SAVE.drones.includes('raro') && D.SAVE.coins === 5000, 'nível baixo: compra do drone recusada')
D.SAVE.xp = 1e6; tapAt(240, 668); step(2); ok(!D.SAVE.drones.includes('raro'), 'nível 7: primeiro toque só pede confirmação')
tapAt(240, 668); step(2); ok(D.SAVE.drones.includes('raro') && D.SAVE.coins === 3000 && D.SAVE.selDrone === 'raro', 'segundo toque compra o drone raro (2000) e já o coloca em uso')
tapAt(240, 668); step(2); ok(D.SAVE.coins === 3000, 'drone já possuído não cobra de novo')
tapAt(436, 340); step(2); tapAt(240, 668); step(2); tapAt(240, 668); step(2); ok(!D.SAVE.drones.includes('epico') && D.SAVE.coins === 3000, 'sem saldo suficiente: drone épico (10000) não é comprado')
tapAt(44, 340); step(2); tapAt(44, 340); step(2); tapAt(240, 668); step(2); ok(D.SAVE.selDrone === 'comum', 'voltar ao drone comum (grátis) funciona')
tapAt(436, 340); step(2); tapAt(240, 668); step(2); ok(D.SAVE.selDrone === 'raro', 'escolher o drone raro que já possui')
tapAt(240, 814); step(2); ok(mode() === 'hangar', 'botão voltar da tela de drones leva ao hangar')
tapAt(240, 814); step(2); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 9; step(30); ok(D.P.drone && D.P.drone.t === 1, 'na partida o drone usa o sprite do drone escolhido (raro)')
// ---- drone (parte 3: poder e equilíbrio) ----
const { dronePower, powerOf } = await import(U(SRC + '/economy.js'))
const pc = { dmg: 1, cd: 0.13, lives: 3 }
ok([[.5, .34], [.6, .3], [.75, .26], [1, .22]].map(([d, c]) => dronePower({ dmg: d, cd: c }, pc)).join() === '19,26,38,59', 'poder do drone cresce com a raridade (19, 26, 38, 59 num avião comum)')
ok(dronePower({ dmg: 1, cd: .22 }, { dmg: 2.2, cd: .1, lives: 5 }) > dronePower({ dmg: 1, cd: .22 }, pc), 'drone rende mais num avião mais forte')
step(150)
for (const [i, f, c] of [[0, .5, .34], [1, .6, .3], [2, .75, .26], [3, 1, .22]]) {
  D.P.drone.t = i; D.P.drone.cd = 0; D.E.length = 0; D.PB.length = 0; D.P.inv = 9; step(2)
  const b = D.PB.find((x) => Math.abs(x.x - D.P.drone.x) < 25 && x.vx === 0)
  ok(b && Math.abs(b.d - D.P.pl.dmg * f) < 1e-9 && Math.abs(D.P.drone.cd - c) < 0.03, 'drone ' + i + ': dano ' + f + ' e cadência ' + c + ' s')
}
die(); D.SAVE.xp = xp0; D.SAVE.coins = 0
// ---- chefes: biblioteca de padrões, fases e chefe 2 ----
die(); toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 1e9; D.P.lives = 5; step(150)
D.S.wq = { f: 0, b: 0, boss: 0, pair: 0 }; D.E.length = 0
const dummy = (x = 300, y = 200) => { const e = D.addE(0, x, y); e.hp = e.max = 1e9; e.cd = 1e9; e.vy = 0; e.vx = 0; return e }
let dm = dummy(); D.EB.length = 0; D.pWall(dm, 200, 240, 100)
ok(D.EB.length === 11 && D.EB.every((b) => Math.abs(b.x - 240) > 50), 'cortina de tiros tem uma brecha de 100 px onde o jogador passa')
D.EB.length = 0; D.pSpiral(dm, 4, 0.1, 150, 0.5, 2); step(1); const n0 = D.EB.length; step(40)
ok(n0 === 2 && D.EB.length === 8, 'espiral com 2 braços solta 2 tiros a cada 0,1 s (' + D.EB.length + ' em 0,7 s)')
D.EB.length = 0; D.P.x = 100; D.P.y = 700; D.pBurst(dm, 3, 0.1, 200, [-30, 30]); step(1)
ok(D.EB.length === 2 && D.EB.every((b) => b.vx < 0 && b.vy > 0), 'rajada mirada: 2 canhões atiram na direção do jogador')
D.E.length = 0; D.EB.length = 0; D.pBurst(dm, 3, 0.1, 200, [0]); D.E.length = 0; step(30); ok(D.EB.length === 0, 'rajada para se o chefe morrer no meio')
D.P.x = 240; D.P.inv = 0; D.P.shield = 0; D.P.lives = 5; D.S.beams = []; D.pBeam(240, 0.5, 0.5); step(20); ok(D.P.lives === 5, 'laser: durante o aviso não machuca')
step(20); ok(D.P.lives === 4, 'laser: depois do aviso tira 1 vida'); D.P.inv = 1e9; step(60); ok(D.S.beams.length === 0, 'o laser some depois de acabar')
D.P.x = 100; D.P.inv = 1e9; D.E.length = 0; D.S.stage = 2; const hb = D.addE(2, 240, 200); D.S.boss = hb; hb.hy = 200; D.EB.length = 0; step(1)
ok(D.bsc() > 1, 'dificuldade dos chefes cresce com a fase (x' + D.bsc().toFixed(2) + ')')
let mxh = 0; for (let i = 0; i < 300; i++) { step(1); mxh = Math.max(mxh, D.EB.length) }
ok(mxh > 0 && D.S.boss === hb && !hb.dash, 'chefe 2, fase 1: atira rajadas e leques')
hb.hp = hb.max * 0.4; step(2); ok(hb.ph0 === 1, 'abaixo de 50% de vida o chefe 2 entra na fase 2')
hb.dn = 0; step(2); ok(hb.dash && hb.dash.warn > 0.5, 'fase 2: investida começa com aviso')
const ax = hb.dash.x; const x0 = hb.x; step(30); ok(hb.dash && Math.abs(hb.x - x0) < 60, 'durante o aviso o chefe quase não se move'); D.EB.length = 0
for (let i = 0; i < 120 && hb.dash; i++) step(1)
ok(!hb.dash && Math.abs(hb.x - ax) < 3, 'depois do aviso o chefe corta até onde o jogador estava'); step(20); ok(D.EB.length > 0, 'e atira uma rajada ao chegar')
D.E.length = 0; D.S.boss = null; D.S.stage = 1
// ---- chefes 2 a 7: sprites ----
{ D.E.length = 0; const st = D.S.stage; const hy = []; for (const s of [1, 2, 3, 4, 5, 6, 7, 8]) { D.S.stage = s; const b = D.addE(2, 240, -120); hy.push(Math.round(b.hy)); D.E.length = 0 } D.S.stage = st
  ok(hy[0] === 165 && hy[1] === 216 && hy.slice(1, 7).every((h) => h > 165 && h < 230) && hy[7] === hy[0], 'cada chefe para numa altura que cabe a sprite (' + hy.join(',') + '); o 8º volta ao chefe 1') }
// ---- chefe 3 (Aranha) ----
{ D.E.length = 0; D.EB.length = 0; D.P.x = 100; D.P.inv = 1e9; D.S.stage = 3; const sb = D.addE(2, 240, 200); D.S.boss = sb; sb.hy = 200
  let mx0 = 0; for (let i = 0; i < 480; i++) { step(1); mx0 = Math.max(mx0, D.EB.length) }
  ok(mx0 > 15 && D.S.boss === sb && !sb.dash, 'chefe 3, fase 1: solta espirais, leques e anéis (pico de ' + mx0 + ' tiros na tela)')
  sb.hp = sb.max * 0.4; step(2); ok(sb.ph0 === 1, 'abaixo de 50% de vida a Aranha entra na fase 2')
  let mx1 = 0; for (let i = 0; i < 480; i++) { step(1); mx1 = Math.max(mx1, D.EB.length) }
  ok(mx1 > mx0, 'fase 2 é mais densa que a fase 1 (' + mx1 + ' contra ' + mx0 + ')')
  ok(sb.x > 100 && sb.x < 380, 'a Aranha balança de um lado para o outro sem sair da tela')
  D.E.length = 0; D.S.boss = null; D.S.stage = 1; D.EB.length = 0 }
// ---- chefe 4 (Artilharia) ----
{ D.E.length = 0; D.EB.length = 0; D.P.x = 100; D.P.y = 700; D.P.inv = 1e9; D.S.stage = 4; const gb = D.addE(2, 240, 200); D.S.boss = gb; gb.hy = 200
  let gap = 0, miss = 0, st4 = 0
  for (let i = 0; i < 900; i++) { step(1); const row = D.EB.filter((b) => b.vx === 0 && !b.m && Math.abs(b.vy - 150 * Math.min(1.3, D.bsc())) < 1).map((b) => b.x).sort((a, b) => a - b)
    if (row.length > 8 && !st4) { st4 = 1; let g = 0, prev = 0; for (const x of [...row, 480]) { g = Math.max(g, x - prev); prev = x } gap = g }
    miss = Math.max(miss, D.EB.filter((b) => b.m).length) }
  ok(st4 && gap >= 100, 'chefe 4: a cortina de tiros deixa uma brecha larga (' + Math.round(gap) + ' px)')
  ok(miss >= 4, 'chefe 4: lança mísseis dos dois lados (' + miss + ' ao mesmo tempo)')
  D.EB.length = 0; D.E.length = 0; const dm4 = D.addE(0, 100, 100); dm4.cd = 1e9; D.P.x = 400; D.P.y = 500; D.pMissile(dm4, 0, 95, 2.2); step(60)
  const ms = D.EB.find((b) => b.m); ok(ms && ms.vx > 20, 'míssil faz curva em direção ao jogador (vx=' + (ms && Math.round(ms.vx)) + ')')
  step(200); const ms2 = D.EB.find((b) => b.m); ok(!ms2 || ms2.hm <= 0, 'míssil perde o rastreio depois de 2,2 s')
  D.E.length = 0; D.S.boss = gb; D.E.push(gb); gb.hp = gb.max * 0.4; step(2); ok(gb.ph0 === 1, 'abaixo de 50% de vida a Artilharia entra na fase 2')
  D.E.length = 0; D.S.boss = null; D.S.stage = 1; D.EB.length = 0 }
// ---- chefe 5 (Orbital) ----
{ D.E.length = 0; D.EB.length = 0; D.S.beams = []; D.P.x = 100; D.P.y = 700; D.P.inv = 1e9; D.S.stage = 5
  const dm5 = D.addE(0, 240, 200); dm5.cd = 1e9; D.EB.length = 0; D.pRingGap(dm5, 36, 100, 0, 0.8)
  ok(D.EB.length >= 28 && D.EB.length <= 32 && D.EB.every((b) => Math.abs(Math.atan2(b.vy, b.vx)) > 0.39), 'anel de 36 tiros com brecha de 0,8 rad: ' + D.EB.length + ' tiros e nenhum dentro da brecha')
  D.E.length = 0; D.EB.length = 0; const ob = D.addE(2, 240, 200); D.S.boss = ob; ob.hy = 200
  let beams1 = 0, dbl = 0; for (let i = 0; i < 700; i++) { step(1); beams1 = Math.max(beams1, D.S.beams.length) }
  ok(!ob.ph0 && beams1 === 0, 'chefe 5, fase 1: só anéis com brecha e leques, sem laser')
  ob.hp = ob.max * 0.6; step(2); ok(ob.ph0 === 1, 'abaixo de 66% de vida: fase 2')
  for (let i = 0; i < 900; i++) { step(1); beams1 = Math.max(beams1, D.S.beams.length) }
  ok(beams1 === 1, 'fase 2: um laser por vez, com aviso')
  ob.hp = ob.max * 0.3; step(2); ok(ob.ph0 === 2, 'abaixo de 33% de vida: fase 3')
  for (let i = 0; i < 1200; i++) { step(1); dbl = Math.max(dbl, D.S.beams.length) }
  ok(dbl === 2, 'fase 3: dois lasers em sequência (um perto do jogador, outro do lado oposto)')
  const wb = D.S.beams.concat(); ok(wb.every((b) => b.x >= 50 && b.x <= 430), 'lasers sempre dentro da tela')
  D.E.length = 0; D.S.boss = null; D.S.stage = 1; D.EB.length = 0; D.S.beams = [] }
// ---- chefe 6 (Torres) ----
{ D.E.length = 0; D.EB.length = 0; D.S.beams = []; D.P.x = 240; D.P.y = 760; D.P.inv = 1e9; D.P.pl = Object.assign({}, D.P.pl, { cd: 1e9 }); D.P.cd = 1e9; D.S.stage = 6
  const tb = D.addE(2, 240, 200); D.S.boss = tb; tb.hy = 200
  let f0 = 0, srcs = new Set(), mx = 0
  for (let i = 0; i < 900; i++) { step(1); f0 = Math.max(f0, D.E.filter((x) => x.k === 0).length); mx = Math.max(mx, D.EB.length) }
  ok(f0 >= 2 && f0 <= 4, 'chefe 6, fase 1: chama 2 caças de apoio por vez, no máximo 4 na tela (' + f0 + ')')
  tb.hp = tb.max * 0.4; step(2); ok(tb.ph0 === 1, 'abaixo de 50% de vida as Torres entram na fase 2')
  D.E.length = 0; D.E.push(tb); let f1 = 0, mx1 = 0
  for (let i = 0; i < 900; i++) { step(1); f1 = Math.max(f1, D.E.filter((x) => x.k === 0).length); mx1 = Math.max(mx1, D.EB.length) }
  ok(f1 >= 3 && f1 <= 4, 'fase 2: chama 3 caças de apoio por vez (' + f1 + ')')
  ok(mx1 > mx, 'fase 2 é mais densa (' + mx1 + ' contra ' + mx + ' tiros)')
  D.E.length = 0; D.S.boss = null; D.S.stage = 1; D.EB.length = 0 }
// ---- chefe 7 (final) ----
{ D.E.length = 0; D.EB.length = 0; D.S.beams = []; D.P.x = 240; D.P.y = 760; D.P.inv = 1e9; D.S.stage = 7
  D.EB.push({ x: 100, y: 100, vx: 100, vy: 0, w: 1, cl: 1 }); step(30); const cb = D.EB[0]
  ok(cb && cb.vy > 20 && cb.vx < 100, 'tiro em curva: a direção gira com o tempo'); step(120); const a1 = Math.atan2(cb.vy, cb.vx); step(20); ok(Math.abs(Math.atan2(cb.vy, cb.vx) - a1) < 1e-6, 'e depois de 1,6 s segue reto')
  D.EB.length = 0; const fb = D.addE(2, 240, 200); D.S.boss = fb; fb.hy = 200
  const seen = (n) => { const s = new Set(); let bm = 0; for (let i = 0; i < n; i++) { step(1); if (fb.atk) s.add(fb.atk); bm = Math.max(bm, D.S.beams.length) } return [s, bm] }
  let [s0] = seen(700); ok(!fb.ph0 && s0.has('curve') && s0.has('ring') && !s0.has('wall') && !s0.has('beam'), 'chefe 7, fase 1: tiros em curva e anéis com brecha (' + [...s0] + ')')
  fb.hp = fb.max * 0.6; step(2); fb.atk = null; let [s1] = seen(1200); ok(fb.ph0 === 1 && s1.has('wall') && s1.has('burst') && !s1.has('beam'), 'fase 2: soma cortinas e rajadas (' + [...s1] + ')')
  fb.hp = fb.max * 0.35; step(2); fb.atk = null; let [s2, b2] = seen(1500); ok(fb.ph0 === 2 && s2.has('beam') && s2.has('spiral') && b2 === 1, 'fase 3: soma laser e espiral (' + [...s2] + ')')
  fb.hp = fb.max * 0.2; step(2); fb.atk = null; ok(fb.ph0 === 3, 'abaixo de 25% de vida: fúria'); let [s3, b3] = seen(1800); ok(s3.has('beam') && b3 === 2, 'fúria: dois lasers em sequência')
  D.E.length = 0; D.S.boss = null; D.S.stage = 1; D.EB.length = 0; D.S.beams = [] }
// ---- recompensa diária (parte 2: tela) ----
{ die(); toBase(); ok(mode() === 'title', 'convidado: base abre normalmente, sem quadro de recompensa'); tapAt(398, 62); step(2); ok(mode() === 'title', 'convidado: botão DIÁRIA só avisa para entrar na conta')
  const dias = [{ dia: 1, moedas: 200 }, { dia: 2, xp: 150 }, { dia: 3, moedas: 400 }, { dia: 4, xp: 300 }, { dia: 5, moedas: 700 }, { dia: 6, xp: 500 }, { dia: 7, moedas: 1200, xp: 800 }]
  let claims = 0
  globalThis.__claimImpl = async () => { claims++; const d = globalThis.__cloud.state.daily; if (!d.can_claim) return { error: 'already_claimed' }; const r = { dia: d.next_day, moedas: 400, xp: 0, level_up: true, level_after: 11, next_day: d.next_day + 1 }; d.can_claim = false; d.next_day++; return r }
  globalThis.__cloud.user = { id: 'x' }; globalThis.__cloud.state = { xp: 5000, level: 10, coins: 100, selected: 'comum', owned: ['comum'], drones: ['comum'], selected_drone: 'comum', best: {}, story: { claimed: [], seen: [], done: [], since: 0, stars: {} }, daily: { next_day: 3, can_claim: true, dias } }
  step(3); ok(mode() === 'daily', 'logado com prêmio disponível: o quadro abre sozinho')
  tapAt(240, 580); step(2); await new Promise((r) => setTimeout(r, 5)); step(2)
  ok(claims === 1 && globalThis.__cloud.state.daily.next_day === 4 && !globalThis.__cloud.state.daily.can_claim, 'tocar em COLETAR paga o prêmio e avança o calendário')
  tapAt(240, 580); step(2); await new Promise((r) => setTimeout(r, 5)); ok(claims === 1, 'depois de coletar, o botão fica bloqueado (sem segunda coleta)')
  tapAt(240, 814); step(2); ok(mode() === 'levelup', 'subiu de nível com o prêmio: mostra a tela de nível ao sair'); tapAt(240, 300); step(3)
  ok(mode() === 'title', 'volta para a base'); step(5); ok(mode() === 'title', 'o quadro não reabre sozinho na mesma sessão')
  globalThis.__cloud.state.daily.can_claim = true; tapAt(398, 62); step(2); ok(mode() === 'daily', 'botão DIÁRIA da base abre o quadro'); 
  // baú da semana
  let wk = 0; globalThis.__weeklyImpl = async () => { wk++; const w = globalThis.__cloud.state.weekly; if (w.claimed || w.count < w.need) return { error: 'not_ready' }; w.claimed = true; return { moedas: 1500, xp: 600, level_up: false } }
  globalThis.__cloud.state.weekly = { count: 3, need: 5, claimed: false, moedas: 1500, xp: 600 }; step(2)
  tapAt(384, 740); step(2); await new Promise((r) => setTimeout(r, 5)); ok(wk === 0 && mode() === 'daily', 'baú da semana: com 3 de 5 dias o botão está bloqueado')
  globalThis.__cloud.state.weekly.count = 5; step(2); tapAt(384, 740); step(2); await new Promise((r) => setTimeout(r, 5)); step(2)
  ok(wk === 1 && globalThis.__cloud.state.weekly.claimed, 'com 5 dias, ABRIR paga o baú da semana')
  tapAt(384, 740); step(2); await new Promise((r) => setTimeout(r, 5)); ok(wk === 1, 'o baú não abre duas vezes')
  globalThis.__cloud.state.weekly = null; step(2); ok(mode() === 'daily', 'sem dados da semana a tela continua funcionando')
  tapAt(240, 814); step(2)
  globalThis.__weeklyImpl = null
  globalThis.__cloud.user = null; globalThis.__cloud.state = null; globalThis.__claimImpl = null }
// ---- habilidade: Esquadrão de apoio ----
{ die(); D.SAVE.xp = 0; toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 1e9; step(150); D.S.wq = { f: 0, b: 0, boss: 0, pair: 0 }; D.E.length = 0
  D.P.energy = 100; ok(D.skillState(1) === 'locked', 'Esquadrão: bloqueado abaixo do nível 5'); D.useSkill(1); ok(!D.P.squad && D.P.energy === 100, 'bloqueado: não gasta energia')
  die(); D.SAVE.xp = 1e6; toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 1e9; step(150); D.S.wq = { f: 0, b: 0, boss: 0, pair: 0 }; D.E.length = 0
  D.P.energy = 100; D.P.x = 240; D.P.y = 700; ok(D.skillState(1) === 'ready', 'nível 5+ com energia: pronto'); D.useSkill(1)
  ok(D.P.squad && D.P.squad.w.length === 2 && D.P.energy === 45, 'usar o Esquadrão gasta 55 de energia e chama 2 aliados')
  ok(D.skillState(1) === 'cd', 'enquanto está ativo, não dá para usar de novo'); D.PB.length = 0; step(90)
  const al = D.P.squad.w; ok(al.every((a) => a.y < 800 && Math.abs(Math.abs(a.x - D.P.x) - 90) < 6), 'aliados entram pela base e ficam 90 px ao lado do avião')
  D.PB.length = 0; step(30); const dmgA = D.P.pl.dmg * 0.6; ok(D.PB.filter((b) => Math.abs(b.d - dmgA) < 1e-9 && b.vx === 0 && Math.abs(Math.abs(b.x - D.P.x) - 90) < 12).length >= 4, 'os dois aliados atiram a 60% do dano do avião')
  D.EB.length = 0; step(60 * 9); ok(D.P.squad === null, 'depois de 8 s o esquadrão sai de cena')
  ok(D.skillState(1) !== 'ready' || D.P.energy >= 55, 'estado do botão consistente depois do uso')
  D.P.scd[1] = 0; D.P.energy = 100; D.useSkill(1); ok(D.P.squad && D.P.energy === 45, 'pode chamar de novo quando a recarga termina'); D.P.squad = null }
// ---- habilidade: Pulso EMP ----
{ die(); D.SAVE.xp = 0; toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 1e9; step(150); D.S.wq = { f: 0, b: 0, boss: 0, pair: 0 }; D.E.length = 0
  D.P.energy = 100; ok(D.skillState(2) === 'locked', 'Pulso EMP: bloqueado abaixo do nível 10'); D.useSkill(2); ok(D.P.energy === 100, 'bloqueado: não gasta energia')
  die(); D.SAVE.xp = 1e6; toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 1e9; step(150); D.S.wq = { f: 0, b: 0, boss: 0, pair: 0 }; D.E.length = 0
  D.P.cd = 1e9; D.P.x = 240; D.P.y = 700; D.P.energy = 100
  const ef = D.addE(0, 100, 150), eb = D.addE(1, 380, 120); ef.cd = 1e9; eb.cd = 1e9; D.EB.length = 0; for (let i = 0; i < 20; i++) D.EB.push({ x: 20 * i, y: 300, vx: 0, vy: 50 })
  D.useSkill(2); ok(D.P.energy === 40 && D.EB.length === 0, 'EMP gasta 60 de energia e apaga todos os tiros inimigos')
  const y0 = [ef.y, eb.y]; step(120); ok(ef.y === y0[0] && eb.y === y0[1] && ef.stun > 0, 'caças e bombardeiros ficam congelados por 2,5 s')
  step(60 * 2); ok(ef.y > y0[0] + 5, 'depois de 2,5 s voltam a se mexer')
  D.E.length = 0; D.S.stage = 2; const bo = D.addE(2, 240, 200); D.S.boss = bo; bo.hy = 200; D.S.beams = [{ x: 100, t: 0, dur: 5, w: 30 }]; D.S.bq = [{ t: 5, fn: () => D.EB.push({ x: 1, y: 1, vx: 0, vy: 0 }) }]
  bo.dash = { x: 100, t: 0, warn: 1 }; bo.cd = 0; const hp0 = bo.hp; D.P.scd[2] = 0; D.P.energy = 100; D.useSkill(2)
  ok(D.S.beams.length === 0 && D.S.bq.length === 0 && !bo.dash && bo.cd >= 1.5 && Math.abs(bo.hp - (hp0 - bo.max * 0.02)) < 1e-6, 'em chefe: cancela laser, ataques e investida, atrasa o próximo ataque e causa 2% de dano')
  ok(!bo.stun, 'chefe não é congelado'); step(30); ok(D.S.emp && D.S.emp.t > 0, 'anel visual do pulso em expansão'); step(60); ok(!D.S.emp, 'anel some depois de 0,6 s')
  D.E.length = 0; D.S.boss = null; D.S.stage = 1; D.EB.length = 0; D.S.beams = [] }
// ---- habilidade: Tempo focado ----
{ die(); D.SAVE.xp = 0; toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 1e9; step(150); D.S.wq = { f: 0, b: 0, boss: 0, pair: 0 }; D.E.length = 0
  D.P.energy = 100; ok(D.skillState(3) === 'locked', 'Tempo focado: bloqueado abaixo do nível 15'); D.useSkill(3); ok(D.P.energy === 100 && !(D.P.slow > 0), 'bloqueado: não gasta energia')
  die(); D.SAVE.xp = 1e6; toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 1e9; step(150); D.S.wq = { f: 0, b: 0, boss: 0, pair: 0 }; D.E.length = 0
  D.P.cd = 1e9; D.P.x = 240; D.P.y = 700; D.P.energy = 100
  const f1 = D.addE(0, 100, 100); f1.cd = 1e9; f1.vx = 0; D.EB.length = 0; D.EB.push({ x: 300, y: 100, vx: 0, vy: 100 }); const yb = f1.y; step(60); const dN = f1.y - yb, bN = D.EB[0].y - 100
  D.E.length = 0; D.EB.length = 0; const f2 = D.addE(0, 100, 100); f2.cd = 1e9; f2.vx = 0; D.EB.push({ x: 300, y: 100, vx: 0, vy: 100 })
  D.useSkill(3); ok(D.P.energy === 50 && D.P.slow > 4.9 && D.skillState(3) === 'cd', 'Tempo focado: gasta 50 de energia, dura 5 s e o botão entra em recarga')
  const y2 = f2.y; step(60); const dS = f2.y - y2, bS = D.EB[0].y - 100
  ok(Math.abs(dS / dN - 0.4) < 0.05 && Math.abs(bS / bN - 0.4) < 0.05, 'inimigos e tiros inimigos a 40% da velocidade (' + (dS / dN).toFixed(2) + ' e ' + (bS / bN).toFixed(2) + ')')
  D.PB.length = 0; D.PB.push({ x: 50, y: 500, vx: 0, vy: -640, d: 1 }); step(30); ok(Math.abs(D.PB[0].y - (500 - 320)) < 12, 'os tiros do jogador continuam na velocidade normal')
  D.E.length = 0; D.S.stage = 2; const bo = D.addE(2, 240, 200); D.S.boss = bo; bo.hy = 200; bo.cd = 10; D.EB.length = 0; step(60); ok(Math.abs(bo.cd - 9.6) < 0.05, 'o relógio de ataque do chefe corre a 40%')
  step(60 * 5); ok(!(D.P.slow > 0), 'depois de 5 s o efeito termina'); D.E.length = 0; D.S.boss = null; D.S.stage = 1
  const f3 = D.addE(0, 100, 100); f3.cd = 1e9; f3.vx = 0; const y3 = f3.y; step(60); ok(Math.abs((f3.y - y3) / dN - 1) < 0.05, 'velocidade volta ao normal')
  D.E.length = 0; D.EB.length = 0 }
// ---- cristais: liberam no nível 10 e a entrega inicial ----
{ die(); toBase(); D.dailyAsked = true
  const mk = (lv, w) => ({ xp: 5000, level: lv, coins: 100, selected: 'comum', owned: ['comum'], drones: ['comum'], selected_drone: 'comum', best: {}, story: { claimed: [], seen: [], done: [], since: 0, stars: {} }, daily: { next_day: 1, can_claim: false, dias: [] }, crystals: { inv: [], slots: {}, pity: {}, welcome: w, cfg: null } })
  let wc = 0; globalThis.__welcomeImpl = async () => { wc++; globalThis.__cloud.state.crystals.welcome = true; return { raridade: 'incomum', por_cor: 1 } }
  globalThis.__cloud.user = { id: 'x' }; globalThis.__cloud.state = mk(7, false); step(3); ok(wc === 0, 'nível 7: a entrega de cristais ainda não é pedida')
  tapAt(93, 320); step(2); tapAt(240, 195); step(2); ok(mode() === 'mech', 'nível 7: o card Cristais da Mecânica avisa que libera no nível 10'); tapAt(240, 814); step(2); ok(mode() === 'title', 'BASE volta da Mecânica para a base')
  D.TEST.lv = 10; tapAt(93, 320); step(2); tapAt(240, 195); step(2); ok(mode() === 'cristais', 'nível simulado 10 (modo teste) libera a tela'); tapAt(240, 814); step(2); D.TEST.lv = 0
  globalThis.__cloud.state = mk(10, false); step(3); await new Promise((r) => setTimeout(r, 5)); ok(wc === 1, 'nível 10 sem entrega: o jogo pede os primeiros cristais ao servidor, uma vez')
  step(30); ok(wc === 1, 'não repete o pedido na mesma sessão')
  tapAt(93, 320); step(2); tapAt(240, 195); step(2); ok(mode() === 'cristais', 'nível 10: botão CRISTAIS abre a tela'); tapAt(240, 814); step(2)
  globalThis.__welcomeImpl = null; globalThis.__cloud.user = null; globalThis.__cloud.state = null }
// ---- cristais: efeitos nas partidas e no Power ----
{ die(); toBase(); D.dailyAsked = true
  const mk = (slots, lv = 12) => ({ xp: 9000, level: lv, coins: 100, selected: 'comum', owned: ['comum'], drones: ['comum'], selected_drone: 'comum', best: {}, story: { claimed: [], seen: [], done: [], since: 0, stars: {} }, daily: { next_day: 1, can_claim: false, dias: [] }, crystals: { inv: [], slots, pity: {}, welcome: true, cfg: { bonus: { incomum: 0.02, raro: 0.04, epico: 0.07, lendario: 0.12 }, fusao: { incomum: { chance: 0.5, garantido: 4 }, raro: { chance: 0.35, garantido: 6 }, epico: { chance: 0.2, garantido: 10 } } } } })
  globalThis.__cloud.user = { id: 'x' }; globalThis.__submitImpl = () => Promise.resolve({})
  globalThis.__cloud.state = mk({}); D.start(); step(200); const pw0 = D.totalPower, base = { lives: D.P.lives, dm: D.P.fx.dm, sh: D.P.fx.sh, en: D.P.fx.en }; const pbd0 = Math.max(...D.PB.map((b) => b.d))
  ok(base.dm === 1 && base.sh === 1 && base.en === 1, 'sem cristais: nenhum bônus'); die()
  globalThis.__cloud.state = mk({ vermelho: 'lendario', azul: 'lendario', amarelo: 'epico' }); D.start(); step(200); const pw1 = D.totalPower
  ok(pw1 > pw0, 'o Power do jogador sobe com os cristais equipados (' + pw0 + ' → ' + pw1 + ')')
  ok(Math.abs(D.P.fx.dm - 1.12) < 1e-9 && Math.abs(D.P.fx.sh - 1.12) < 1e-9 && Math.abs(D.P.fx.en - 1.07) < 1e-9 && Math.abs(D.P.fx.cd - 0.93) < 1e-9, 'bônus lidos dos cristais equipados (vermelho 12%, azul 12%, amarelo 7%)')
  ok(D.P.lives === base.lives + 1 && D.P.maxL === base.lives + 1, 'azul lendário dá +1 vida na partida')
  const pbd1 = Math.max(...D.PB.map((b) => b.d)); ok(Math.abs(pbd1 / pbd0 - 1.12) < 1e-6, 'tiros saem 12% mais fortes com o vermelho lendário (' + pbd0 + ' → ' + pbd1 + ')')
  D.P.shield = 0; D.PU.push({ t: 'shield', x: D.P.x, y: D.P.y, vy: 0 }); step(5); ok(Math.abs(D.P.shield - 6 * 1.12) < 0.3, 'escudo dura 12% mais (' + D.P.shield.toFixed(2) + 's)')
  D.P.energy = 10; step(60); const gain = D.P.energy - 10; ok(gain > 1.5 * 1.07 * 0.9, 'energia recarrega mais rápido com o amarelo (' + gain.toFixed(2) + ' em 1s)')
  D.P.energy = 100; D.P.scd = [0, 0, 0, 0]; D.useSkill(0); ok(Math.abs(D.P.scd[0] - 2 * 0.93) < 1e-6, 'recarga da habilidade cai 7% com o amarelo (' + D.P.scd[0].toFixed(2) + 's)'); die()
  globalThis.__cloud.state = mk({ vermelho: 'lendario' }, 7); D.start(); step(5); ok(D.P.fx.dm === 1, 'abaixo do nível 10 os cristais não valem'); die()
  await new Promise((r) => setTimeout(r, 5)); step(5); toBase(); step(3); globalThis.__submitImpl = null; globalThis.__cloud.user = null; globalThis.__cloud.state = null }
// ---- cristais: roleta e fusão ----
{ die(); toBase(); tapAt(93, 320); step(2); tapAt(240, 195); step(2); ok(mode() === 'mech', 'convidado: o card Cristais só avisa para entrar na conta'); tapAt(240, 814); step(2)
  const calls = []; const S0 = () => globalThis.__cloud.state.crystals
  globalThis.__fuseImpl = async (c, r) => { calls.push(['fuse', c, r]); const inv = S0().inv, e = inv.find((i) => i.c === c && i.r === r); if (!e || e.q < 4) return { error: 'not_enough' }; e.q -= 4; const nx = { incomum: 'raro', raro: 'epico', epico: 'lendario' }[r]; inv.push({ c, r: nx, q: 1 }); return { sucesso: true, cor: c, de: r, para: nx, perdeu: 4, falhas: 0 } }
  globalThis.__equipImpl = async (c, r) => { calls.push(['equip', c, r]); S0().slots[c] = r; return { cor: c, raridade: r, trocou: true } }
  globalThis.__unequipImpl = async (c) => { calls.push(['unequip', c]); delete S0().slots[c]; return { cor: c } }
  globalThis.__cloud.user = { id: 'x' }; globalThis.__cloud.state = { xp: 5000, level: 10, coins: 100, selected: 'comum', owned: ['comum'], drones: ['comum'], selected_drone: 'comum', best: {}, story: { claimed: [], seen: [], done: [], since: 0, stars: {} }, daily: { next_day: 1, can_claim: false, dias: [] },
    crystals: { inv: [{ c: 'vermelho', r: 'incomum', q: 5 }, { c: 'vermelho', r: 'raro', q: 2 }, { c: 'azul', r: 'incomum', q: 1 }], slots: {}, pity: { incomum: 2 }, cfg: null } }
  D.dailyAsked = true; step(2); tapAt(93, 320); step(2); tapAt(240, 195); step(2); ok(mode() === 'cristais', 'logado: botão CRISTAIS abre a tela'); step(3)
  tapAt(70, 480); step(1); tapAt(70 + 110, 480); step(1); tapAt(70 + 220, 480); step(1); tapAt(352, 616); step(2); await new Promise((r) => setTimeout(r, 5)); ok(calls.length === 0, 'fundir sem 4 cristais não chama o servidor (épico, 0 cristais)')
  tapAt(70, 480); step(1); tapAt(352, 616); step(2); await new Promise((r) => setTimeout(r, 5)); step(2)
  ok(calls.length === 1 && calls[0].join() === 'fuse,vermelho,incomum', 'FUNDIR 4→1 pede ao servidor a fusão vermelho incomum')
  ok(S0().inv.find((i) => i.c === 'vermelho' && i.r === 'raro') && D.crR === 1, 'depois da fusão, a seleção vai para a nova raridade')
  tapAt(127, 616); step(2); await new Promise((r) => setTimeout(r, 5)); step(2); ok(calls[1].join() === 'equip,vermelho,raro' && S0().slots.vermelho === 'raro', 'EQUIPAR coloca o raro vermelho na roleta')
  tapAt(127, 616); step(2); await new Promise((r) => setTimeout(r, 5)); step(2); ok(calls[2].join() === 'unequip,vermelho' && !S0().slots.vermelho, 'com ele equipado, o botão vira RETIRAR e tira da roleta')
  tapAt(310, 222); step(1); ok(D.crC === 1, 'tocar num espaço da roleta seleciona a cor (azul)'); tapAt(70 + 330, 480); step(1); tapAt(127, 616); step(2); await new Promise((r) => setTimeout(r, 5)); ok(calls.length === 3, 'equipar cristal que você não tem não chama o servidor')
  tapAt(240, 814); step(2); ok(mode() === 'mech', 'BASE volta da tela de Cristais para a Mecânica'); tapAt(240, 814); step(2); ok(mode() === 'title', 'e da Mecânica para a base')
  globalThis.__fuseImpl = globalThis.__equipImpl = globalThis.__unequipImpl = null; globalThis.__cloud.user = null; globalThis.__cloud.state = null }
// ---- modo teste (?teste=1) ----
{ die(); D.SAVE.xp = 0; toBase(); ok(D.TEST.on, 'modo teste ligado pela página'); tapAt(40, 20); step(2); ok(mode() === 'teste', 'botão TESTE da base abre o painel')
  tapAt(385, 136); step(1); tapAt(385, 136); step(1); ok(D.TEST.lv === 2, 'botão + sobe o nível simulado'); tapAt(255, 136); step(1); ok(D.TEST.lv === 1, 'botão − desce'); tapAt(20 + 3 * 110 + 50, 190); step(1); ok(D.TEST.lv === 15, 'atalho 15 define o nível simulado')
  tapAt(20 + 110 + 50, 190); tapAt(20 + 50, 190); tapAt(20 + 330 + 50, 190); step(1); ok(D.TEST.lv === 15, 'toque fora dos atalhos não muda')
  tapAt(100, 250); tapAt(350, 250); tapAt(240, 309); tapAt(240, 309); step(1); ok(D.TEST.inf && D.TEST.god && D.TEST.ph === 2, 'alternadores de energia, invencível e fase do chefe')
  let sent = 0; globalThis.__submitImpl = () => { sent++; return Promise.resolve({}) }; globalThis.__cloud.user = { id: 'x' }; globalThis.__cloud.state = { xp: 0, level: 1, coins: 0, selected: 'comum', owned: ['comum'], drones: ['comum'], selected_drone: 'comum', best: {}, story: { claimed: [], seen: [], done: [], since: 0, stars: {} }, daily: { next_day: 1, can_claim: false, dias: [] } }
  tapAt(20 + 2 * 110 + 50, 396); step(2); ok(mode() === 'play' && D.S.test && D.S.boss && D.S.stage === 3 && D.S.boss.k === 2, 'botão Chefe 3 começa a luta direto no cenário 3')
  ok(D.skillState(3) !== 'locked' && D.P.drone, 'nível simulado libera habilidades e drone mesmo na conta nível 1')
  ok(D.S.boss.hp <= D.S.boss.max * 0.5, 'começa já na fase pedida (limitada às fases do chefe) (vida ' + Math.round(D.S.boss.hp / D.S.boss.max * 100) + '%)')
  step(60 * 5); ok(D.S.boss.ph0 === 1, 'a fase 2 do chefe 3 começa de fato quando ele chega na posição'); D.P.energy = 3; step(5); ok(D.P.energy === 100, 'energia infinita ligada'); D.P.inv = 0; step(2); ok(D.P.inv > 0, 'invencível mantém a proteção ligada')
  D.TEST.god = false; D.P.inv = 0; D.P.shield = 0; D.P.lives = 1; D.hurt(); step(3); ok(mode() === 'over' && D.S.res && sent === 0, 'perder no modo teste não envia nada ao servidor')
  tapAt(240, 300); step(3); globalThis.__cloud.user = null; globalThis.__cloud.state = null; globalThis.__submitImpl = null
  D.TEST.lv = 0; D.TEST.inf = false; D.TEST.god = false; D.TEST.ph = 0 }
// ---- modo infinito (parte 3: marcos) ----
let sent = null
globalThis.__submitImpl = (...a) => { sent = a; return Promise.resolve({ xp_earned: 5, coins_earned: 3, xp_total: 999, level_before: 3, level_after: 3, level_up: false, cap_hit: false, new_best: true, best_wave: 12, marcos: [{ onda: 10, xp: 60, moedas: 40 }], marcos_hoje: ['10'] }) }
globalThis.__cloud.user = { id: 'x' }; globalThis.__cloud.state = { xp: 999, coins: 10, best: { infinito: 3 } }
toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 0; D.P.shield = 0; D.P.lives = 1; step(150); D.hurt(); step(3)
await new Promise((r) => setTimeout(r, 5)); step(60)
ok(mode() === 'over' && sent && sent[0] === 'infinito' && D.S.res && D.S.res.marcos.length === 1 && D.S.sync === 'ok' && D.S.newBest === true, 'logado: marcos do servidor chegam na tela de fim sem erro')
globalThis.__cloud.user = null; globalThis.__cloud.state = null
// ---- missões diárias (tela) ----
{ die(); toBase(); const C = globalThis.__cloud
  C.user = { id: 'u' }; C.state = { level: 8, coins: 100, xp: 0, daily: null, weekly: null }
  C.dm = { dia: '2026-12-31', bonus: { moedas: 300 }, bonus_claimed: false, slots: [
    { tipo: 'caca', dif: 'facil', alvo: 56, prog: 20, claimed: false, texto: 'Derrube 56 caças', rec: { moedas: 186 } },
    { tipo: 'historia', dif: 'media', alvo: 1, prog: 1, claimed: false, texto: 'Vença 1 missão da história', rec: { xp: 310 } },
    { tipo: 'onda', dif: 'dificil', alvo: 12, prog: 4, claimed: false, texto: 'Chegue à onda 12 no modo infinito', rec: { moedas: 496 } }] }
  const pay = []; globalThis.__dmImpl = async (i) => { pay.push(i); const s = C.dm.slots[i]; if (s.claimed) return { error: 'already_claimed' }; if (s.prog < s.alvo) return { error: 'not_ready' }; s.claimed = true; return { moedas: s.rec.moedas || 0, xp: s.rec.xp || 0, level_up: false } }
  let bon = 0; globalThis.__dmBonusImpl = async () => { bon++; C.dm.bonus_claimed = true; return { moedas: 300, cristal: { cor: 'azul', raridade: 'incomum', qtd: 1 } } }
  step(2); ok(D.dmReady(), 'missão cumprida e não coletada acende a bolinha na base')
  tapAt(391, 320); step(2); ok(mode() === 'missions', 'missões diárias: quadro de missões abre'); tapAt(240, 522); step(2); ok(mode() === 'dmis', 'card MISSÕES DIÁRIAS abre a tela'); ok(D.SCENES.includes('dmis'), 'a tela de missões diárias é desenhada como tela de menu (não como partida)')
  const w = () => new Promise((r) => setTimeout(r, 5))
  tapAt(395, 210); step(2); await w(); ok(pay.length === 0 && mode() !== 'dmis', 'missão pela metade: o botão vira JOGAR e leva ao jogo, sem pagar'); die(); await new Promise((r) => setTimeout(r, 5)); toBase(); tapAt(391, 320); step(2); tapAt(240, 522); step(2); ok(mode() === 'dmis', 'volta para a tela de missões diárias')
  tapAt(395, 342); step(2); await w(); step(2); ok(pay.length === 1 && pay[0] === 1 && C.dm.slots[1].claimed, 'coleta só a missão que escolheu (a média)')
  tapAt(395, 342); step(2); await w(); ok(pay.length === 1, 'não coleta a mesma missão duas vezes')
  tapAt(240, 620); step(2); await w(); ok(bon === 0, 'bônus bloqueado com 1 de 3 coletadas')
  C.dm.slots[0].prog = 56; C.dm.slots[2].prog = 12; step(2); tapAt(395, 210); step(2); await w(); tapAt(395, 474); step(2); await w(); step(2)
  ok(pay.length === 3 && C.dm.slots.every((x) => x.claimed), 'coleta as outras duas separadamente'); ok(!D.dmReady() === false, 'com as 3 coletadas, o bônus ainda pede coleta')
  tapAt(240, 620); step(2); await w(); step(2); ok(bon === 1 && C.dm.bonus_claimed, 'bônus das 3 missões coletado'); tapAt(240, 620); step(2); await w(); ok(bon === 1, 'bônus não coleta duas vezes'); ok(!D.dmReady(), 'tudo coletado: bolinha apagada')
  tapAt(240, 814); step(2); ok(mode() === 'missions', 'VOLTAR da tela de missões diárias vai ao quadro de missões')
  C.dm = null; tapAt(240, 522); step(2); ok(mode() === 'dmis', 'sem dados carregados a tela abre sem quebrar'); step(3); tapAt(240, 814); step(2)
  globalThis.__dmImpl = null; globalThis.__dmBonusImpl = null; C.dm = null; C.user = null; C.state = null; toBase() }
// ---- missões diárias: aviso no fim da partida ----
{ die(); toBase(); const C = globalThis.__cloud; C.user = { id: 'u' }; C.state = { level: 8, coins: 0, xp: 0, daily: null, weekly: null }
  C.dm = { bonus: { moedas: 300 }, bonus_claimed: false, slots: [{ tipo: 'caca', dif: 'facil', alvo: 5, prog: 2, claimed: false, texto: 'x', rec: {} }, { tipo: 'chefes', dif: 'dificil', alvo: 9, prog: 0, claimed: false, texto: 'y', rec: {} }] }
  globalThis.__submitImpl = async () => { C.dm.slots[0].prog = 5; return { xp_earned: 10, coins_earned: 5 } }
  tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 0; D.P.shield = 0; D.P.lives = 1; step(150); D.hurt(); step(3)
  await new Promise((r) => setTimeout(r, 5)); step(60)
  ok(mode() === 'over' && D.S.sync === 'ok' && D.S.dm0 && D.S.dm0[0] === false && C.dm.slots[0].prog >= C.dm.slots[0].alvo, 'fim de partida: missão diária recém-cumprida é detectada')
  globalThis.__submitImpl = null; C.dm = null; C.user = null; C.state = null; toBase() }
// ---- pausa e abortar ----
{ die(); toBase(); tapAt(391, 320); step(2); tapAt(400, 442); step(2); D.P.inv = 1e9; step(150); ok(mode() === 'play', 'pausa: partida infinita em andamento')
  const t0 = D.S.t; tapAt(282, 24); step(30); ok(D.paused() === 1 && D.S.t === t0, 'botão de pausa congela a partida')
  const px = D.P.x; tapAt(240, 600); step(5); ok(D.paused() === 1 && D.P.x === px, 'toque fora dos botões, pausado, não move nem solta nada')
  tapAt(240, 406); step(5); ok(D.paused() === 0, 'CONTINUAR retoma'); step(30); ok(D.S.t > t0, 'a partida volta a andar depois de continuar')
  tapAt(322, 24); step(3); ok(D.paused() === 2, 'botão abortar pede confirmação (e pausa o jogo)'); tapAt(240, 496); step(3); ok(D.paused() === 0 && mode() === 'play', 'VOLTAR AO JOGO cancela o aborto')
  L.window.keydown.forEach((f) => f({ key: 'p', preventDefault() {}, target: null })); step(3); ok(D.paused() === 1, 'tecla P pausa'); L.window.keydown.forEach((f) => f({ key: 'p', preventDefault() {}, target: null })); step(3); ok(D.paused() === 0, 'tecla P retoma')
  tapAt(282, 24); step(3); tapAt(240, 476); step(3); ok(D.paused() === 2, 'ABORTAR PARTIDA no menu de pausa abre a confirmação'); tapAt(240, 426); step(3)
  ok(mode() === 'over' && D.S.abort === true && D.S.won === false, 'SIM, ABORTAR termina a partida como derrota abortada'); toBase() }
// ---- puzzle (motor do tabuleiro) ----
{ die(); toBase(); tapAt(391, 320); step(2); ok(mode() === 'missions', 'puzzle: quadro de missões'); tapAt(240, 606); step(2); ok(mode() === 'puzzle' && D.PZ() === null, 'card PUZZLE abre a lista de fases')
  ok(D.SCENES.includes('puzzle'), 'puzzle é desenhado como tela de menu'); tapAt(240, 170); step(2); ok(D.PZ() && D.PZ().li === 0, 'toque na fase 1 inicia o tabuleiro'); step(200)
  ok(D.PZ().ph === 'idle' && !D.pzFind().size && D.pzHasMove(), 'tabuleiro gerado sem combinações prontas e com jogada possível')
  const cx = (c) => 37 + 29 + 58 * c, cy = (r) => 196 + 29 + 58 * r
  const setGrid = (row0, row1) => { const P = D.PZ(); P.ph = 'idle'; P.sel = null; P.fl = []; P.g = Array.from({ length: 7 }, (_, r) => Array.from({ length: 7 }, (_, c) => ({ k: r === 0 ? row0[c] : r === 1 ? row1[c] : (r * 2 + c) % 4, x: c, y: r, vy: 0, s: 1, clr: 0 }))) }
  const R0 = [0, 1, 2, 2, 3, 0, 1], R1 = [1, 2, 3, 0, 2, 1, 2]
  setGrid(R0, R1); ok(!D.pzFind().size, 'tabuleiro de teste montado sem combinações')
  // jogada inválida volta sem gastar jogada
  setGrid(R0, R1); const P = D.PZ(); P.moves = 20; tapAt(cx(0), cy(6)); step(1); tapAt(cx(1), cy(6)); step(60)
  ok(P.moves === 20 && P.ph === 'idle' && P.g[6][0].k === (12 + 0) % 4 && P.g[6][1].k === (12 + 1) % 4, 'troca sem combinação volta ao lugar e não gasta jogada')
  // tocar em peça e depois em outra longe só muda a seleção
  tapAt(cx(0), cy(5)); step(1); tapAt(cx(4), cy(5)); step(5); ok(P.sel && P.sel[1] === 4 && P.moves === 20, 'tocar numa peça distante só troca a seleção')
  // jogada válida: vitória com a meta ajustada
  setGrid(R0, R1); P.moves = 20; P.L = { ...P.L, goals: [{ k: 2, n: 3 }] }; P.got = [0]
  tapAt(cx(4), cy(0)); step(1); tapAt(cx(4), cy(1)); step(3); ok(P.ph === 'swap' && P.moves === 20, 'troca válida anima primeiro')
  step(400); ok(P.moves === 19 && P.got[0] >= 3, 'combinação de 3 gasta 1 jogada e conta na meta'); ok(P.ph === 'end' && P.res === 'win', 'meta cumprida encerra a fase com vitória')
  tapAt(240, 497); step(3); ok(D.PZ() && D.PZ().li === 1 && D.PZ().ph !== 'end', 'PRÓXIMA FASE inicia a fase 2'); step(200)
  // derrota: acabar as jogadas sem cumprir a meta
  const P2 = D.PZ(); setGrid(R0, R1); P2.moves = 1; P2.L = { ...P2.L, goals: [{ k: 1, n: 999 }] }; P2.got = [0]
  tapAt(cx(4), cy(0)); step(1); tapAt(cx(4), cy(1)); step(500); ok(P2.ph === 'end' && P2.res === 'lose' && P2.moves === 0, 'acabaram as jogadas sem a meta: derrota')
  tapAt(240, 497); step(3); ok(D.PZ() && D.PZ().li === 1 && D.PZ().moves === D.PZ().L.moves, 'TENTAR DE NOVO reinicia a mesma fase'); step(200)
  // deslizar (swipe) também troca
  const P3 = D.PZ(); setGrid(R0, R1); P3.moves = 20; P3.L = { ...P3.L, goals: [{ k: 1, n: 999 }] }; P3.got = [0]
  tapAt(cx(4), cy(0)); L.canvas.pointermove.forEach((f) => f({ clientX: cx(4), clientY: cy(0) + 30, pointerId: 1 })); step(400); ok(P3.moves === 19, 'deslizar a peça para baixo faz a troca')
  // embaralhar quando não há jogadas
  D.pzShuffle(); ok(!D.pzFind().size && D.pzHasMove(), 'embaralhar deixa o tabuleiro sem combinações e com jogada')
  tapAt(240, 814); step(2); ok(D.PZ() === null && mode() === 'puzzle', 'VOLTAR do tabuleiro leva à lista de fases'); tapAt(240, 814); step(2); ok(mode() === 'missions', 'VOLTAR da lista leva ao quadro de missões'); toBase() }
process.exit(process.exitCode || 0)
