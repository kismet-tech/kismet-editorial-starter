// Stands in for Node's fs in browser bundles (next.config.ts, KIS-21552).
// CommonJS on purpose: named imports of an empty ES module fail the build.
module.exports = {};
