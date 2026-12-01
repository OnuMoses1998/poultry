import { api, setToken } from './api.js'
import { $, requireAuth, mountNav, onSubmit, showError } from './ui.js'
requireAuth(); mountNav('settings')
const me = JSON.parse(localStorage.getItem('pb_me') || '{}')
const fill = (form, o) => Object.entries(o).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v ?? '' })
fill($('pf'), { name: me.name, contact: me.contact })
api.getFarm().then((f) => fill($('ff'), f)).catch((e) => showError($('ff').querySelector('.er'), e.message))
const ok = (form, msg) => showError(form.querySelector('.er'), msg, true)
onSubmit($('pf'), async (v) => {
  if (!v.name.trim() || !v.contact.trim()) throw new Error('Name and contact are required.')
  const u = await api.updateProfile(v); localStorage.setItem('pb_me', JSON.stringify({ ...me, ...v, ...u })); ok($('pf'), 'Profile saved.')
})
onSubmit($('ff'), async (v) => {
  if (!v.name.trim() || !v.location.trim()) throw new Error('Farm name and location are required.')
  await api.updateFarm(v); ok($('ff'), 'Farm saved.')
})
onSubmit($('wf'), async (v) => {
  if (!v.current) throw new Error('Enter your current password.')
  if (v.next.length < 6) throw new Error('New password must be at least 6 characters.')
  await api.changePassword({ currentPassword: v.current, newPassword: v.next }); $('wf').reset(); ok($('wf'), 'Password updated.')
})
$('notif').checked = localStorage.getItem('pb_notif') === '1'
$('notif').addEventListener('change', (e) => localStorage.setItem('pb_notif', e.target.checked ? '1' : '0'))
$('out').addEventListener('click', () => { setToken(null); localStorage.removeItem('pb_me'); location.href = '/login' })
