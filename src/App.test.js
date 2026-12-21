import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders TaskMate login screen when unauthenticated", () => {
  localStorage.clear();
  render(<App />);
  expect(screen.getByText(/Welcome back! Please login/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Login$/i })).toBeInTheDocument();
});
