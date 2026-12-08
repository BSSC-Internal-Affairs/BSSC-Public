import Navbar from "@/components/ui/article/navbar";
import Footer from "@/components/ui/article/footer";

export default function BsscPublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
