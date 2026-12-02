import type { ReactNode } from 'react'
import Layout from '../../components/layout/Layout'

export default function PageShell({ title, desc, children }: { title: string; desc: string; children?: ReactNode }) {
  return (
    <Layout>
      <section className="bg-gradient-to-br from-primary-950 to-primary-700 py-16">
        <div className="container-page">
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-primary-100/85">{desc}</p>
        </div>
      </section>
      <section className="container-page py-14">{children}</section>
    </Layout>
  )
}
