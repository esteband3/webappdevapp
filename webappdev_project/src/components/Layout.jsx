import { Link, Outlet } from "react-router-dom";

function Layout() {
  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <div
        style={{
          width: "200px",
          backgroundColor: "#333",
          padding: "20px"
        }}
      >
        <h3 style={{ color: "white" }}>Menu</h3>

        <p>
          <Link to="/app/assignments" style={{ color: "white" }}>
            Assignments
          </Link>
        </p>

        <p>
          <Link to="/app/tests" style={{ color: "white" }}>
            Tests
          </Link>
        </p>

        <p>
          <Link to="/app/quizzes" style={{ color: "white" }}>
            Quizzes
          </Link>
        </p>

        <p>
          <Link to="/" style={{ color: "white" }}>
            Logout
          </Link>
        </p>
      </div>

      <div style={{ flex: 1 }}>
        <Outlet />
      </div>
    </div>
  );
}

export default Layout;