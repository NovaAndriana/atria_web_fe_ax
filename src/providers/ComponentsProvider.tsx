import MutationProgressBar from "@/components/common/MutationProgressBar";
import { Toaster } from "@/components/ui/sonner";
import { PropsWithChildren } from "react";

export default function ComponentsProvider({ children }: PropsWithChildren) {
  return (
    <>
      {children}
      <MutationProgressBar />
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            success: "!bg-emerald-50 !text-emerald-600 !border-emerald-200",
            error: "!bg-danger-bright !text-white !border-none",
          },
        }}
      />
    </>
  );
}
