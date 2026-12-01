'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  Edit,
  Eye,
  Check,
  X,
  Package,
  Layers,
  Sparkles,
  Tag,
  ArrowRight,
} from 'lucide-react';
import { useFebonic } from '@/context/FebonicContext';
import { Product } from '@/types';

// Curated high-res furniture imagery matching Febonic aesthetic
const defaultImages: Record<string, string> = {
  P001: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
  P002: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80',
  P003: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80',
  P004: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
  P005: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80',
  P006: 'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=800&q=80',
  P007: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
  P008: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80',
};

export default function ProductsPage() {
  const { products, orders, addProduct, updateProduct, showToast } = useFebonic();

  // Layout View
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');

  // Detail View & Edit Modals
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Seating');
  const [formMaterial, setFormMaterial] = useState('');
  const [formColour, setFormColour] = useState('');
  const [formPrice, setFormPrice] = useState<number>(5000);
  const [formCustomMade, setFormCustomMade] = useState(false);
  const [formDescription, setFormDescription] = useState('');
  const [formDimensions, setFormDimensions] = useState('');
  const [formInStock, setFormInStock] = useState(true);

  // Categories
  const categories = useMemo(() => {
    return ['All', ...Array.from(new Set(products.map((p) => p.category)))];
  }, [products]);

  // Selected Product
  const selectedProduct = useMemo(() => {
    return products.find((p) => p.id === selectedProductId) || null;
  }, [products, selectedProductId]);

  // Orders featuring this product
  const productOrders = useMemo(() => {
    if (!selectedProductId) return [];
    return orders.filter((o) => o.productId === selectedProductId);
  }, [orders, selectedProductId]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search) ||
        p.material.toLowerCase().includes(search) ||
        p.colour.toLowerCase().includes(search);

      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesStock =
        stockFilter === 'All' ||
        (stockFilter === 'InStock' && p.inStock) ||
        (stockFilter === 'MadeToOrder' && !p.inStock);

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, searchTerm, selectedCategory, stockFilter]);

  // Open Edit Modal
  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormCategory(p.category);
    setFormMaterial(p.material);
    setFormColour(p.colour);
    setFormPrice(p.price);
    setFormCustomMade(p.customMade);
    setFormDescription(p.description || '');
    setFormDimensions(p.dimensions || '');
    setFormInStock(p.inStock);
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('Seating');
    setFormMaterial('');
    setFormColour('');
    setFormPrice(6500);
    setFormCustomMade(false);
    setFormDescription('');
    setFormDimensions('');
    setFormInStock(true);
    setShowAddModal(true);
  };

  // Submit Form
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: formName,
        category: formCategory,
        material: formMaterial,
        colour: formColour,
        price: Number(formPrice),
        customMade: formCustomMade,
        description: formDescription,
        dimensions: formDimensions,
        inStock: formInStock,
      });
      setEditingProduct(null);
    } else {
      const newProd: Product = {
        id: '',
        name: formName,
        category: formCategory,
        material: formMaterial,
        colour: formColour,
        price: Number(formPrice),
        customMade: formCustomMade,
        description: formDescription,
        dimensions: formDimensions,
        inStock: formInStock,
      };
      addProduct(newProd);
      setShowAddModal(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E8E5DF] pb-5">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-[#A69B8B] uppercase">
            Collection Catalogue
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-[#242321] tracking-tight mt-0.5">
            Furniture Portfolio
          </h1>
          <p className="text-sm text-[#A69B8B] mt-1">
            Managing {products.length} bespoke pieces, materials, dimensions and custom fabrication specs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center border border-[#E8E5DF] bg-white rounded-xl p-1 shadow-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'grid' ? 'bg-[#242321] text-white' : 'text-[#A69B8B] hover:text-[#242321]'
              }`}
              title="Grid View"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'table' ? 'bg-[#242321] text-white' : 'text-[#A69B8B] hover:text-[#242321]'
              }`}
              title="Table View"
            >
              <List size={15} />
            </button>
          </div>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors shadow-sm cursor-pointer"
          >
            <Plus size={15} />
            Add Furniture Piece
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-3">
        <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A69B8B]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by furniture name, material, finish, category…"
              className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl pl-10 pr-4 py-2 text-xs text-[#242321] placeholder:text-[#A69B8B] outline-none focus:border-[#242321] focus:bg-white transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] font-medium outline-none focus:border-[#242321] cursor-pointer"
            >
              <option value="All">All Inventory Status</option>
              <option value="InStock">Ready / In Stock</option>
              <option value="MadeToOrder">Made to Order / Production</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#242321] text-white shadow-xs'
                  : 'bg-white border border-[#E8E5DF] text-[#6B6256] hover:bg-[#F7F5F0]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* GRID VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((p) => {
            const imgUrl = defaultImages[p.id] || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';
            return (
              <div
                key={p.id}
                onClick={() => setSelectedProductId(p.id)}
                className="bg-white border border-[#E8E5DF] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col"
              >
                {/* Image Box */}
                <div className="relative aspect-4/3 w-full bg-[#F7F5F0] overflow-hidden">
                  <img
                    src={imgUrl}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs text-[#242321] shadow-xs">
                      {p.category}
                    </span>
                    {p.customMade && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#242321] text-white">
                        Bespoke
                      </span>
                    )}
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        p.inStock
                          ? 'bg-emerald-100/90 text-emerald-900 border border-emerald-300'
                          : 'bg-amber-100/90 text-amber-900 border border-amber-300'
                      }`}
                    >
                      {p.inStock ? 'Ready' : 'Made to Order'}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#A69B8B] mb-1">
                      <span>{p.id}</span>
                      <span>{p.material}</span>
                    </div>
                    <h3 className="font-bold text-sm text-[#242321] group-hover:text-[#A69B8B] transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-xs text-[#6B6256] line-clamp-2 mt-1 leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E8E5DF] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#A69B8B] block uppercase tracking-wider">
                        Price
                      </span>
                      <span className="font-bold text-sm text-[#242321]">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEdit(p);
                      }}
                      className="p-1.5 rounded-lg border border-[#E8E5DF] text-[#6B6256] hover:bg-[#F7F5F0] hover:text-[#242321] transition-colors"
                      title="Edit Product"
                    >
                      <Edit size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ========================================================================= */
        /* TABLE VIEW */
        /* ========================================================================= */
        <div className="bg-white rounded-2xl shadow-sm border border-[#E8E5DF] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E8E5DF] text-[#A69B8B] text-[11px] uppercase tracking-wider bg-[#F7F5F0]/70">
                  <th className="text-left font-semibold px-5 py-3.5">Piece</th>
                  <th className="text-left font-semibold px-5 py-3.5">Category</th>
                  <th className="text-left font-semibold px-5 py-3.5">Material & Finish</th>
                  <th className="text-left font-semibold px-5 py-3.5">Dimensions</th>
                  <th className="text-left font-semibold px-5 py-3.5">Inventory</th>
                  <th className="text-left font-semibold px-5 py-3.5">Price</th>
                  <th className="text-right font-semibold px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E5DF]">
                {filteredProducts.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedProductId(p.id)}
                    className="hover:bg-[#F7F5F0]/60 transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <img
                          src={defaultImages[p.id] || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover border border-[#E8E5DF]"
                        />
                        <div>
                          <p className="font-bold text-sm text-[#242321]">{p.name}</p>
                          <span className="text-[11px] text-[#A69B8B] font-mono">{p.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-[#242321] whitespace-nowrap">
                      {p.category}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#6B6256] whitespace-nowrap">
                      <span className="text-[#242321] font-medium">{p.material}</span> • {p.colour}
                    </td>
                    <td className="px-5 py-4 text-xs font-mono text-[#A69B8B] whitespace-nowrap">
                      {p.dimensions || '—'}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          p.inStock
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {p.inStock ? 'Ready' : 'Made to Order'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-[#242321] whitespace-nowrap">
                      ₹{p.price.toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-1.5 rounded-lg text-[#6B6256] hover:bg-[#DED5C8]/40 hover:text-[#242321] transition-colors"
                      >
                        <Edit size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PRODUCT DETAIL DRAWER */}
      {/* ========================================================================= */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-xs transition-opacity animate-in fade-in">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-[#E8E5DF] animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-6 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div>
                <span className="text-xs font-mono font-bold text-[#A69B8B] tracking-wider uppercase">
                  {selectedProduct.category} Collection
                </span>
                <h2 className="text-xl font-bold text-[#242321] mt-0.5">{selectedProduct.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(selectedProduct)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#242321] text-white rounded-xl text-xs font-semibold hover:bg-[#3D3A36] cursor-pointer"
                >
                  <Edit size={13} /> Edit Piece
                </button>
                <button
                  onClick={() => setSelectedProductId(null)}
                  className="p-2 text-[#A69B8B] hover:text-[#242321] rounded-xl hover:bg-white transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm text-[#242321]">
              {/* Product Hero Image */}
              <div className="rounded-2xl overflow-hidden aspect-16/9 bg-[#F7F5F0] border border-[#E8E5DF]">
                <img
                  src={defaultImages[selectedProduct.id] || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Price & Status Banner */}
              <div className="bg-[#F7F5F0]/60 p-4 rounded-xl border border-[#E8E5DF] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#A69B8B] uppercase tracking-wider block">
                    Retail Price
                  </span>
                  <span className="text-2xl font-bold text-[#242321]">
                    ₹{selectedProduct.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                      selectedProduct.inStock
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {selectedProduct.inStock ? 'Ready in Atelier' : 'Made to Order'}
                  </span>
                </div>
              </div>

              {/* Specifications Card */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs space-y-3">
                <h4 className="text-xs font-bold text-[#242321] uppercase tracking-wider">
                  Material & Technical Specs
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#A69B8B] block">Material</span>
                    <span className="font-semibold text-[#242321]">{selectedProduct.material}</span>
                  </div>
                  <div>
                    <span className="text-[#A69B8B] block">Colour / Finish</span>
                    <span className="font-semibold text-[#242321]">{selectedProduct.colour}</span>
                  </div>
                  <div>
                    <span className="text-[#A69B8B] block">Dimensions</span>
                    <span className="font-semibold text-[#242321]">
                      {selectedProduct.dimensions || 'Custom per architectural plan'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#A69B8B] block">Classification</span>
                    <span className="font-semibold text-[#242321]">
                      {selectedProduct.customMade ? 'Bespoke Atelier' : 'Permanent Collection'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs">
                <h4 className="text-xs font-bold text-[#242321] uppercase tracking-wider mb-2">
                  Atelier Notes & Description
                </h4>
                <p className="text-xs text-[#6B6256] leading-relaxed">
                  {selectedProduct.description}
                </p>
              </div>

              {/* Linked Orders */}
              <div className="bg-white border border-[#E8E5DF] rounded-2xl p-4 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-[#242321] uppercase tracking-wider">
                    Recent Orders for this Piece ({productOrders.length})
                  </h4>
                  <Link
                    href={`/orders?search=${encodeURIComponent(selectedProduct.name)}`}
                    className="text-xs text-[#242321] hover:underline font-semibold"
                  >
                    View in Orders
                  </Link>
                </div>

                <div className="space-y-2">
                  {productOrders.length === 0 ? (
                    <p className="text-xs text-[#A69B8B] py-3 text-center">
                      No active orders currently queued for this item.
                    </p>
                  ) : (
                    productOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3 rounded-xl border border-[#E8E5DF] flex items-center justify-between hover:bg-[#F7F5F0]/60 transition-colors"
                      >
                        <div>
                          <span className="text-xs font-bold text-[#242321] block">{ord.id}</span>
                          <span className="text-[11px] text-[#6B6256]">{ord.customerName}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-[#242321] block">
                            ₹{ord.totalAmount.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-[#A69B8B]">{ord.status}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD / EDIT PRODUCT MODAL */}
      {/* ========================================================================= */}
      {(showAddModal || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-[#E8E5DF] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-6 border-b border-[#E8E5DF] flex items-center justify-between bg-[#F7F5F0]/60">
              <div>
                <h3 className="text-lg font-bold text-[#242321]">
                  {editingProduct ? 'Edit Furniture Piece' : 'Add Furniture Piece'}
                </h3>
                <p className="text-xs text-[#A69B8B] mt-0.5">
                  {editingProduct ? `Update specifications for ${editingProduct.name}` : 'Introduce a new piece to the portfolio'}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingProduct(null);
                }}
                className="p-1.5 rounded-lg text-[#A69B8B] hover:text-[#242321] hover:bg-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Kyoto Lounge Chair"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Category *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  >
                    <option value="Seating">Seating</option>
                    <option value="Dining">Dining</option>
                    <option value="Storage">Storage</option>
                    <option value="Bedroom">Bedroom</option>
                    <option value="Living">Living</option>
                    <option value="Office">Office</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Price (₹ INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Material *
                  </label>
                  <input
                    type="text"
                    required
                    value={formMaterial}
                    onChange={(e) => setFormMaterial(e.target.value)}
                    placeholder="Solid Teak, Travertine, Bouclé…"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                    Colour / Finish *
                  </label>
                  <input
                    type="text"
                    required
                    value={formColour}
                    onChange={(e) => setFormColour(e.target.value)}
                    placeholder="Oatmeal, Espresso, Natural…"
                    className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Dimensions (L × W × H)
                </label>
                <input
                  type="text"
                  value={formDimensions}
                  onChange={(e) => setFormDimensions(e.target.value)}
                  placeholder="L 220 × D 95 × H 78 cm"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl px-3 py-2 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#6B6256] block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Architectural design intent, joinery details, cushion filling…"
                  className="w-full bg-[#F7F5F0]/60 border border-[#E8E5DF] rounded-xl p-3 text-xs text-[#242321] outline-none focus:border-[#242321]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#242321]">
                  <input
                    type="checkbox"
                    checked={formCustomMade}
                    onChange={(e) => setFormCustomMade(e.target.checked)}
                    className="w-4 h-4 rounded text-[#242321] focus:ring-0"
                  />
                  Bespoke Made-to-Order
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#242321]">
                  <input
                    type="checkbox"
                    checked={formInStock}
                    onChange={(e) => setFormInStock(e.target.checked)}
                    className="w-4 h-4 rounded text-[#242321] focus:ring-0"
                  />
                  Ready Inventory in Stock
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E8E5DF]">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B6256] hover:bg-[#F7F5F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#242321] text-white text-xs font-semibold hover:bg-[#3D3A36] transition-colors"
                >
                  {editingProduct ? 'Save Changes' : 'Add to Catalogue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
