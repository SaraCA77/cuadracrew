const handler = require("../dist/main.js").default;
module.exports = (req, res) => {
  const url = new URL(req.url, "https://cuadracrew-api.vercel.app");
  const path = url.searchParams.get("__cc_path");
  if (path) {
    url.searchParams.delete("__cc_path");
    req.url = "/api/" + path + (url.search ? url.search : "");
  }
  return handler(req, res);
};
