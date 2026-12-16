// The downloadable document supplies the same assets inline, including WebGL maps.
export const asset = path => window.orbitaAssets?.[path] ?? (import.meta.env.BASE_URL + path)
