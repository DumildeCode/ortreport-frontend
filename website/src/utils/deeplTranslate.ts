export type SiteLanguage = 'pt' | 'en' | 'fr' | 'es';

const SUPPORTED_LANGUAGES: readonly SiteLanguage[] = ['pt', 'en', 'fr', 'es'];
const DEEPL_TARGET: Record<Exclude<SiteLanguage, 'pt'>, string> = {
  en: 'EN',
  fr: 'FR',
  es: 'ES',
};

const DEFAULT_LANGUAGE: SiteLanguage = 'pt';
const LANGUAGE_STORAGE_KEY = 'lang';
const CACHE_KEY_PREFIX = 'i18n:deepl:v1:';
const MAX_TEXTS_PER_REQUEST = 50;
const MAX_TOTAL_CHARS_PER_REQUEST = 12000;
const MAX_TEXT_CHARS = 1500;
const REQUEST_TIMEOUT_MS = 12000;
const SCAN_DEBOUNCE_MS = 60;

interface ExtractedText {
  node: Text;
  original: string;
  core: string;
  leading: string;
  trailing: string;
}

interface TranslationApiPayload {
  translations: string[];
}

const originals = new WeakMap<Text, string>();
const lastApplied = new WeakMap<Text, string>();
const languageCaches = new Map<SiteLanguage, Map<string, string>>();
const activeScans = new Set<number>();
const SKIPPED_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE']);

let currentLanguage: SiteLanguage = DEFAULT_LANGUAGE;
let activeGeneration = 0;
let observer: MutationObserver | null = null;
let scanTimer = 0;
let pendingRescan = false;

function isSiteLanguage(value: unknown): value is SiteLanguage {
  return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

function readStoredLanguage(): SiteLanguage {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isSiteLanguage(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function persistLanguage(language: SiteLanguage): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Private mode or storage full: translation still works in memory.
  }
}

function updateDocumentLanguage(language: SiteLanguage): void {
  if (document.documentElement) {
    document.documentElement.lang = language === 'pt' ? 'pt' : language;
  }
}

function parseCachedTranslations(raw: string): Map<string, string> {
  const result = new Map<string, string>();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const record = parsed as Record<string, unknown>;
      for (const key of Object.keys(record)) {
        const value = record[key];
        if (typeof value === 'string') {
          result.set(key, value);
        }
      }
    }
  } catch {
    // Ignore corrupted cache entries and rebuild from the API.
  }
  return result;
}

function loadLanguageCache(language: SiteLanguage): Map<string, string> {
  const cached = languageCaches.get(language);
  if (cached) return cached;
  let map = new Map<string, string>();
  try {
    const raw = localStorage.getItem(CACHE_KEY_PREFIX + language);
    if (raw) {
      map = parseCachedTranslations(raw);
    }
  } catch {
    // localStorage unavailable: keep in-memory cache only.
  }
  languageCaches.set(language, map);
  return map;
}

function saveLanguageCache(language: SiteLanguage): void {
  const map = languageCaches.get(language);
  if (!map) return;
  try {
    localStorage.setItem(CACHE_KEY_PREFIX + language, JSON.stringify(Object.fromEntries(map)));
  } catch {
    // Storage limit/unavailable: keep the in-memory cache.
  }
}

function getTranslationRoot(): HTMLElement {
  return document.getElementById('root') ?? document.body;
}

function isTranslatableTextNode(node: Text): boolean {
  const parent = node.parentElement;
  if (!parent || SKIPPED_TAGS.has(parent.tagName)) return false;
  if (parent.closest('[data-no-translate], [translate="no"]')) return false;
  const raw = node.nodeValue ?? '';
  if (!raw.trim()) return false;
  return /\p{L}/u.test(raw);
}

function collectTextNodes(root: Node, translatableOnly: boolean): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let current = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      const textNode = current as Text;
      if (!translatableOnly || isTranslatableTextNode(textNode)) {
        nodes.push(textNode);
      }
    }
    current = walker.nextNode();
  }
  return nodes;
}

function splitWhitespace(raw: string): { leading: string; core: string; trailing: string } {
  const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!match) return { leading: '', core: raw, trailing: '' };
  return { leading: match[1], core: match[2], trailing: match[3] };
}

function collectTranslatableTexts(root: Node): ExtractedText[] {
  const items: ExtractedText[] = [];
  for (const node of collectTextNodes(root, true)) {
    const raw = node.nodeValue ?? '';
    const applied = lastApplied.get(node);
    const storedOriginal = originals.get(node);

    if (storedOriginal === undefined) {
      originals.set(node, raw);
    } else if (applied !== undefined && raw !== applied && raw !== storedOriginal) {
      // React replaced the content of an existing text node (e.g. dynamic text).
      originals.set(node, raw);
      lastApplied.delete(node);
    }

    const original = originals.get(node) ?? raw;
    const { leading, core, trailing } = splitWhitespace(original);
    if (!core) continue;
    items.push({ node, original, core, leading, trailing });
  }
  return items;
}

function applyTranslations(items: ExtractedText[], cache: Map<string, string>): void {
  for (const item of items) {
    const translatedCore = cache.get(item.core);
    if (translatedCore === undefined) continue;
    const nextValue = item.leading + translatedCore.trim() + item.trailing;
    if (item.node.nodeValue !== nextValue) {
      item.node.nodeValue = nextValue;
    }
    lastApplied.set(item.node, nextValue);
  }
}

function restoreAllOriginalTexts(): void {
  const root = getTranslationRoot();
  if (!root) return;
  for (const node of collectTextNodes(root, false)) {
    const storedOriginal = originals.get(node);
    if (storedOriginal === undefined) continue;
    const raw = node.nodeValue ?? '';
    const applied = lastApplied.get(node);
    if (applied !== undefined && raw === applied) {
      if (raw !== storedOriginal) {
        node.nodeValue = storedOriginal;
      }
    } else if (raw !== storedOriginal) {
      // React replaced the node while translated: current content is already the new Portuguese text.
      originals.set(node, raw);
    }
    lastApplied.delete(node);
  }
}

function chunkTexts(texts: string[]): string[][] {
  const chunks: string[][] = [];
  let current: string[] = [];
  let currentChars = 0;

  for (const text of texts) {
    const exceedsCount = current.length >= MAX_TEXTS_PER_REQUEST;
    const exceedsChars = current.length > 0 && currentChars + text.length > MAX_TOTAL_CHARS_PER_REQUEST;
    if (exceedsCount || exceedsChars) {
      chunks.push(current);
      current = [];
      currentChars = 0;
    }
    current.push(text);
    currentChars += text.length;
  }
  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks;
}

function isTranslationApiPayload(value: unknown): value is TranslationApiPayload {
  if (typeof value !== 'object' || value === null) return false;
  const translations = (value as { translations?: unknown }).translations;
  return Array.isArray(translations) && translations.every((item): item is string => typeof item === 'string');
}

async function requestChunk(
  language: Exclude<SiteLanguage, 'pt'>,
  chunk: string[],
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        targetLang: DEEPL_TARGET[language],
        texts: chunk,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }

    const payload: unknown = await response.json();
    if (!isTranslationApiPayload(payload) || payload.translations.length !== chunk.length) {
      throw new Error('invalid translation payload');
    }

    for (let i = 0; i < chunk.length; i++) {
      const translated = payload.translations[i];
      if (translated.trim().length > 0) {
        result.set(chunk[i], translated);
      }
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'unknown error';
    console.warn('[i18n] DeepL translation unavailable; keeping original text (' + reason + ')');
  } finally {
    window.clearTimeout(timeoutId);
  }

  return result;
}

async function fetchTranslations(
  language: Exclude<SiteLanguage, 'pt'>,
  texts: string[],
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const withinLimits = texts.filter((text) => text.length <= MAX_TEXT_CHARS);
  const chunks = chunkTexts(withinLimits);

  const chunkResults = await Promise.all(chunks.map((chunk) => requestChunk(language, chunk)));
  for (const chunkResult of chunkResults) {
    for (const [source, translated] of chunkResult) {
      result.set(source, translated);
    }
  }
  return result;
}

async function translateDocument(language: SiteLanguage, generation: number): Promise<void> {
  if (language === 'pt') {
    restoreAllOriginalTexts();
    return;
  }

  if (activeScans.has(generation)) {
    pendingRescan = true;
    return;
  }

  activeScans.add(generation);
  try {
    const cache = loadLanguageCache(language);
    const root = getTranslationRoot();
    if (!root) return;

    const items = collectTranslatableTexts(root);
    if (items.length === 0) return;

    applyTranslations(items, cache);

    const uniqueCores = new Set<string>();
    for (const item of items) {
      uniqueCores.add(item.core);
    }

    const missing: string[] = [];
    for (const core of uniqueCores) {
      if (!cache.has(core) && core.length <= MAX_TEXT_CHARS) {
        missing.push(core);
      }
    }
    if (missing.length === 0) return;

    const fetched = await fetchTranslations(language, missing);
    for (const [source, translated] of fetched) {
      cache.set(source, translated);
    }
    if (fetched.size > 0) {
      saveLanguageCache(language);
    }

    if (generation !== activeGeneration || language !== currentLanguage) {
      return;
    }

    const freshRoot = getTranslationRoot();
    if (!freshRoot) return;
    const freshItems = collectTranslatableTexts(freshRoot);
    applyTranslations(freshItems, cache);
  } finally {
    activeScans.delete(generation);
    if (pendingRescan && activeScans.size === 0) {
      pendingRescan = false;
      if (currentLanguage !== 'pt') {
        scheduleScan();
      }
    }
  }
}

function scheduleScan(): void {
  if (currentLanguage === 'pt' || scanTimer !== 0) return;
  scanTimer = window.setTimeout(() => {
    scanTimer = 0;
    if (currentLanguage !== 'pt') {
      void translateDocument(currentLanguage, activeGeneration);
    }
  }, SCAN_DEBOUNCE_MS);
}

export function getSiteLanguage(): SiteLanguage {
  return currentLanguage;
}

export function setSiteLanguage(language: SiteLanguage): void {
  currentLanguage = language;
  activeGeneration += 1;
  pendingRescan = false;
  persistLanguage(language);
  updateDocumentLanguage(language);

  if (language === 'pt') {
    restoreAllOriginalTexts();
    return;
  }
  void translateDocument(language, activeGeneration);
}

export function initializeTranslator(): void {
  if (observer) return;
  currentLanguage = readStoredLanguage();
  updateDocumentLanguage(currentLanguage);

  const root = document.getElementById('root') ?? document.body;
  if (root) {
    observer = new MutationObserver(() => {
      if (currentLanguage !== 'pt') {
        scheduleScan();
      }
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true });
  }

  if (currentLanguage !== 'pt') {
    void translateDocument(currentLanguage, activeGeneration);
  }
}
