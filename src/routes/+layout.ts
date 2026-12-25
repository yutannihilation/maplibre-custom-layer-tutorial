// Every page is static, so the whole site is rendered to HTML at build time.
export const prerender = true;
// `tutorial/frame/index.html` rather than `tutorial/frame.html`, which any static host can serve.
export const trailingSlash = 'always';
