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
  let token;

  async function request(path, body, method = 'POST') {
    const headers = { apikey: key, 'Content-Type': body instanceof Blob ? body.type : 'application/json' };
    if (path === '/rest/v1/gallery_layouts') headers.Prefer = 'resolution=merge-duplicates,return=minimal';
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(url + path, {
      method, headers, body: body instanceof Blob ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(60000)
    });
    if (!response.ok) {
      if (response.status === 401) throw Error('Please sign in again.');
      if (response.status === 403) throw Error('Editor access required.');
      if (response.status === 429) throw Error('Too many requests. Please try again later.');
      if (path.startsWith('/auth/v1/token')) throw Error('Check your email and password.');
      throw Error('Gallery request failed (' + response.status + ').');
    }
    const data = await response.text();
    if (data) return JSON.parse(data);
  }

  async function signOut() {
    try {
      if (token) await request('/auth/v1/logout?scope=local');
    } finally {
      token = null;
    }
  }

  async function signIn(email, password) {
    const result = await request('/auth/v1/token?grant_type=password', { email, password });
    token = result.access_token;
    try {
      if (await request('/rest/v1/rpc/is_gallery_editor', {}) !== true)
        throw Error('This account is not a gallery editor.');
    } catch (error) {
      await signOut().catch(() => {});
      throw error;
    }
  }

  async function list(category) {
    const photos = [];
    for (let offset = 0; ; offset += 100) {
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
    for (const photo of photos) photo.hidden = layout.hidden.includes(photo.path);
    return photos;
  }

  return {
    collection,
    save: (category, photos) => request(layouts, {
      category, sequence: photos.map(p => p.path), hidden: photos.filter(p => p.hidden).map(p => p.path)
    }),
    configured, signIn, signOut, list,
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
async function loadPublishedPhotos(category) {
  const grid = document.querySelector('.gallery-grid');
  const originals = await originalsFor(category, document);
  let photos = originals;
  if (drewGallery.configured) {
    try { photos = await drewGallery.collection(category, originals); }
    catch (error) { console.warn('Studio unavailable', error); }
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
      image.alt = galleryCategories[category] + ' portfolio image';
      image.loading = 'lazy';
      image.draggable = false;
      image.src = photo.src;
      image.addEventListener('click', () => openLightbox(galleryImages.indexOf(image)));
      image.addEventListener('contextmenu', event => event.preventDefault());
      card.append(image);
    }
    images.push(image);
    cards.push(card);
  }
  galleryImages.splice(0, galleryImages.length, ...images);
  grid.replaceChildren(...cards);
  if (lightbox.classList.contains('open')) {
    activeIndex = images.indexOf(current);
    if (activeIndex < 0) closeLightbox();
  }
}

const sectionSlug = document.currentScript.dataset.category;
if (sectionSlug) loadPublishedPhotos(sectionSlug).catch(console.warn);
