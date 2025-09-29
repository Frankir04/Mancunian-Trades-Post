import { Page } from '@playwright/test';

export interface AppFixtures {
  authenticatedPage: Page;
}

export interface TestContext {
  page: Page;
}

export interface TestUser {
  email: string;
  password: string;
  name: string;
}