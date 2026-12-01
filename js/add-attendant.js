import { api } from './api.js'
import { $, esc, onSubmit, requireAuth, showError } from './ui.js'
requireAuth()
api.listRoles().then((roles) => {
  $('role').innerHTML = '<option value="">Select role</option>' + roles.map((r) => `<option>${esc(r.name)}</option>`).join('')
}).catch((e) => showError($('err'), e.message))
onSubmit($('f'), async (v) => {
  if (!v.name.trim() || !v.role) throw new Error('Name and role are required.')
  await api.addAttendant(v); location.href = '/attendants'
})
