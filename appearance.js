try {
  document.documentElement.classList.toggle('dark-mode',localStorage.getItem('drewGalleryTheme')==='dark');
} catch { /* Use light mode when site storage is blocked. */ }
