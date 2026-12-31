const path = require("path");
const { BUNDLE_DIR, PROJECT_ROOT } = require("./config");

/**
 * Sanitizes a string to be safe for filenames.
 * e.g., "Array.prototype.at" -> "Array-prototype-at"
 */
function getSafeName(name) {
  return name.replace(/[^a-zA-Z0-9]/g, "-");
}

/**
 * Generates the standardized filename for a bundle.
 */
function getBundleFileName(targetName, implName) {
  const safeTarget = getSafeName(targetName);
  return `${safeTarget}-${implName}.bundle.js`;
}

/**
 * Returns the full absolute path to a specific bundle.
 */
function getBundleFilePath(targetName, implName) {
  return path.join(BUNDLE_DIR, getBundleFileName(targetName, implName));
}

module.exports = {
  getSafeName,
  getBundleFileName,
  getBundleFilePath,
};
