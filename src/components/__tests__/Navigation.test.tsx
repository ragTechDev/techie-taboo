import { render, screen } from "@testing-library/react";
import { Navigation } from "../Navigation";

describe("Navigation", () => {
  it("renders navigation links", () => {
    render(<Navigation />);

    expect(
      screen.getByRole("link", { name: /card generator/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /contact/i })).toHaveAttribute(
      "href",
      "https://ragtechdev.com/contact",
    );
  });

  it("has correct link destinations", () => {
    render(<Navigation />);

    const cardGeneratorLink = screen.getByRole("link", {
      name: /card generator/i,
    });

    expect(cardGeneratorLink).toHaveAttribute("href", "/");
  });

  it("keeps the team pages out of the menu", () => {
    render(<Navigation />);

    expect(screen.queryByText(/manufacturer/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/packaging/i)).not.toBeInTheDocument();
  });

  it("shows brand name and logo", () => {
    render(<Navigation />);

    expect(screen.getByText("Techie Taboo")).toBeInTheDocument();
    expect(screen.getByLabelText("Techie Taboo")).toBeInTheDocument();
  });
});
