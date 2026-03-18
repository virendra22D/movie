<script setup>
import { ref, onMounted } from 'vue'

const searchQuery = ref('')
const movies = ref([])
const favorites = ref([])
const loading = ref(false)
const error = ref(null)

const API_BASE = 'http://localhost:3000/api' // using absolute url since we will run backend locally at 3000

const searchMovies = async () => {
  if (!searchQuery.value.trim()) return
  
  loading.value = true
  error.value = null
  movies.value = []
  
  try {
    const res = await fetch(`${API_BASE}/movies/search?q=${encodeURIComponent(searchQuery.value)}`)
    if (!res.ok) throw new Error('Failed to fetch movies')
    const data = await res.json()
    
    if (data.Response === 'False') {
      error.value = data.Error || 'No movies found.'
    } else {
      movies.value = data.Search || []
    }
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const loadFavorites = async () => {
  try {
    const res = await fetch(`${API_BASE}/movies/favorites`)
    if (res.ok) {
      favorites.value = await res.json()
    }
  } catch (err) {
    console.error('Error loading favorites:', err)
  }
}

const toggleFavorite = async (movie) => {
  const isFav = favorites.value.find(f => f.id === movie.imdbID)
  
  if (isFav) {
    try {
      await fetch(`${API_BASE}/movies/favorites/${movie.imdbID}`, { method: 'DELETE' })
      favorites.value = favorites.value.filter(f => f.id !== movie.imdbID)
    } catch(err) {
      console.error(err)
    }
  } else {
    try {
      const res = await fetch(`${API_BASE}/movies/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: movie.imdbID,
          title: movie.Title,
          year: movie.Year,
          poster: movie.Poster !== 'N/A' ? movie.Poster : ''
        })
      })
      if (res.ok) {
        const added = await res.json()
        favorites.value.unshift(added.favorite)
      }
    } catch(err) {
      console.error(err)
    }
  }
}

onMounted(() => {
  loadFavorites()
})

</script>

<template>
  <div class="container">
    <header class="header">
      <h1 class="logo">🎥 CinemaSearch</h1>
      <p class="subtitle">Discover ad save your favorite movies in style.</p>
    </header>

    <main>
      <div class="search-bar">
        <form @submit.prevent="searchMovies" class="search-form">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Search for movies, series, or actors..." 
            class="search-input"
          />
          <button type="submit" class="search-btn">
            Search
          </button>
        </form>
      </div>

      <div v-if="loading" class="loading">Searching...</div>
      <div v-if="error" class="error">{{ error }}</div>

      <div v-if="movies.length > 0" class="results-section">
        <h2>Search Results</h2>
        <div class="grid">
          <div v-for="movie in movies" :key="movie.imdbID" class="movie-card">
            <div class="poster-container">
               <img v-if="movie.Poster && movie.Poster !== 'N/A'" :src="movie.Poster" :alt="movie.Title" class="poster"/>
               <div v-else class="no-poster">No Image</div>
            </div>
            <div class="movie-info">
              <h3>{{ movie.Title }}</h3>
              <p class="year">{{ movie.Year }}</p>
              <button 
                @click="toggleFavorite(movie)" 
                class="fav-btn" 
                :class="{ active: favorites.some(f => f.id === movie.imdbID) }"
              >
                {{ favorites.some(f => f.id === movie.imdbID) ? '♥ Saved' : '♡ Add to Favorites' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="favorites-section" v-if="favorites.length > 0">
        <h2>Your Favorites</h2>
        <div class="grid">
          <div v-for="fav in favorites" :key="fav.id" class="movie-card">
            <div class="poster-container">
               <img v-if="fav.poster" :src="fav.poster" :alt="fav.title" class="poster"/>
               <div v-else class="no-poster">No Image</div>
            </div>
            <div class="movie-info">
              <h3>{{ fav.title }}</h3>
              <p class="year">{{ fav.year }}</p>
              <button @click="toggleFavorite({ imdbID: fav.id })" class="fav-btn active">
                ♥ Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.header {
  text-align: center;
  margin-bottom: 2rem;
}

.logo {
  font-size: 3rem;
  font-weight: 800;
  margin: 0;
  background: linear-gradient(90deg, #ff8a00, #e52e71);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  color: #a0a0a0;
  font-size: 1.1rem;
}

.search-bar {
  display: flex;
  justify-content: center;
  margin-bottom: 3rem;
}

.search-form {
  display: flex;
  gap: 0.5rem;
  width: 100%;
  max-width: 600px;
}

.search-input {
  flex: 1;
  padding: 1rem 1.5rem;
  font-size: 1.1rem;
  border-radius: 50px;
  background: #1e1e1e;
  border: 1px solid #333;
  color: #fff;
  transition: all 0.3s ease;
}

.search-input:focus {
  background: #252525;
  border-color: #ff8a00;
  box-shadow: 0 0 0 4px rgba(255, 138, 0, 0.1);
  outline: none;
}

.search-btn {
  padding: 0 2rem;
  border-radius: 50px;
  background: linear-gradient(90deg, #ff8a00, #e52e71);
  color: white;
  font-weight: 600;
  font-size: 1.1rem;
  border: none;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.search-btn:hover {
  transform: translateY(-2px);
  opacity: 0.9;
}

.loading, .error {
  text-align: center;
  font-size: 1.2rem;
  padding: 2rem;
}

.error {
  color: #ff4a4a;
}

h2 {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #333;
  padding-bottom: 0.5rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 2rem;
}

.movie-card {
  background: #1e1e1e;
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
}

.movie-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(0,0,0,0.4);
}

.poster-container {
  aspect-ratio: 2/3;
  width: 100%;
  background: #2a2a2a;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.movie-card:hover .poster {
  transform: scale(1.05);
}

.no-poster {
  color: #666;
  font-size: 1.2rem;
}

.movie-info {
  padding: 1.2rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.movie-info h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.year {
  color: #888;
  margin: 0 0 1rem 0;
  font-size: 0.9rem;
}

.fav-btn {
  margin-top: auto;
  width: 100%;
  background: transparent;
  border: 1px solid #555;
  color: #ccc;
  border-radius: 8px;
  padding: 0.6rem;
  transition: all 0.2s;
  cursor: pointer;
}

.fav-btn:hover {
  background: #333;
  color: white;
}

.fav-btn.active {
  background: rgba(229, 46, 113, 0.1);
  border-color: #e52e71;
  color: #e52e71;
}

.fav-btn.active:hover {
  background: #e52e71;
  color: white;
}

.results-section, .favorites-section {
  margin-bottom: 4rem;
}
</style>
