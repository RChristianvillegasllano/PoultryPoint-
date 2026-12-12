import { useSyncExternalStore } from 'react'
import { Capacitor, registerPlugin } from '@capacitor/core'
import cebuano from './locales/ceb.json'
import tagalog from './locales/tl.json'
import spanish from './locales/es.json'

type Messages = Record<string, string>
const catalogs: Record<string, Messages> = { ceb: cebuano, tl: tagalog, es: spanish, en: {} }
const phrases = Object.keys(cebuano)
const native = registerPlugin<{
  prepare(options: {code: string, phrases: string[]}): Promise<{ messages: Messages }>
}>('InterfaceLanguage')

const english = { name: 'English', label: 'English', code: 'en' }
const names = new Intl.DisplayNames(['en'], { type: 'language' })
const modelCodes = 'af ar be bg bn ca cs cy da de el eo et fa fi fr ga gl gu he hi hr ht hu id is it ja ka kn ko lt lv mk mr ms mt nl no pl pt ro ru sk sl sq sv sw ta te th tr uk ur vi zh'
const downloadable = Capacitor.getPlatform() === 'android' ? modelCodes.split(' ').map((code) => ({
  name: names.of(code) ?? code,
  label: new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code,
  code,
})) : []
export const languageOptions = [
  { name: 'Cebuano', label: 'Cebuano (Bisaya)', code: 'ceb' },
  { name: 'Tagalog', label: 'Tagalog', code: 'tl' },
  english,
  ...[...downloadable, { name: 'Filipino', label: 'Filipino', code: 'tl' },
    { name: 'Spanish', label: 'Español', code: 'es' }].sort((a,b) => a.name.localeCompare(b.name, 'en')),
]
const storageKey = 'poultrypoint_language'
function resolveLanguage(name?: string | null) {
  const key = name?.trim().toLowerCase()
  return languageOptions.find((item) => [item.name, item.code, item.label].some((alias) => alias.toLowerCase() === key)) ?? english
}
function cached(code: string) {
  if (catalogs[code]) return true
  try {
    const messages = JSON.parse(localStorage.getItem('pp_translation_' + code) ?? 'null')
    if (messages && phrases.every((key) => typeof messages[key] === 'string' && messages[key].length)) {
      catalogs[code] = messages
      return true
    }
  } catch { /* A missing or outdated pack can be prepared again. */ }
  return false
}
const jobs = new Map<string, Promise<void>>()
export async function prepareLanguage(name?: string | null) {
  const { code } = resolveLanguage(name)
  if (cached(code)) return
  let job = jobs.get(code)
  if (!job) {
    job = native.prepare({ code, phrases }).then(({ messages }) => {
      if (!phrases.every((key) => typeof messages[key] === 'string' && messages[key].length)) throw Error('Incomplete translation')
      catalogs[code] = messages
      try { localStorage.setItem('pp_translation_' + code, JSON.stringify(messages)) } catch { /* Still available this session. */ }
    }).finally(() => jobs.delete(code))
    jobs.set(code, job)
  }
  await job
}
let selected = resolveLanguage(localStorage.getItem(storageKey))
if (!cached(selected.code)) selected = english
let status = { code: selected.code, pending: '', failed: '' }
const listeners = new Set<() => void>()
function publish(pending = '', failed = '') {
  status = { code: selected.code, pending, failed }
  listeners.forEach((listener) => listener())
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export function useAppLanguage() { return useSyncExternalStore(subscribe, () => status) }
export function usesDownloadedLanguage() { return downloadable.some(({ code }) => code === selected.code) }
export function getLanguageName() { return selected.name }
let revision = 0
export async function setLanguage(name?: string | null) {
  const next = resolveLanguage(name)
  const request = ++revision
  if (!cached(next.code)) {
    publish(next.name)
    try { await prepareLanguage(next.name) }
    catch { if (request === revision) publish('', next.name); return }
  }
  if (request !== revision) return
  selected = next
  localStorage.setItem(storageKey, next.name)
  publish()
}
export function t(source: string): string {
  if (selected.code === 'en' || !source) return source
  const messages = catalogs[selected.code]
  const key = source.trim()
  return Object.hasOwn(messages, key) ? source.replace(key, () => messages[key]) : source
}
