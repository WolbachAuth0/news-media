export interface Category {
  id: string
  slug: string
  name: string
  sort_order: number
}

export interface ArticleSummary {
  id: string
  slug: string
  title: string
  teaser: string
  published_at: string
  category: Pick<Category, 'slug' | 'name'> | null
}

export interface ArticleDetail extends ArticleSummary {
  body: string
}

export interface BookmarkedArticle extends ArticleSummary {
  bookmarked_at: string
}

export interface ReadArticle extends ArticleSummary {
  read_at: string
}
