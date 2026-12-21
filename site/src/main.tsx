import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { DocsPage } from "@/pages/docs"
import { GalleryPage } from "@/pages/gallery"
import { HomePage } from "@/pages/home"

const page = document.body.dataset.page

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TooltipProvider delayDuration={300}>
      {page === "docs" ? (
        <DocsPage slug={document.body.dataset.doc ?? "index"} />
      ) : page === "icons" || page === "brands" ? (
        <GalleryPage kind={page} />
      ) : (
        <HomePage />
      )}
      <Toaster position="bottom-center" />
    </TooltipProvider>
  </StrictMode>
)
