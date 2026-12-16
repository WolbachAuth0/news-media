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
