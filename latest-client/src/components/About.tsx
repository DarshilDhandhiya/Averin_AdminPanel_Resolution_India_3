import { Target, Eye, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const About = () => {
  const values = [
    {
      icon: Target,
      title: "Our Mission",
      description:
        "Developing and delivering innovative automation solutions that improves the productivity, efficiency and profits our clients business.",
    },
    {
      icon: Eye,
      title: "Our Vision",
      description:
        "We will be a leading industrial automation solution provider company with all kind of innovative technology having a turnover of 45 Crore by 31st March 2030",
    },
    // {
    //   icon: Award,
    //   title: "OUR Bhag",
    //   description:
    //     "To be one of the leading automation solutions company of India with 2000 Crore Net worth by 2045.",
    // },
  ];

  return (
    <section id="about" className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">About Resolution</h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
       Resolution is a Gujarat-based manufacturer and exporter of high-quality Automation Panels, MCC Panels, Drive Panels, and related spare parts. We specialize in delivering reliable electrical and automation solutions for both domestic and commercial applications.

Guided by our mentor Mr. Ritesh Patel, whose vast experience and leadership have earned us strong client trust, we continue to grow as one of Gujarat’s leading panel manufacturers.

With a skilled and passionate team, we pioneer in PLC, HMI, Servo Systems, SCADA, and Process Automation, providing smart and efficient solutions for modern industries.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {values.map((value, index) => (
            <Card
              key={index}
              className="border-none shadow-lg hover:shadow-2xl transition-all duration-500 animate-fade-in-up bg-card hover:-translate-y-2 group"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <value.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{value.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{value.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
