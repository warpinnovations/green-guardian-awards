export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f6f8f3] text-forest font-(family-name:--font-poppins)">
      {children}
    </div>
  );
}
