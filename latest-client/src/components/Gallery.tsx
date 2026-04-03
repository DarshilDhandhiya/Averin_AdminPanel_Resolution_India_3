import controlPanelImg from "@/assets/control-panel.jpg";
import ServoMotorDrivesImg from "@/assets/Servo Motor Drives.jpg";
import componentsImg from "@/assets/Industrial Automation.jpg";
import heroImage from "@/assets/hero-automation.jpg";

const Gallery = () => {
  const projects = [
    { title: "Control Panel Installation", image: controlPanelImg },
    { title: "Servo Motor Drives", image: ServoMotorDrivesImg },
    { title: "Industrial Automation", image: componentsImg },
    { title: "Factory Automation", image: heroImage },
  ];

  return (
    <section id="gallery" className="py-24 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Our Projects</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real installations and solutions delivered across various industries.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {projects.map((project, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-500 animate-scale-in hover:-translate-y-2"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-card/95 via-card/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-xl font-bold text-card-foreground">{project.title}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;
