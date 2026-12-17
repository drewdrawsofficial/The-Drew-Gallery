const galleryCategories = { portraits: "Portraits" };

// GitHub Pages generates uploads.json from the published files at build time.
async function listUploads(category) {
  const response = await fetch('uploads.json', {cache: 'no-cache'});
  if (!response.ok) throw Error('Gallery index unavailable');
  // Existing hand-curated cards retain their original order and work offline.
  const existing = new Set(galleryImages.map(image => '/' + decodeURIComponent(image.getAttribute('src'))));
  const prefix = '/assets/' + category + '/';
  return (await response.json())
    .filter(path => path.startsWith(prefix) && !existing.has(path))
    .map(path => ({src: path.slice(1).split('/').map(encodeURIComponent).join('/')}));
}

// The existing lightbox uses galleryImages and activeIndex from the category page.
async function loadPublishedPhotos(category) {
  const grid = document.querySelector('.gallery-grid');
  const photos = await listUploads(category);
  const cards = document.createDocumentFragment();
  const images = photos.map(({ src }) => {
    const card = document.createElement('article');
    card.className = 'art-card gallery-card';
    const image = new Image();
    image.alt = galleryCategories[category] + ' portfolio image';
    image.loading = 'lazy';
    image.draggable = false;
    image.src = src;
    image.addEventListener('click', () => openLightbox(galleryImages.indexOf(image)));
    image.addEventListener('contextmenu', event => event.preventDefault());
    card.append(image);
    cards.append(card);
    return image;
  });
  if (lightbox.classList.contains('open')) activeIndex += images.length;
  galleryImages.unshift(...images);
  grid.prepend(cards);
}

if (document.currentScript.dataset.category) {
  loadPublishedPhotos(document.currentScript.dataset.category).catch(error => console.warn('New photos unavailable', error));
}
