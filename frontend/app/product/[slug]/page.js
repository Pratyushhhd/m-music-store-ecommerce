import Image from 'next/image';
import Link from 'next/link';
import AddToCartButton from '@/components/shop/AddToCartButton';
import ReviewSection from '@/components/shop/ReviewSection';

async function getProduct(slug) {
  try {
    const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api') + '/products/' + slug, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function ProductPage({ params }) {
  const product = await getProduct(params.slug);
  if (!product) return <div className="max-w-7xl mx-auto px-4 py-24 text-center">Product not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav className="flex items-center gap-2 text-sm text-neutral-500 mb-8">
        <Link href="/" className="hover:text-amber-600">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-amber-600">Products</Link>
        <span>/</span>
        <span className="text-neutral-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        <div className="space-y-4">
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden relative">
            <Image 
              src={product.primary_image || product.images?.[0]?.image_url || '/placeholder.png'} 
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          </div>
          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((img) => (
                <div key={img.id} className="aspect-square bg-neutral-100 rounded-lg overflow-hidden relative cursor-pointer hover:ring-2 hover:ring-amber-500">
                  <Image src={img.image_url} alt={img.alt_text || product.name} fill className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-amber-600 font-medium mb-2">{product.category_name}</p>
          <h1 className="text-4xl font-bold text-neutral-900 mb-4">{product.name}</h1>

          <div className="flex items-center gap-4 mb-6">
            <span className="text-3xl font-bold text-neutral-900">NPR {product.price}</span>
            {product.compare_price && (
              <span className="text-xl text-neutral-400 line-through">NPR {product.compare_price}</span>
            )}
          </div>

          <div className="flex items-center gap-2 mb-6">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className={'h-5 w-5 ' + (i < Math.round(product.avg_rating || 0) ? 'fill-current' : 'text-neutral-300')} viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-neutral-500">{product.review_count || 0} reviews</span>
          </div>

          <p className="text-neutral-600 leading-relaxed mb-8">{product.description}</p>

          <div className="grid grid-cols-2 gap-4 mb-8 text-sm">
            <div className="border border-neutral-200 rounded-lg p-3">
              <span className="text-neutral-500 block">Brand</span>
              <span className="font-medium">{product.brand || 'N/A'}</span>
            </div>
            <div className="border border-neutral-200 rounded-lg p-3">
              <span className="text-neutral-500 block">SKU</span>
              <span className="font-medium">{product.sku}</span>
            </div>
            <div className="border border-neutral-200 rounded-lg p-3">
              <span className="text-neutral-500 block">Condition</span>
              <span className="font-medium capitalize">{product.condition}</span>
            </div>
            <div className="border border-neutral-200 rounded-lg p-3">
              <span className="text-neutral-500 block">Stock</span>
              <span className={'font-medium ' + (product.stock_quantity > 10 ? 'text-green-600' : product.stock_quantity > 0 ? 'text-amber-600' : 'text-red-600')}>
                {product.stock_quantity > 0 ? product.stock_quantity + ' available' : 'Out of stock'}
              </span>
            </div>
          </div>

          <div className="flex gap-4">
            <AddToCartButton productId={product.id} disabled={product.stock_quantity === 0} />
            <button className="btn-secondary px-6">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <ReviewSection productId={product.id} reviews={product.reviews} />
    </div>
  );
}
