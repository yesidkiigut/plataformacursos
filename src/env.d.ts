/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

import type { TokenPayload } from './core/application/ports/auth.service.port';

declare global {
  namespace App {
    interface Locals {
      user: TokenPayload | null;
    }
  }
}
