import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Libirary.css";
import square1 from "../assets/square-1.png";
import square2 from "../assets/square-2.png";

const Libirary = () => {
  const [formData, setFormData] = useState({
    student_id: "",
    book_id: "",
    sdate: "",
    edate: "",
  });

  const [library, setLibrary] = useState([]);
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const fetchLibrary = async () => {
    try {
      const res = await fetch("http://localhost:5003/library");
      const data = await res.json();
      setLibrary(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching library data:", error);
    }
  };

  const fetchSetupData = async () => {
    try {
      const [studentRes, bookRes] = await Promise.all([
        fetch("http://localhost:5001/student"),
        fetch("http://localhost:5002/book"),
      ]);

      const studentData = await studentRes.json();
      const bookData = await bookRes.json();

      setStudents(Array.isArray(studentData) ? studentData : []);
      setBooks(Array.isArray(bookData) ? bookData : []);
    } catch (error) {
      console.error("Error fetching students/books:", error);
    }
  };

  useEffect(() => {
    fetchSetupData();
    fetchLibrary();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let response;

      if (isEditing && editingId) {
        response = await fetch(`http://localhost:5003/library/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      } else {
        response = await fetch("http://localhost:5003/library", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      }

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to save record");

      resetForm();
      fetchLibrary();
      setCurrentPage(1);
      alert(result.message);
    } catch (error) {
      console.error("Error saving library record:", error);
      alert("Error saving library record: " + error.message);
    }
  };

  const handleEdit = (record) => {
    setFormData({
      student_id: record.student_id,
      book_id: record.book_id,
      sdate: record.sdate,
      edate: record.edate,
    });
    setEditingId(record.id);
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this library record?")) {
      try {
        const res = await fetch(`http://localhost:5003/library/${id}`, {
          method: "DELETE",
        });
        const result = await res.json();
        fetchLibrary();
        alert(result.message);
      } catch (error) {
        console.error("Error deleting library record:", error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      student_id: "",
      book_id: "",
      sdate: "",
      edate: "",
    });
    setEditingId(null);
    setIsEditing(false);
  };

  const filteredLibrary = library.filter(
    (item) =>
      item.student_name?.toLowerCase().includes(search.toLowerCase()) ||
      item.book_name?.toLowerCase().includes(search.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLibrary = filteredLibrary.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredLibrary.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const getStudentName = (id) => {
    const student = students.find((s) => s.id === id);
    return student ? student.name : id;
  };

  const getBookName = (id) => {
    const book = books.find((b) => b.id === id);
    return book ? book.name : id;
  };

  return (
    <div className="container mt-3">
      <h2>{isEditing ? "Edit Library Record" : "Add Library Record"}</h2>

      <form onSubmit={handleSubmit} className="card p-3 mb-3">
        <div className="mb-2">
          <label>Student Name:</label>
          <select
            name="student_id"
            value={formData.student_id}
            onChange={handleChange}
            className="form-control"
            required
          >
            <option value="">Select Student</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-2">
          <label>Book Name:</label>
          <select
            name="book_id"
            value={formData.book_id}
            onChange={handleChange}
            className="form-control"
            required
          >
            <option value="">Select Book</option>
            {books.map((book) => (
              <option key={book.id} value={book.id}>
                {book.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-2">
          <label>Start Date:</label>
          <input
            type="date"
            name="sdate"
            value={formData.sdate}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="mb-2">
          <label>End Date:</label>
          <input
            type="date"
            name="edate"
            value={formData.edate}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="buttons mt-2">
          <button
            type="submit"
            className="btn btn-primary me-2"
            disabled={students.length === 0 || books.length === 0}
          >
            {isEditing ? "Update Record" : "Save Record"}
          </button>

          <button type="button" className="btn btn-secondary" onClick={resetForm}>
            Cancel
          </button>
        </div>
      </form>

      <div className="search-container">
        <input
          type="search"
          placeholder="Search by student or book..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-control mb-3"
        />
      </div>

      <table className="table table-bordered table-striped">
        <thead className="table-dark">
          <tr>
            <th>Student Name</th>
            <th>Book Name</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentLibrary.map((item) => (
            <tr key={item.id}>
              <td>{getStudentName(item.student_id)}</td>
              <td>{getBookName(item.book_id)}</td>
              <td>{new Date(item.sdate).toLocaleDateString()}</td>
              <td>{new Date(item.edate).toLocaleDateString()}</td>
              <td>
                <button
                  className="btn btn-warning btn-sm me-1"
                  onClick={() => handleEdit(item)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pagination-icons">
        <img
          src={square1}
          alt="Page 1"
          className={`page-icon ${currentPage === 1 ? "active" : ""}`}
          onClick={() => paginate(1)}
        />
        <img
          src={square2}
          alt="Page 2"
          className={`page-icon ${currentPage === 2 ? "active" : ""}`}
          onClick={() => paginate(2)}
        />
      </div>
    </div>
  );
};

export default Libirary;
