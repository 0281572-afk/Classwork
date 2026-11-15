"use client";

import { useState } from "react";
import sw from "../public/data/data";
import MovieCard from "../components/MovieCard";
import CharacterDetail from "../components/CharacterDetail";

export default function Home() {
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [commentsByEpisode, setCommentsByEpisode] = useState({});

  const handleAddComment = (episode, newComment) => {
    setCommentsByEpisode((prev) => ({
      ...prev,
      [episode]: [...(prev[episode] || []), newComment],
    }));
  };

  return (
    <div className="container my-4">
      <div className="row">
        {sw.map((movie) => (
          <MovieCard
            key={movie.episode}
            movie={movie}
            onSelectMovie={setSelectedMovie}
          />
        ))}
      </div>

      {selectedMovie && (
        <CharacterDetail
          movie={selectedMovie}
          comments={commentsByEpisode[selectedMovie.episode] || []}
          onAddComment={handleAddComment}
        />
      )}
    </div>
  );
}