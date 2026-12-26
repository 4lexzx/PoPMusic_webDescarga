// Datos de la ultima version publicada (numero y tamano) para mostrarlos en la web.
// Si GitHub falla responde vacio y la pagina simplemente no muestra el dato.
module.exports = async function handler(req, res) {
  const out = { android: null, windows: null };
  try {
    const response = await fetch("https://api.github.com/repos/4lexzx/PoPMusic/releases?per_page=30", {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "popmusic-webdescarga" },
    });
    if (!response.ok) throw new Error("GitHub respondio " + response.status);
    const releases = (await response.json()).filter((r) => !r.draft && !r.prerelease);
    const pick = (test, ext) => {
      for (const r of releases) {
        if (!test(String(r.tag_name || ""))) continue;
        const a = (r.assets || []).find((x) => x.name.toLowerCase().endsWith(ext));
        if (a) return { version: r.tag_name.replace(/^(pc-)?v/, ""), size: a.size };
      }
      return null;
    };
    out.android = pick((t) => !t.startsWith("pc-"), ".apk");
    out.windows = pick((t) => t.startsWith("pc-"), ".exe");
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300, stale-while-revalidate=600");
  } catch (error) {
    res.setHeader("Cache-Control", "public, max-age=30, s-maxage=30");
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = 200;
  res.end(JSON.stringify(out));
};
