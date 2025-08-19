import { Header } from "@/components/Header";
import UserAuthHandler from "@/handlers/UserAuthHandler";
import { Footer } from "@/views/Footer";
import { Outlet } from "react-router-dom"

export const PublicLayout = () => {
  return (
    <div className="w-full">
      <UserAuthHandler />
        <Header />
        <Outlet />
        <Footer />
    </div>
  );
};
