import type { Metadata } from 'next'
import './tailwind.css'
import '@fontsource-variable/inter-tight/index.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import './globals.css'
import { title, description } from '../lib/data.ts'

const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
export const metadata: Metadata = {
  metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL || (base ? 'https://sagar372112.github.io' : process.env.VERCEL_URL ? 'https://'+process.env.VERCEL_URL : 'http://localhost:3000')),
  title, description, icons:{icon:base + '/mark.svg'},
  openGraph:{title,description,type:'website',images:[{url:base + '/neural.png',alt:'A profile sculpted from a glowing neural network'}]},
  twitter:{card:'summary_large_image',title,description,images:[base + '/neural.png']}
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="bg-ink text-white antialiased">{children}</body></html>
}
