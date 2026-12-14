// Unit tests for modules that don't import JupyterLab (see src/servers.ts).
module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/src/__tests__/**/*.spec.ts'],
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: {
          esModuleInterop: true,
          module: 'commonjs',
          resolveJsonModule: true,
          strict: true,
          target: 'ES2018'
        }
      }
    ]
  }
};
