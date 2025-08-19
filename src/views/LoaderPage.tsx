import { cn } from "@/lib/utils";
import {Loader} from 'lucide-react'

export const LoaderPage = ({ className } : { className?: string }) => {
  return (
    <div className={cn("w-screen h-screen items-center justify-center bg-transparent", className)}>
        <Loader className="text-3xl text-emerald-500 animate-spin" />
    </div>
  )
};