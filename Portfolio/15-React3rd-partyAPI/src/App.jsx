import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Container, Row, Spinner, Alert } from "react-bootstrap";
import MovieCard from "./components/MovieCard";
import CharacterDetail from "./components/CharacterDetail";

const API_BASE_URL = "http://localhost:5000";

function MovieList({ movies, loading, error }) {
  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container className="my-4">
      <Row>
        {movies.map((movie) => (
          <MovieCard
            key={movie.episode}
            movie={movie}
            apiBaseUrl={API_BASE_URL}
          />
        ))}
      </Row>
    </Container>
  );
}

export default function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/movies`);
        if (!res.ok) throw new Error("Failed to fetch movies from backend");
        const data = await res.json();
        setMovies(data);
      } catch (err) {
        console.error(err);
        setError("Could not load movies. Make sure your backend server is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <MovieList movies={movies} loading={loading} error={error} />
          }
        />
        <Route
          path="/movie/:episode"
          element={<CharacterDetail apiBaseUrl={API_BASE_URL} />}
        />
      </Routes>
    </BrowserRouter>
  );
}