import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

export const PORT_CORS_CLIENT = process.env.PORT_CORS_CLIENT
  ? Number(process.env.PORT_CORS_CLIENT)
  : 5173;

const defaultOrigins: string[] = [`http://localhost:${PORT_CORS_CLIENT}`];
const envOrigins: string[] = (process.env.ALLOWED_ORIGINS ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter((s) => s.length > 0);

// Allow any *.vercel.app by default (useful for Preview deploys)
const vercelAppRegex = /^https?:\/\/([a-z0-9-]+)\.vercel\.app$/i;

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    const isAllowed =
      defaultOrigins.includes(origin) ||
      envOrigins.includes(origin) ||
      vercelAppRegex.test(origin);

    if (isAllowed) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  methods: [
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS',
    'HEAD',
    'CONNECT',
    'TRACE',
  ],
  credentials: true,
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'x-user-id',
    'x-refresh-token',
  ],
};
