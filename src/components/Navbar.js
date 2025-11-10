// import React from "react";
// import { Link } from "react-router-dom";
// import "./navbar.css";

// const Navbar = () => {
//   return (
//     <nav className="navbar">
//       <h2 className="logo">Library App</h2>
//       <ul className="nav-links">
//         <li>
//           <Link to="/">Student</Link>
//         </li>
//         <li>
//           <Link to="/book">Book</Link>
//         </li>
//         <li>
//           <Link to="/library">Library</Link>
//         </li>
//       </ul>
//     </nav>
//   );
// };

// export default Navbar;


import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  return (
    <nav className="navbar">
      <h2 className="logo">Library App</h2>
      <ul className="nav-links">
        <li>
          <Link to="/">Student</Link>
        </li>
        <li>
          <Link to="/book">Book</Link>
        </li>
        <li>
          <Link to="/library">Library</Link>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;