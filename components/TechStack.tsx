"use client";
import { useEffect } from 'react';

export default function TechStack() {
  const technologies = [
    { name: 'Next.js 14', description: 'App Router with React Server Components' },
    { name: 'MongoDB Atlas', description: 'Cloud-hosted NoSQL database with indexing' },
    { name: 'Embedded Task File Storage', description: 'Files persisted as binary subdocuments within each task' }
  ];

  const security = [
    'JWT access & refresh tokens in HTTP-only cookies',
    'Zod input validation on all endpoints',
    'Rate limiting to prevent brute-force attacks',
    'bcrypt password hashing with salt rounds',
    'Private streaming of embedded file binaries via protected routes',
    'Helmet-like security headers & CORS policies'
  ];

  useEffect(() => {
    const elements = document.querySelectorAll('.tech-reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="tech-stack" className="py-20 sm:py-32 bg-gradient-to-b from-yellow-50 via-amber-50 to-orange-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 tech-reveal reveal-hidden">
          <h2 className="text-3xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-500 mb-4">
            Built with Modern Tech
          </h2>
          <p className="text-lg text-zinc-600 max-w-2xl mx-auto">
            Industry-standard tools and security practices for a production-ready system.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Tech Stack */}
          <div className="tech-reveal reveal-hidden">
            <h3 className="text-2xl font-semibold text-zinc-900 mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              Technology Stack
            </h3>
            <div className="space-y-4">
              {technologies.map((tech, index) => (
                <div key={index} className="glass-effect p-6 rounded-lg border border-amber-100">
                  <h4 className="font-semibold text-zinc-900 mb-2">
                    {tech.name}
                  </h4>
                  <p className="text-zinc-600 text-sm">
                    {tech.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Security */}
          <div className="tech-reveal reveal-hidden">
            <h3 className="text-2xl font-semibold text-zinc-900 mb-6 flex items-center">
              <svg className="w-6 h-6 mr-2 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Security Features
            </h3>
            <ul className="space-y-3">
              {security.map((item, index) => (
                <li key={index} className="flex items-start">
                  <svg className="w-5 h-5 text-orange-600 mr-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-zinc-600">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Deployment note */}
        <div className="mt-12 p-6 bg-gradient-to-r from-orange-100 via-amber-100 to-yellow-100 rounded-xl border border-amber-200 tech-reveal reveal-hidden">
          <h4 className="font-semibold text-zinc-900 mb-2">
            Ready to Scale
          </h4>
          <p className="text-zinc-600 text-sm">
            Deployed on Vercel with MongoDB Atlas. Future-ready for microservices, Redis caching, 
            Docker containerization, and background workers with BullMQ.
          </p>
        </div>
      </div>
    </section>
  );
}
