import React from 'react';
import { ThreeCanvas } from '../components/ThreeCanvas';
import { useAuth } from '../context/AuthContext.jsx';

export const Dashboard: React.FC = () => {
  const { user, role } = useAuth();
  const username = user?.email ? user.email.split('@')[0] : 'byacinex';
  return (
    <div className="relative min-h-screen w-full bg-[#000000] text-white flex flex-col justify-start px-4 py-6 pb-12 sm:pb-8 sm:p-6 md:p-8 select-none font-sans overflow-x-hidden overflow-y-auto">
      
      {/* Background Visual Layer: Continuous Dark Cosmic Nebula, Neural Network Grid, & Glowing Brain */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none">
        
        {/* Expanded complex 3D neural network grid that fills the entire workspace area */}
        <div className="absolute inset-0 z-0 opacity-80 mix-blend-screen">
          <ThreeCanvas />
        </div>
 
        {/* Seamlessly embedded high-resolution glowing brain scaled & positioned in the lower section */}
        <img 
          src="/hero-brain.jpg" 
          alt="Cosmic Brain Background" 
          className="absolute bottom-0 right-0 w-full max-w-[320px] sm:max-w-md md:max-w-2xl lg:max-w-4xl object-contain opacity-30 sm:opacity-45 mix-blend-screen transition-opacity duration-1000 h-auto pointer-events-none z-0"
        />
 
        {/* Dark Vignette Overlay for Pristine Typography Legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#000000] via-[#000000]/60 to-[#000000]/80 z-10" />
        
        {/* Continuous, deeply integrated dark cosmic nebula dust glows across the background */}
        <div className="absolute -bottom-20 -right-20 w-[350px] h-[350px] sm:w-[800px] sm:h-[800px] bg-gradient-to-tr from-amber-600/15 via-orange-500/10 to-transparent rounded-full blur-[90px] sm:blur-[150px] opacity-80 z-0" />
        <div className="absolute top-1/4 left-[-10%] w-[300px] h-[300px] sm:w-[600px] sm:h-[600px] bg-orange-600/5 rounded-full blur-[80px] sm:blur-[130px] opacity-50 z-0" />
        <div className="absolute bottom-1/3 right-1/4 w-[250px] h-[250px] sm:w-[500px] sm:h-[500px] bg-amber-500/8 rounded-full blur-[70px] sm:blur-[110px] opacity-65 z-0" />
        {/* Faint dust overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(251,146,60,0.04),transparent_75%)] z-0" />
      </div>
 
      {/* Header Zone (Optimized for Mobile Wrapping) */}
      <header className="relative z-20 w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-8 sm:mb-12">
        {/* Top Left */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
            Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-500 font-extrabold">{username}</span>
          </h1>
          <p className="text-xs sm:text-xs md:text-sm text-zinc-300/95 font-medium max-w-xs sm:max-w-xl italic leading-relaxed">
            "We are what we repeatedly do. Excellence, then, is not an act, but a habit."
          </p>
        </div>
 
        {/* Top Right */}
        {role === 'admin' && (
          <div className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-zinc-900/60 border border-zinc-800/80 rounded-full backdrop-blur-md self-start sm:self-auto">
            <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-orange-500"></span>
            </span>
            <span className="text-[10px] sm:text-[10px] md:text-xs font-bold tracking-widest text-orange-400 uppercase">
              LEVEL 3 AWARENESS
            </span>
          </div>
        )}
      </header>

      {/* Main Workspace - Text-Driven Welcome Hero (Optimized font sizes for Mobile) */}
      <main className="relative z-20 w-full flex flex-col justify-center items-start text-left max-w-4xl pt-6 sm:pt-8 md:pt-12 pb-12 sm:pb-6">
        <div className="flex flex-col justify-center items-start max-w-2xl">
          <h2 className="text-[32px] sm:text-4xl md:text-5xl lg:text-6xl font-black leading-[1.15] sm:leading-[1.1] tracking-tight mb-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] text-transparent bg-clip-text bg-gradient-to-r from-white via-orange-400 to-orange-500">
            Your first step towards success starts here.
          </h2>
          
          <p className="text-[15px] sm:text-lg md:text-xl text-orange-200/95 font-medium leading-relaxed tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] mb-6">
            Welcome to your world. This is where the first steps towards success begin.
          </p>

          {/* Simplified and powerful text block using clean white sans-serif text to fill empty space */}
          <div className="mt-4 md:mt-6 max-w-lg border-l-2 border-orange-500/40 pl-4 py-1">
            <p className="text-[16px] sm:text-lg text-white font-sans font-normal leading-relaxed tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              This void represents the potential for your growth. The path to success is continuous.
            </p>
          </div>
        </div>
      </main>

      {/* Subtle, premium empty padding or accent mark at the very bottom */}
      <footer className="h-4 w-full relative z-20" />

    </div>
  );
};
