// API LAYER: the only file to edit when your backend is ready (plus API_URL in config.js).
import { API_URL } from './config.js'
const BASE = (API_URL || '').replace(/\/$/, '')
const TK = 'pb_token'
export const getToken = () => localStorage.getItem(TK)
export const setToken = (t) => (t ? localStorage.setItem(TK, t) : localStorage.removeItem(TK))
async function http(method, path, body) {
  const res = await fetch(BASE + path, { method,
    headers: { 'Content-Type': 'application/json', ...(getToken() && { Authorization: 'Bearer ' + getToken() }) },
    body: body ? JSON.stringify(body) : undefined })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || data.error || 'Request failed (' + res.status + ')')
  return data
}
const real = {
  register: (d) => http('POST', '/auth/register', d),      // -> { token, user }
  login: (d) => http('POST', '/auth/login', d),            // -> { token, user }
  forgotPassword: (d) => http('POST', '/auth/forgot-password', d),
  createFarm: (d) => http('POST', '/farms', d),
  createFlock: (d) => http('POST', '/flocks', d),
  listAttendants: () => http('GET', '/attendants'),        // -> [{id,name,phone,email,role,active,shiftLead}]
  addAttendant: (d) => http('POST', '/attendants', d),
  updateAttendant: (id, d) => http('PATCH', '/attendants/' + id, d),
  removeAttendant: (id) => http('DELETE', '/attendants/' + id),
  listRoles: () => http('GET', '/roles'),                  // -> [{ id, name }]
  addRole: (d) => http('POST', '/roles', d),
  removeRole: (id) => http('DELETE', '/roles/' + id),
  getFarm: () => http('GET', '/farms/me'),                 // -> { name, location, birds }
  updateFarm: (d) => http('PATCH', '/farms/me', d),
  updateProfile: (d) => http('PATCH', '/users/me', d),     // -> user
  changePassword: (d) => http('POST', '/auth/change-password', d),
}
const db = (k, def) => { try { return JSON.parse(localStorage.getItem('pb_' + k)) ?? def } catch { return def } }
const save = (k, v) => localStorage.setItem('pb_' + k, JSON.stringify(v))
const wait = (v) => new Promise((r) => setTimeout(() => r(v), 250))
const seed = [
  { id: 1, name: 'Iyke Daniels', role: 'Farm attendant', active: true, shiftLead: true },
  { id: 2, name: 'Grace Benji', role: 'Vaccination Attendant', active: true },
  { id: 3, name: 'Barry Donnel', role: 'Medication Attendant', active: false },
  { id: 4, name: 'Smith Paula', role: 'Broiler & Feeder Attendant', active: false }]
const seedRoles = ['Farm Attendant', 'Vaccination Attendant', 'Medication Attendant', 'Broiler & Feeder Attendant'].map((name, i) => ({ id: i + 1, name }))
const mock = {
  register: async (d) => { const u = { id: Date.now(), name: d.name, contact: d.contact }; save('user', u); return wait({ token: 'mock', user: u }) },
  login: async (d) => wait({ token: 'mock', user: db('user', { name: 'Farmer', contact: d.contact }) }),
  forgotPassword: async () => wait({ message: 'Reset code sent' }),
  createFarm: async (d) => { save('farm', d); return wait(d) },
  createFlock: async (d) => { save('flock', d); return wait(d) },
  listAttendants: async () => wait(db('att', seed)),
  addAttendant: async (d) => { const l = [...db('att', seed), { ...d, id: Date.now(), active: true }]; save('att', l); return wait(l.at(-1)) },
  updateAttendant: async (id, d) => { const l = db('att', seed).map((a) => (a.id === id ? { ...a, ...d } : a)); save('att', l); return wait(l.find((a) => a.id === id)) },
  removeAttendant: async (id) => { save('att', db('att', seed).filter((a) => a.id !== id)); return wait({}) },
  listRoles: async () => wait(db('roles', seedRoles)),
  addRole: async (d) => {
    const l = db('roles', seedRoles)
    if (l.some((r) => r.name.toLowerCase() === d.name.toLowerCase())) throw new Error('That role already exists.')
    const r = { id: Date.now(), name: d.name }; save('roles', [...l, r]); return wait(r) },
  removeRole: async (id) => { save('roles', db('roles', seedRoles).filter((r) => r.id !== id)); return wait({}) },
  getFarm: async () => wait(db('farm', { name: '', location: '', birds: 0 })),
  updateFarm: async (d) => { save('farm', { ...db('farm', {}), ...d }); return wait(db('farm', {})) },
  updateProfile: async (d) => { const u = { ...db('user', {}), ...d }; save('user', u); return wait(u) },
  changePassword: async () => wait({ message: 'Password changed' }),
}
export const api = BASE ? real : mock
