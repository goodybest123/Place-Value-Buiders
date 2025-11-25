import React, { useEffect, useRef, useState } from 'react';

const Cloud: React.FC<{ className?: string, scale?: number, opacity?: number }> = ({ className = '', scale = 1, opacity = 0.8 }) => (
    <div className={`absolute text-white ${className}`} style={{ transform: `scale(${scale})`, opacity }}>
        <svg width="200" height="100" viewBox="0 0 200 100" fill="currentColor">
            <path d="M160 60 C160 40 140 30 130 35 C125 15 95 10 80 25 C70 15 40 20 35 45 C15 45 5 60 5 75 C5 90 20 100 35 100 L160 100 C180 100 195 90 195 75 C195 60 180 60 160 60 Z" />
        </svg>
    </div>
);

const FloatingBlock: React.FC<{ 
    type: 'ones' | 'tens' | 'hundreds'; 
    x: number; 
    y: number; 
    scale: number;
    delay: number;
    mouseX: number;
    mouseY: number;
    speed: number;
}> = ({ type, x, y, scale, delay, mouseX, mouseY, speed }) => {
    
    const colors = {
        ones: 'bg-yellow-300/30 border-yellow-500/30',
        tens: 'bg-green-400/30 border-green-600/30',
        hundreds: 'bg-red-400/30 border-red-600/30'
    };
    
    const dimensions = {
        ones: 'w-8 h-8',
        tens: 'w-8 h-24',
        hundreds: 'w-24 h-24'
    };

    // Calculate parallax offset
    // The items move opposite to the mouse to create depth
    const offsetX = -mouseX * speed * 50; 
    const offsetY = -mouseY * speed * 50;

    return (
        <div 
            className={`absolute ${colors[type]} ${dimensions[type]} border-2 rounded backdrop-blur-[1px] transition-transform duration-100 ease-out`}
            style={{
                left: `${x}%`,
                top: `${y}%`,
                transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale}) rotate(${mouseX * 10}deg)`,
                animation: `float-gentle ${6 + delay}s ease-in-out infinite ${delay}s`
            }}
        />
    );
};

const InteractiveBackground: React.FC = () => {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            // Normalize coordinates from -1 to 1
            const x = (e.clientX / window.innerWidth) * 2 - 1;
            const y = (e.clientY / window.innerHeight) * 2 - 1;
            setMousePos({ x, y });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div ref={containerRef} className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none -z-0">
            {/* Base Sky Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-sky-400 via-sky-300 to-blue-200" />
            
            {/* Sun */}
            <div 
                className="absolute top-10 right-10 w-32 h-32 rounded-full bg-yellow-300 shadow-[0_0_60px_rgba(253,224,71,0.8)] transition-transform duration-300 ease-out"
                style={{
                    transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)`
                }}
            />

            {/* Clouds Layer 1 (Back, Slower) */}
            <div className="absolute inset-0 opacity-60">
                <div className="animate-drift-slow absolute top-[15%]" style={{ animationDelay: '0s' }}>
                    <Cloud scale={0.8} />
                </div>
                <div className="animate-drift-slow absolute top-[35%]" style={{ animationDelay: '-20s' }}>
                    <Cloud scale={0.6} />
                </div>
                <div className="animate-drift-slow absolute top-[60%]" style={{ animationDelay: '-40s' }}>
                    <Cloud scale={0.9} />
                </div>
            </div>

            {/* Floating Geometry (Parallax) */}
            <FloatingBlock type="hundreds" x={10} y={20} scale={0.8} delay={0} mouseX={mousePos.x} mouseY={mousePos.y} speed={1.5} />
            <FloatingBlock type="tens" x={85} y={15} scale={1.2} delay={1} mouseX={mousePos.x} mouseY={mousePos.y} speed={1} />
            <FloatingBlock type="ones" x={20} y={70} scale={1} delay={2} mouseX={mousePos.x} mouseY={mousePos.y} speed={2} />
            <FloatingBlock type="tens" x={75} y={60} scale={0.9} delay={3} mouseX={mousePos.x} mouseY={mousePos.y} speed={1.2} />
            <FloatingBlock type="ones" x={50} y={40} scale={0.6} delay={1.5} mouseX={mousePos.x} mouseY={mousePos.y} speed={0.5} />
            
            {/* Clouds Layer 2 (Front, Faster, transparent) */}
            <div className="absolute inset-0 opacity-40">
                <div className="animate-drift-medium absolute top-[25%]" style={{ animationDelay: '-10s' }}>
                    <Cloud scale={1.2} />
                </div>
                <div className="animate-drift-fast absolute top-[70%]" style={{ animationDelay: '-5s' }}>
                    <Cloud scale={1.1} />
                </div>
            </div>
            
            {/* Interactive Grid Overlay (Optional, faint) */}
            <div 
                className="absolute inset-0 opacity-[0.05]"
                style={{
                    backgroundImage: `radial-gradient(circle at ${50 + mousePos.x * 20}% ${50 + mousePos.y * 20}%, white 1px, transparent 1px)`,
                    backgroundSize: '40px 40px'
                }}
            />
        </div>
    );
};

export default InteractiveBackground;
