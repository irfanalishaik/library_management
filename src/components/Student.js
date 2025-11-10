import React, { useState, useEffect } from "react";
import "./Student.css";
import "bootstrap/dist/css/bootstrap.min.css";
import square1 from "../assets/square-1.png";
import square2 from "../assets/square-2.png";

const StudentForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    studentClass: "",
    photo: null,
    video: null,
  });
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [previewVideo, setPreviewVideo] = useState(null);

  const handleChange = (e) => {
    const { name, files, value } = e.target;
    if (files) {
      setFormData({ ...formData, [name]: files[0] });
      if (name === "photo") setPreviewPhoto(URL.createObjectURL(files[0]));
      if (name === "video") setPreviewVideo(URL.createObjectURL(files[0]));
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await fetch("http://localhost:5001/student");
      const data = await res.json();
      setStudents(data);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name);
    data.append("studentClass", formData.studentClass);
    if (formData.photo) data.append("photo", formData.photo);
    if (formData.video) data.append("video", formData.video);

    try {
      let response;
      if (isEditing && editingId) {
        response = await fetch(`http://localhost:5001/student/${editingId}`, {
          method: "PUT",
          body: data,
        });
      } else {
        response = await fetch("http://localhost:5001/student", {
          method: "POST",
          body: data,
        });
      }

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to save student");

      resetForm();
      fetchStudents();
      setCurrentPage(1);
      alert(result.message);
    } catch (error) {
      console.error("Error saving student:", error);
      alert("Error saving student: " + error.message);
    }
  };

  const handleEdit = (student) => {
    setFormData({
      name: student.name || "",
      studentClass: student.studentClass || "",
      photo: null,
      video: null,
    });
    setPreviewPhoto(student.photo ? `http://localhost:5001/uploads/${student.photo}` : null);
    setPreviewVideo(student.video ? `http://localhost:5001/uploads/${student.video}` : null);
    setEditingId(student.id);
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      try {
        const response = await fetch(`http://localhost:5001/student/${id}`, {
          method: "DELETE",
        });
        const result = await response.json();
        if (!response.ok) {
          alert(result.message || result.error || "Cannot delete student");
          return;
        }
        fetchStudents();
        alert(result.message);
      } catch (error) {
        console.error("Error deleting student:", error);
        alert("Error deleting student: " + error.message);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      studentClass: "",
      photo: null,
      video: null,
    });
    setPreviewPhoto(null);
    setPreviewVideo(null);
    setEditingId(null);
    setIsEditing(false);
  };

  const filteredStudents = students.filter(
    (student) =>
      student.name?.toLowerCase().includes(search.toLowerCase()) ||
      student.studentClass?.toLowerCase().includes(search.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  return (
    <div className="container mt-3">
      <h2>{isEditing ? "Edit Student" : "Add Student"}</h2>
      <form onSubmit={handleSubmit} className="card p-3 mb-3">
        <div className="mb-2">
          <label>Name:</label>
          <input
            type="text"
            name="name"
            placeholder="Enter Student Name"
            value={formData.name}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="mb-2">
          <label>Class:</label>
          <input
            type="text"
            name="studentClass"
            placeholder="Enter Class"
            value={formData.studentClass}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="mb-2">
          <label>Photo:</label>
          <input
            type="file"
            name="photo"
            onChange={handleChange}
            className="form-control"
            accept="image/*"
          />
          {previewPhoto && (
            <div className="preview-box">
              <img src={previewPhoto} alt="Preview" />
            </div>
          )}
        </div>

        <div className="mb-2">
          <label>Video:</label>
          <input
            type="file"
            name="video"
            onChange={handleChange}
            className="form-control"
            accept="video/*"
          />
          {previewVideo && (
            <div className="preview-box">
              <video src={previewVideo} controls />
            </div>
          )}
        </div>

        <div className="buttons mt-2">
          <button type="submit" className="btn btn-primary me-2">
            {isEditing ? "Update Student" : "Save Student"}
          </button>
          <button type="button" className="btn btn-secondary me-2" onClick={resetForm}>
            Cancel
          </button>
          {isEditing && (
            <button type="button" className="btn btn-warning" onClick={resetForm}>
              Add New Student
            </button>
          )}
        </div>
      </form>

      <div>
        <div className="mb-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students..."
            className="form-control"
          />
        </div>

        <table className="table table-bordered table-striped">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Class</th>
              <th>Photo</th>
              <th>Video</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentStudents.map((student) => (
              <tr key={student.id}>
                <td>{student.name}</td>
                <td>{student.studentClass}</td>
                <td>
                  {student.photo && (
                    <img
                      src={`http://localhost:5001/uploads/${student.photo}`}
                      alt="Student"
                      width="80"
                      height="60"
                      className="rounded shadow-sm"
                      style={{ objectFit: "cover" }}
                    />
                  )}
                </td>
                <td>
                  {student.video && (
                    <video
                      width="120"
                      height="80"
                      controls
                      className="rounded shadow-sm"
                      style={{ objectFit: "cover" }}
                    >
                      <source src={`http://localhost:5001/uploads/${student.video}`} type="video/mp4" />
                    </video>
                  )}
                </td>
                <td>
                  <div className="btn-group-vertical">
                    <button className="btn btn-warning btn-sm mb-1" onClick={() => handleEdit(student)}>
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(student.id)}>
                      Delete
                    </button>
                  </div>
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
    </div>
  );
};

export default StudentForm;
