import { Link } from 'react-router-dom'
import Layout from '../components/layout/Layout'

export default function NotFoundPage() {
  return (
    <Layout>
      <div className="container-page grid min-h-[50vh] place-items-center py-20 text-center">
        <div>
          <p className="text-7xl font-extrabold text-primary-300">404</p>
          <h1 className="mt-4 text-2xl font-bold text-primary-900">Halaman tidak ditemukan</h1>
          <Link to="/" className="btn-primary mt-6">Kembali ke Beranda</Link>
        </div>
      </div>
    </Layout>
  )
}
