import CustomerLayout from "@/components/CustomerLayout";

export const metadata = { title: "RMF Micro Finance" };

export default function CustomerRootLayout({ children }: { children: React.ReactNode }) {
  return <CustomerLayout>{children}</CustomerLayout>;
}
