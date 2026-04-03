import { Factory, Package, Bot, Shirt, Car } from "lucide-react";
import { Pill, Cog } from "lucide-react"; // Pill = pharmaceutical, Cog = machine/spm

const Industries = () => {
  const industries = [
    { icon: Factory, name: "Manufacturing", description: "Precision automation for production lines" },
    { icon: Package, name: "Packaging", description: "Efficient packaging and material handling" },
    { icon: Bot, name: "Robotics", description: "Advanced robotic control systems" },
  { icon: Pill, name: "Pharmaceutical Machine", description: "Automation solutions for pharmaceutical and packaging machinery." },
  { icon: Cog, name: "SPM Machine", description: "Custom-built Special Purpose Machines for precision and productivity." },
  ];

  return (
    <section id="industries" className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Industries We Serve</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Delivering specialized automation solutions across diverse industrial sectors.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {industries.map((industry, index) => (
            <div
              key={index}
              className="group p-6 bg-card rounded-xl shadow-md hover:shadow-xl transition-all duration-300 text-center animate-fade-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <industry.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-bold text-lg mb-2">{industry.name}</h3>
              <p className="text-sm text-muted-foreground">{industry.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Industries;
