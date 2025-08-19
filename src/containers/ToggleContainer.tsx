import { NavLink } from "react-router-dom";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { MainRoutes } from "@/lib/helper";
import { cn } from "@/lib/utils";
import { useAuth } from "@clerk/clerk-react";
import { Menu } from "lucide-react";

export const ToogleContainer = () => {
    const { userId } = useAuth();

    return (
        <Sheet>
            <SheetTrigger className="block md:hidden">
                <Menu />
            </SheetTrigger>
            <SheetContent>
                <nav>
                    <ul className="flex flex-col gap-4 mt-6 ml-4">
                        {MainRoutes.map((route) => (
                            <NavLink className={({ isActive }: { isActive: boolean }) =>
                                cn(
                                    "text-base transition-colors duration-200 hover:text-black",
                                    isActive ? "text-black font-semibold" : "text-neutral-600"
                                )} key={route.href} to={route.href}>
                                {route.label}
                            </NavLink>
                        ))}

                        {userId && (
                            <NavLink to="/generate" className={({ isActive }: { isActive: boolean }) =>
                                cn(
                                    "text-base transition-colors duration-200 hover:text-black",
                                    isActive ? "text-black font-semibold" : "text-neutral-600"
                                )}>
                                Take an Interview
                            </NavLink>
                        )}
                    </ul>

                </nav>
            </SheetContent>
        </Sheet>
    );
};
