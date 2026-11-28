import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Container, Row, Col, Card, Form, Button, Image, Spinner } from "react-bootstrap";

export default function CharacterDetail({ apiBaseUrl = "http://localhost:5000" }) {
  const { episode } = useParams();
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovieAndComments = async () => {
      try {
        const [movieRes, commentsRes] = await Promise.all([
          fetch(`${apiBaseUrl}/api/movies/${episode}`),
          fetch(`${apiBaseUrl}/api/movies/${episode}/comments`),
        ]);

        if (movieRes.ok) {
          const movieData = await movieRes.json();
          setMovie(movieData);
        }
        if (commentsRes.ok) {
          const commentsData = await commentsRes.json();
          setComments(commentsData);
        }
      } catch (err) {
        console.error("Error loading movie details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovieAndComments();
  }, [episode, apiBaseUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;

    try {
      const res = await fetch(`${apiBaseUrl}/api/movies/${episode}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, text }),
      });

      if (res.ok) {
        const savedComment = await res.json();
        setComments((prev) => [...prev, savedComment]);
        setName("");
        setText("");
      }
    } catch (err) {
      console.error("Error saving comment:", err);
    }
  };

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" />
      </Container>
    );
  }

  if (!movie) {
    return (
      <Container className="my-5">
        <p>Movie not found</p>
        <Link to="/" className="btn btn-secondary">Back to Movies</Link>
      </Container>
    );
  }

  const character = movie.best_character;

  return (
    <Container className="my-4">
      <Link to="/" className="btn btn-outline-secondary mb-4">
        &larr; Back to All Movies
      </Link>

      {/* Character Details */}
      <Row>
        <Col lg={12} className="mb-4">
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <Row className="align-items-center">
                <Col lg={6} className="mb-4 mb-lg-0">
                  <Image
                    src={`/images/${character.image}`}
                    alt={character.name}
                    fluid
                    rounded
                  />
                </Col>
                <Col lg={6}>
                  <h3 className="h2 mb-0">{character.name}</h3>
                  <span className="text-primary fw-bold d-block mb-3">
                    {character.affiliation}
                  </span>
                  <p>{character.bio}</p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* MongoDB Comments Section & Form */}
      <Row>
        <Col lg={12} className="mb-5">
          <span className="text-primary d-block mb-3 fw-bold">
            Comments for {movie.title}
          </span>

          <Form onSubmit={handleSubmit} className="mb-4 p-3 border rounded bg-light">
            <Form.Group className="mb-3" controlId="commentName">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="commentText">
              <Form.Label>Comment</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a comment"
                required
              />
            </Form.Group>

            <Button type="submit" variant="primary">
              Add Comment
            </Button>
          </Form>

          {comments.length === 0 ? (
            <p className="text-muted">No comments yet.</p>
          ) : (
            comments.map((c, index) => (
              <div key={c._id || index} className="mb-3 border-bottom pb-2">
                <h6 className="mb-1 fw-bold">{c.name}</h6>
                <p className="mb-0">{c.text}</p>
              </div>
            ))
          )}
        </Col>
      </Row>
    </Container>
  );
}