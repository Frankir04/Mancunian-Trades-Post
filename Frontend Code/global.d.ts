declare namespace NodeJS {
  interface ProcessEnv {
    TEST_USER_EMAIL: string;
    TEST_USER_PASSWORD: string;
    NEXT_PUBLIC_API_URL: string;
    NEXT_PUBLIC_WS_URL: string;
  }
}