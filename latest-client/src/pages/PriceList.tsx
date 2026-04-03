import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "@/api/axios";

type Brand = {
  imageUrl: string;
  name: string;
  description: string;
  documentUrl: string;
};

const PriceList = () => {
  const [PriceListItems, setPriceListItems] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [formError, setFormError] = useState("");
  const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchPriceListItems = async () => {
    try {
      const request = await fetch(`${baseURL}/api/collections/price_lists`);
      const response = await request.json();
      const results = response?.data || [];
      setPriceListItems(results);
    } catch (error) {
      console.error("Error fetching brand price list:", error);
    }
  };
 useEffect(() => {

  fetchPriceListItems();
 }, []);

 

  const handleDownloadClick = (brand: Brand) => {
    setSelectedBrand(brand);
    setIsDialogOpen(true);
  };

  const handleFormChange = (key: keyof typeof formData, value: string) => {
    setFormError("");
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleDialogClose = (open: boolean) => {
    if (!open) {
      setFormError("");
      setFormData({ firstName: "", lastName: "", phone: "" });
      setSelectedBrand(null);
    }
    setIsDialogOpen(open);
  };

  // const handleFormSubmit = () => {
  //   if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.phone.trim()) {
  //     setFormError("Name, surname, aur phone number bharna zaroori hai.");
  //     return;
  //   }

  //   if (!selectedBrand) return;

  //   const message = `New price list download request:
  //   Brand: ${selectedBrand.name}
  //   Name: ${formData.firstName} ${formData.lastName}
  //   Phone: ${formData.phone}`;

  //   const whatsappNumber = "919824444496";
  //   const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  //   window.open(whatsappUrl, "_blank");
  //   window.open(selectedBrand.pdfLink, "_blank");

  //   handleDialogClose(false);
  // };
  
  const handleFormSubmit = async() => {
    if (!formData.firstName.trim() ||  !formData.phone.trim()) {
      setFormError("Name, surname, aur phone number Are required.");
      return;
    }

    if (!selectedBrand) return;

     try {
    await axios.post(`${baseURL}/api/collections/price-list-client`, {
      name: formData.firstName,
      phone: formData.phone,
      company: selectedBrand.name
    });
  } catch (err) {
    console.error("Form submit failed", err);
    return;
  }


    const message = `New price list download request:
    Brand: ${selectedBrand.name}
    Name: ${formData.firstName} ${formData.lastName}
    Phone: ${formData.phone}`;

    const whatsappNumber = "919824444496";
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    downloadBase64File(
      selectedBrand.documentUrl,
      `${selectedBrand.name}-price-list.pdf`,
      "application/pdf"
    );
    // window.open(whatsappUrl, "_blank");
    // window.open(selectedBrand.documentUrl, "_blank");

    handleDialogClose(false);
  };

    const downloadBase64File = (base64Data, fileName, mimeType) => {
    const byteCharacters = atob(base64Data.split(",")[1] || base64Data);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };


  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-32 pb-24 bg-gradient-to-b from-background via-secondary/20 to-background">
        <div className="container mx-auto px-4">
          <h1 className="text-center text-4xl md:text-5xl font-bold mb-14">
            Price List Download
          </h1>

          <div className="grid md:grid-cols-4 gap-8">
            {PriceListItems.map((brand, index) => (
              <Card
                key={index}
                className="text-center shadow-md border hover:shadow-xl transition-all duration-300 hover:-translate-y-2 bg-card"
              >
                <CardHeader>
                  <img
                    src={brand.imageUrl}
                    alt={brand.name}
                    className="h-28 mx-auto object-contain"
                  />
                </CardHeader>

                <CardContent>
                  <CardTitle className="text-lg font-semibold mb-1">
                    {brand.name}
                  </CardTitle>

                  <p className="text-primary font-bold mb-4">
                    {brand.priceText}
                  </p>

                  <Button className="w-full" onClick={() => handleDownloadClick(brand)}>
                    Download Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Price List Download</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {selectedBrand && (
              <div className="rounded-md bg-secondary/30 px-3 py-2 text-sm text-muted-foreground">
                Selected: <span className="font-semibold text-foreground">{selectedBrand.name}</span>
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="firstName">Name</Label>
              <Input
                id="firstName"
                placeholder="Enter your name"
                value={formData.firstName}
                onChange={(e) => handleFormChange("firstName", e.target.value)}
              />
            </div>

            {/* <div className="grid gap-2">
              <Label htmlFor="lastName">Surname</Label>
              <Input
                id="lastName"
                placeholder="Enter your surname"
                value={formData.lastName}
                onChange={(e) => handleFormChange("las tName", e.target.value)}
              />
            </div> */}

            <div className="grid gap-2">
              <Label htmlFor="phone">Phone / WhatsApp number</Label>
              <Input
                id="phone"
                placeholder="e.g. 9876543210"
                value={formData.phone}
                onChange={(e) => handleFormChange("phone", e.target.value)}
              />
            </div>

            {formError && <p className="text-sm text-destructive">{formError}</p>}
          </div>

          <DialogFooter className="gap-3 sm:justify-between">
            <Button variant="outline" onClick={() => handleDialogClose(false)}>
              Cancel
            </Button>
            <Button onClick={handleFormSubmit}>Submit & Download</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default PriceList;
