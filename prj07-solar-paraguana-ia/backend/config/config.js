import { env } from './env.js';
import { ROLES } from './roles.js';
import { defaultConfig } from './default.js';

export const config = {
  ...defaultConfig,
  env,
  roles: ROLES,
};
