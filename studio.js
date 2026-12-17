const $ = id => document.getElementById(id);
const controls = document.querySelector('#editor fieldset');
const category = $('category');
const pending = new Map();
const message = text => { $('status').textContent = text; };
for (const [slug, name] of Object.entries(galleryCategories)) {
  category.add(new Option(name, slug));
}

let catalog;

function askName(label, value, callback, isSection = true) {
  const input = $('nameInput');
  input.value = value;
  input.required = isSection;
  input.maxLength = isSection ? 48 : 90;
  input.oninput = () => input.setCustomValidity('');
  input.setCustomValidity('');
  $('prompt').textContent = label;
  $('cancel').onclick = () => $('naming').close();
  $('nameForm').onsubmit = event => {
    event.preventDefault();
    const name = input.value.trim();
    if (isSection && (!name || catalog.sections.some(s => s.name !== value &&
      s.name.toLowerCase() === name.toLowerCase()))) {
      input.setCustomValidity('Choose a name not used by an active or deleted category.');
      input.reportValidity();
      return;
    }
    $('naming').close();
    if (name !== value) callback(name);
  };
  $('naming').showModal();
  input.select();
}

function activeSections() {
  return catalog.sections.filter(section => !section.deleted);
}

function deletedSections() {
  return catalog.sections.filter(section => section.deleted);
}

function updateSections(sections, selected = category.value, deleted = deletedSections()) {
  run(async () => {
    catalog = await drewGallery.updateCatalog(catalog, [...sections, ...deleted]);
    renderSections(selected);
    if (!pending.size) await refresh();
    message('Categories saved.');
  });
}

function renderSections(selected) {
  const sections = activeSections();
  const deleted = deletedSections();
  $('trash').hidden = !deleted.length;
  $('deleted').replaceChildren();
  for (const item of deleted) {
    const row = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = item.name;
    const restore = document.createElement('button');
    restore.textContent = 'Restore';
    restore.onclick = () => {
      const next = sections.slice();
      next.splice(item.position, 0, { id: item.id, name: item.name });
      updateSections(next, selected, deleted.filter(s => s.id !== item.id));
    };
    row.append(name, restore);
    $('deleted').append(row);
  }
  category.replaceChildren();
  $('sections').replaceChildren();
  sections.forEach(({id, name}, index) => {
    category.add(new Option(name, id));
    const row = document.createElement('li');
    const title = document.createElement('span');
    title.textContent = name;
    const rename = document.createElement('button');
    rename.textContent = 'Rename';
    rename.onclick = () => askName('Category name', name, next =>
      updateSections(sections.map(item => item.id === id ? {id, name: next} : item)));
    const remove = document.createElement('button');
    remove.textContent = 'Delete';
    remove.className = 'delete-section';
    remove.disabled = sections.length === 1;
    if (remove.disabled) remove.title = 'Keep at least one active category';
    remove.onclick = () => {
      if (pending.size && category.value === id) {
        message('Publish or remove the pending photos before deleting this category.');
        return;
      }
      if (!confirm('Delete "' + name + '" from the portfolio? Its artwork will be kept. You can restore it under Deleted categories.')) return;
      const remaining = sections.filter(item => item.id !== id);
      const next = category.value === id ? remaining[Math.min(index, remaining.length - 1)].id : category.value;
      updateSections(remaining, next, [...deleted, {id, name, position: index, deleted: true}]);
    };
    row.append(title, rename, remove);
    for (const step of [-1, 1]) {
      const button = document.createElement('button');
      button.textContent = step < 0 ? '\u2191' : '\u2193';
      button.title = 'Move ' + name + (step < 0 ? ' up' : ' down');
      button.setAttribute('aria-label', button.title);
      const target = index + step;
      button.disabled = !sections[target];
      button.onclick = () => {
        const next = sections.slice();
        [next[index], next[target]] = [next[target], next[index]];
        updateSections(next);
      };
      row.append(button);
    }
    $('sections').append(row);
  });
  if (sections.some(item => item.id === selected)) category.value = selected;
  $('manage').hidden = false;
}

$('create').onclick = () => askName('New category', '', name => {
  const id = 'album-' + crypto.randomUUID();
  updateSections([...activeSections(), {id, name}], id);
});

function tile(src, container, label, action) {
  const card = document.createElement('div');
  const image = new Image();
  image.alt = category.selectedOptions[0].text;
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
  $('create').disabled = category.disabled = !!pending.size;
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
  $('view').href = sectionURL(category.value);
  const grid = $('published');
  grid.replaceChildren();
  let originals = [];
  if (Object.hasOwn(galleryCategories, category.value)) {
  const page = await fetch($('view').href, { cache: 'no-cache' });
  if (!page.ok) throw Error('Could not load gallery.');
  const doc = new DOMParser().parseFromString(await page.text(), 'text/html');
  originals = await originalsFor(category.value, doc);
  }
  const photos = await drewGallery.collection(category.value, originals);
  if (!photos.length) grid.textContent = 'No artwork yet.';
  const save = (updated, titles = false) => run(async () => {
    await drewGallery.save(category.value, updated, titles);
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
    if (catalog) {
      const rename = document.createElement('button');
      rename.className = 'rename';
      rename.textContent = photo.title || 'Add title';
      rename.title = 'Rename artwork';
      rename.onclick = () => askName('Artwork title', photo.title, title =>
        save(photos.map(item => item === photo ? {...item, title} : item), true), false);
      card.append(rename);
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
    catalog = await drewGallery.catalog().catch(() => null);
    if (catalog) renderSections(category.value);
    else message('Category management unavailable.');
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
      $('create').disabled = category.disabled = true;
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
    message('Published to ' + category.selectedOptions[0].text + '.');
  } finally {
    await refresh();
  }
});

if (drewGallery.configured) $('submit').disabled = false;
else message('Studio is not connected yet.');
