"use client";

import { Suspense } from "react"
import MainHomepage from "./components/main-homepage"
import LoadingSpinner from "./components/loading-spinner"

export default function Home() {
  return (
    <main className="min-h-screen bg-pure-white">
      <Suspense fallback={<LoadingSpinner />}>
        <MainHomepage />
      </Suspense>
    </main>
  )
}
