import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const baseUrl = 'https://gotowow.mx';
const postsDir = path.join(root, 'content', 'posts');
const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

async function loadPosts() {
  const names = (await fs.readdir(postsDir)).filter((name) => name.endsWith('.json'));
  const posts = [];
  for (const name of names) {
    const raw = await fs.readFile(path.join(postsDir, name), 'utf8');
    const post = JSON.parse(raw);
    if (post.published === true) posts.push(post);
  }
  return posts.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function replaceBlock(source, start, end, content) {
  const expression = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (!expression.test(source)) throw new Error(`No se encontró el bloque ${start}`);
  return source.replace(expression, `${start}${content}${end}`);
}

function card(post, prefix = '') {
  return `<article class="reveal visible blog-card"><span>${esc(post.category)}</span><h3><a href="${prefix}blog/${esc(post.slug)}/">${esc(post.title)}</a></h3><p>${esc(post.excerpt)}</p><a class="blog-card-link" href="${prefix}blog/${esc(post.slug)}/">Leer artículo</a></article>`;
}

/* Foto y cargo que acompañan la firma de cada artículo */
const AUTORES = {
  'Humberto Sánchez': { foto: 'assets/humberto-sanchez.webp', cargo: 'Co-Founder de WOW Marketing' },
  'Francisco Santoyo': { foto: 'assets/francisco-santoyo.webp', cargo: 'Co-Founder de WOW Marketing' },
};
const fechaLarga = (fecha) => new Date(`${fecha}T12:00:00Z`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/* Pie de las páginas internas: esta es la ÚNICA versión. Se escribe igual en /blog/ y en todos los artículos; el pie de la portada es otro y vive en index.html.
   "raiz" es la ruta hacia la portada. TikTok y LinkedIn: agregar aquí cuando existan las cuentas. */
const pieInterno = (raiz) => `<footer class="pie-interno"><div class="footer-brand"><a class="footer-logo" href="${raiz}" aria-label="WOW Marketing, ir al inicio"><img src="${raiz}assets/wow-logo-blanco.svg" alt="WOW Marketing" width="4788" height="1992"></a><p class="go-to-wow">GO TO <img class="gtw-logo" src="${raiz}assets/wow-wordmark-amarillo.svg" alt="WOW"></p></div><nav aria-label="Menú del pie de página"><h2>Menú</h2><a href="${raiz}#quienes-somos">Nosotros</a><a href="${raiz}#servicios">Servicios</a><a href="${raiz}#equipo">Equipo</a><a href="${raiz}#blog">Blog</a><a href="${raiz}#contacto">Contacto</a></nav><div class="footer-column"><h2>Información legal</h2><span>Aviso de privacidad</span><span>Términos y condiciones</span></div><div class="footer-column"><h2>¡Síguenos!</h2><a href="https://www.instagram.com/gotowow.mx/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/profile.php?id=61597079104015" target="_blank" rel="noopener">Facebook</a></div><div class="pie-interno-cierre"><p>© 2026 WOW Marketing. Todos los derechos reservados.</p><a class="footer-correo" href="mailto:contacto@gotowow.mx?subject=Quiero%20potenciar%20mi%20marca%20personal" data-copiar="contacto@gotowow.mx" title="Escríbenos desde tu correo">contacto@gotowow.mx</a></div></footer>`;

function articlePage(post) {
  const canonical = `${baseUrl}/blog/${encodeURIComponent(post.slug)}/`;
  const cover = String(post.cover || '').startsWith('http') ? post.cover : `${baseUrl}/${String(post.cover || 'assets/wow-compartir.png').replace(/^\//, '')}`;
  return `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(post.seo_title)}</title><meta name="description" content="${esc(post.seo_description)}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(post.seo_title)}"><meta property="og:description" content="${esc(post.seo_description)}"><meta property="og:image" content="${esc(cover)}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&display=swap"><link rel="stylesheet" href="../../styles.css?v=20261231-12"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:post.title,description:post.excerpt,datePublished:post.date,author:{'@type':'Person',name:post.author},publisher:{'@id':`${baseUrl}/#organizacion`,'@type':'Organization',name:'WOW Marketing'},inLanguage:'es-MX',image:cover,mainEntityOfPage:canonical})}</script><link rel="icon" type="image/svg+xml" href="../../assets/wow-isotipo.svg"></head><body class="pagina-articulo"><a class="skip-link" href="#articulo">Saltar al artículo</a><header class="nav" data-header><a class="brand" href="../../" aria-label="WOW Marketing, ir al inicio"><span class="brand-plate"><img src="../../assets/wow-logo-encabezado.svg" alt="WOW Marketing" width="4788" height="1992"></span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav-menu" aria-label="Abrir menú"><span></span><span></span><span></span></button><nav id="nav-menu" aria-label="Navegación"><a href="../../#quienes-somos">Nosotros</a><a href="../../#servicios">Servicios</a><a href="../../#equipo">Equipo</a><a href="../../#blog" aria-current="true">Blog</a><a href="../../#contacto">Contacto</a></nav></header><main id="articulo"><article class="article-page"><header><p class="eyebrow"><a class="eyebrow-pill tono-blue" href="../../#blog" aria-label="Blog Going to WOW: ver todos los artículos"><img class="eyebrow-iso" src="../../assets/wow-isotipo.svg" alt="">Blog <span class="pill-nombre">Going to WOW</span></a></p><p class="articulo-categoria">${esc(post.category)}</p><h1>${esc(post.title)}</h1><p class="article-excerpt">${esc(post.excerpt)}</p><p class="article-meta">${AUTORES[post.author] ? `<img class="autor-foto" src="../../${AUTORES[post.author].foto}" alt="${esc(post.author)}">` : ''}<span>Por ${esc(post.author)}${AUTORES[post.author] ? `, ${AUTORES[post.author].cargo}` : ''}<br><time datetime="${esc(post.date)}">${fechaLarga(post.date)}</time> · ${Math.max(1, Math.round(String(post.content || '').replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220))} min de lectura</span></p>${post.cover ? `<img src="${esc(cover)}" alt="" loading="eager">` : ''}</header><div class="article-content">${post.content || ''}</div><a class="button articulo-volver" href="../../#blog"><span class="gtw">VER OTROS ARTÍCULOS</span></a></article></main><div class="brand-stripe"></div>${pieInterno('../../')}<script src="../../script.js?v=20261231-12"></script></body></html>`;
}

const posts = await loadPosts();
const homePath = path.join(root, 'index.html');
const blogPath = path.join(root, 'blog', 'index.html');
let home = await fs.readFile(homePath, 'utf8');
let blog = await fs.readFile(blogPath, 'utf8');

if (posts.length) {
  const homeCards = `<div class="article-grid" aria-label="Artículos recientes">${posts.slice(0, 3).map((post) => card(post)).join('')}</div>`;
  const indexCards = `<div class="blog-index-grid">${posts.map((post) => card(post, '../')).join('')}</div>`;
  home = replaceBlock(home, '<!-- BLOG_CARDS_START -->', '<!-- BLOG_CARDS_END -->', homeCards);
  blog = replaceBlock(blog, '<!-- BLOG_INDEX_START -->', '<!-- BLOG_INDEX_END -->', indexCards);
  /* Con artículos publicados: se muestra la sección Going to WOW y el enlace "Blog" en el menú y el pie de página */
  home = home.replace('<section hidden class="blog section"', '<section class="blog section"').replaceAll('<!-- NAV_BLOG -->', '<a href="#blog">Blog</a>');
  /* La página /blog/ solo hace falta cuando hay más artículos de los que caben en la portada (3): hasta entonces no se enlaza */
  if (posts.length <= 3) home = home.replace(/\s*<!-- BLOG_TODOS_START -->[\s\S]*?<!-- BLOG_TODOS_END -->/, '');
  /* El blog ya tiene contenido: se permite que los buscadores lo indexen */
  blog = blog.replace(/\s*<meta name="robots" content="noindex,follow" \/><!--.*?-->/, '');
  blog = blog.replace('Estamos preparando contenido original sobre', 'Ideas prácticas sobre');
  for (const post of posts) {
    const output = path.join(root, 'blog', post.slug);
    await fs.mkdir(output, { recursive: true });
    await fs.writeFile(path.join(output, 'index.html'), articlePage(post));
  }
}

blog = replaceBlock(blog, '<!-- PIE_INTERNO_START -->', '<!-- PIE_INTERNO_END -->', pieInterno('../'));
await fs.writeFile(homePath, home);
await fs.writeFile(blogPath, blog);
const sitemapUrls = [
  { loc: `${baseUrl}/`, priority: '1.0' },
  ...(posts.length ? [{ loc: `${baseUrl}/blog/`, priority: '0.7' }] : []),
  ...posts.map((post) => ({ loc: `${baseUrl}/blog/${encodeURIComponent(post.slug)}/`, priority: '0.6' })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map(({ loc, priority }) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`).join('\n')}\n</urlset>\n`;
await fs.writeFile(path.join(root, 'sitemap.xml'), sitemap);
console.log(`Going to WOW: ${posts.length} artículo(s) publicado(s).`);
