import { useEffect, useState } from "react";
import { Lightbulb, Shield, Users, Clock } from "lucide-react";

const WhyChooseUs = () => {
  const [stats, setStats] = useState([
    { value: 0, target: 20, suffix: "+", label: "Years Experience" },
    { value: 0, target: 500, suffix: "+", label: "Projects Completed" },
    { value: 0, target: 98, suffix: "%", label: "Client Satisfaction" },
    { value: 0, target: 24, suffix: "/7", label: "Technical Support" },
  ]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const duration = 2000;
            const steps = 60;
            const stepDuration = duration / steps;

            stats.forEach((stat, index) => {
              let currentValue = 0;
              const increment = stat.target / steps;

              const interval = setInterval(() => {
                currentValue += increment;
                if (currentValue >= stat.target) {
                  currentValue = stat.target;
                  clearInterval(interval);
                }

                setStats((prev) =>
                  prev.map((s, i) => (i === index ? { ...s, value: Math.floor(currentValue) } : s))
                );
              }, stepDuration);
            });

            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );

    const element = document.getElementById("stats");
    if (element) observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const reasons = [
    {
      icon: Lightbulb,
      title: "Innovative Design",
      description: "Cutting-edge automation solutions tailored to your specific industrial needs.",
    },
    {
      icon: Shield,
      title: "High Performance",
      description: "Robust, durable systems engineered for continuous operation and reliability.",
    },
    {
      icon: Users,
      title: "Expert Team",
      description: "Experienced technical professionals committed to your success.",
    },
    {
      icon: Clock,
      title: "Timely Delivery",
      description: "On-time project completion with comprehensive support and service.",
    },
  ];

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Why Choose Resolution</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Your trusted partner for industrial automation excellence.
          </p>
        </div>

        {/* Stats */}
        <div id="stats" className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                {stat.value}
                {stat.suffix}
              </div>
              <div className="text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Reasons */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {reasons.map((reason, index) => (
            <div
              key={index}
              className="text-center p-6 rounded-xl bg-card shadow-lg hover:shadow-2xl transition-all duration-500 animate-fade-in-up group hover:-translate-y-2"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
                <reason.icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-xl mb-3">{reason.title}</h3>
              <p className="text-muted-foreground">{reason.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
