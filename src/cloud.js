import { supabase } from './supabase.js'

// Estado da conta do jogador logado (vem do servidor; o jogo só lê e pede ações)
export const cloud = { user: null, state: null, dm: null }

export async function refresh() {
  if (!cloud.user) { cloud.state = null; cloud.dm = null; return null }
  const [{ data, error }, dm] = await Promise.all([supabase.rpc('get_my_state'), supabase.rpc('get_daily_missions')])
  if (!dm.error && dm.data) cloud.dm = dm.data
  if (error) { console.error(error); return cloud.state }
  cloud.state = data
  return data
}

// Envia o resultado da partida; o servidor valida e credita as moedas
export async function submitRun(mode, stage, durationSec, kills, bosses, coins, mission, wave) {
  const { data, error } = await supabase.rpc('submit_run', {
    p_mode: mode,
    p_stage: stage,
    p_duration: Math.round(durationSec),
    p_kills: kills,
    p_bosses: bosses,
    p_coins: Math.floor(coins),
    p_mission: mission || null,
    p_wave: wave || null,
  })
  if (error) { console.error(error); return { error: error.message || 'erro' } }
  await refresh()
  return data
}

export async function chooseCloudPlane(planeId) {
  const { error } = await supabase.rpc('select_plane', { p_plane_id: planeId })
  if (error) { console.error(error); return false }
  if (cloud.state) cloud.state.selected = planeId
  return true
}

// Compra de avião: o servidor confere saldo e posse, desconta as moedas e libera o avião
export async function buyCloudPlane(planeId) {
  const { data, error } = await supabase.rpc('buy_plane', { p_plane_id: planeId })
  if (error) { console.error(error); return { error: error.message || 'erro' } }
  await refresh()
  return data
}

// Drones: compra e escolha validadas pelo servidor
export async function buyCloudDrone(droneId) {
  const { data, error } = await supabase.rpc('buy_drone', { p_drone_id: droneId })
  if (error) { console.error(error); return { error: error.message || 'erro' } }
  await refresh()
  return data
}
export async function chooseCloudDrone(droneId) {
  const { error } = await supabase.rpc('select_drone', { p_drone_id: droneId })
  if (error) { console.error(error); return false }
  if (cloud.state) cloud.state.selected_drone = droneId
  return true
}

// Recompensa diária: o servidor confere a data (horário de Brasília) e paga o prêmio do dia
export async function claimCloudDaily() {
  const { data, error } = await supabase.rpc('claim_daily')
  if (error) { console.error(error); return { error: error.message || 'erro' } }
  await refresh()
  return data
}

// Baú da semana: abre com 5 dias de recompensa diária coletados (segunda a domingo)
export async function claimCloudWeekly() {
  const { data, error } = await supabase.rpc('claim_weekly')
  if (error) { console.error(error); return { error: error.message || 'erro' } }
  await refresh()
  return data
}

// Missões diárias: 3 por dia, cada uma resgatada separadamente; bônus ao resgatar as 3
export const claimCloudDailyMission = (slot) => crystalCall('claim_daily_mission', { p_slot: slot })
export const claimCloudDailyBonus = () => crystalCall('claim_daily_missions_bonus', {})

// Cristais: fusao 4 por 1 (sorteio no servidor), equipar e retirar da roleta
const crystalCall = async (fn, args) => {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) { console.error(error); return { error: error.message || 'erro' } }
  await refresh()
  return data
}
export const claimCloudCrystalWelcome = () => crystalCall('claim_crystal_welcome', {})
export const fuseCloudCrystal = (color, rarity) => crystalCall('fuse_crystals', { p_color: color, p_rarity: rarity })
export const equipCloudCrystal = (color, rarity) => crystalCall('equip_crystal', { p_color: color, p_rarity: rarity })
export const unequipCloudCrystal = (color) => crystalCall('unequip_crystal', { p_color: color })

// Progresso da história (cartões vistos, capítulos concluídos, freio das 3 partidas)
export async function saveStory(data) {
  const { error } = await supabase.rpc('save_story', { p_data: data })
  if (error) console.error(error)
}
