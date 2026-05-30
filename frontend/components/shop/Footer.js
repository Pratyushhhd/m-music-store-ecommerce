export default function Footer() {
  return (
    <footer className="bg-neutral-900 text-neutral-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-4">Harmony Store</h3>
            <p className="text-sm">Premium musical instruments and professional audio equipment for musicians who demand excellence.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/products" className="hover:text-white transition-colors">All Products</a></li>
              <li><a href="/products?category=electric-guitars" className="hover:text-white transition-colors">Electric Guitars</a></li>
              <li><a href="/products?category=pianos" className="hover:text-white transition-colors">Pianos & Keys</a></li>
              <li><a href="/products?category=drums" className="hover:text-white transition-colors">Drums</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Shipping Info</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Returns</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li>Kathmandu, Nepal</li>
              <li>support@harmonystore.com</li>
              <li>+977 1-XXXXXXX</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-neutral-800 mt-12 pt-8 text-sm text-center">
          &copy; 2026 Harmony Music Store. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
