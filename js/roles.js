import { api } from './api.js'
import { $, esc, requireAuth, showError, mountNav, onSubmit } from './ui.js'
requireAuth(); mountNav('roles')
let roles = [], atts = []
const render = () => {
  $('cnt').textContent = roles.length + ' roles'
  $('list').innerHTML = roles.map((r) => {
    const n = atts.filter((a) => (a.role || '').toLowerCase() === r.name.toLowerCase()).length
    return `<div class="mb-2.5 flex items-center justify-between rounded-xl border border-edge p-3"><div class="min-w-0"><div class="text-sm font-semibold">${esc(r.name)}</div>
    <div class="text-xs text-muted">${n} attendant${n === 1 ? '' : 's'}</div></div>
    <button class="ml-2 flex-none cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600" data-del="${r.id}">Delete</button></div>`
  }).join('') || '<p class="text-center text-sm text-muted">No roles yet. Add one above.</p>'
}
const load = async () => { try { [roles, atts] = await Promise.all([api.listRoles(), api.listAttendants()]); render() } catch (e) { showError(document.querySelector('.er'), e.message) } }
onSubmit($('f'), async (v) => {
  if (!v.name.trim()) throw new Error('Enter a role name.')
  await api.addRole({ name: v.name.trim() }); $('f').reset(); await load()
})
$('list').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-del]'); if (!b) return
  const r = roles.find((x) => String(x.id) === b.dataset.del)
  const n = atts.filter((a) => (a.role || '').toLowerCase() === r.name.toLowerCase()).length
  if (n) return alert(r.name + ' is assigned to ' + n + ' attendant(s). Reassign them first.')
  if (!confirm('Delete role "' + r.name + '"?')) return
  try { await api.removeRole(r.id); load() } catch (x) { showError(document.querySelector('.er'), x.message) }
})
load()
