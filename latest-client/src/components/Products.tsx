import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import controlPanelImg from "@/assets/Industrial Automation.jpg";
import servoDriveImg from "@/assets/Servo Motor Drives.jpg";
import componentsImg from "@/assets/SCADA.jpg";
import plcImg from "@/assets/PLC.jpg";
import acvariableimg from "@/assets/AC Variable Frequency Drive.png";
import AutomationComponent from "@/assets/Automation Component.jpg";
import { useNavigate } from "react-router-dom"; // ✅ added

const Products = () => {
  const navigate = useNavigate(); // ✅ added

  const products = [
    {
      title: "Industrial Automation",
      description:
        "AC Variable Frequency Drives, Digital DC Drives, HT & LT Automatic Servo Stabilizer, Programmable Logic Controller, Micro PLC’s, HMI’s (21 CFR Part 11 Compliance and GAMP 5), Soft Starters, Automation & Control Panel Division, SCADA.",
      image: controlPanelImg,
      features: ["Motor Control Centers", "Power Control Centers", "PLC Automation Panels", "Custom Designs"],
    },
    {
      title: "Servo Motor Drives",
      description:
        "High-accuracy positioning with fully-closed control. Vibration can be suppressed in acceleration / deceleration even in low-rigidity. High-precision Positioning. Torque / Speed / Position with Dynamic Control. Fully Closed Loop Control is a Standard Feature. Industry Top-class Tracking Performance..",
      image: servoDriveImg,
      features: [
        "High-accuracy Positioning",
        "Vibration Suppression",
        "High-precision Positioning",
        "Dynamic Torque / Speed / Position Control",
        "Fully Closed Loop Control",
        "Top-class Tracking Performance",
      ],
    },
    {
      title: "Automation Components",
      description:
        "In today’s automated world, centralized process control and data acquisition are essential. Efficient power monitoring and coordinated switchgear-automation design ensure seamless operations. We provide fully customized Automation and Control Panels with detailed design and drawings tailored to your applications. Panels use IP66 protected, modular, wall-mounted enclosures with split doors and plinth fittings to meet client requirements.",
      image: AutomationComponent,
      features: ["APFC (Automatic Power Factor Controller) Panel", "AC Drives / Inverter Panel", "AC Servo Motor & Drives", "Annunciator Panel", "PLC Based Panel"],
    },
    {
      title: "AC Variable Frequency Drive",
      description:
        "Our AC Drives / Inverter Panels offer high starting torque (110–200% optional), sensorless vector control, and high accuracy with improved auto-tuning. Features include automatic energy-saving for fan & pump applications, wide input voltage range (200V & 480V class), enhanced I/O terminals, analog output monitoring, optional EMI filters, easy digital operator control, and standard RS-485 for Modbus RTU motor communication..",
      image: acvariableimg,
      features: [
        "High Starting Torque 110–200% (Optional)",
        "Sensorless Vector Control",
        "High Accuracy & Auto-tuning Function",
        "Automatic Energy-saving Operation",
        "Wide Input Voltage Range (200V & 480V Class)",
        "Enhanced Input/Output Terminals",
        "Analog Output Monitor",
        "Optional EMI Filters",
        "Ease of Operation with Digital Operator",
        "RS-485 for Modbus RTU Communication",
      ],
    },
    {
      title: "PLCs & HMI",
      description:
        "We provide customized PLC solutions for small to complex applications, ensuring high productivity and profitability. Supported by IEC61131-3 Windows-based software, our PLCs offer strong networking, open communication, and effective diagnostics. Compatible with Mitsubishi, SIEMENS, AB, and LSIs",
      image: plcImg,
      features: [
        "Textile Machinery Manufacturers",
        "Steel Industries",
        "Food Industries",
        "Chemical & Oil Industries",
        "Chemical Equipment Manufacturers",
        "Pharmaceutical",
        "Plastic & Printing Industries",
        "Paper Industries",
      ],
    },
    {
      title: "SCADA",
      description:
        "Supervisory Control and Data Acquisition (SCADA) is a system of software and hardware elements that allows industrial organizations to:",
      image: componentsImg,
      features: [
        "Local & Remote Process Control",
        "Real-time Data Monitoring & Processing",
        "Device Interaction via HMI Software",
        "Event Logging & Analysis",
        "Enhanced Efficiency & Reduced Downtime",
        "Supports FTView, WINCC, Wonderware InTouch, InduSoft, Schneider, Delta",
      ],
    },
  ];

  return (
    <section id="products" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Products & Solutions</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive automation solutions designed for reliability, performance, and innovation.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {products.map((product, index) => (
            <Card
              key={index}
              className="overflow-hidden border-none shadow-lg hover:shadow-2xl transition-all duration-500 animate-scale-in group hover:-translate-y-2 bg-card/80 backdrop-blur-sm"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card/90 to-transparent" />
              </div>
              <CardHeader>
                <CardTitle className="text-2xl">{product.title}</CardTitle>
                <CardDescription className="text-base">{product.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {product.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-muted-foreground">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* ✅ only changed this button click */}
                <Button variant="outline" className="w-full" onClick={() => navigate("/categories")}>
                  Product
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Products;
