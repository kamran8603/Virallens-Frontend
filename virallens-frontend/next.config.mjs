const backend = (process.env.BACKEND_URL || 'http://localhost:3000').replace(/\/$/, '');

export default {
  experimental: {
    // Leave room for multipart headers around a 10 MiB PDF.
    middlewareClientMaxBodySize: '11mb',
    proxyTimeout: 120_000,
  },
  async rewrites() {
    return [
      {
        source: '/api/auth/:path(signup|login|profile|logout)',
        destination: `${backend}/api/auth/:path`,
      },
      {
        source: '/api/chat',
        destination: `${backend}/api/chat`,
      },
      {
        source: '/api/documents',
        destination: `${backend}/api/documents`,
      },
      {
        source: '/api/documents/:path(upload|[0-9a-fA-F]{24})',
        destination: `${backend}/api/documents/:path`,
      },
    ];
  },
};
