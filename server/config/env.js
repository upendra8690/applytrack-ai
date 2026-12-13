const REQUIRED_VARIABLES = ['MONGODB_URI', 'JWT_SECRET'];
const MIN_SECRET_LENGTH = 32;

// Reads and checks every setting the server needs. It throws with the names of the
// missing variables, but never prints their values.
export function loadConfig(env = process.env) {
  const missing = REQUIRED_VARIABLES.filter((name) => !env[name]?.trim());
  if (missing.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missing.join(', ')}. See .env.example.`);
  }
  if (env.JWT_SECRET.length < MIN_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters long.`);
  }

  const port = Number(env.PORT || 5000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error('PORT must be a whole number between 0 and 65535.');
  }

  const loginRateLimitMax = Number(env.LOGIN_RATE_LIMIT_MAX || 10);
  if (!Number.isInteger(loginRateLimitMax) || loginRateLimitMax < 1) {
    throw new Error('LOGIN_RATE_LIMIT_MAX must be a whole number of 1 or more.');
  }

  const positiveInt = (name, fallback) => {
    const value = Number(env[name] || fallback);
    if (!Number.isInteger(value) || value < 1) throw new Error(`${name} must be a whole number of 1 or more.`);
    return value;
  };
  const aiRateLimitMax = positiveInt('AI_RATE_LIMIT_MAX', 20);
  const registerRateLimitMax = positiveInt('REGISTER_RATE_LIMIT_MAX', 20);
  const apiRateLimitMax = positiveInt('API_RATE_LIMIT_MAX', 1000);

  return Object.freeze({
    port,
    nodeEnv: env.NODE_ENV || 'development',
    mongoUri: env.MONGODB_URI.trim(),
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN || '1d',
    clientUrl: (env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, ''),
    loginRateLimitMax,
    // Optional. Without a key the app works normally and the AI assistant is switched off.
    anthropicApiKey: env.ANTHROPIC_API_KEY?.trim() || '',
    aiModel: env.AI_MODEL?.trim() || 'claude-opus-5-5',
    aiRateLimitMax,
    registerRateLimitMax,
    apiRateLimitMax,
  });
}
