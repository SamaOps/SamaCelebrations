import { useState } from 'react'
import type { QueryClient } from '@tanstack/react-query'
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import { Archive, Cake, Home, Plus, Sparkles } from 'lucide-react'
import { AddBirthdayModal } from '@/components/AddBirthdayModal'
import appCss from '../styles/app.css?url'

export interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Celebration Board — Sama Digital Foundation' },
      {
        name: 'description',
        content:
          'Every person. Every little moment. Worth celebrating at Sama Digital Foundation.',
      },
    ],
    links: [
      { rel: 'icon', type: 'image/png', href: '/sama-icon.png' },
      { rel: 'stylesheet', href: appCss },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
      },
    ],
  }),
  component: RootComponent,
  notFoundComponent: RootNotFound,
  errorComponent: RootError,
})

function RootComponent() {
  const [addModalOpen, setAddModalOpen] = useState(false)

  const navItems = [
    { to: '/' as const, label: 'This Month', icon: Home, exact: true },
    {
      to: '/birthday-wall' as const,
      label: 'Birthday Wall',
      icon: Cake,
      exact: false,
    },
    {
      to: '/celebrations' as const,
      label: 'Celebrations',
      icon: Sparkles,
      exact: false,
    },
    {
      to: '/memory-jar' as const,
      label: 'Memory Jar',
      icon: Archive,
      exact: false,
    },
  ]

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-[#f2dfd8] selection:text-[#2b2420]">
        <div className="flex min-h-screen flex-col md:flex-row bg-background">
          {/* Left Sidebar */}
          <aside className="flex shrink-0 flex-col justify-between border-b border-border bg-sidebar px-5 py-6 md:sticky md:top-0 md:h-screen md:w-60 md:border-r md:border-b-0">
            <div>
              <div className="px-2">
                <Link to="/" className="block">
                  <img
                    src="/sama-logo.png"
                    alt="Sama Digital Foundation"
                    className="h-8 w-auto object-contain mix-blend-multiply"
                  />
                  <p className="mt-2.5 font-display text-xl font-semibold tracking-tight text-foreground">
                    Celebration{' '}
                    <span className="italic text-primary">Board</span>
                  </p>
                </Link>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Sama Digital Foundation
                </p>
              </div>

              <nav
                aria-label="Celebration Board sections"
                className="mt-6 flex gap-1 overflow-x-auto md:mt-8 md:flex-col"
              >
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      activeOptions={{ exact: item.exact }}
                      activeProps={{
                        className:
                          'bg-[#efe4dc] font-semibold text-foreground [&>svg]:text-primary',
                      }}
                      inactiveProps={{
                        className:
                          'font-medium text-muted-foreground hover:bg-[#efe8df] hover:text-foreground',
                      }}
                      className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
              </nav>
            </div>

            <div className="hidden px-2 md:block">
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="mb-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-input bg-white px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-muted cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Add a birthday
              </button>
              <p className="font-display text-xs italic leading-relaxed text-muted-foreground">
                Every person. Every little moment. Worth celebrating.
              </p>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 paper-dots px-6 py-8 sm:px-10 lg:px-14 lg:py-12">
            <div className="mx-auto max-w-5xl">
              <Outlet />
            </div>
          </main>
        </div>

        <AddBirthdayModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
        />
        <Scripts />
      </body>
    </html>
  )
}

function RootNotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-3xl font-semibold text-foreground">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The celebration page you’re looking for isn’t here—head back to the
        Sama Digital Foundation board.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
      >
        Back to Celebration Board
      </Link>
    </div>
  )
}

function RootError({ error }: ErrorComponentProps) {
  const message =
    error instanceof Error
      ? error.message
      : 'We had trouble loading the celebration board.'
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-3xl font-semibold text-foreground">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
      >
        Try again
      </Link>
    </div>
  )
}
