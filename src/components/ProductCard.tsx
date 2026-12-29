import React from 'react';
import { Download, Heart, Mail, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../data/catalog';
import { formatVersionDisplay } from '../lib/githubUpdates';
import { Product } from '../types';
import { ProductVisual } from './ProductVisual';
import { UpdatePromptBanner } from './UpdatePromptBanner';

interface ProductCardProps {
  product: Product;
  layout?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, layout = 'grid' }) => {
  const { navigate, addToCart, toggleWishlist, wishlist, downloadListing } = useStore();
  const isWishlisted = wishlist.includes(product.id);
  const categoryLabel = product.categoryDisplay || product.category;
  const versionDisplay = formatVersionDisplay(product.currentVersion || product.version);

  const handleOpen = () => navigate('detail', { productId: product.id });

  const handlePrimaryAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.isFree) {
      downloadListing(product);
    } else {
      addToCart(product.id, 'standard');
    }
  };

  if (layout === 'list') {
    return (
      <article
        onClick={handleOpen}
        className="surface-card-interactive group flex flex-col gap-5 rounded-xl p-4 sm:flex-row sm:items-center cursor-pointer"
      >
        <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-lg sm:h-32 sm:w-48">
          <ProductVisual product={product} className="h-full w-full" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="text-[#B8AAFF] font-medium">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.sellerName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-400 tabular-nums">{versionDisplay}</span>
              {product.reviewCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-amber-400 tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    {product.rating.toFixed(1)}
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isWishlisted ? 'text-rose-400 bg-rose-500/10' : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-400' : ''}`} />
            </button>
          </div>

          <h3 className="text-base font-semibold text-white group-hover:text-[#B8AAFF] transition-colors">
            {product.name}
          </h3>
          <p className="line-clamp-2 text-sm text-slate-400">{product.tagline}</p>

          <UpdatePromptBanner product={product} compact />

          {product.customizationPrice !== undefined && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
              <span className="text-emerald-300">Completely free (Rs 0)</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span>Customization: {formatPKR(product.customizationPrice)}</span>
              {product.aiIntegrationNote && (
                <>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-[#B8AAFF]">{product.aiIntegrationNote}</span>
                </>
              )}
            </div>
          )}

          <div className="mt-1 flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-3 text-xs text-slate-400 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Download className="h-3.5 w-3.5" />
                {product.downloads.toLocaleString()} downloads
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.platform.join(', ')}</span>
            </div>

            <div className="flex items-center gap-3">
              {product.isFree ? (
                <span className="font-mono text-sm font-semibold text-emerald-400">FREE (Rs 0)</span>
              ) : (
                <span className="font-mono text-base font-semibold text-white tabular-nums">
                  {formatPKR(product.price)}
                </span>
              )}
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#795BFF] hover:bg-[#795BFF] whitespace-nowrap cursor-pointer"
              >
                {product.isFree ? (
                  <>
                    {product.isBuiltIn ? <Mail className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
                    Get Free
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Save to cart
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={handleOpen}
      className="surface-card-interactive group flex h-full flex-col overflow-hidden rounded-xl cursor-pointer"
    >
      {/* Cover Visual */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/[0.06]">
        <ProductVisual product={product} className="h-full w-full" />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg backdrop-blur-md transition-colors cursor-pointer ${
            isWishlisted
              ? 'bg-rose-500/20 text-rose-400 border border-rose-400/30'
              : 'bg-[#090B12]/70 text-slate-300 border border-white/10 hover:text-white'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-400' : ''}`} />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-medium text-[#B8AAFF] truncate">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.sellerName}</span>
          </div>
          {product.reviewCount > 0 ? (
            <span className="inline-flex items-center gap-1 font-medium text-amber-400 tabular-nums shrink-0">
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              {product.rating.toFixed(1)}
            </span>
          ) : (
            <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
              {versionDisplay}
            </span>
          )}
        </div>

        <h3 className="mt-2.5 text-[16px] font-semibold leading-snug text-white group-hover:text-[#B8AAFF] transition-colors line-clamp-1">
          {product.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-400 line-clamp-2">
          {product.tagline}
        </p>

        <UpdatePromptBanner product={product} compact />

        {product.customizationPrice !== undefined && (
          <div className="mt-3 space-y-1 rounded-lg border border-white/[0.06] bg-[#0D1019] px-3 py-2 text-[11px] text-slate-300">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Customization</span>
              <span className="font-mono font-semibold text-white">{formatPKR(product.customizationPrice)}</span>
            </div>
            {product.aiIntegrationNote && (
              <div className="text-[#B8AAFF]">{product.aiIntegrationNote}</div>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4 mt-5">
          <div>
            {product.isFree ? (
              <div className="font-mono text-sm font-semibold text-emerald-400">
                FREE <span className="text-xs font-normal text-slate-400">(Rs 0)</span>
              </div>
            ) : (
              <div className="font-mono text-base font-semibold text-white tabular-nums">
                {formatPKR(product.price)}
              </div>
            )}
            <div className="text-[11px] text-slate-500 tabular-nums">
              {product.downloads.toLocaleString()} downloads
            </div>
          </div>

          <button
            type="button"
            onClick={handlePrimaryAction}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              product.isFree
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                : 'bg-white/[0.06] text-white border border-white/[0.1] hover:border-[#795BFF] hover:bg-[#795BFF]'
            }`}
          >
            {product.isFree ? (
              <>
                {product.isBuiltIn ? <Mail className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
                Free
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                Save
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
