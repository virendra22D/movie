import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { queryAll, runQuery } from './database.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Search movies
app.get('/api/movies/search', async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Query parameter "q" is required' });

  try {
    const response = await axios.get(`http://www.omdbapi.com/?s=${encodeURIComponent(q)}&apikey=1e433254`);
    res.json(response.data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to search movies' });
  }
});

// Get all favorites
app.get('/api/movies/favorites', async (req, res) => {
  try {
    const favorites = await queryAll('SELECT * FROM favorites ORDER BY created_at DESC');
    res.json(favorites);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to retrieve favorites' });
  }
});

// Add a favorite
app.post('/api/movies/favorites', async (req, res) => {
  const { id, title, year, poster } = req.body;
  if (!id || !title) {
    return res.status(400).json({ error: 'Movie ID and title are required' });
  }

  try {
    await runQuery('INSERT OR REPLACE INTO favorites (id, title, year, poster) VALUES (?, ?, ?, ?)', [id, title, year, poster]);
    res.status(201).json({ message: 'Added to favorites', favorite: { id, title, year, poster } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to add favorite' });
  }
});

// Remove a favorite
app.delete('/api/movies/favorites/:id', async (req, res) => {
  try {
    await runQuery('DELETE FROM favorites WHERE id = ?', [req.params.id]);
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
