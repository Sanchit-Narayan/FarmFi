/*
| True when a MongoDB connection string points only at this machine.
| The demo seed uses it to refuse to run against a hosted (live) database.
*/
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"]);

export const isLocalMongoUri = (uri = "") => {
  const match = /^mongodb:\/\/(?:[^@/]*@)?([^/?]+)/.exec(uri.trim());
  if (!match) return false; // mongodb+srv:// is always a hosted cluster
  return match[1]
    .split(",")
    .map((host) => host.replace(/:\d+$/, "").toLowerCase())
    .every((host) => LOCAL_HOSTS.has(host));
};
