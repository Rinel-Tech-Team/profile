# Clean Architecture + Zustand — Struktur Project

## Folder Structure (Setelah Refactor)

```
rinel-portfolio/
├── core/                           ← DOMAIN + APPLICATION LAYER
│   ├── types/
│   │   └── auth.ts                 # Tipe: Admin, SessionPayload, LoginState, AuthUser
│   └── actions/
│       └── auth.ts                 # Server Actions: login(), logout()
│
├── infrastructure/                 ← INFRASTRUCTURE LAYER
│   ├── supabase/
│   │   ├── client.ts               # Supabase browser client
│   │   └── server.ts               # Supabase server client (createServerClient)
│   └── session/
│       └── session.ts              # JWT session: encrypt, decrypt, create, get, delete
│
├── stores/                         ← STATE MANAGEMENT (Zustand)
│   └── auth-store.ts               # useAuthStore: user, isHydrated, setUser, clearUser
│
├── providers/                      ← PROVIDER COMPONENTS
│   └── auth-provider.tsx           # AuthProvider: sinkronisasi server session → Zustand
│
├── hooks/                          ← CUSTOM HOOKS
│   └── useLocalStorage.ts          # Hook untuk localStorage
│
├── app/                            ← PRESENTATION LAYER (Routes Only)
│   ├── layout.tsx                  # Root layout + AuthProvider wrapper
│   ├── page.tsx                    # Homepage
│   ├── globals.css                 # Global styles
│   ├── login/
│   │   └── page.tsx                # Halaman login
│   └── admin/
│       └── dashboard/
│           └── page.tsx            # Halaman admin dashboard
│
├── proxy.ts                        ← ROUTE PROTECTION (Next.js 16 Proxy)
├── package.json
└── tsconfig.json
```

## Data Flow

```mermaid
flowchart TB
    subgraph Domain["🟦 core/ — Domain + Application"]
        Types["types/auth.ts<br/>Admin, SessionPayload,<br/>LoginState, AuthUser"]
        Actions["actions/auth.ts<br/>login(), logout()"]
    end

    subgraph Infra["🟩 infrastructure/ — External Services"]
        Supabase["supabase/server.ts<br/>createClient()"]
        Session["session/session.ts<br/>encrypt, decrypt,<br/>createSession, getSession"]
    end

    subgraph State["🟨 stores/ + providers/"]
        Store["stores/auth-store.ts<br/>useAuthStore()"]
        Provider["providers/auth-provider.tsx<br/>AuthProvider"]
    end

    subgraph UI["🟥 app/ — Presentation"]
        Layout["layout.tsx<br/>getSession → AuthProvider"]
        Login["login/page.tsx<br/>Form + useActionState"]
        Dashboard["admin/dashboard/page.tsx<br/>Server Component"]
    end

    Proxy["proxy.ts<br/>Route Protection"]

    Actions -->|uses| Supabase
    Actions -->|uses| Session
    Actions -->|imports types| Types
    Session -->|imports types| Types
    
    Layout -->|reads| Session
    Layout -->|wraps with| Provider
    Provider -->|hydrates| Store
    
    Login -->|calls| Actions
    Dashboard -->|reads| Session
    Dashboard -->|calls| Actions

    Proxy -->|validates JWT| Session
```

## Layer Responsibilities

| Layer | Folder | Tanggung Jawab |
|-------|--------|----------------|
| **Domain** | `core/types/` | Pure TypeScript types, tidak bergantung framework |
| **Application** | `core/actions/` | Business logic (Server Actions), orchestrates infrastructure |
| **Infrastructure** | `infrastructure/` | External services: Supabase, JWT session management |
| **State** | `stores/` | Zustand client-side state management |
| **Presentation** | `app/` | UI components, pages, routes — hanya tampilan |
| **Protection** | `proxy.ts` | Next.js 16 proxy untuk proteksi route |

## Perubahan dari Struktur Lama

| Lama | Baru | Alasan |
|------|------|--------|
| `app/database/supabase/` | `infrastructure/supabase/` | Infrastructure concern, bukan bagian dari routes |
| `app/lib/session.ts` | `infrastructure/session/session.ts` | Session = infrastructure layer |
| `app/actions/auth.ts` | `core/actions/auth.ts` | Business logic = application layer di core |
| `app/hooks/` | `hooks/` | Shared hooks, bukan route-specific |
| `middleware.ts` | `proxy.ts` | Next.js 16 rename: middleware → proxy |
| _(tidak ada)_ | `stores/auth-store.ts` | Zustand untuk client-side state |
| _(tidak ada)_ | `providers/auth-provider.tsx` | Bridge server session → client Zustand store |
| _(tidak ada)_ | `core/types/auth.ts` | Extracted types ke domain layer |

## Cara Pakai Zustand Store

Di client component manapun, kamu bisa akses user data:

```tsx
"use client";
import { useAuthStore } from "@/stores/auth-store";

export function SomeComponent() {
  const { user, isHydrated } = useAuthStore();
  
  if (!isHydrated) return <p>Loading...</p>;
  if (!user) return <p>Not logged in</p>;
  
  return <p>Hello, {user.username}!</p>;
}
```
