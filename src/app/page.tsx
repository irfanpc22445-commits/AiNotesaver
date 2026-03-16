import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, Edit3, Shield, Zap } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-14 flex items-center border-b">
        <Link className="flex items-center justify-center" href="#">
          <Edit3 className="h-6 w-6 mr-2" />
          <span className="font-bold text-xl">Notes Saver</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium hover:underline underline-offset-4" href="/login">
            Login
          </Link>
          <Link className="text-sm font-medium hover:underline underline-offset-4" href="/login">
            Get Started
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-gradient-to-b from-white to-gray-50 dark:from-gray-950 dark:to-gray-900 text-center">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none">
                  Capture thoughts. <br />
                  <span className="text-primary italic">Fast. Aesthetic. Secure.</span>
                </h1>
                <p className="mx-auto max-w-[700px] text-gray-500 md:text-xl dark:text-gray-400">
                  A modern minimal interface similar to Notion. Store, edit, and manage your personal notes securely with Google Authentication.
                </p>
              </div>
              <div className="space-x-4">
                <Link href="/login">
                  <Button size="lg" className="px-8 py-6 text-lg rounded-full">
                    Start Writing for Free <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-white dark:bg-gray-950">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-3">
              <div className="flex flex-col items-center space-y-2 border p-6 rounded-2xl shadow-sm bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800">
                <Zap className="h-10 w-10 text-primary mb-2" />
                <h3 className="text-xl font-bold">Incredible Speed</h3>
                <p className="text-center text-gray-500 dark:text-gray-400">
                  Instant loading and real-time auto-saving. Never lose a thought again.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-2 border p-6 rounded-2xl shadow-sm bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800">
                <Shield className="h-10 w-10 text-primary mb-2" />
                <h3 className="text-xl font-bold">Secure by Default</h3>
                <p className="text-center text-gray-500 dark:text-gray-400">
                  Powered by Supabase Auth and RLS. Only you can access your notes.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-2 border p-6 rounded-2xl shadow-sm bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800">
                <Edit3 className="h-10 w-10 text-primary mb-2" />
                <h3 className="text-xl font-bold">Beautiful Editor</h3>
                <p className="text-center text-gray-500 dark:text-gray-400">
                  A clean, distraction-free writing experience inspired by Apple Notes.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          © 2026 Notes Saver. All rights reserved.
        </p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link className="text-xs hover:underline underline-offset-4" href="#">
            Terms of Service
          </Link>
          <Link className="text-xs hover:underline underline-offset-4" href="#">
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  )
}
