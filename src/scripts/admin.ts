import { DEFAULT_HOMEPAGE_CONFIG, type HomepageConfig } from '../lib/homepage-defaults';
import { HOMEPAGE_LIMITS, sanitizeHref, sanitizeImageSrc, validateAndNormalizeHomepageConfig } from '../lib/homepage-schema';

type Product = { id: string; name: string };
type CmsPayload = { config: HomepageConfig; products: Product[]; mediaLibrary: string[]; mediaPreviews?: Record<string, string> };
type Content = Record<string, unknown>;
type Tab = readonly [label: string, ...sections: (keyof HomepageConfig)[]];

const tabs: Tab[] = [
  ['SEO & Visibilitas', 'seo', 'announcement', 'sections'],
  ['Hero', 'hero'],
  ['Use Case', 'useCases'],
  ['Manifesto & Studio', 'manifesto', 'studio'],
  ['Katalog & Finishing', 'catalog', 'finishing'],
  ['Lookbook', 'lookbook'],
  ['Jurnal & Sosial', 'journal', 'social'],
  ['Backup & Reset'],
];

const labels: Readonly<Record<string, string>> = {
  seo: 'Metadata pencarian', announcement: 'Pengumuman', sections: 'Visibilitas bagian',
  hero: 'Hero', useCases: 'Use Case', manifesto: 'Manifesto', studio: 'Studio',
  catalog: 'Katalog', finishing: 'Finishing', lookbook: 'Lookbook',
  journal: 'Jurnal', social: 'Media sosial', instagram: 'Instagram', tiktok: 'TikTok',
  title: 'Judul', titleLine1: 'Baris pertama judul', titleEmphasis: 'Bagian judul yang diberi penekanan',
  eyebrow: 'Teks di atas judul', intro: 'Pengantar', description: 'Deskripsi',
  enabled: 'Tampilkan pengumuman', text: 'Isi pengumuman', quote: 'Kutipan',
  linkLabel: 'Teks tautan', linkHref: 'Tujuan tautan', label: 'Label', href: 'Tujuan tautan',
  image: 'Gambar', imageAlt: 'Teks alternatif gambar', id: 'Kode produk',
  primaryCta: 'Tombol utama', secondaryCta: 'Tautan kedua', annotation: 'Catatan visual',
  ctaLabel: 'Teks tombol', ctaHref: 'Tujuan tombol', ctaLinkLabel: 'Teks tautan',
  ctaLinkHref: 'Tujuan tautan', buttonLabel: 'Teks tombol', buttonHref: 'Tujuan tombol',
  featuredCards: 'Kartu produk', footerTags: 'Label kategori', leadStory: 'Sorotan utama',
  pairStories: 'Sorotan pendamping', featuredProductIds: 'Produk unggulan',
  showToolbar: 'Tampilkan filter katalog', swatches: 'Contoh finishing', note: 'Catatan katalog',
  links: 'Tautan manifesto', items: 'Galeri lookbook', banner: 'Ajakan konsultasi',
  steps: 'Langkah pemesanan', number: 'Nomor langkah', index: 'Nomor sorotan',
  articleCount: 'Jumlah artikel', handle: 'Nama akun', url: 'URL profil', embedUrl: 'URL sematan',
  uniqueId: 'ID akun TikTok', meta: 'Rincian produk', spec: 'Spesifikasi', concept: 'Konsep',
  tone: 'Warna', orientation: 'Orientasi gambar',
};
const listLimits: Readonly<Record<string, number>> = {
  featuredCards: HOMEPAGE_LIMITS.heroCards, footerTags: HOMEPAGE_LIMITS.footerTags,
  pairStories: HOMEPAGE_LIMITS.pairStories, links: HOMEPAGE_LIMITS.manifestoLinks,
  swatches: HOMEPAGE_LIMITS.swatches, items: HOMEPAGE_LIMITS.lookbookItems,
  steps: HOMEPAGE_LIMITS.studioSteps,
};
const itemLabels: Readonly<Record<string, string>> = {
  featuredCards: 'Kartu produk', footerTags: 'Label kategori', pairStories: 'Sorotan',
  links: 'Tautan', swatches: 'Contoh finishing', items: 'Foto lookbook', steps: 'Langkah',
};
const longFields = new Set(['description', 'intro', 'text', 'quote', 'note']);
const fieldOptions: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  tone: { noir: 'Hitam', white: 'Putih', linen: 'Linen', gold: 'Emas' },
  orientation: { portrait: 'Potret', landscape: 'Lanskap' },
};

let config = structuredClone(DEFAULT_HOMEPAGE_CONFIG);
let savedJson = '';
let products: Product[] = [];
let mediaLibrary: string[] = [];
let mediaPreviews: Record<string, string> = {};
let active = 0;
let busy = false;
let uploading = false;
let ready = false;

function byId<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function create<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function action(text: string, onClick: () => void, className = 'action-outline') {
  const button = create('button', text, 'action ' + className);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

async function api<T>(path: string, method = 'GET', body?: object): Promise<T> {
  const multipart = body instanceof FormData;
  const response = await fetch('/api/cms/' + path, {
    method,
    credentials: 'same-origin',
    body: multipart ? body : body ? JSON.stringify(body) : undefined,
    headers: body && !multipart ? { 'Content-Type': 'application/json' } : undefined,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.ok !== true) {
    throw new Error(result?.error || 'Permintaan gagal. Silakan coba lagi.');
  }
  return result as T;
}

function reportError(error: unknown) {
  byId('admin-error').textContent = error instanceof Error ? error.message : 'Terjadi kesalahan. Silakan coba lagi.';
}

function withBusy(work: () => Promise<void>) {
  if (busy || uploading) return;
  busy = true;
  byId('admin-error').textContent = '';
  updateStatus();
  byId('editor-form').inert = true;
  byId('editor-sections').inert = true;
  void work().catch(reportError).finally(() => {
    busy = false;
    byId('editor-form').inert = false;
    byId('editor-sections').inert = false;
    updateStatus();
  });
}

function isDirty() {
  return ready && JSON.stringify(config) !== savedJson;
}

function updateStatus() {
  const save = byId<HTMLButtonElement>('save');
  save.disabled = !isDirty() || busy || uploading;
  save.textContent = busy ? 'Memproses…' : 'Simpan perubahan';
  const status = byId('admin-status');
  const dirty = isDirty();
  status.classList.toggle('is-dirty', dirty);
  const message = uploading ? 'Mengunggah gambar…' : ready
    ? dirty ? 'Ada perubahan yang belum disimpan.' : 'Konten tersimpan.'
    : busy ? 'Memuat editor…' : '';
  if (status.textContent !== message) status.textContent = message;
}

function setConfig(next: HomepageConfig) {
  config = next;
  savedJson = JSON.stringify(config);
  ready = true;
  render();
}

function move<T>(list: T[], from: number, to: number) {
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
}

function render() {
  const nav = byId('editor-sections');
  const form = byId('editor-form');
  nav.replaceChildren();
  form.replaceChildren();
  tabs.forEach(([name], index) => {
    const button = action(name, () => {
      active = index;
      render();
      byId('section-' + index).focus();
    }, 'section-button');
    button.id = 'section-' + index;
    button.setAttribute('aria-current', String(active === index));
    nav.append(button);
  });
  const [name, ...sections] = tabs[active];
  const panel = create('div', '', 'editor-card');
  panel.append(create('h2', name));
  if (!sections.length) renderBackup(panel);
  sections.forEach(key => {
    const section = create('section');
    section.append(create('h3', labels[key]), renderObject(config[key] as Content, [key]));
    panel.append(section);
  });
  form.append(panel);
  updateStatus();
}

function renderObject(content: Content, path: string[]) {
  const group = create('div', '', 'cms-fields');
  for (const [key, value] of Object.entries(content)) {
    const next = [...path, key];
    let field: HTMLElement;
    if (Array.isArray(value)) {
      field = key === 'featuredProductIds' ? renderProducts(value as string[], next) : renderList(value, next);
    } else if (value && typeof value === 'object') {
      field = create('fieldset', '', 'field-wide nested-fields');
      field.append(create('legend', labels[key] || key), renderObject(value as Content, next));
    } else {
      const name = path[0] === 'sections' ? 'Tampilkan ' + labels[key] : labels[key] || key;
      field = renderField(name, value, next, newValue => { content[key] = newValue; });
    }
    group.append(field);
  }
  return group;
}

function rerender(focusId: string, fallbackId: string) {
  render();
  (document.getElementById(focusId) || byId(fallbackId)).focus();
}

function getDefault(path: string[]) {
  let value: unknown = DEFAULT_HOMEPAGE_CONFIG;
  for (const key of path) value = (value as Content)?.[key];
  return value;
}

function blankItem(template: unknown) {
  if (typeof template === 'string') return '';
  return Object.fromEntries(Object.entries(template as Content).map(([key, value]) => [
    key, fieldOptions[key] ? value : '',
  ]));
}

function renderList(list: unknown[], path: string[]) {
  const key = path.at(-1)!;
  const id = path.join('-');
  const heading = labels[key];
  const itemLabel = itemLabels[key];
  const wrapper = create('fieldset', '', 'field-wide nested-fields');
  const limit = listLimits[key];
  wrapper.append(create('legend', heading));
  const add = action('Tambah ' + itemLabel.toLowerCase(), () => {
    const [sample] = getDefault(path) as unknown[];
    list.push(blankItem(sample));
    rerender(id + '-' + (list.length - 1) + '-first', id + '-add');
  });
  add.id = id + '-add';
  add.disabled = list.length >= limit;
  wrapper.append(create('p', list.length + ' / ' + limit + ' · Minimal satu item', 'editor-note'));
  list.forEach((value, index) => {
    const item = create('fieldset', '', 'list-item');
    const prefix = id + '-' + index;
    const legend = create('legend', itemLabel + ' ' + (index + 1));
    legend.id = prefix + '-first';
    legend.tabIndex = -1;
    const tools = create('div', '', 'item-tools');
    const up = action('Naik', () => {
      move(list, index, index - 1);
      rerender(id + '-' + (index - 1) + '-first', add.id);
    });
    const down = action('Turun', () => {
      move(list, index, index + 1);
      rerender(id + '-' + (index + 1) + '-first', add.id);
    });
    const remove = action('Hapus', () => {
      list.splice(index, 1);
      rerender(prefix + '-first', add.id);
    });
    up.disabled = index === 0;
    down.disabled = index === list.length - 1;
    remove.disabled = list.length === 1;
    [up, down, remove].forEach(button => button.setAttribute('aria-label', button.textContent + ' ' + legend.textContent));
    tools.append(up, down, remove);
    const itemPath = [...path, String(index)];
    const fields = typeof value === 'object' && value
      ? renderObject(value as Content, itemPath)
      : renderField(itemLabel, value, itemPath, replacement => { list[index] = replacement; });
    item.append(legend, tools, fields);
    wrapper.append(item);
  });
  wrapper.append(add);
  return wrapper;
}

function renderProducts(ids: string[], path: string[]) {
  const wrapper = create('fieldset', '', 'field-wide nested-fields');
  wrapper.append(create('legend', 'Produk unggulan'));
  wrapper.append(create('p', 'Pilih minimal satu produk. Gunakan tombol urutan untuk mengatur tampilannya.', 'editor-note'));
  const ordered = [...ids.map(id => products.find(product => product.id === id)).filter(Boolean) as Product[],
    ...products.filter(product => !ids.includes(product.id))];
  ordered.forEach(({ id, name }) => {
    const row = create('div', '', 'product-row');
    const input = create('input');
    input.type = 'checkbox';
    input.id = path.join('-') + '-' + id;
    const selected = ids.indexOf(id);
    input.checked = selected !== -1;
    input.disabled = input.checked && ids.length === 1;
    input.addEventListener('change', () => {
      if (input.checked) ids.push(id);
      else ids.splice(selected, 1);
      rerender(input.id, ids.length ? path.join('-') + '-' + ids[0] : 'section-' + active);
    });
    const label = create('label');
    label.htmlFor = input.id;
    label.append(input, document.createTextNode(id + ' · ' + name));
    row.append(label);
    if (selected !== -1) {
      const tools = create('div', '', 'item-tools');
      const up = action('Naik', () => { move(ids, selected, selected - 1); rerender(input.id, 'section-' + active); });
      const down = action('Turun', () => { move(ids, selected, selected + 1); rerender(input.id, 'section-' + active); });
      up.setAttribute('aria-label', 'Naikkan ' + name);
      down.setAttribute('aria-label', 'Turunkan ' + name);
      up.disabled = selected === 0;
      down.disabled = selected === ids.length - 1;
      tools.append(up, down);
      row.append(tools);
    }
    wrapper.append(row);
  });
  return wrapper;
}

function validationMessage(key: string, value: unknown) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (key === 'articleCount' && (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 6)) {
    return 'Masukkan jumlah artikel dari 1 sampai 6.';
  }
  if (key === 'image' && text && !sanitizeImageSrc(text, '')) return 'Gunakan URL gambar yang valid.';
  if (key === 'embedUrl' && !validateInstagramEmbed(text)) return 'Gunakan URL sematan HTTPS dari Instagram.';
  if (/href$|url$/i.test(key) && text && !sanitizeHref(text, '')) return 'Gunakan tautan situs atau URL web yang valid.';
  if (key === 'uniqueId' && text && !/^[\w.]{1,64}$/.test(text)) return 'Gunakan ID TikTok tanpa tanda @ atau spasi.';
  return '';
}

function findInvalid(content: Content, path: string[] = []): { path: string[]; message: string } | null {
  for (const [key, value] of Object.entries(content)) {
    const next = [...path, key];
    const message = path[0] === 'hero' && path[1] === 'footerTags' && typeof value === 'string' && !value.trim()
      ? 'Isi label kategori sebelum menyimpan.' : validationMessage(key, value);
    if (message) return { path: next, message };
    if (value && typeof value === 'object') {
      const invalid = findInvalid(value as Content, next);
      if (invalid) return invalid;
    }
  }
  return null;
}

function renderField(name: string, value: unknown, path: string[], update: (value: unknown) => void) {
  const key = path.at(-1)!;
  const id = path.join('-');
  const isImage = key === 'image';
  const multiline = longFields.has(key);
  const options = fieldOptions[key];
  const field = create('div', '', 'cms-field' + (multiline || isImage ? ' field-wide' : ''));
  const label = create('label', name);
  label.htmlFor = id;
  let input: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  if (options) {
    input = create('select');
    for (const [option, text] of Object.entries(options)) input.add(new Option(text, option));
  } else if (multiline) {
    input = create('textarea');
    input.maxLength = 1500;
  } else {
    input = create('input');
    if (typeof value === 'boolean') input.type = 'checkbox';
    else if (typeof value === 'number') {
      input.type = 'number';
      input.min = '1';
      input.max = '6';
      input.step = '1';
      input.required = true;
    } else {
      input.maxLength = isImage || /href$|url$/i.test(key) ? 2048 : 200;
    }
  }
  if (path[0] === 'hero' && path[1] === 'footerTags' && input instanceof HTMLInputElement) input.required = true;
  input.id = id;
  if (input instanceof HTMLInputElement && input.type === 'checkbox') {
    input.checked = Boolean(value);
    label.className = 'checkbox-field';
    label.prepend(input);
    field.append(label);
  } else {
    input.value = String(value ?? '');
    field.append(label, input);
  }
  const refresh = isImage ? addImagePicker(field, input) : undefined;
  input.setCustomValidity(validationMessage(key, value));
  input.addEventListener('input', () => {
    let replacement: unknown = input.value;
    if (input instanceof HTMLInputElement) {
      if (input.type === 'checkbox') replacement = input.checked;
      else if (input.type === 'number') replacement = input.valueAsNumber;
    }
    input.setCustomValidity(validationMessage(key, replacement));
    update(replacement);
    refresh?.();
    updateStatus();
  });
  return field;
}

function validateInstagramEmbed(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.port && !url.username && !url.password &&
      ['instagram.com', 'www.instagram.com'].includes(url.hostname);
  } catch {
    return false;
  }
}

function addImagePicker(field: HTMLElement, input: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement) {
  const libraryLabel = create('label', 'Pilih dari pustaka');
  const library = create('select');
  library.id = input.id + '-library';
  libraryLabel.htmlFor = library.id;
  library.add(new Option('Pilih gambar…', ''));
  mediaLibrary.forEach(url => library.add(new Option(url, url)));
  const uploadLabel = create('label', 'Unggah gambar');
  const file = create('input');
  file.type = 'file';
  file.accept = 'image/jpeg,image/png,image/webp,image/avif';
  file.id = input.id + '-upload';
  uploadLabel.htmlFor = file.id;
  const preview = create('img', '', 'image-preview');
  preview.alt = 'Pratinjau gambar';
  preview.referrerPolicy = 'no-referrer';
  preview.loading = 'lazy';
  preview.width = 240;
  preview.height = 160;
  const refresh = () => {
    const url = sanitizeImageSrc(input.value, '');
    const previewSrc = Object.hasOwn(mediaPreviews, url) ? mediaPreviews[url] : url;
    preview.hidden = !url;
    if (url && preview.getAttribute('src') !== previewSrc) preview.src = previewSrc;
    if (!url) preview.removeAttribute('src');
    library.value = mediaLibrary.includes(url) ? url : '';
  };
  const choose = (url: string) => {
    input.value = url;
    input.dispatchEvent(new Event('input'));
  };
  library.addEventListener('change', () => { if (library.value) choose(library.value); });
  file.addEventListener('change', async () => {
    const selected = file.files?.[0];
    if (!selected || uploading || busy) return;
    const data = new FormData();
    data.append('file', selected);
    uploading = true;
    byId('admin-error').textContent = '';
    byId('editor-sections').inert = true;
    byId('editor-form').inert = true;
    updateStatus();
    try {
      const { url } = await api<{ url: string }>('upload', 'POST', data);
      if (!mediaLibrary.includes(url)) mediaLibrary.push(url);
      choose(url);
      rerender(input.id, 'section-' + active);
    } catch (error) {
      reportError(error);
    } finally {
      uploading = false;
      byId('editor-form').inert = false;
      byId('editor-sections').inert = false;
      if (!file.isConnected) byId(input.id).focus();
      file.value = '';
      updateStatus();
    }
  });
  field.append(preview, libraryLabel, library, uploadLabel, file);
  refresh();
  return refresh;
}

function renderBackup(panel: HTMLElement) {
  const textarea = create('textarea');
  textarea.id = 'backup-json';
  textarea.spellcheck = false;
  const label = create('label', 'JSON konfigurasi');
  label.htmlFor = textarea.id;
  const message = create('p', 'Tempel JSON untuk memeriksa format sebelum memuatnya ke editor.', 'editor-note');
  message.setAttribute('role', 'status');
  const apply = action('Muat ke editor', () => {
    const result = readJson();
    if (!result?.ok) return;
    config = result.data;
    active = 0;
    rerender('section-0', 'editor-form');
  });
  apply.disabled = true;
  const readJson = () => {
    try {
      return validateAndNormalizeHomepageConfig(JSON.parse(textarea.value));
    } catch {
      return null;
    }
  };
  textarea.addEventListener('input', () => {
    const result = readJson();
    apply.disabled = !result?.ok;
    message.textContent = result?.ok ? 'JSON valid. Muat ke editor, lalu simpan untuk memperbarui situs.'
      : result?.error || 'JSON belum valid.';
  });
  const upload = create('input');
  upload.type = 'file';
  upload.accept = '.json,application/json';
  upload.id = 'backup-file';
  const uploadLabel = create('label', 'Atau pilih file JSON');
  uploadLabel.htmlFor = upload.id;
  upload.addEventListener('change', async () => {
    const file = upload.files?.[0];
    if (!file) return;
    try {
      if (file.size > 256 * 1024) throw new Error('Ukuran file JSON melebihi 256 KB.');
      textarea.value = await file.text();
      textarea.dispatchEvent(new Event('input'));
    } catch (error) {
      reportError(error);
    } finally {
      upload.value = '';
    }
  });
  const download = action('Unduh JSON', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(config, null, 2) + '\n'], { type: 'application/json' }));
    const link = create('a');
    link.href = url;
    link.download = 'link-manekin-homepage.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  const resetButton = action('Reset ke bawaan', () => {
    if (!busy && !uploading) byId<HTMLDialogElement>('admin-dialog').showModal();
  }, 'action-danger');
  const tools = create('div', '', 'item-tools');
  tools.append(download, apply, resetButton);
  const field = create('div', '', 'cms-field');
  field.append(label, textarea, uploadLabel, upload, message, tools);
  panel.append(field);
}

const login = document.querySelector<HTMLFormElement>('#login-form');
login?.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = login.querySelector<HTMLButtonElement>('button[type=submit]')!;
  if (submit.disabled) return;
  const credentials = Object.fromEntries(new FormData(login));
  submit.disabled = true;
  submit.textContent = 'Memeriksa…';
  byId('admin-error').textContent = '';
  try {
    await api('login', 'POST', credentials);
    location.reload();
  } catch (error) {
    reportError(error);
    submit.disabled = false;
    submit.textContent = 'Masuk';
  }
});

if (document.body.dataset.authenticated === 'true') {
  const editor = byId<HTMLFormElement>('editor-form');
  const dialog = byId<HTMLDialogElement>('admin-dialog');
  withBusy(async () => {
    const data = await api<CmsPayload>('homepage');
    products = data.products;
    mediaLibrary = data.mediaLibrary.filter(url => sanitizeImageSrc(url, ''));
    mediaPreviews = data.mediaPreviews ?? {};
    setConfig(data.config);
  });
  editor.addEventListener('submit', event => {
    event.preventDefault();
    if (!isDirty()) return;
    const invalid = findInvalid(config);
    if (invalid) {
      const [section] = invalid.path;
      active = tabs.findIndex(([, ...sections]) => sections.some(key => key === section));
      rerender(invalid.path.join('-'), 'section-' + active);
      reportError(new Error(invalid.message));
      return;
    }
    withBusy(async () => {
      const result = validateAndNormalizeHomepageConfig(config);
      if (!result.ok) throw new Error(result.error);
      const data = await api<CmsPayload>('homepage', 'PUT', result.data);
      setConfig(data.config);
    });
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'confirm') return;
    dialog.returnValue = '';
    withBusy(async () => {
      const data = await api<CmsPayload>('reset', 'POST');
      setConfig(data.config);
    });
  });
  byId('logout').addEventListener('click', () => {
    if (isDirty() && !window.confirm('Keluar dan buang perubahan yang belum disimpan?')) return;
    withBusy(async () => {
      await api('logout', 'POST');
      savedJson = JSON.stringify(config);
      location.reload();
    });
  });
  window.addEventListener('beforeunload', event => {
    if (!isDirty()) return;
    event.preventDefault();
  });
}
