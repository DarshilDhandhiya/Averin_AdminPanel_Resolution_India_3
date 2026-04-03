import { useState } from "react";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import axios from "@/api/axios";

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000";


  // ✅ Correct: opens ERP link directly
  const handleSubmit =  async (e: React.FormEvent) => {
    e.preventDefault();

    await axios.post(`${baseURL}/api/collections/price-list-client`, {
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      message: formData.message
    });

    // window.open("https://erp.resolutionindia.in/contactus", "_blank");

    toast({
      title: "Request Sent",
      description: "Your request has been submitted successfully.",
    });

    // Clear form
    setFormData({ name: "", email: "", phone: "", message: "" });
  };

  const contactInfo = [
    { icon: Phone, title: "Phone", value: "+91 9824444496", href: "tel:+919824444496" },
    { icon: Mail, title: "Email", value: "resolutionindia@gmail.com", href: "mailto:resolutionindia@gmail.com" },
    { icon: MapPin, title: "Location", value: "Gala No. 19, R.K. Industrial Estate, Survey No. 384/1/2/1/2/2, Near 4th Phase, GIDC, GIDC Industrial Area Rd, Vapi, Gujarat 396195", href: "https://www.google.com/maps/dir//Gala+No.+19,+R.K.+Industrial+Estate,+Village+Karvad,+Survey+No.+384%2F1%2F2%2F1%2F2%2F2,+Near+4th+Phase,+GIDC,+GIDC+Industrial+Area+Rd,+Karvad,+Vapi,+Gujarat+396193/@20.367622,72.9090628,13z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3be0ce38dafccc81:0xe22e3a8dab84f1d7!2m2!1d72.9553167!2d20.3599398?entry=ttu&g_ep=EgoyMDI2MDExMy4wIKXMDSoASAFQAw%3D%3D" },
  ];

  return (
    <section id="contact" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Get In Touch</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Ready to enhance your industrial automation? Contact us today for a consultation.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Info */}
          <div className="space-y-6 animate-fade-in-up">
            {contactInfo.map((info, index) => (
              <Card key={index} className="border-none shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <info.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-1">{info.title}</h3>
                      <a
                        href={info.href}
                        className="text-muted-foreground hover:text-primary transition-colors"
                      >
                        {info.value}
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* WhatsApp Chat Button remains unchanged */}
            <Button
              size="lg"
              className="w-full"
              onClick={() => window.open("https://wa.me/919824144496", "_blank")}
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Chat on WhatsApp
            </Button>
          </div>

          {/* Contact Form */}
          <Card className="border-none shadow-lg animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Input
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Input
                    type="email"
                    placeholder="Your Email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Input
                    type="tel"
                    placeholder="Your Phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Textarea
                    placeholder="Your Message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                    rows={5}
                  />
                </div>

                {/* ✅ Send Message now opens ERP link only */}
                <Button type="submit" size="lg" className="w-full">
                  Send Message
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default Contact;
