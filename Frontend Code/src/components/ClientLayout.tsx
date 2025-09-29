'use client';

// Temporary mock AuthProvider while fixing module resolution
const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}