"use client";

import { useState } from "react";

export default function CharacterDetail({ movie, comments, onAddComment }) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");

  const character = movie.best_character;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;

    onAddComment(movie.episode, { name, text });
    setName("");
    setText("");
  };

  return (
    <div className="mt-4">
      <div className="row">
        <div className="col-lg-12 mb-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <div className="row align-items-center">
                <div className="col-lg-6 mb-4 mb-lg-0">
                  <img
                    src={`/images/${character.image}`}
                    alt={character.name}
                    className="img-fluid rounded"
                  />
                </div>
                <div className="col-lg-6">
                  <h3 className="h2 mb-0">{character.name}</h3>
                  <span className="text-primary fw-bold d-block mb-3">
                    {character.affiliation}
                  </span>
                  <p>{character.bio}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-12 mb-5">
          <span className="section-title text-primary d-block mb-3 fw-bold">
            Comments for {movie.title}
          </span>

          <form onSubmit={handleSubmit} className="mb-4 p-3 border rounded bg-light">
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Comment</label>
              <textarea
                className="form-control"
                rows="3"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a comment..."
                required
              ></textarea>
            </div>
            <button type="submit" className="btn btn-primary">
              Add Comment
            </button>
          </form>

          {comments.length === 0 ? (
            <p className="text-muted">No comments yet.</p>
          ) : (
            comments.map((c, index) => (
              <div key={index} className="mb-3 border-bottom pb-2">
                <h6 className="mb-1 fw-bold">{c.name}</h6>
                <p className="mb-0">{c.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}