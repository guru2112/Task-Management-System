"use client";
import Button from './Button';
import { useEffect } from 'react';

export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Sign up',
      description: 'Create your account using Google OAuth or email and password in seconds.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
      )
    },
    {
      number: '02',
      title: 'Admin assigns tasks',
      description: 'Admins create tasks and assign them to specific users with clear descriptions.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      )
    },
    {
      number: '03',
      title: 'Users submit work',
      description: 'Complete tasks and upload files securely — files are stored directly in the Task document.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      )
    },
    {
      number: '04',
      title: 'Admin reviews',
      description: 'Admins review submissions, provide feedback, and mark tasks as complete.',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    }
  ];

  useEffect(() => {
    const cards = document.querySelectorAll('.how-step');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    cards.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how-it-works" className="py-20 sm:py-32 bg-gradient-to-b from-orange-50 via-amber-50/40 to-yellow-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 observe-reveal reveal-hidden">
          <h2 className="text-3xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-500 mb-4">
            How It Works
          </h2>
          <p className="text-lg text-zinc-600 max-w-2xl mx-auto">
            Get started in four simple steps and streamline your workflow.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {steps.map((step, index) => (
            <div key={index} className="relative how-step reveal-hidden">
              {/* Connector line (hidden on last item) */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[60%] w-full h-0.5 bg-gradient-to-r from-orange-200 via-amber-200 to-yellow-200 -z-10"></div>
              )}
              
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 text-white shadow-lg">
                  {step.icon}
                </div>
                <div className="text-sm font-bold text-orange-700">
                  STEP {step.number}
                </div>
                <h3 className="text-xl font-semibold text-zinc-900">
                  {step.title}
                </h3>
                <p className="text-zinc-600">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center observe-reveal reveal-hidden">
          <Button href="#features" variant="outline" className="border-orange-600 text-orange-600 hover:bg-orange-50">
            See it in action
          </Button>
        </div>
      </div>
    </section>
  );
}
