export const NextResponse = {
  json: (body: any, init?: { status?: number }) => ({
    status: init?.status ?? 200,
    json: async () => body,
    async text() {
      return typeof body === 'string' ? body : JSON.stringify(body);
    }
  })
};
