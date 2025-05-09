const fs = require("fs");
const path = require("path");

const envPath = path.resolve(__dirname, "..", ".env");

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const [key, val] = line.split("=");
    if (key && val && !process.env[key]) {
      process.env[key.trim()] = val.trim();
    }
  });
}

const repositoryName = process.env.NEXT_PUBLIC_PRISMIC_ENVIRONMENT;
const simulatorURL =
  process.env.NEXT_PUBLIC_SLICE_SIMULATOR_URL || "http://localhost:3000";

if (!repositoryName) {
  console.error(
    "Environment variable NEXT_PUBLIC_PRISMIC_ENVIRONMENT is not set."
  );
  process.exit(1);
}

const config = {
  repositoryName,
  adapter: "@slicemachine/adapter-next",
  libraries: ["./src/slices"],
  localSliceSimulatorURL: `${simulatorURL}/slice-simulator`,
};

const outputPath = path.resolve(__dirname, "..", "slicemachine.config.json");

fs.writeFileSync(outputPath, JSON.stringify(config, null, 2));
