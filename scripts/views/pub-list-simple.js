import {
  escapeHtml, renderAuthors, renderKeywords, renderLinks, renderVenue,
} from './_shared.js';

// Markdown-style inline links: `[label](url)` becomes <a>, rest is escaped.
function renderInlineLinks(text) {
  return escapeHtml(text).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const ext = /^https?:\/\//.test(url) || /\.pdf$/i.test(url)
      ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${url}"${ext}>${label}</a>`;
  });
}

// A work counts as first/co-first when the entry says so explicitly
// (`firstAuthor: true`), or when the `self` author leads the author list
// or carries the co-first mark.
function isFirstAuthorWork(p) {
  if (p.firstAuthor != null) return !!p.firstAuthor;
  const idx = (p.authors ?? []).findIndex((a) => a.self);
  if (idx < 0) return false;
  return idx === 0 || !!p.authors[idx].coFirst;
}

export function renderPublicationListSimple(container, config, ctx) {
  const items = ctx.publications.filter(config.filter ?? (() => true));
  const isCompact = config.density === 'compact';

  const toggle = config.firstToggle ? `
        <button class="first-toggle" type="button" role="switch" aria-checked="false"
                aria-label="Show first-author and co-first-author works only">
          <span class="first-toggle__label">First / co-first</span>
          <span class="first-toggle__track" aria-hidden="true"><span class="first-toggle__thumb"></span></span>
        </button>` : '';

  container.innerHTML = `
    <div class="container">
      <header class="section__head${config.firstToggle ? ' section__head--split' : ''}" data-reveal>
        <h2 class="section__title">${escapeHtml(config.title ?? '')}</h2>${toggle}
        ${config.lede ? `<p class="section__lede">${escapeHtml(config.lede)}</p>` : ''}
      </header>
      <ol class="pub-list pub-list--simple ${isCompact ? 'pub-list--compact' : ''}" role="list">
        ${items.map((p) => {
          const tldr  = p.tldr ? `<p class="pub__tldr"><span class="pub__tldr-badge">TL;DR</span><span class="pub__tldr-text">${renderInlineLinks(p.tldr)}</span></p>` : '';
          const kws   = renderKeywords(p.keywords);
          const links = renderLinks(p.links);
          const body  = (tldr + kws + links).trim();
          return `
          <li class="pub pub--simple" data-reveal data-first="${isFirstAuthorWork(p)}">
            <article id="${escapeHtml(p.id ?? '')}">
              <header class="pub__head">
                <div class="pub__col">
                  <h3 class="pub__title">${escapeHtml(p.title)}</h3>
                  ${renderAuthors(p.authors)}
                  ${body ? `<div class="pub__main">${tldr}${kws}${links}</div>` : ''}
                </div>
                ${renderVenue(p.venue)}
              </header>
            </article>
          </li>
        `;}).join('')}
      </ol>
    </div>
  `;

  if (config.firstToggle) {
    const btn  = container.querySelector('.first-toggle');
    const list = container.querySelector('.pub-list');
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-checked') !== 'true';
      btn.setAttribute('aria-checked', String(on));
      list.classList.toggle('pub-list--first-only', on);
    });
  }
}
