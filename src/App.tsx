import { NuqsAdapter } from "nuqs/adapters/react";
import { Toaster } from "sonner";

import QueryClientProvider from "@/providers/query-client";
import RouterProvider from "@/providers/router";

function App() {
  return (
    <NuqsAdapter>
      <QueryClientProvider>
        <RouterProvider />
        <Toaster position="top-right" richColors />
      </QueryClientProvider>
    </NuqsAdapter>
  );
}

export default App;
