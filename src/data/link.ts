/** A link inside the site. The site may live in a subfolder, as it does on GitHub Pages. Pages end in a slash, so that nothing is redirected. */
export const link = (path: string): string => {
  const [page = '', part] = path.replace(/^\//, '').split('#');
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${page && page.replace(/\/?$/, '/')}${part === undefined ? '' : `#${part}`}`;
};
