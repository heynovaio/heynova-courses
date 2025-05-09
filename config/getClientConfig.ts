export function getClientConfig() {
  const client = process.env.CLIENT_NAME || "default";

  try {
    const config = require(`./clients/${client}.ts`);
    return config.default;
  } catch (err) {
    console.warn(
      `Client config for "${client}" not found. Falling back to default.`
    );
    return require("./clients/default.js").default;
  }
}
