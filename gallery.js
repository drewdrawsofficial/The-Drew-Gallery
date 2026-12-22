// Public connection details only. Never paste a secret or service_role key.
const galleryProject = {
  url: "https://shdczmkphxkysmswhetk.supabase.co",
  key: "sb_publishable_B5-6vjat-vsUteZ67ODMSg_yWk7n118"
};

const galleryCategories = {
  "portraits": "Portraits",
  "drawing-portfolio": "Drawing Portfolio",
  "paint-portfolio": "Paint Portfolio",
  "black-and-white": "Black & White",
  "casual-color": "Casual Color",
  "events-marketing": "Events & Marketing",
  "couples-shoot": "Couples Shoot",
  "halloween": "Halloween",
  "valentines": "Valentines"
};

const drewGallery = (() => {
  const { url, key } = galleryProject;
  const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) && key.startsWith('sb_publishable_');
  const bucket = 'drew-gallery';
  const storage = '/storage/v1/object/';
  const sessionKey = 'drew-studio-session';
  let auth;
  let store;
  function client(storage) {
    store = storage;
    if (!auth) {
      // Only Studio initializes auth. Public gallery pages stay anonymous.
      auth = new StudioAuth.AuthClient({
        url: url + '/auth/v1',
        headers: { apikey: key },
        storageKey: sessionKey,
        storage: {
          getItem: k => store.getItem(k),
          setItem: (k, v) => store.setItem(k, v),
          removeItem: k => store.removeItem(k)
        },
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false
      });
      auth.onAuthStateChange(event => {
        if (event === 'SIGNED_OUT' && !store.getItem(sessionKey))
          document.dispatchEvent(new Event('studio-signed-out'));
      });
    }
    return auth;
  }

  async function request(path, body, method = 'POST') {
    const headers = { apikey: key, 'Content-Type': body instanceof Blob ? body.type : 'application/json' };
    if (path === '/rest/v1/gallery_layouts') headers.Prefer = 'resolution=merge-duplicates,return=minimal';
    if (method === 'PATCH') headers.Prefer = 'return=representation';
    if (auth) {
      const {data, error} = await auth.getSession();
      if (error || !data.session) throw Error('Please sign in again.');
      headers.Authorization = 'Bearer ' + data.session.access_token;
    }
    const response = await fetch(url + path, {
      method, headers, cache: 'no-store', body: body instanceof Blob ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(60000)
    });
    if (!response.ok) {
      if (response.status === 401) throw Error('Please sign in again.');
      if (response.status === 403) throw Error('Editor access required.');
      if (response.status === 429) throw Error('Too many requests. Please try again later.');
      throw Error('Gallery request failed (' + response.status + ').');
    }
    const data = await response.text();
    if (data) return JSON.parse(data);
  }

  async function signOut() {
    try {
      if (auth) await auth.signOut({scope: 'local'});
    } finally {
      store?.removeItem(sessionKey);
      document.dispatchEvent(new Event('studio-signed-out'));
    }
  }

  async function verifyEditor() {
    // Stored session data alone never grants access.
    if (await request('/rest/v1/rpc/is_gallery_editor', {}) !== true) {
      await signOut().catch(() => {});
      throw Error('This account is not a gallery editor.');
    }
    return true;
  }

  async function signIn(email, password, remember) {
    const storage = remember ? localStorage : sessionStorage;
    const {error} = await client(storage).signInWithPassword({email, password});
    if (error) throw error;
    (remember ? sessionStorage : localStorage).removeItem(sessionKey);
    return verifyEditor();
  }

  async function restore() {
    const storage = sessionStorage.getItem(sessionKey) ? sessionStorage : localStorage;
    if (!storage.getItem(sessionKey)) return false;
    const {data, error} = await client(storage).getSession();
    if (error) throw error;
    if (!data.session) return false;
    return verifyEditor();
  }

  async function list(category) {
    const photos = [];
    for (let offset = 0; offset < 5000; offset += 100) {
      const rows = await request(storage + 'list/' + bucket, {
        prefix: category + '/', limit: 100, offset,
        sortBy: { column: 'created_at', order: 'desc' }
      });
      for (const row of rows) {
        if (!/^[a-z0-9-]+\.(webp|jpg)$/.test(row.name)) continue;
        const path = category + '/' + row.name;
        photos.push({ path, src: url + storage + 'public/' + bucket + '/' + path });
      }
      if (rows.length < 100) return photos;
    }
    throw Error('Collection limit reached. Contact the gallery owner.');
  }

  const catalogPath = '/rest/v1/gallery_catalog?id=eq.1';
  async function catalog() {
    if (!auth) {
      // After the migration, anonymous readers can only see the published projection.
      try {
        const published = await request('/rest/v1/rpc/published_gallery', {});
        if (!Array.isArray(published?.sections)) throw Error('Invalid gallery response');
        return published;
      } catch (error) {
        // Older installations have no projection function.
        if (error.message !== 'Gallery request failed (404).') throw error;
      }
    }
    const [row] = await request(catalogPath, undefined, 'GET');
    if (!row) throw Error('Category setup incomplete.');
    return row;
  }
  async function updateCatalog(current, sections) {
    const [saved] = await request(catalogPath + '&revision=eq.' + current.revision,
      { sections, revision: current.revision + 1 }, 'PATCH');
    if (!saved) throw Error('Another editor changed the categories. Reload Studio and try again.');
    return saved;
  }

  const layouts = '/rest/v1/gallery_layouts';
  async function collection(category, originals) {
    const [uploads, rows] = await Promise.all([
      list(category), request(layouts + '?category=eq.' + category, undefined, 'GET')
    ]);
    const layout = rows[0] || { sequence: [], hidden: [] };
    const all = [...uploads, ...originals];
    const byPath = new Map(all.map(item => [item.path, item]));
    const ordered = layout.sequence.map(key => byPath.get(key)).filter(Boolean);
    const photos = [...all.filter(item => !layout.sequence.includes(item.path)), ...ordered];
    for (const photo of photos) {
      photo.hidden = layout.hidden.includes(photo.path);
      photo.title = layout.titles?.[photo.path] || '';
    }
    return photos;
  }

  return {
    catalog, updateCatalog, collection,
    save: (category, photos, includeTitles = false) => request(layouts, {
      ...(includeTitles ? {titles: Object.fromEntries(photos.filter(p => p.title).map(p => [p.path, p.title]))} : {}),
      category, sequence: photos.map(p => p.path), hidden: photos.filter(p => p.hidden).map(p => p.path)
    }),
    configured, signIn, signOut, restore, list,
    publish: (category, blob) => request(storage + bucket + '/' + category + '/' + crypto.randomUUID() + (blob.type === 'image/jpeg' ? '.jpg' : '.webp'), blob),
    remove: path => request(storage + bucket, { prefixes: [path] }, 'DELETE')
  };
})();

async function originalsFor(category, root) {
  const originals = Array.from(root.querySelectorAll('.gallery-card img'), image => {
    const src = image.getAttribute('src');
    return { original: true, path: decodeURIComponent(src), src, image };
  });
  if (category === 'portraits') {
    try {
      const response = await fetch('uploads.json', {cache: 'no-cache'});
      const seen = new Set(originals.map(item => item.path));
      for (const file of await response.json()) {
        const path = file.slice(1);
        if (path.startsWith('assets/portraits/') && !seen.has(path))
          originals.unshift({original: true, path, src: path.split('/').map(encodeURIComponent).join('/')});
      }
    } catch (error) { console.warn('Portrait index unavailable', error); }
  }
  return originals;
}

// Keep the hand-curated HTML when the backend is unavailable.
async function loadPublishedPhotos(category, sections) {
  const grid = document.querySelector('.gallery-grid');
  const originals = Array.from(grid.querySelectorAll('img'),image=>({
    image, path:decodeURIComponent(image.getAttribute('src')),src:image.getAttribute('src')
  }));
  let photos = originals;
  if (drewGallery.configured && !sections?.find(s=>s.id===category)?.items) {
    try { photos = await drewGallery.collection(category, originals); }
    catch (error) { console.warn('Studio unavailable', error); }
  }
  if (sections) {
    const saved = sections.find(s=>s.id===category)?.items;
    if (saved) {
      const originalsByPath = new Map(originals.map(p=>[p.path,p]));
      photos = saved.flatMap(item=>{
        const src = sourceFor(item.path);
        if (!src || item.deleted || item.removed) return [];
        return [{...originalsByPath.get(item.path), ...item, src}];
      });
    }
  }
  const current = galleryImages[activeIndex];
  const cards = [];
  const images = [];
  for (const photo of photos) {
    if (photo.hidden) continue;
    const image = photo.image || new Image();
    const card = image.closest('.gallery-card') || document.createElement('article');
    if (!photo.image) {
      card.className = 'art-card gallery-card';
      image.alt = (galleryCategories[category] || document.querySelector('h1').textContent) + ' portfolio image';
      image.loading = 'lazy';
      image.draggable = false;
      image.src = photo.src;
      card.append(image);
    }
    image.dataset.title = photo.title || '';
    if (photo.alt || photo.title) image.alt = photo.alt || photo.title;
    images.push(image);
    cards.push(card);
  }
  galleryImages.splice(0, galleryImages.length, ...images);
  grid.replaceChildren(...cards);
  images.forEach(bindArtwork);
  if (!images.length) grid.textContent = 'No artwork yet.';
  if (lightbox.classList.contains('open')) {
    activeIndex = images.indexOf(current);
    if (activeIndex < 0) closeLightbox();
  }
}

function sectionURL(id) {
  return Object.hasOwn(galleryCategories, id) ? id + '.html' : 'category.html?id=' + encodeURIComponent(id);
}

// Catalog metadata references stable asset paths. Moving a photo never copies its file.
function sourceFor(path) {
  if (typeof path !== 'string' || path.includes('..') || path.includes('\\')) return '';
  if (path.startsWith('assets/')) return path.split('/').map(encodeURIComponent).join('/');
  if (!/^[a-z0-9-]+\/[a-z0-9-]+\.(webp|jpg)$/.test(path)) return '';
  return galleryProject.url + '/storage/v1/object/public/drew-gallery/' + path;
}

async function renderPortfolio() {
  const {sections} = await drewGallery.catalog();
  const grid = document.querySelector('.category-grid');
  const template = grid.querySelector('a').cloneNode(true);
  const cards = await Promise.all(sections.filter(item => !item.deleted).map(async ({id, name, cover, items}) => {
    if (!Object.hasOwn(galleryCategories, id) && !/^album-[0-9a-f-]{36}$/.test(id)) return;
    const card = grid.querySelector('a[href="' + sectionURL(id) + '"]') || template.cloneNode(true);
    const custom = !Object.hasOwn(galleryCategories, id);
    const available = items?.filter(p => !p.hidden && !p.deleted && !p.removed);
    const chosen = available?.find(p => p.path === cover);
    const original = decodeURIComponent(card.querySelector('img').getAttribute('src'));
    if (custom || items) {
      const photos = available ? available.map(item => ({src: sourceFor(item.path),path:item.path})) : await drewGallery.collection(id, []).catch(() => null);
      const cover = (chosen && {src:sourceFor(chosen.path)}) || (!custom && photos?.find(p=>p.path===original)) || photos?.find(photo => !photo.hidden && photo.src);
      card.href = sectionURL(id);
      const image = card.querySelector('img');
      if (cover) {
        image.src = cover.src;
      } else {
        const placeholder = document.createElement('span');
        placeholder.className = 'empty-cover';
        placeholder.textContent = photos ? 'No artwork yet' : 'Preview unavailable';
        image.replaceWith(placeholder);
      }
      if (custom) card.querySelector('p').remove();
    }
    card.querySelector('h3').textContent = name;
    const preview = card.querySelector('img');
    if (preview) preview.alt = name + ' preview';
    return card;
  }));
  grid.replaceChildren(...cards.filter(Boolean));
}

async function renderSection(id) {
  const custom = !Object.hasOwn(galleryCategories, id);
  const grid = document.querySelector('.gallery-grid');
  const data = await drewGallery.catalog().catch(() => null);
  const section = data?.sections.find(item => item.id === id);
  if (section?.deleted || (data && !section)) {
    if (lightbox.classList.contains('open')) closeLightbox();
    galleryImages.length = 0;
    grid.textContent = 'This category is no longer available.';
    return;
  }
  if (!data) {
    grid.textContent = 'Gallery temporarily unavailable. Please reload.';
    galleryImages.length = 0;
    return;
  }
  if (!custom) loadPublishedPhotos(id,data?.sections).catch(console.warn);
  if (!section || (custom && !/^album-[0-9a-f-]{36}$/.test(id))) {
    if (custom) grid.textContent = data ? 'Category not found.' : 'Gallery temporarily unavailable.';
    return;
  }
  document.title = section.name + ' | The Drew Gallery';
  document.querySelectorAll('.category-page-hero .eyebrow, .category-page-hero h1, .section-heading h2')
    .forEach(el => el.textContent = section.name);
  if (custom) {
    await loadPublishedPhotos(id,data.sections);
  }
}

const sectionSlug = document.currentScript.dataset.category;
if (sectionSlug) {
  renderSection(sectionSlug === 'custom' ? new URLSearchParams(location.search).get('id') : sectionSlug);
} else if (document.querySelector('.category-grid')) {
  renderPortfolio().catch(console.warn);
}

async function renderFeatured() {
  const {sections} = await drewGallery.catalog();
  if (!sections.some(s => s.items)) return;
  const featured = sections.filter(s => !s.deleted).flatMap(s => (s.items || [])
    .filter(p => p.star && !p.hidden && !p.deleted && !p.removed && sourceFor(p.path))
    .map(p => ({...p, label:p.title || s.name}))).sort((a,b)=>a.star-b.star);
  if (lightbox.classList.contains('open')) closeLightbox();
  const grid = document.querySelector('.samples .art-grid');
  const template = grid.querySelector('article');
  featuredImages.length = 0;
  grid.replaceChildren();
  for (const item of featured) {
    const card = template.cloneNode(true);
    const img = card.querySelector('img');
    img.src = sourceFor(item.path);
    img.alt = item.alt || item.label;
    card.querySelector('p').textContent = item.label;
    featuredImages.push(img);
    grid.append(card);
  }
  featuredImages.forEach(bindArtwork);
  if (!featured.length) grid.textContent = 'No featured artwork yet.';
}
if (document.querySelector('#featured-lightbox')) renderFeatured().catch(console.warn);
