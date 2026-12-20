'use client';

import { useEffect, useMemo, useState } from 'react';
import { Filter, Search, Grid, List } from 'lucide-react';
import ArticleImage from '@/components/ArticleImage';
import CategoryBadge from '@/components/CategoryBadge';
import { formatUtcDate } from '@/lib/datetime';
import type { StoryCard } from '@/lib/rss-feed';
import { cleanTitle, stripMarkdown } from '@/lib/text';

const categories = [
  'All',
  'Technology',
  'Business',
  'Finance',
  'Science',
  'Health',
  'Entertainment',
  'Lifestyle',
];

function categoryFromUrl() {
  if (typeof window === 'undefined') return 'All';
  const value = new URLSearchParams(window.location.search).get('category');
  if (!value) return 'All';
  const match = categories.find((category) => category.toLowerCase() === value.toLowerCase());
  return match || 'All';
}

export default function AllArticlesComponent({
  initialArticles = [],
}: {
  initialArticles?: StoryCard[];
  initialCategory?: string;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    setSelectedCategory(categoryFromUrl());
  }, []);

  const filteredArticles = useMemo(() => {
    return initialArticles.filter((article) => {
      const matchesSearch =
        searchQuery === '' ||
        article.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.sourceName?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === 'All' ||
        (article.category || '').toLowerCase() === selectedCategory.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  }, [initialArticles, searchQuery, selectedCategory]);

  function updateCategory(category: string) {
    setSelectedCategory(category);
    const url = new URL(window.location.href);
    if (category === 'All') url.searchParams.delete('category');
    else url.searchParams.set('category', category.toLowerCase());
    window.history.replaceState({}, '', url.toString());
  }

  return (
    <div className="space-y-8">
      <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-6">
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder="Search stories by title, excerpt, or source..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#0B0F14] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => updateCategory(e.target.value)}
              className="px-4 py-3 bg-[#0B0F14] border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'}`}
              aria-label="Grid view"
            >
              <Grid className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'}`}
              aria-label="List view"
            >
              <List className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <p className="text-gray-400">
            Showing <span className="text-white font-semibold">{filteredArticles.length}</span> of{' '}
            <span className="text-white font-semibold">{initialArticles.length}</span> stories
            {selectedCategory !== 'All' && ` in ${selectedCategory}`}
            {searchQuery && ` matching "${searchQuery}"`}
          </p>
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-8 max-w-md mx-auto">
            <p className="text-gray-400 mb-4">No stories found matching your criteria.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                updateCategory('All');
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
            >
              Clear Filters
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <a
              key={article.id}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-gray-800/30 border border-gray-700 rounded-xl overflow-hidden hover:border-blue-500/50 hover:bg-gray-800/50 transition-all"
            >
              <div className="relative h-44 w-full overflow-hidden bg-[#131A22]">
                <ArticleImage
                  article={article}
                  width={400}
                  height={225}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <CategoryBadge category={article.category} />
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-400 transition-colors line-clamp-2">
                  {cleanTitle(article.title, article.sourceName)}
                </h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-3">{stripMarkdown(article.excerpt)}</p>
                <p className="text-sm text-gray-500">
                  {article.sourceName} · {formatUtcDate(article.publishedAt)}
                </p>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredArticles.map((article) => (
            <a
              key={article.id}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block bg-gray-800/30 border border-gray-700 rounded-xl p-6 hover:border-blue-500/50 hover:bg-gray-800/50 transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                <div className="relative w-full md:w-48 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-[#131A22]">
                  <ArticleImage
                    article={article}
                    width={192}
                    height={128}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <CategoryBadge category={article.category} className="mb-3" />
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors">
                    {cleanTitle(article.title, article.sourceName)}
                  </h3>
                  <p className="text-gray-400 mb-4">{stripMarkdown(article.excerpt)}</p>
                  <p className="text-sm text-gray-500">
                    {article.sourceName} · {formatUtcDate(article.publishedAt)}
                  </p>
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
