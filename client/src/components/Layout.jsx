import Navbar from "./Navbar";
import Footer from "./footer";

export default function Layout({ children, hideFooter = false }) {
  return (
    <div className="tb-shell">
      <Navbar />
      <main className="tb-main">{children}</main>
      {!hideFooter && <Footer />}
    </div>
  );
}
