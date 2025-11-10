import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Book.css";
import square1 from "../assets/square-1.png";
import square2 from "../assets/square-2.png";

const Book = () => {
  const [formData, setFormData] = useState({
    name: "",
    author: "",
    publication: "",
    year: "",
  });

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // ✅ Fetch books
  const fetchBooks = async () => {
    try {
      const res = await fetch("http://localhost:5002/book");
      const data = await res.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching books:", error);
      setBooks([]);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let response;

      if (isEditing && editingId) {
        response = await fetch(`http://localhost:5002/book/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      } else {
        response = await fetch("http://localhost:5002/book", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      }

      const result = await response.json();

      if (!response.ok) throw new Error(result.error || "Failed to save");

      resetForm();
      fetchBooks();
      setCurrentPage(1);
      alert(result.message);
    } catch (error) {
      alert("Error saving: " + error.message);
    }
  };

  const handleEdit = (book) => {
    setFormData({
      name: book.name,
      author: book.author,
      publication: book.publication,
      year: book.year,
    });
    setEditingId(book.id);
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this book?")) {
      const res = await fetch(`http://localhost:5002/book/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      alert(result.message);
      fetchBooks();
    }
  };

  const resetForm = () => {
    setFormData({ name: "", author: "", publication: "", year: "" });
    setEditingId(null);
    setIsEditing(false);
  };

  // ✅ Filter and paginate
  const filteredBooks = books.filter(
    (b) =>
      b.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.author?.toLowerCase().includes(search.toLowerCase()) ||
      b.publication?.toLowerCase().includes(search.toLowerCase()) ||
      b.year?.toString().includes(search.toLowerCase())
  );

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentBooks = filteredBooks.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredBooks.length / itemsPerPage);

  // ✅ Pagination handler
  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <div className="container">
      <h2>{isEditing ? "Edit Book" : "Add Book"}</h2>

      {/* ✅ FORM */}
      <form onSubmit={handleSubmit} className="card p-3 mb-3">
        <div className="mb-2">
          <label>Book Name:</label>
          <input
            type="text"
            name="name"
            placeholder="Enter Book Name"
            value={formData.name}
            onChange={handleChange}
            required
            className="form-control"
          />
        </div>

        <div className="mb-2">
          <label>Author:</label>
          <input
            type="text"
            name="author"
            placeholder="Enter Author Name"
            value={formData.author}
            onChange={handleChange}
            className="form-control"
          />
        </div>

        <div className="mb-2">
          <label>Publication:</label>
          <input
            type="text"
            name="publication"
            placeholder="Enter Publication Name"
            value={formData.publication}
            onChange={handleChange}
            className="form-control"
          />
        </div>

        <div className="mb-2">
          <label>Year:</label>
          <input
            type="text"
            name="year"
            placeholder="Enter Year"
            value={formData.year}
            onChange={handleChange}
            className="form-control"
          />
        </div>

        <div className="buttons mt-2">
          <button type="submit" className="btn btn-primary me-2">
            {isEditing ? "Update" : "Save"}
          </button>

          <button type="button" className="btn btn-secondary" onClick={resetForm}>
            Cancel
          </button>
        </div>
      </form>

      {/* ✅ Search */}
      <div className="search-box">
        <input
          type="search"
          placeholder="Search books..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-control"
        />
      </div>

      {/* ✅ TABLE */}
      <div className="table-wrapper">
        <table className="table table-bordered table-striped">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Author</th>
              <th>Publication</th>
              <th>Year</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentBooks.length > 0 ? (
              currentBooks.map((b) => (
                <tr key={b.id}>
                  <td>{b.name}</td>
                  <td>{b.author || "-"}</td>
                  <td>{b.publication || "-"}</td>
                  <td>{b.year || "-"}</td>
                  <td>
                    <button
                      className="btn btn-warning btn-sm me-1"
                      onClick={() => handleEdit(b)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(b.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center">
                  No Books Found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* ✅ Custom Pagination with Icons */}
        <div className="pagination-icons">
          <img
            src={square1}
            alt="Previous Page"
            className={`page-icon ${currentPage === 1 ? "inactive" : ""}`}
            onClick={() => paginate(currentPage - 1)}
          />
          <img
            src={square2}
            alt="Next Page"
            className={`page-icon ${currentPage === totalPages ? "inactive" : ""}`}
            onClick={() => paginate(currentPage + 1)}
          />
        </div>
      </div>
    </div>
  );
};

export default Book;
