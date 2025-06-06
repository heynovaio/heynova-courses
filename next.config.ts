const isProd = process.env.NODE_ENV === "production";
const subpath = process.env.NEXT_PUBLIC_SUBPATH_NAME;

module.exports = {
  trailingSlash: true,

  eslint: {
    ignoreDuringBuilds: true,
  },

  env: {
    PRISMIC_ACCESS_TOKEN: process.env.PRISMIC_ACCESS_TOKEN,
  },

  assetPrefix: isProd && subpath ? `/${subpath}/` : "",

  basePath: !isProd && subpath ? `/${subpath}` : "",
};
