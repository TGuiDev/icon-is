/**
 * The package root, from the URL of the element script. jsDelivr serves the
 * default file at ".../npm/icon-is@1.2.3" without redirecting, so there the
 * root is the URL itself; anywhere else the script is in dist/.
 */
export function packageBase(scriptUrl: string): string {
  const url = new URL(scriptUrl)
  url.search = ""
  url.hash = ""
  return /\/icon-is(@[^/]*)?$/.test(url.pathname) ? `${url.href}/` : new URL("../", url).href
}
