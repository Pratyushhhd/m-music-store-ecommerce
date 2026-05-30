import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Truck, Shield, RotateCcw, Headphones } from 'lucide-react';

async function getFeaturedProducts() {
  try {
    const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api') + '/products?is_featured=true&limit=8', { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = await res.json();
    return data.products || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <div>
      <section className="relative bg-neutral-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-40 bg-gradient-to-r from-neutral-900 via-neutral-900/80 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-2xl">
            <h1 className="text-5xl lg:text-7xl font-bold tracking-tight mb-6">
              Find Your <span className="text-amber-500">Sound</span>
            </h1>
            <p className="text-xl text-neutral-300 mb-8 leading-relaxed">
              Premium guitars, pianos, drums, and professional audio equipment. 
              Curated for musicians who demand excellence.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products" className="btn-primary text-lg px-8 py-4">
                Shop Collection
              </Link>
              <Link href="/products?category=electric-guitars" className="btn-secondary text-lg px-8 py-4">
                Electric Guitars
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Truck, title: 'Free Shipping', desc: 'On orders over NPR 5,000' },
              { icon: Shield, title: '2-Year Warranty', desc: 'On all instruments' },
              { icon: RotateCcw, title: '30-Day Returns', desc: 'Hassle-free exchanges' },
              { icon: Headphones, title: 'Expert Support', desc: 'Professional guidance' },
            ].map((feature, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <feature.icon className="h-8 w-8 text-amber-600 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-neutral-900">{feature.title}</h3>
                  <p className="text-sm text-neutral-500">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-neutral-900">Featured Instruments</h2>
            <p className="text-neutral-500 mt-2">Handpicked by our specialists</p>
          </div>
          <Link href="/products" className="hidden sm:flex items-center gap-2 text-amber-600 font-medium hover:text-amber-700">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="bg-neutral-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-neutral-900 mb-8">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {['Electric Guitars', 'Acoustic Guitars', 'Pianos & Keys', 'Drums & Percussion', 'Studio Gear', 'Accessories'].map((cat) => (
              <Link 
                key={cat} 
                href={'/products?category=' + cat.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}
                className="card group hover:shadow-md transition-shadow p-6 text-center"
              >
                <div className="h-16 w-16 mx-auto bg-neutral-200 rounded-full mb-4 group-hover:bg-amber-100 transition-colors" />
                <h3 className="font-medium text-neutral-900">{cat}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductCard({ product }) {
  return (
    <Link href={'/product/' + product.slug} className="card group hover:shadow-lg transition-all duration-300">
      <div className="aspect-square bg-neutral-100 relative overflow-hidden">
        {product.primary_image ? (
          <Image 
            src={product.primary_image} 
            alt={product.name} 
            fill 
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-neutral-400">No Image</div>
        )}
        {product.compare_price && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            SALE
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs text-neutral-500 uppercase tracking-wider mb-1">{product.category_name}</p>
        <h3 className="font-semibold text-neutral-900 mb-2 line-clamp-2 group-hover:text-amber-600 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-neutral-900">NPR {product.price}</span>
          {product.compare_price && (
            <span className="text-sm text-neutral-400 line-through">NPR {product.compare_price}</span>
          )}
        </div>
        <div className="flex items-center gap-1 mt-2">
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <svg key={i} className={'h-4 w-4 ' + (i < Math.round(product.avg_rating || 0) ? 'fill-current' : 'text-neutral-300')} viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-xs text-neutral-500">({product.review_count || 0})</span>
        </div>
      </div>
    </Link>
  );
}
