// a × b modulo m for mathematical values, which the spec computes exactly: a
// double product loses precision above 2^53, so the product of two integers
// is split at 2^16 and reduced piece by piece; the result has the sign of m
function mulModulo(a, b, m) {
  var p = a * b;
  var r;
  if (p >= -9007199254740991 && p <= 9007199254740991) r = p % m;
  else {
    var hi = Math.floor(b / 65536);
    var lo = b - hi * 65536;
    r = (((a * hi) % m) * 65536 + a * lo) % m;
  }
  return r !== 0 && (r < 0) !== (m < 0) ? r + m : r;
}

module.exports = mulModulo;
