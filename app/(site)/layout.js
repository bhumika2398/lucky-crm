import Floating from "@/components/Floating";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { CatalogProvider } from "@/components/catalog-context";
import RefCapture from "@/components/RefCapture";
import { getCatalogData } from "@/lib/store";

export default async function SiteLayout({ children }) {
  const catalog = await getCatalogData();
  return (
    <CatalogProvider catalog={catalog}>
      <RefCapture />
      <Header />
      <main>{children}</main>
      <Footer />
      <Floating />
    </CatalogProvider>
  );
}
