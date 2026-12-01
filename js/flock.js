import { api } from './api.js'
import { $, onSubmit, requireAuth } from './ui.js'
requireAuth()
let type = 'Broiler'
$('types').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (!c) return
  type = c.dataset.t; document.querySelectorAll('#types .chip').forEach((x) => x.classList.toggle('chip-sel', x === c)) })
onSubmit($('f'), async (v) => {
  if (!v.location.trim() || !(+v.birds > 0)) throw new Error('Fill in all fields with a valid bird count.')
  await api.createFlock({ type, location: v.location, birds: +v.birds }); location.href = '/attendants'
})
