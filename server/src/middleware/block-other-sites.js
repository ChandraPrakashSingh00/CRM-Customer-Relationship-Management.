// Stops other websites from using this API through the visitor's browser.
export function blockOtherSites(req, res, next) {
  if (req.get('Sec-Fetch-Site') === 'cross-site') {
    return res.status(403).json({ message: 'Requests from other websites are not allowed' })
  }
  next()
}
