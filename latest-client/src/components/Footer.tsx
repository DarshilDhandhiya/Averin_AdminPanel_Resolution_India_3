// import logo from "@/assets/logo.jpg";
// import { Facebook, Instagram, Linkedin, X } from "lucide-react";


// const Footer = () => {
//   const currentYear = new Date().getFullYear();

//   return (
//     <footer className="bg-secondary/30 border-t">
//       <div className="container mx-auto px-4 py-12">
//         <div className="grid md:grid-cols-3 gap-8 mb-8">

//           {/* Logo & About */}
//           <div>
//             <img src={logo} alt="Resolution" className="h-12 w-auto mb-4" />
//             <p className="text-muted-foreground mb-4">
//               Empowering industries with smart automation solutions since 2009.
//             </p>

//             {/* Social Media Icons */}
//             <div className="flex gap-4">
//               <a href="#" className="text-muted-foreground hover:text-primary transition">
//                 <Facebook size={20} />
//               </a>
//               <a href="#" className="text-muted-foreground hover:text-primary transition">
//                 <Instagram size={20} />
//               </a>
//               <a href="#" className="text-muted-foreground hover:text-primary transition">
//                 <Linkedin size={20} />
//               </a>
//               <a
//                 href="https://x.com/yourprofile"
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 aria-label="X"
//                 className="text-muted-foreground hover:text-primary transition"
//               >
//                 <X size={20} />
//               </a>
//             </div>
//           </div>

//           {/* Quick Links */}
//           <div>
//             <h3 className="font-bold text-lg mb-4">Quick Links</h3>
//             <ul className="space-y-2">
//               <li><a href="#about" className="text-muted-foreground hover:text-primary transition">About Us</a></li>
//               <li><a href="#products" className="text-muted-foreground hover:text-primary transition">Products</a></li>
//               <li><a href="#industries" className="text-muted-foreground hover:text-primary transition">Industries</a></li>
//               <li><a href="#contact" className="text-muted-foreground hover:text-primary transition">Contact</a></li>
//             </ul>
//           </div>

//           {/* Contact Info */}
//           <div>
//             <h3 className="font-bold text-lg mb-4">Contact Info</h3>
//             <ul className="space-y-2 text-muted-foreground">
//               <li>
//                 Service : +91-9824844496 <br />
//                 Sales : +91-9824144496
//               </li>
//               <li>Email: resolutionindia@gmail.com</li>
//               <li>
//                 Gala No. 19, R.K. Industrial Estate, Village Karvad,
//                 Near 4th Phase, GIDC
//               </li>
//             </ul>
//           </div>
//         </div>

//         <div className="border-t pt-8 text-center text-muted-foreground">
//           <p>&copy; {currentYear} Resolution. All rights reserved.</p>
//         </div>
//       </div>
//     </footer>
//   );
// };

// export default Footer;




import logo from "@/assets/logo.jpg";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-secondary/30 border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8 mb-8">

          {/* Logo & About */}
          <div>
            <img src={logo} alt="Resolution" className="h-12 w-auto mb-4" />
            <p className="text-muted-foreground mb-4">
              Empowering industries with smart automation solutions since 2009.
            </p>

            {/* Social Media Icons */}
            <div className="flex gap-4">
              {/* Facebook */}
              <a href="https://www.facebook.com/resolutionindia.net" className="text-muted-foreground hover:text-primary transition" aria-label="Facebook" target="_blank">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.675 0H1.325C.593 0 0 .593 0 1.326v21.348C0 23.406.593 24 1.325 24h11.495v-9.294H9.691V11.08h3.129V8.414c0-3.1 1.894-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.31h3.587l-.467 3.625h-3.12V24h6.116C23.406 24 24 23.406 24 22.674V1.326C24 .593 23.406 0 22.675 0z" />
                </svg>
              </a>

              {/* Instagram */}
              <a href="https://www.instagram.com/resolutionindia/" className="text-muted-foreground hover:text-primary transition" aria-label="Instagram" target="_blank">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.849.07 1.17.056 1.97.24 2.43.415a4.92 4.92 0 011.71 1.11 4.92 4.92 0 011.11 1.71c.175.46.36 1.26.415 2.43.058 1.265.07 1.645.07 4.849s-.012 3.584-.07 4.849c-.056 1.17-.24 1.97-.415 2.43a4.92 4.92 0 01-1.11 1.71 4.92 4.92 0 01-1.71 1.11c-.46.175-1.26.36-2.43.415-1.265.058-1.645.07-4.849.07s-3.584-.012-4.849-.07c-1.17-.056-1.97-.24-2.43-.415a4.92 4.92 0 01-1.71-1.11 4.92 4.92 0 01-1.11-1.71c-.175-.46-.36-1.26-.415-2.43C2.175 15.747 2.163 15.367 2.163 12s.012-3.584.07-4.849c.056-1.17.24-1.97.415-2.43a4.92 4.92 0 011.11-1.71 4.92 4.92 0 011.71-1.11c.46-.175 1.26-.36 2.43-.415C8.416 2.175 8.796 2.163 12 2.163zm0-2.163C8.736 0 8.332.012 7.052.07 5.78.128 4.863.308 4.042.55a6.89 6.89 0 00-2.5 1.05 6.89 6.89 0 00-1.05 2.5C.308 5.137.128 6.054.07 7.326.012 8.607 0 9.01 0 12s.012 3.393.07 4.674c.058 1.272.238 2.19.55 3.012a6.89 6.89 0 001.05 2.5 6.89 6.89 0 002.5 1.05c.822.312 1.74.492 3.012.55C8.607 23.988 9.01 24 12 24s3.393-.012 4.674-.07c1.272-.058 2.19-.238 3.012-.55a6.89 6.89 0 002.5-1.05 6.89 6.89 0 001.05-2.5c.312-.822.492-1.74.55-3.012.058-1.281.07-1.684.07-4.674s-.012-3.393-.07-4.674c-.058-1.272-.238-2.19-.55-3.012a6.89 6.89 0 00-1.05-2.5 6.89 6.89 0 00-2.5-1.05c-.822-.312-1.74-.492-3.012-.55C15.393.012 14.99 0 12 0z" />
                  <path d="M12 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zm0 10.162a3.999 3.999 0 110-7.998 3.999 3.999 0 010 7.998z" />
                  <circle cx="18.406" cy="5.594" r="1.44" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/in/resolution-86ba701b?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
                className="text-muted-foreground hover:text-primary transition"
                aria-label="LinkedIn"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.225 0H1.771C.792 0 0 .774 0 1.729v20.543C0 23.226.792 24 1.771 24h20.451C23.206 24 24 23.226 24 22.271V1.729C24 .774 23.206 0 22.225 0zM7.082 20.452H3.542V9h3.54v11.452zM5.313 7.548a2.048 2.048 0 110-4.096 2.048 2.048 0 010 4.096zM20.452 20.452h-3.54v-5.605c0-1.336-.026-3.054-1.86-3.054-1.861 0-2.145 1.454-2.145 2.957v5.702h-3.54V9h3.396v1.561h.048c.473-.897 1.632-1.841 3.36-1.841 3.594 0 4.258 2.368 4.258 5.449v6.283z" />
                </svg>
              </a>



              {/* X (New X Logo) */}
              <a
                href="https://x.com/yourprofile"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="text-muted-foreground hover:text-primary transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24">
                  <rect width="24" height="24" fill="black" rx="4" /> {/* black rounded square */}
                  <path
                    d="M6 6L18 18M6 18L18 6"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </a>


            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="#about" className="text-muted-foreground hover:text-primary transition">About Us</a></li>
              <li><a href="#products" className="text-muted-foreground hover:text-primary transition">Products</a></li>
              <li><a href="#industries" className="text-muted-foreground hover:text-primary transition">Industries</a></li>
              <li><a href="#contact" className="text-muted-foreground hover:text-primary transition">Contact</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-bold text-lg mb-4">Contact Info</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                Service : +91-9824844496 <br />
                Sales : +91-9824144496
              </li>
              <li>Email: resolutionindia@gmail.com</li>
             <li>Gala No. 19, R.K. Industrial Estate, Survey No. 384/1/2/1/2/2, Near 4th Phase, GIDC, GIDC Industrial Area Rd, Vapi, Gujarat 396195</li>
            </ul>
          </div>
        </div>

        <div className="border-t pt-8 text-center text-muted-foreground">
          <p>&copy; {currentYear} Resolution. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
