import { Toaster } from "sonner";

import QueryClientProvider from "@/providers/query-client";
import RouterProvider from "@/providers/router";

function App() {
  return (
    <QueryClientProvider>
      <RouterProvider />
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}

export default App;
