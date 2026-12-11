(() => {
  const panel = document.querySelector('.web-side-panel');
  if (!panel) return;

  const links = [...panel.querySelectorAll('a')];
  const normalize = (value) => new URL(value, location.href).pathname.replace(/index\.html$/, '').replace(/\/$/, '');

  function setIndicator() {
    const active = panel.querySelector('a.active') || links[0];
    if (!active) return;
    if (matchMedia('(max-width: 900px)').matches) {
      panel.style.setProperty('--indicator-x', `${active.offsetLeft - panel.clientLeft - 2}px`);
      panel.style.setProperty('--indicator-width', `${active.offsetWidth}px`);
    } else {
      panel.style.setProperty('--indicator-y', `${active.offsetTop - panel.clientTop - 2}px`);
      panel.style.setProperty('--indicator-height', `${active.offsetHeight}px`);
    }
  }

  function markActive(url) {
    const target = normalize(url);
    links.forEach((link) => link.classList.toggle('active', normalize(link.href) === target));
    setIndicator();
  }

  async function loadPage(url, push = true) {
    const current = document.getElementById('web-content');
    if (!current) return;
    markActive(url);
    current.classList.add('web-content-slide-out');

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Page request failed');
      const documentNext = new DOMParser().parseFromString(await response.text(), 'text/html');
      const next = documentNext.querySelector('main');
      if (!next) throw new Error('Page content was not found');

      const pageStyle = documentNext.querySelector('head style');
      document.getElementById('web-page-style')?.remove();
      if (pageStyle) {
        const style = document.createElement('style');
        style.id = 'web-page-style';
        style.textContent = pageStyle.textContent;
        document.head.append(style);
      }

      next.id = 'web-content';
      current.replaceWith(next);
      next.classList.add('web-content-slide-in');
      document.title = documentNext.title;
      if (push) history.pushState({}, '', url);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      location.href = url;
    }
  }

  links.forEach((link) => link.addEventListener('click', (event) => {
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || normalize(url.href) === normalize(location.href)) return;
    event.preventDefault();
    loadPage(url.href);
  }));

  addEventListener('popstate', () => loadPage(location.href, false));
  addEventListener('resize', setIndicator);
  markActive(location.href);
})();
