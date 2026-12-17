const $ = id => document.getElementById(id);
const controls = document.querySelector('#editor fieldset');
const category = $('category');
const pending = new Map();
const message = text => { $('status').textContent = text; };
for (const [slug, name] of Object.entries(galleryCategories)) {
  category.add(new Option(name, slug));
}

function tile(src, container, label, action) {
  const card = document.createElement('div');
  const image = new Image();
  image.alt = galleryCategories[category.value];
  image.src = src;
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = () => action(card);
  card.append(image, button);
  container.append(card);
  return card;
}

function discard(card) {
  URL.revokeObjectURL(card.querySelector('img').src);
  pending.delete(card);
  card.remove();
  $('publish').disabled = !pending.size;
  category.disabled = !!pending.size;
}

async function run(task) {
  controls.disabled = $('logout').disabled = $('submit').disabled = true;
  message('');
  try {
    await task();
  } catch (error) {
    if (error.message === 'Please sign in again.') {
      $('login').hidden = false;
      $('editor').hidden = true;
    }
    message(error.message);
  } finally {
    controls.disabled = $('logout').disabled = $('submit').disabled = false;
  }
}

async function refresh() {
  $('view').href = category.value + '.html';
  const grid = $('published');
  grid.replaceChildren();
  const page = await fetch($('view').href, { cache: 'no-cache' });
  if (!page.ok) throw Error('Could not load gallery.');
  const doc = new DOMParser().parseFromString(await page.text(), 'text/html');
  const originals = await originalsFor(category.value, doc);
  const photos = await drewGallery.collection(category.value, originals);
  const save = updated => run(async () => {
    await drewGallery.save(category.value, updated);
    await refresh();
  });
  photos.forEach((photo, index) => {
    const card = tile(photo.src, grid, photo.original ? (photo.hidden ? 'Show' : 'Hide') : 'Delete', () => {
      if (photo.original) {
        save(photos.map(item => item === photo ? {...item, hidden: !item.hidden} : item));
      } else if (confirm('Permanently delete this photo from the gallery?')) {
        run(async () => {
          await drewGallery.remove(photo.path);
          await refresh();
        });
      }
    });
    card.classList.toggle('muted', photo.hidden);
    const actions = document.createElement('div');
    actions.append(card.querySelector('button'));
    for (const delta of [-1, 1]) {
      const target = index + delta;
      const move = document.createElement('button');
      move.title = delta < 0 ? 'Move earlier' : 'Move later';
      move.setAttribute('aria-label', move.title);
      move.textContent = delta < 0 ? '\u2190' : '\u2192';
      move.disabled = !photos[target];
      move.onclick = () => {
        const updated = photos.slice();
        [updated[index], updated[target]] = [updated[target], updated[index]];
        save(updated);
      };
      if (delta < 0) actions.prepend(move);
      else actions.append(move);
    }
    card.append(actions);
  });
}

$('login').onsubmit = event => {
  event.preventDefault();
  run(async () => {
    try {
      await drewGallery.signIn($('email').value.trim(), $('password').value);
    } finally {
      $('password').value = '';
    }
    $('login').hidden = true;
    $('editor').hidden = false;
    await refresh();
  });
};

$('logout').onclick = async () => {
  $('logout').disabled = controls.disabled = true;
  try { await drewGallery.signOut(); } finally { location.reload(); }
};
category.onchange = () => run(refresh);

async function resize(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 25000000)
    throw Error('Choose a JPEG, PNG or WebP under 25 MB.');
  const image = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const encode = type => new Promise(resolve => canvas.toBlob(resolve, type, .9));
  let blob = await encode('image/webp');
  if (blob?.type !== 'image/webp') {
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    blob = await encode('image/jpeg');
  }
  if (!blob) throw Error('Could not convert this photo.');
  if (blob.size > 4194304) throw Error('Photo is too large. Choose a smaller copy.');
  return blob;
}

$('files').onchange = () => queueFiles(Array.from($('files').files));
const picker = document.querySelector('.picker');
picker.ondragover = event => event.preventDefault();
picker.ondrop = event => {
  event.preventDefault();
  if (!controls.disabled) queueFiles(Array.from(event.dataTransfer.files));
};
const queueFiles = files => run(async () => {
  $('files').value = '';
  const errors = [];
  for (const file of files) {
    try {
      const blob = await resize(file);
      tile(URL.createObjectURL(blob), $('pending'), 'Remove', discard);
      pending.set($('pending').lastElementChild, blob);
      category.disabled = true;
      $('publish').disabled = false;
    } catch (error) {
      errors.push(file.name + ': ' + error.message);
    }
  }
  message(errors.join(' '));
});

$('publish').onclick = () => run(async () => {
  const total = pending.size;
  let count = 0;
  try {
    for (const [card, blob] of pending) {
      message('Publishing ' + (count + 1) + ' of ' + total);
      await drewGallery.publish(category.value, blob);
      discard(card);
      count++;
    }
    message('Published to ' + galleryCategories[category.value] + '.');
  } finally {
    await refresh();
  }
});

if (drewGallery.configured) $('submit').disabled = false;
else message('Studio is not connected yet.');
