import { getToken } from './api.js'
export const $ = (id) => document.getElementById(id)
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const requireAuth = () => { if (!getToken()) location.replace('/login') }
export const showError = (el, msg, ok) => { el.textContent = msg || ''; el.className = 'er' + (ok ? ' er-ok' : '') }
export function passwordToggles() {
  document.querySelectorAll('.show').forEach((s) => s.addEventListener('click', () => {
    const i = $(s.dataset.for); i.type = i.type === 'password' ? 'text' : 'password'; s.textContent = i.type === 'password' ? 'Show' : 'Hide' }))
}
// Runs fn on submit with a loading state; errors are shown in #err
export function onSubmit(form, fn) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const b = form.querySelector('button[type=submit]'), label = b.textContent
    const err = form.querySelector('.er') || $('err'); showError(err, ''); b.disabled = true; b.textContent = 'Please wait…'
    try { await fn(Object.fromEntries(new FormData(form))) } catch (x) { showError(err, x.message) }
    finally { b.disabled = false; b.textContent = label }
  })
}

// Bottom navigation for the main app pages
export function mountNav(active) {
  const items = [['attendants', '/attendants', '👥', 'Attendants'], ['roles', '/roles', '🏷️', 'Roles'], ['settings', '/settings', '⚙️', 'Settings']]
  const main = document.querySelector('main'); main.style.paddingBottom = '84px'
  main.parentElement.insertAdjacentHTML('beforeend', `<nav class="absolute inset-x-0 bottom-0 flex border-t border-edge bg-card pb-[env(safe-area-inset-bottom,0px)]">${items.map(([k, href, ic, label]) =>
    `<a href="${href}" class="flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${k === active ? 'text-brand' : 'text-muted'}"><span class="text-lg">${ic}</span>${label}</a>`).join('')}</nav>`)
}
