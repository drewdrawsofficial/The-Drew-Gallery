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

// Path-based descriptions keep original artwork accessible when moved or featured.
const originalAlt = {
  "assets/Drawing Port/drawing (1).jpg": "Shaded pencil portrait with parted lips",
  "assets/Drawing Port/drawing (1).png": "Softly outlined portrait with wavy hair",
  "assets/Drawing Port/drawing (2).jpg": "Smiling face with eyes closed",
  "assets/Drawing Port/drawing (2).png": "Upside-down study of a dog’s face",
  "assets/Drawing Port/drawing (3).jpg": "Front-facing portrait with a mustache",
  "assets/Drawing Port/drawing (3).png": "Ink portrait with a patterned background",
  "assets/Drawing Port/drawing (4).jpg": "Smiling face with glasses and a beard",
  "assets/Drawing Port/drawing (4).png": "Close study of a smile and dark hair",
  "assets/Drawing Port/drawing (5).jpg": "Light pencil sketch of a smiling face",
  "assets/Drawing Port/drawing (5).png": "Shaded portrait with rectangular glasses",
  "assets/Drawing Port/drawing (6).jpg": "Page of small portrait studies",
  "assets/Drawing Port/drawing (6).png": "Pencil sketch with a broad smile",
  "assets/Drawing Port/drawing (7).png": "Charcoal portrait with bangs",
  "assets/Drawing Port/drawing (8).png": "Close shaded study of a face turned sideways",
  "assets/Drawing Port/drawing (9).png": "Small head study on warm paper",
  "assets/Drawing Port/drawing (10).png": "Figure studies with handwritten notes",
  "assets/Drawing Port/drawing (11).png": "Comic panel with a raised hand and speech bubble",
  "assets/Drawing Port/drawing (12).png": "Three-quarter portrait with a raised chin",
  "assets/Drawing Port/drawing (13).png": "Portrait with softly shaded cheeks",
  "assets/Drawing Port/drawing (14).png": "Head resting against a hand",
  "assets/casual color/casual-color (1).JPG": "View through a shaded arch into greenery",
  "assets/casual color/casual-color (2).JPG": "Overhead view into a building interior",
  "assets/casual color/casual-color (3).jpg": "Warm lights around an octagonal opening",
  "assets/casual color/casual-color (4).jpg": "Bright pink and blue aquarium gravel",
  "assets/casual color/casual-color (5).jpg": "Orange and white fish among dark plants",
  "assets/casual color/casual-color (6).JPG": "Trees between brick apartment buildings",
  "assets/casual color/casual-color (7).JPG": "Wooden figure with arms outstretched by a window",
  "assets/casual color/casual-color (8).JPG": "Fine branches against pale blue sky",
  "assets/casual color/casual-color (9).JPG": "Tall red building with a circular window",
  "assets/casual color/casual-color (10).JPG": "Low rooftops beneath a blue sky",
  "assets/casual color/casual-color (11).JPG": "Sunlight falling across a face in glasses",
  "assets/casual color/casual-color (12).JPG": "Yellow flower in shadowed grass",
  "assets/casual color/casual-color (13).JPG": "Sun breaking through dark clouds",
  "assets/events & marketing/event&marketing (1).JPG": "Printed material and decorations on a table",
  "assets/events & marketing/event&marketing (2).jpg": "Bright diagonal lights over a stage",
  "assets/events & marketing/event&marketing (3).JPG": "Overhead view of a tabletop display",
  "assets/events & marketing/event&marketing (4).jpg": "Portrait with gold-toned braids in dim light",
  "assets/events & marketing/event&marketing (5).jpg": "Face framed by braids against black",
  "assets/events & marketing/event&marketing (6).jpg": "Stage equipment beneath a row of lights",
  "assets/events & marketing/event&marketing (7).jpg": "Two figures in purple and red light",
  "assets/events & marketing/event&marketing (8).JPG": "Guests at a red table",
  "assets/events & marketing/event&marketing (9).jpg": "Performer in a checked shirt",
  "assets/events & marketing/event&marketing (10).jpg": "Silhouette against illuminated panels",
  "assets/events & marketing/event&marketing (11).jpg": "Guitarist under purple stage lights",
  "assets/events & marketing/event&marketing (12).jpg": "Close view of a performer under blue and red lights",
  "assets/events & marketing/event&marketing (13).jpg": "Band performing against green stage lights",
  "assets/events & marketing/event&marketing (14).jpg": "Audience silhouetted against a lit stage",
  "assets/events & marketing/event&marketing (15).jpg": "Crowd gathered in front of a projection",
  "assets/events & marketing/event&marketing (16).jpg": "Decorated tree lit in red and green",
  "assets/b&w/b&w (1).jpg": "Streetlights along a dark road",
  "assets/b&w/b&w (2).jpg": "Long shadows stretching across a lawn",
  "assets/b&w/b&w (3).jpg": "Figure in a patterned dress, face in shadow",
  "assets/b&w/b&w (4).jpg": "Patterned dress seen from behind",
  "assets/b&w/b&w (5).jpg": "Sunlit portrait in glasses",
  "assets/b&w/b&w (6).jpg": "Upward gaze behind glasses",
  "assets/b&w/b&w (7).jpg": "Curly hair framing a face in dappled light",
  "assets/b&w/b&w (8).jpg": "Portrait with glasses against brick buildings",
  "assets/b&w/b&w (9).jpg": "Silhouetted portrait with a bright sleeve",
  "assets/b&w/b&w (10).jpg": "Smiling face tilted toward the camera",
  "assets/b&w/b&w (11).jpg": "Light sneakers against dark grass",
  "assets/b&w/b&w (12).jpg": "Figure bending forward in strong sunlight",
  "assets/b&w/b&w (13).jpg": "Outdoor portrait with glasses and headphones",
  "assets/Paint port/painting (1).png": "Colorful collage with a sunburst and layered portraits",
  "assets/Paint port/painting (2).png": "Pink interior with a seated figure",
  "assets/Paint port/painting (3).png": "Two figures in a field beneath a striped sunset",
  "assets/Paint port/painting (4).png": "Blue form rising from a pale background",
  "assets/Paint port/painting (5).png": "Reclining face in orange and purple",
  "assets/Paint port/painting (6).png": "Branching red lines across green and gold",
  "assets/Paint port/painting (7).png": "Seated figures in a warm interior",
  "assets/Paint port/painting (8).png": "Open mouth painted in pink and red",
  "assets/Paint port/painting (9).png": "Golden light surrounding a pale figure",
  "assets/Paint port/painting (10).png": "Close-up of an eye behind a dark frame",
  "assets/Paint port/painting (11).png": "Open-mouthed figure above bold lettering",
  "assets/Paint port/painting (12).png": "Portrait with purple hair and a green background",
  "assets/Paint port/painting (13).png": "Figure in green beside a red television",
  "assets/Paint port/painting (14).png": "Two figures framed by a large open mouth",
  "assets/Paint port/painting (15).png": "Painted portrait in a red and white shirt",
  "assets/Paint port/painting (16).png": "Wooden drawing figure leaning forward",
  "assets/Paint port/painting (17).png": "Side profile against warm pastel colors",
  "assets/photoshoots/Halloween/halloween (1).jpg": "Group gathered in red light",
  "assets/photoshoots/Halloween/halloween (2).jpg": "Two figures beside a bright pink prop",
  "assets/photoshoots/Halloween/halloween (3).jpg": "Two faces under violet light",
  "assets/photoshoots/Halloween/halloween (4).jpg": "Group in red and purple shadows",
  "assets/photoshoots/Halloween/halloween (5).jpg": "Silhouette facing a purple-lit room",
  "assets/photoshoots/Halloween/halloween (6).jpg": "Hands reaching across a table in violet light",
  "assets/photoshoots/Halloween/halloween (7).jpg": "Side profile lit in magenta",
  "assets/photoshoots/Halloween/halloween (8).jpg": "Figure leaning over a glowing table",
  "assets/photoshoots/Halloween/halloween (9).jpg": "Face and outstretched arm under pink light",
  "assets/photoshoots/Halloween/halloween (10).jpg": "Two figures bending over a table",
  "assets/photoshoots/Halloween/halloween (11).jpg": "Hands and faces in deep purple light",
  "assets/photoshoots/Halloween/halloween (12).jpg": "Figure reaching across a pink-lit surface",
  "assets/photoshoots/Halloween/halloween (13).jpg": "Two people leaning into red light",
  "assets/photoshoots/Halloween/halloween (14).jpg": "Figure in dark clothing against magenta",
  "assets/photoshoots/Halloween/halloween (15).jpg": "Seated figure with a raised hand",
  "assets/photoshoots/Halloween/halloween (16).jpg": "Portrait beside a dark silhouette",
  "assets/photoshoots/Halloween/halloween (17).jpg": "Face framed by pink light and shadows",
  "assets/photoshoots/Halloween/halloween (18).jpg": "Front-facing figure in red light",
  "assets/photoshoots/Halloween/halloween (19).jpg": "Two figures against purple light",
  "assets/photoshoots/Halloween/halloween (20).jpg": "Shadowed portrait with a hand near the face",
  "assets/photoshoots/Halloween/halloween (21).jpg": "Silhouettes against a violet wall",
  "assets/photoshoots/Halloween/halloween (22).jpg": "Group portrait under colorful lighting",
  "assets/photoshoots/Halloween/halloween (23).jpg": "Figure with hands raised near the face",
  "assets/photoshoots/Halloween/halloween (24).jpg": "Glowing pink close-up with hands",
  "assets/photoshoots/Halloween/halloween (25).jpg": "Smiling face in vivid magenta",
  "assets/photoshoots/Couples Shoot/couples-shoot (1).JPG": "Two people lying side by side",
  "assets/photoshoots/Couples Shoot/couples-shoot (2).JPG": "Seated figure against a two-tone wall",
  "assets/photoshoots/Couples Shoot/couples-shoot (3).JPG": "Figure leaning toward a seated companion",
  "assets/photoshoots/Couples Shoot/couples-shoot (4).JPG": "Portrait with red roses in the foreground",
  "assets/photoshoots/Couples Shoot/couples-shoot (5).JPG": "Standing figure holding roses",
  "assets/photoshoots/Couples Shoot/couples-shoot (6).JPG": "Two people facing each other in warm light",
  "assets/photoshoots/Couples Shoot/couples-shoot (7).JPG": "Smiling figure looking toward a companion",
  "assets/photoshoots/Couples Shoot/couples-shoot (8).JPG": "Portrait over a companion’s shoulder",
  "assets/photoshoots/Couples Shoot/couples-shoot (9).JPG": "Figure in a dark shirt looking to the side",
  "assets/photoshoots/Couples Shoot/couples-shoot (10).JPG": "Seated portrait against a pale backdrop",
  "assets/photoshoots/Couples Shoot/couples-shoot (11).JPG": "Back view of a figure in a dark suit",
  "assets/photoshoots/Couples Shoot/couples-shoot (12).jpg": "Two people posed beside red flowers",
  "assets/photoshoots/Couples Shoot/couples-shoot (13).JPG": "Smiling profile against a gray wall",
  "assets/photoshoots/Couples Shoot/couples-shoot (14).JPG": "Front-facing portrait in a dark shirt",
  "assets/photoshoots/Couples Shoot/couples-shoot (15).jpg": "Two faces close together against black",
  "assets/photoshoots/Couples Shoot/couples-shoot (16).JPG": "Pair reclining beside red flowers",
  "assets/photoshoots/Couples Shoot/couples-shoot (17).jpg": "Close portrait with roses between two people",
  "assets/photoshoots/Couples Shoot/couples-shoot (18).JPG": "Pair framed by red flowers",
  "assets/photoshoots/Couples Shoot/couples-shoot (19).JPG": "Close-up of red petals and a face",
  "assets/photoshoots/Couples Shoot/couples-shoot (20).JPG": "Overhead view of a studio setup",
  "assets/photoshoots/Couples Shoot/couples-shoot (21).JPG": "Couple leaning together in conversation",
  "assets/photoshoots/Couples Shoot/couples-shoot (22).JPG": "Two people looking at each other",
  "assets/photoshoots/Couples Shoot/couples-shoot (23).JPG": "Pair standing shoulder to shoulder",
  "assets/portraits/portraits (20).jpg": "Figure in white seated in dappled shade",
  "assets/portraits/portraits (19).png": "Profile among dark leaves",
  "assets/portraits/portraits (18).jpg": "Seated portrait in white on the grass",
  "assets/portraits/portraits (17).jpg": "Figure looking back toward the camera",
  "assets/portraits/portraits (16).jpg": "Figure leaning beside a parked car",
  "assets/portraits/portraits (15).JPG": "Sunlit figure in yellow by a brick wall",
  "assets/portraits/portraits (14).jpg": "Portrait in a white patterned dress",
  "assets/portraits/portraits (13).JPG": "Figure in a white dress against a dark field",
  "assets/portraits/portraits (12).JPG": "Silhouetted figure on an open lawn",
  "assets/portraits/portraits (11).JPG": "Face in shadow with a bright background",
  "assets/portraits/portraits (10).JPG": "Head tilted toward clasped hands",
  "assets/portraits/portraits (1).jpg": "Portrait framed by dark hair",
  "assets/portraits/portraits (2).JPG": "Smiling figures holding a green object",
  "assets/portraits/portraits (3).jpg": "Seated portrait beside a yellow hydrant",
  "assets/portraits/portraits (4).jpg": "Two people in a warmly lit interior",
  "assets/portraits/portraits (5).jpg": "Seated figure in a dark studio",
  "assets/portraits/portraits (6).jpg": "Two figures posed against a dark background",
  "assets/portraits/portraits (7).jpg": "Figure in a pink dress seated on a sunlit lawn",
  "assets/portraits/portraits (8).jpg": "Wide view of a studio portrait setup",
  "assets/portraits/portraits (9).jpg": "Side view of a seated studio subject",
  "assets/photoshoots/Valentines/valentines (1).JPG": "Red roses in front of a face",
  "assets/photoshoots/Valentines/valentines (2).JPG": "Figure seated in a dim room",
  "assets/photoshoots/Valentines/valentines (3).JPG": "Smiling portrait in warm side light",
  "assets/photoshoots/Valentines/valentines (4).JPG": "Close-up of a smile behind glasses",
  "assets/photoshoots/Valentines/valentines (5).JPG": "Two shadowed faces against dark green",
  "assets/photoshoots/Valentines/valentines (6).JPG": "Portrait with dark hair and warm highlights",
  "assets/photoshoots/Valentines/valentines (7).JPG": "Curly-haired figure holding red flowers",
  "assets/photoshoots/Valentines/valentines (8).JPG": "Front-facing portrait with roses",
  "assets/photoshoots/Valentines/valentines (9).JPG": "Figure seated beneath pale drapery",
  "assets/photoshoots/Valentines/valentines (10).JPG": "Red bouquet held in front of a face",
  "assets/photoshoots/Valentines/valentines (11).JPG": "Flowers against white fabric",
  "assets/photoshoots/Valentines/valentines (12).JPG": "Portrait framed by a wide brim",
  "assets/photoshoots/Valentines/valentines (13).JPG": "Red petals below a curly-haired face",
  "assets/photoshoots/Valentines/valentines (14).JPG": "Side glance over red roses",
  "assets/photoshoots/Valentines/valentines (15).JPG": "Portrait with red flowers and dark shadows"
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
        fetch: (input, init) => fetch(input, {...init, signal: AbortSignal.timeout(20000)}),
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
      if (response.status === 403) throw Error('Only Drew can access Artist Studio.');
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
      auth?.stopAutoRefresh();
      auth = null;
      store?.removeItem(sessionKey);
      document.dispatchEvent(new Event('studio-signed-out'));
    }
  }

  async function verifyEditor() {
    // Stored session data alone never grants access.
    if (await request('/rest/v1/rpc/is_gallery_editor', {}) !== true) {
      await signOut().catch(() => {});
      throw Error('Only Drew can access Artist Studio.');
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
    if (!saved) throw Error('The categories changed in another session. Reload Studio and try again.');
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
  const originals = Array.from((root.querySelector('#originals')?.content || root).querySelectorAll('.gallery-card img'), image => {
    const src = image.getAttribute('src');
    return { original: true, path: decodeURIComponent(src), src, image };
  });
  if (category === 'portraits') {
    try {
      const response = await fetch('uploads.json', {cache: 'no-cache', signal: AbortSignal.timeout(15000)});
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
  const originals = Array.from(document.querySelector('#originals').content.querySelectorAll('img'),image=>({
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
        return [{...originalsByPath.get(item.path), title:item.title, alt:item.alt || originalAlt[item.path], hidden:item.hidden, src}];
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
    if (photo.image) grid.ownerDocument.adoptNode(card);
    image.dataset.title = photo.title || '';
    if (photo.alt || (photo.title && !photo.image)) image.alt = photo.alt || photo.title;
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
  const grid = document.querySelector('.category-grid');
  const fragment = document.createDocumentFragment();
  fragment.append(...grid.children);
  grid.textContent = 'Loading collections...';
  const {sections} = await drewGallery.catalog();
  const template = fragment.querySelector('a').cloneNode(true);
  const cards = await Promise.all(sections.filter(item => !item.deleted && !item.removed).map(async ({id, name, cover, items}) => {
    if (!Object.hasOwn(galleryCategories, id) && !/^album-[0-9a-f-]{36}$/.test(id)) return;
    const card = fragment.querySelector('a[href="' + sectionURL(id) + '"]') || template.cloneNode(true);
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
  if (section?.deleted || section?.removed || (data && !section)) {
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
  renderPortfolio().catch(()=>{document.querySelector('.category-grid').textContent='Collections temporarily unavailable. Please reload.';});
}

async function renderFeatured() {
  const {sections} = await drewGallery.catalog();
  if (!sections.some(s => s.items)) return;
  const featured = sections.filter(s => !s.deleted && !s.removed).flatMap(s => (s.items || [])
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
    img.alt = item.alt || originalAlt[item.path] || item.label;
    card.querySelector('p').textContent = item.label;
    featuredImages.push(img);
    grid.append(card);
  }
  featuredImages.forEach(bindArtwork);
  if (!featured.length) grid.textContent = 'No featured artwork yet.';
}
if (document.querySelector('#featured-lightbox')) {
  const samples = document.querySelector('.samples .art-grid');
  samples.hidden = true;
  renderFeatured().then(()=>{samples.hidden=false;}).catch(()=>{
    samples.replaceChildren('Featured work temporarily unavailable.');
    samples.hidden=false;
  });
}
