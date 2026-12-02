// Checks one sale. Returns { error } or { line }.
function checkSale(name, tins, price) {
  if (typeof name !== "string" || name.trim() === "") {
    return { error: "Type a name." };
  }
  if (typeof tins !== "number" || !Number.isInteger(tins) || tins < 1) {
    return { error: "Type a number." };
  }
  return { line: { name: name.trim(), tins: tins, money: tins * price } };
}

module.exports = { checkSale: checkSale };
