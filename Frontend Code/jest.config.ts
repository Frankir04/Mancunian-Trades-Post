import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
  preset: 'ts-jest',
  roots: ['<rootDir>/tests'],
  testPathIgnorePatterns: ['/node_modules/'],
  setupFiles: ['<rootDir>/tests/setup-polyfills.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^next/server$': '<rootDir>/tests/mocks/next-cookies.ts',
    '^@lib/(.*)$': '<rootDir>/src/lib/$1',
    '^@api/(.*)$': '<rootDir>/src/app/api/$1',
    '^@components/(.*)$': '<rootDir>/src/app/components/$1'
  },
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: '<rootDir>/tsconfig.jest.json',
      useESM: true
    }]
  },
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  testEnvironmentOptions: {
    customExportConditions: [''], // for Node.js ES Modules
  },
  globals: {
    'ts-jest': {
      isolatedModules: true,
      useESM: true,
    }
  },
  moduleFileExtensions: ['ts', 'tsx', 'js'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
  coverageReporters: ['text', 'lcov'],
  coverageThreshold: {
    global: {
      branches: 40,
      functions: 60,
      lines: 60,
      statements: 60
    }
  },
  projects: [
    {
      displayName: 'DOM',
      testEnvironment: 'jsdom',
      setupFilesAfterEnv: [
        '<rootDir>/tests/setup.ts',
        '<rootDir>/tests/setup-jsdom.ts'
      ],
      testMatch: ['<rootDir>/tests/**/*.test.(ts|tsx)'],
      testPathIgnorePatterns: [
        '/node_modules/',
        '/tests/contract/jobs\\..*\\.test\\.ts$',
        '/tests/contract/quotes\\..*\\.test\\.ts$',
        '/tests/contract/reviews\\..*\\.test\\.ts$',
        '/tests/contract/subscriptions\\..*\\.test\\.ts$',
        '/tests/contract/webhooks\\..*\\.test\\.ts$',
      ],
      moduleNameMapper: {
        '^next/server$': '<rootDir>/tests/mocks/next-cookies.ts',
      }
    },
    {
      displayName: 'NODE',
      testEnvironment: 'node',
      setupFilesAfterEnv: [
        '<rootDir>/tests/setup.ts'
      ],
      testMatch: ['<rootDir>/tests/contract/*.test.ts'],
      testPathIgnorePatterns: [
        '/node_modules/',
      ],
      moduleNameMapper: {
        '^next/server$': '<rootDir>/tests/mocks/next-cookies.ts',
      }
    }
  ]
};

export default config;
