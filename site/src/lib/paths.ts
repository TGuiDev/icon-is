/** Site root relative to the current page ("./" on the home page, "../" inside docs/). */
export const ROOT = document.body.dataset.root ?? "./"

/** Link to a page or file of the site, e.g. href("docs/variantes.html"). */
export const href = (path = "") => `${ROOT}${path}`

/** Absolute URL of a site file, for fetch() and CSS url(). */
export const assetUrl = (path: string) => new URL(href(path), document.baseURI).href
