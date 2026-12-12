const dialog = document.querySelector('.player');
const video = dialog.querySelector('video');
const errorMessage = dialog.querySelector('[role="alert"]');

if (dialog.showModal) {
  for (const link of document.querySelectorAll('.reel')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.querySelector('strong').textContent = link.dataset.title;
      video.setAttribute('aria-label', 'Présentation de ' + link.dataset.title);
      video.poster = link.querySelector('img').src;
      video.hidden = false;
      errorMessage.hidden = true;
      errorMessage.querySelector('a').href = link.href;
      dialog.showModal();
      video.src = link.href;
      // Leave native controls available if autoplay is restricted.
      video.play().catch(() => {});
    });
  }

  video.addEventListener('error', () => {
    if (!dialog.open) return;
    video.hidden = true;
    errorMessage.hidden = false;
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
}
