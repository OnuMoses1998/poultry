import { getToken } from './api.js'
if (getToken()) location.replace('/attendants') // already logged in
