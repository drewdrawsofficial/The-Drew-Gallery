// Shared by the featured gallery and every collection.
const lightbox = document.querySelector('.lightbox');
const galleryImages = Array.from(document.querySelectorAll('.gallery-card img'));
const featuredImages = Array.from(document.querySelectorAll('.samples .art-card img'));
const imagesInView = lightbox.id === 'featured-lightbox' ? featuredImages : galleryImages;
const expandedImage = lightbox.querySelector('img');
const closeControl = lightbox.querySelector('.lightbox-close');
const nextControl = lightbox.querySelector('.lightbox-next');
let activeIndex = 0;
let opener;
lightbox.setAttribute('aria-modal', 'true');

function showImage(index) {
  if (!imagesInView.length) return;
  activeIndex = (index + imagesInView.length) % imagesInView.length;
  const image = imagesInView[activeIndex];
  expandedImage.src = image.src;
  expandedImage.alt = image.alt;
  lightbox.setAttribute('aria-label', image.alt + ', ' + (activeIndex+1) + ' of ' + imagesInView.length);
  const title = lightbox.querySelector('.art-title');
  if (title) title.textContent = image.dataset.title || '';
}
function openLightbox(index) {
  if (!imagesInView[index]) return;
  opener = imagesInView[index];
  showImage(index);
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden','false');
  closeControl.focus();
  document.querySelectorAll('body > header, body > main, body > footer, body > .skip').forEach(el=>el.inert=true);
}
function closeLightbox() {
  lightbox.classList.remove('open');
  document.querySelectorAll('body > header, body > main, body > footer, body > .skip').forEach(el=>el.inert=false);
  opener?.focus({preventScroll:true});
  lightbox.setAttribute('aria-hidden','true');
  expandedImage.removeAttribute('src');
}
const boundImages = new WeakSet();
function bindArtwork(image, index) {
  image.tabIndex = 0;
  image.setAttribute('role','button');
  image.setAttribute('aria-haspopup','dialog');
  image.setAttribute('aria-label', 'Open ' + image.alt + ', ' + (index + 1) + ' of ' + imagesInView.length);
  if (boundImages.has(image)) return;
  boundImages.add(image);
  image.addEventListener('click',()=>openLightbox(imagesInView.indexOf(image)));
  image.addEventListener('keydown',event=>{
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      image.click();
    }
  });
  for (const type of ['contextmenu','dragstart']) image.addEventListener(type,e=>e.preventDefault());
}
imagesInView.forEach(bindArtwork);
closeControl.onclick = closeLightbox;
lightbox.querySelector('.lightbox-prev').onclick = ()=>showImage(activeIndex-1);
nextControl.onclick = ()=>showImage(activeIndex+1);
lightbox.onclick = event=>{if(event.target===lightbox) closeLightbox()};
document.addEventListener('keydown',event=>{
  if (!lightbox.classList.contains('open')) return;
  if (event.key==='Escape') closeLightbox();
  if (event.key==='ArrowLeft') showImage(activeIndex-1);
  if (event.key==='ArrowRight') showImage(activeIndex+1);
  if (event.key==='Tab' && document.activeElement===(event.shiftKey?closeControl:nextControl)){
    event.preventDefault();
    (event.shiftKey?nextControl:closeControl).focus();
  }
});
