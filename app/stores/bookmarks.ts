// Central source of truth for the current user's bookmarked articles —
// fetched once and shared by BookmarkButton (toggle state, wherever it's
// rendered) and the /bookmarks page (the list itself).
export const useBookmarksStore = defineStore('bookmarks', () => {
  const bookmarks = ref<BookmarkedArticle[]>([])
  const loaded = ref(false)

  const bookmarkedIds = computed(() => new Set(bookmarks.value.map(article => article.id)))

  async function fetchBookmarks() {
    const { getAccessToken } = useAuthToken()
    const { accessToken } = await getAccessToken()

    bookmarks.value = await $fetch<BookmarkedArticle[]>('/api/bookmarks', {
      headers: { authorization: `Bearer ${accessToken}` }
    })
    loaded.value = true
  }

  async function addBookmark(articleId: string) {
    const { getAccessToken } = useAuthToken()
    const { accessToken } = await getAccessToken()

    await $fetch('/api/bookmarks', {
      method: 'POST',
      headers: { authorization: `Bearer ${accessToken}` },
      body: { articleId }
    })

    await fetchBookmarks()
  }

  async function removeBookmark(articleId: string) {
    const { getAccessToken } = useAuthToken()
    const { accessToken } = await getAccessToken()

    await $fetch(`/api/bookmarks/${articleId}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${accessToken}` }
    })

    bookmarks.value = bookmarks.value.filter(article => article.id !== articleId)
  }

  function isBookmarked(articleId: string) {
    return bookmarkedIds.value.has(articleId)
  }

  return { bookmarks, loaded, fetchBookmarks, addBookmark, removeBookmark, isBookmarked }
})
