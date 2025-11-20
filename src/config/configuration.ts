
export default() => {
  return {
    env: process.env.NODE_ENV,
    appName: process.env.APP_NAME || 'female-daily-assessment',
    version: process.env.npm_package_version,
    port: parseInt(process.env.PORT || '3000', 10),
    authToken: process.env.AUTH_TOKEN,
    mysql: {
      products: {
        host: process.env.DB_PRODUCTS_HOST || 'localhost',
        port: parseInt(process.env.DB_PRODUCTS_PORT || '3306', 10),
        user: process.env.DB_PRODUCTS_USER,
        password: process.env.DB_PRODUCTS_PASSWORD,
        database: process.env.DB_PRODUCTS_NAME,
      },
      ratings: {
        host: process.env.DB_RATINGS_HOST || 'localhost',
        port: parseInt(process.env.DB_RATINGS_PORT || '3307', 10),
        user: process.env.DB_RATINGS_USER,
        password: process.env.DB_RATINGS_PASSWORD,
        database: process.env.DB_RATINGS_NAME,
      },
    },
    externalApi: {
      baseUrl: process.env.EXTERNAL_API_BASE_URL,
    },
  }
}