import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/logo.jpg";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMobileMenuOpen(false);
    } else {
      navigate("/");
      setTimeout(() => scrollToSection(id), 500);
    }
  };

  const goToPricing = () => {
    navigate("/pricing");
    setIsMobileMenuOpen(false);
  };

  const goToCategories = () => {
    navigate("/categories");
    setIsMobileMenuOpen(false);
  };

  const navLinks = [
    { name: "Home", id: "home" },
    { name: "About", id: "about" },
    { name: "Solutions", id: "products" },
    { name: "Industries", id: "industries" },
    { name: "Gallery", id: "gallery" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-md shadow-md"
          : "bg-background/80 backdrop-blur-sm"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => scrollToSection("home")}
          >
            <img src={logo} alt="Resolution Logo" className="h-12 w-auto" />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="text-foreground hover:text-primary transition-colors font-medium"
              >
                {link.name}
              </button>
            ))}

            {/* ✅ Added Categories */}
            <button
              onClick={goToCategories}
              className="text-foreground hover:text-primary transition-colors font-medium"
            >
              Products
            </button>

            {/* ✅ Added Price List */}
            <button
              onClick={goToPricing}
              className="text-foreground hover:text-primary transition-colors font-medium"
            >
              Price List
            </button>

            <Button
              onClick={() => scrollToSection("contact")}
              className="ml-4"
            >
              Get Quote
            </Button>
          </div>

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t animate-fade-in">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className="text-left text-foreground hover:text-primary transition-colors font-medium py-2"
                >
                  {link.name}
                </button>
              ))}

              {/* ✅ Added Categories */}
              <button
                onClick={goToCategories}
                className="text-left text-foreground hover:text-primary transition-colors font-medium py-2"
              >
               Product
              </button>

              {/* ✅ Added Price List */}
              <button
                onClick={goToPricing}
                className="text-left text-foreground hover:text-primary transition-colors font-medium py-2"
              >
                Price List
              </button>

              <Button
                onClick={() => scrollToSection("contact")}
                className="w-full"
              >
                Get Quote
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
