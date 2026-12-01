// lint runs via `npm run lint`; legacy code has style errors that would block builds
module.exports = {
  lintOnSave: false,
  // legacy unhandled rejections and vue-loader 15 "style0" warnings: console only
  devServer: { client: { overlay: { warnings: false, runtimeErrors: false } } }
}
